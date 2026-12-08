import dbConnect from './mongodb';
import mongoose, { Schema, Types } from 'mongoose';
import {
  User,
  Medication,
  Reminder,
  Compliance,
  HealthMetric,
  Symptom,
  Observation,
  DrugInteraction,
  Prediction,
  Prescription,
  UserRole,
} from './models';
import { buildAdherenceDashboard, isValidTimeZone } from './adherence';

// USER
export async function getUser(userId: string) {
  await dbConnect();
  return User.findById(userId).lean();
}

export async function createUser(email: string, passwordHash: string, name: string, role: UserRole = 'patient') {
  await dbConnect();
  return User.create({ email, password_hash: passwordHash, name, role });
}

export async function getUserByEmail(email: string) {
  await dbConnect();
  return User.findOne({ email }).lean();
}

export async function getUsersByRole(role: UserRole) {
  await dbConnect();
  return User.find({ role }).lean();
}

export async function getPhysicians() {
  await dbConnect();
  return User.find({ role: 'physician', is_active: true }).select('name email specialization phone').lean();
}

export async function getDoctors() {
  await dbConnect();
  return User.find({ role: 'doctor', is_active: true }).select('name email phone').lean();
}

export async function getPatientsByPhysician(physicianId: string) {
  await dbConnect();
  return User.find({ role: 'patient', assigned_physician: physicianId }).lean();
}

export async function getPatientsByDoctor(doctorId: string) {
  await dbConnect();
  return User.find({ role: 'patient', assigned_doctor: doctorId }).lean();
}

// Get patients who have prescriptions from a physician (even if not assigned)
export async function getPatientsByPrescriptions(physicianId: string) {
  await dbConnect();
  const Prescription = mongoose.models.Prescription || mongoose.model('Prescription', new Schema({
    physician: { type: Schema.Types.ObjectId, ref: 'User' },
    patient: { type: Schema.Types.ObjectId, ref: 'User' }
  }));
  
  const prescriptions = await Prescription.find({ physician: physicianId }).select('patient').distinct('patient').lean();
  return User.find({ _id: { $in: prescriptions }, role: 'patient' }).lean();
}

export async function assignPhysicianToPatient(patientId: string, physicianId: string) {
  await dbConnect();
  return User.findByIdAndUpdate(patientId, { assigned_physician: physicianId }, { new: true });
}

export async function unassignPhysicianFromPatient(patientId: string) {
  await dbConnect();
  return User.findByIdAndUpdate(patientId, { assigned_physician: null }, { new: true });
}

export async function assignDoctorToPatient(patientId: string, doctorId: string) {
  await dbConnect();
  return User.findByIdAndUpdate(patientId, { assigned_doctor: doctorId }, { new: true });
}

export async function unassignDoctorFromPatient(patientId: string) {
  await dbConnect();
  return User.findByIdAndUpdate(patientId, { assigned_doctor: null }, { new: true });
}

// MEDICATIONS
export async function getMedications(userId: string) {
  await dbConnect();
  return Medication.find({ user: userId }).sort({ created_at: -1 }).lean();
}

export async function createMedication(userId: string, name: string, dosage: string, frequency: string, notes?: string) {
  await dbConnect();
  return Medication.create({ user: userId, name, dosage, frequency, notes });
}

async function getOrCreateMedicationForPrescription(userId: string, prescriptionId: Types.ObjectId) {
  const prescription = await Prescription.findOne({
    _id: prescriptionId,
    patient: userId,
    is_active: true,
  }).lean();
  if (!prescription) return null;

  return Medication.findOneAndUpdate(
    { user: userId, source_prescription: prescription._id },
    {
      $setOnInsert: {
        user: userId,
        source_prescription: prescription._id,
        name: prescription.medication_name,
        dosage: prescription.dosage,
        frequency: prescription.frequency,
        start_date: prescription.start_date || new Date(),
        end_date: prescription.end_date,
      },
    },
    { new: true, upsert: true, setDefaultsOnInsert: true },
  ).lean();
}

