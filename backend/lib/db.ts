import dbConnect from './mongodb';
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
import { Types } from 'mongoose';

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

export async function getPatientsByPhysician(physicianId: string) {
  await dbConnect();
  return User.find({ role: 'patient', assigned_physician: physicianId }).lean();
}

export async function assignPhysicianToPatient(patientId: string, physicianId: string) {
  await dbConnect();
  return User.findByIdAndUpdate(patientId, { assigned_physician: physicianId }, { new: true });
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

// REMINDERS
export async function createReminder(userId: string, medicationId: string, time: string, daysOfWeek: string) {
  await dbConnect();
  return Reminder.create({ user: userId, medication: medicationId, reminder_time: time, days_of_week: daysOfWeek.split(',').map(Number) });
}

export async function getReminders(userId: string) {
  await dbConnect();
  return Reminder.find({ user: userId, is_enabled: true }).populate('medication').lean();
}

// COMPLIANCE (adherence tracking)
export async function recordCompliance(userId: string, medicationId: string, taken: boolean, time: string) {
  await dbConnect();
  return Compliance.create({ user: userId, medication: medicationId, taken, scheduled_time: time });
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
export async function recordSymptom(userId: string, medicationId: string, description: string, severity: number) {
  await dbConnect();
  return Symptom.create({ user: userId, medication: medicationId, symptom_name: description, severity });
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