// REMINDERS
export async function createReminder(userId: string, medicationId: string, time: string, daysOfWeek: string, timezone = 'UTC') {
  await dbConnect();
  if (!Types.ObjectId.isValid(medicationId)) {
    throw new Error('Invalid medication ID');
  }
  if (!isValidTimeZone(timezone)) {
    throw new Error('Invalid time zone');
  }
  let medication = await Medication.findOne({ _id: medicationId, user: userId }).select('_id');
  if (!medication) {
    medication = await getOrCreateMedicationForPrescription(userId, new Types.ObjectId(medicationId));
  }
  if (!medication) {
    throw new Error('Medication or active prescription not found');
  }
  const normalizedDays = [...new Set(daysOfWeek.split(',').map(Number))].sort((a, b) => a - b);
  return Reminder.findOneAndUpdate(
    {
      user: userId,
      medication: medication._id,
      reminder_time: time,
      days_of_week: normalizedDays,
      timezone,
    },
    {
      $set: { is_enabled: true },
      $setOnInsert: {
        user: userId,
        medication: medication._id,
        reminder_time: time,
        days_of_week: normalizedDays,
        timezone,
      },
    },
    { new: true, upsert: true, setDefaultsOnInsert: true },
  );
}

export async function getReminders(userId: string) {
  await dbConnect();
  return Reminder.find({ user: userId, is_enabled: true }).populate('medication').lean();
}

// COMPLIANCE (adherence tracking)
export async function recordCompliance(userId: string, medicationId: string, taken: boolean, time: string) {
  await dbConnect();
  if (!Types.ObjectId.isValid(medicationId)) {
    throw new Error('Invalid medication ID');
  }
  const medication = await Medication.findOne({ _id: medicationId, user: userId }).select('_id');
  if (!medication) {
    throw new Error('Medication not found');
  }
  const scheduledTime = new Date(time);
  if (Number.isNaN(scheduledTime.getTime())) {
    throw new Error('Invalid scheduled time');
  }
  return Compliance.findOneAndUpdate(
    { user: userId, medication: medicationId, scheduled_time: scheduledTime },
    taken
      ? { $set: { taken: true, taken_time: new Date() } }
      : { $set: { taken: false }, $unset: { taken_time: 1 } },
    { new: true, upsert: true, setDefaultsOnInsert: true },
  );
}

export async function getComplianceStats(userId: string, days: number = 30) {
  await dbConnect();
  const since = new Date(Date.now() - days * 86400 * 1000);
  const match = { user: new Types.ObjectId(userId), scheduled_time: { $gte: since } };
  const stats = await Compliance.aggregate([
    { $match: match },
    { $group: {
      _id: null,
      total_doses: { $sum: 1 },
      doses_taken: { $sum: { $cond: ['$taken', 1, 0] } },
    } },
    { $project: {
      total_doses: 1,
      doses_taken: 1,
      adherence_rate: { $cond: [ { $eq: ['$total_doses', 0] }, 0, { $round: [{ $multiply: [ { $divide: ['$doses_taken', '$total_doses'] }, 100 ] }, 2] }] },
    } },
  ]);
  return stats[0] || { total_doses: 0, doses_taken: 0, adherence_rate: 0 };
}

export async function getAdherenceDashboard(userId: string, timezone: string) {
  await dbConnect();
  if (!isValidTimeZone(timezone)) {
    throw new Error('Invalid time zone');
  }
  const now = new Date();
  const since = new Date(now.getTime() - 32 * 86400 * 1000);
  const userObjectId = new Types.ObjectId(userId);
  const [rawReminders, entries] = await Promise.all([
    Reminder.find({ user: userObjectId, is_enabled: true }).lean(),
    Compliance.find({ user: userObjectId, scheduled_time: { $gte: since, $lte: now } }).lean(),
  ]);
  const reminders = await Promise.all(rawReminders.map(async (reminder) => {
    let medication = await Medication.findOne({ _id: reminder.medication, user: reminder.user }).lean();
    if (!medication) {
      medication = await getOrCreateMedicationForPrescription(reminder.user.toString(), reminder.medication);
      if (medication) {
        await Reminder.updateOne({ _id: reminder._id, user: reminder.user }, { $set: { medication: medication._id } });
      }
    }
    return { ...reminder, medication };
  }));
  return buildAdherenceDashboard(reminders, entries, timezone, now);
}

export async function getPatientsAdherenceDashboard(physicianId: string, timezone: string) {
  await dbConnect();
  if (!isValidTimeZone(timezone)) {
    throw new Error('Invalid time zone');
  }

  const [assignedPatients, prescribedPatients] = await Promise.all([
    getPatientsByPhysician(physicianId),
    getPatientsByPrescriptions(physicianId),
  ]);
  const patientsById = new Map<string, (typeof assignedPatients)[number]>();
  for (const patient of [...assignedPatients, ...prescribedPatients]) {
    patientsById.set(patient._id.toString(), patient);
  }
  const patients = [...patientsById.values()];
  if (!patients.length) return [];

  const patientIds = patients.map((patient) => patient._id);
  const now = new Date();
  const since = new Date(now.getTime() - 32 * 86400 * 1000);
  const [rawReminders, entries] = await Promise.all([
    Reminder.find({ user: { $in: patientIds }, is_enabled: true }).lean(),
    Compliance.find({ user: { $in: patientIds }, scheduled_time: { $gte: since, $lte: now } }).lean(),
  ]);
  const reminders = await Promise.all(rawReminders.map(async (reminder) => {
    let medication = await Medication.findOne({ _id: reminder.medication, user: reminder.user }).lean();
    if (!medication) {
      medication = await getOrCreateMedicationForPrescription(reminder.user.toString(), reminder.medication);
      if (medication) {
        await Reminder.updateOne({ _id: reminder._id, user: reminder.user }, { $set: { medication: medication._id } });
      }
    }
    return { ...reminder, medication };
  }));

  const remindersByPatient = new Map<string, typeof reminders>();
  const entriesByPatient = new Map<string, typeof entries>();
  for (const reminder of reminders) {
    const patientId = reminder.user.toString();
    const patientReminders = remindersByPatient.get(patientId) || [];
    patientReminders.push(reminder);
    remindersByPatient.set(patientId, patientReminders);
  }
  for (const entry of entries) {
    const patientId = entry.user.toString();
    const patientEntries = entriesByPatient.get(patientId) || [];
    patientEntries.push(entry);
    entriesByPatient.set(patientId, patientEntries);
  }

  return patients.map((patient) => ({
    patient: { _id: patient._id, name: patient.name, email: patient.email },
    ...buildAdherenceDashboard(
      remindersByPatient.get(patient._id.toString()) || [],
      entriesByPatient.get(patient._id.toString()) || [],
      timezone,
      now,
    ),
  }));
}

// HEALTH METRICS
export async function recordHealthMetric(userId: string, metric_type: string, value: number, value_secondary?: number, unit?: string, notes?: string) {
  await dbConnect();
  return HealthMetric.create({ user: userId, metric_type, value, value_secondary, unit, notes });
}

export async function getHealthMetrics(userId: string, days: number = 30) {
  await dbConnect();
  const since = new Date(Date.now() - days * 86400 * 1000);
  return HealthMetric.find({ user: userId, recorded_at: { $gte: since } }).sort({ recorded_at: -1 }).lean();
}

// SYMPTOMS
export async function recordSymptom(userId: string, medicationId: any, description: string, severity: number) {
  await dbConnect();
  const data: any = { user: new Types.ObjectId(userId), symptom_name: description, severity };
  if (medicationId) {
    data.medication = new Types.ObjectId(medicationId);
  }
  return Symptom.create(data);
}

export async function getPatientSymptoms(userId: string, days: number = 30) {
  await dbConnect();
  const since = new Date(Date.now() - days * 86400 * 1000);
  console.log('getPatientSymptoms - userId:', userId, 'days:', days);
  
  const symptoms = await Symptom.find({ user: new Types.ObjectId(userId), recorded_at: { $gte: since } })
    .sort({ recorded_at: -1 })
    .populate('medication', 'name')
    .lean();
    
  console.log('getPatientSymptoms - found:', symptoms.length, 'symptoms');
  if (symptoms.length > 0) {
    console.log('First symptom:', JSON.stringify(symptoms[0]));
  }
  return symptoms;
}

export async function getSymptomsTrends(userId: string, days: number = 30) {
  await dbConnect();
  const since = new Date(Date.now() - days * 86400 * 1000);
  return Symptom.aggregate([
    { $match: { user: new Types.ObjectId(userId), recorded_at: { $gte: since } } },
    { $group: {
      _id: { medication: '$medication', symptom_name: '$symptom_name' },
      avg_severity: { $avg: '$severity' },
      frequency: { $sum: 1 },
    } },
    { $sort: { frequency: -1 } },
  ]);
}

// PHYSICIAN: Get all patients' health metrics
export async function getPatientsHealthMetrics(physicianId: string, days: number = 30) {
  await dbConnect();
  const since = new Date(Date.now() - days * 86400 * 1000);
  
  // Get patients assigned to physician
  const assignedPatients = await User.find({ role: 'patient', assigned_physician: physicianId }).select('_id name email').lean();
  
  // Get patients who have prescriptions from this physician
  const Prescription = mongoose.models.Prescription || mongoose.model('Prescription', new Schema({
    physician: { type: Schema.Types.ObjectId, ref: 'User' },
    patient: { type: Schema.Types.ObjectId, ref: 'User' }
  }));
  const prescribedPatientIds = await Prescription.find({ physician: physicianId }).select('patient').distinct('patient').lean();
  const prescribedPatients = await User.find({ _id: { $in: prescribedPatientIds } }).select('_id name email').lean();
  
  // Combine unique patients
  const allPatientsMap = new Map();
  [...assignedPatients, ...prescribedPatients].forEach(p => {
    if (!allPatientsMap.has(p._id.toString())) {
      allPatientsMap.set(p._id.toString(), p);
    }
  });
  const allPatients = Array.from(allPatientsMap.values());
  const patientIds = allPatients.map(p => p._id);
  
  const metrics = await HealthMetric.find({
    user: { $in: patientIds },
    recorded_at: { $gte: since }
  }).sort({ recorded_at: -1 }).lean();
  
  // Attach patient info to each metric
  return metrics.map(metric => {
    const patient = allPatients.find(p => p._id.toString() === metric.user.toString());
    return {
      ...metric,
      patient: patient ? { name: patient.name, email: patient.email } : null
    };
  });
}

// PHYSICIAN: Get all patients' symptoms
export async function getPatientsSymptoms(physicianId: string, days: number = 30) {
  await dbConnect();
  const since = new Date(Date.now() - days * 86400 * 1000);
  
  // Get patients assigned to physician
  const assignedPatients = await User.find({ role: 'patient', assigned_physician: physicianId }).select('_id name email').lean();
  
  // Get patients who have prescriptions from this physician
  const Prescription = mongoose.models.Prescription || mongoose.model('Prescription', new Schema({
    physician: { type: Schema.Types.ObjectId, ref: 'User' },
    patient: { type: Schema.Types.ObjectId, ref: 'User' }
  }));
  const prescribedPatientIds = await Prescription.find({ physician: physicianId }).select('patient').distinct('patient').lean();
  const prescribedPatients = await User.find({ _id: { $in: prescribedPatientIds } }).select('_id name email').lean();
  
  // Combine unique patients
  const allPatientsMap = new Map();
  [...assignedPatients, ...prescribedPatients].forEach(p => {
    if (!allPatientsMap.has(p._id.toString())) {
      allPatientsMap.set(p._id.toString(), p);
    }
  });
  const allPatients = Array.from(allPatientsMap.values());
  const patientIds = allPatients.map(p => p._id);
  
  const symptoms = await Symptom.find({
    user: { $in: patientIds },
    recorded_at: { $gte: since }
  }).sort({ recorded_at: -1 }).lean();
  
  // Attach patient info to each symptom
  return symptoms.map(symptom => {
    const patient = allPatients.find(p => p._id.toString() === symptom.user.toString());
    return {
      ...symptom,
      patient: patient ? { name: patient.name, email: patient.email } : null
    };
  });
}

// DRUG INTERACTIONS
export async function getDrugInteractions(medicationId: string) {
  await dbConnect();
  return DrugInteraction.find({ $or: [ { medication_1: medicationId }, { medication_2: medicationId } ] }).lean();
}

// OBSERVATIONS
export async function createObservation(userId: string, medicationId: string, notes: string) {
  await dbConnect();
  return Observation.create({ user: userId, medication: medicationId, note: notes });
}

// PRESCRIPTIONS (Physician -> Patient)
export async function createPrescription(patientId: string, physicianId: string, medicationName: string, dosage: string, frequency: string, instructions?: string, startDate?: Date, endDate?: Date) {
  await dbConnect();
  return Prescription.create({
    patient: patientId,
    physician: physicianId,
    medication_name: medicationName,
    dosage,
    frequency,
    instructions,
    start_date: startDate || new Date(),
    end_date: endDate,
  });
}

export async function getPrescriptionsByPatient(patientId: string) {
  await dbConnect();
  return Prescription.find({ patient: patientId, is_active: true }).populate('physician', 'name email specialization').sort({ created_at: -1 }).lean();
}

export async function getPrescriptionsByPhysician(physicianId: string) {
  await dbConnect();
  return Prescription.find({ physician: physicianId }).populate('patient', 'name email phone').sort({ created_at: -1 }).lean();
}

export async function deactivatePrescription(prescriptionId: string) {
  await dbConnect();
  return Prescription.findByIdAndUpdate(prescriptionId, { is_active: false }, { new: true });
}
