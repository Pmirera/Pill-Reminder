import mongoose, { Schema, Document, Types } from 'mongoose';

// User roles
// Added 'doctor' and 'nurse' as separate roles for initial diagnosis and triage
export type UserRole = 'patient' | 'doctor' | 'physician' | 'nurse' | 'admin';

// User
export interface IUser extends Document {
  email: string;
  password_hash: string;
  name: string;
  role: UserRole;
  date_of_birth?: Date;
  phone?: string;
  address?: string;
  specialization?: string; // For physicians
  license_number?: string; // For physicians
  assigned_physician?: Types.ObjectId; // For patients - their assigned physician
  assigned_doctor?: Types.ObjectId; // For patients - their initial doctor
  is_active?: boolean;
  created_at?: Date;
  updated_at?: Date;
}
const UserSchema = new Schema<IUser>({
  email: { type: String, required: true, unique: true },
  password_hash: { type: String, required: true },
  name: { type: String, required: true },
  role: { type: String, enum: ['patient', 'doctor', 'physician', 'nurse', 'admin'], default: 'patient' },
  date_of_birth: Date,
  phone: String,
  address: String,
  specialization: String, // e.g., "Cardiologist", "General Practitioner"
  license_number: String, // Medical license number for physicians
  assigned_physician: { type: Schema.Types.ObjectId, ref: 'User' }, // Patient's assigned physician
  assigned_doctor: { type: Schema.Types.ObjectId, ref: 'User' }, // Patient's doctor for initial diagnosis
  is_active: { type: Boolean, default: true },
  created_at: { type: Date, default: Date.now },
  updated_at: { type: Date, default: Date.now },
});
export const User = mongoose.models.User || mongoose.model<IUser>('User', UserSchema);

// Medication
export interface IMedication extends Document {
  user: Types.ObjectId;
  name: string;
  dosage: string;
  frequency: string;
  frequency_per_day?: number;
  source_prescription?: Types.ObjectId;
  start_date: Date;
  end_date?: Date;
  reason?: string;
  side_effects?: string;
  instructions?: string;
  is_active?: boolean;
  created_at?: Date;
  updated_at?: Date;
}
const MedSchema = new Schema<IMedication>({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  name: { type: String, required: true },
  dosage: { type: String, required: true },
  frequency: { type: String, required: true },
  frequency_per_day: { type: Number, default: 1 },
  source_prescription: { type: Schema.Types.ObjectId, ref: 'Prescription' },
  start_date: { type: Date, required: true },
  end_date: Date,
  reason: String,
  side_effects: String,
  instructions: String,
  is_active: { type: Boolean, default: true },
  created_at: { type: Date, default: Date.now },
  updated_at: { type: Date, default: Date.now }
});
export const Medication = mongoose.models.Medication || mongoose.model<IMedication>('Medication', MedSchema);

// Reminder
export interface IReminder extends Document {
  medication: Types.ObjectId;
  user: Types.ObjectId;
  reminder_time: string;
  days_of_week: number[];
  timezone?: string;
  is_enabled?: boolean;
  notification_sent?: boolean;
  last_notified_at?: Date;
  created_at?: Date;
}
const ReminderSchema = new Schema<IReminder>({
  medication: { type: Schema.Types.ObjectId, ref: 'Medication', required: true },
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  reminder_time: { type: String, required: true }, // store as HH:mm string
  days_of_week: [Number], // e.g. [1,2,3,4,5]
  timezone: { type: String, default: 'UTC' },
  is_enabled: { type: Boolean, default: true },
  notification_sent: { type: Boolean, default: false },
  last_notified_at: Date,
  created_at: { type: Date, default: Date.now }
});
export const Reminder = mongoose.models.Reminder || mongoose.model<IReminder>('Reminder', ReminderSchema);

// Compliance (Taken/Missed Doses)
export interface ICompliance extends Document {
  medication: Types.ObjectId;
  user: Types.ObjectId;
  scheduled_time: Date;
  taken_time?: Date;
  taken?: boolean;
  notes?: string;
  missed_reason?: string;
  created_at?: Date;
}
const ComplianceSchema = new Schema<ICompliance>({
  medication: { type: Schema.Types.ObjectId, ref: 'Medication', required: true },
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  scheduled_time: { type: Date, required: true },
  taken_time: Date,
  taken: { type: Boolean, default: false },
  notes: String,
  missed_reason: String,
  created_at: { type: Date, default: Date.now },
});
export const Compliance = mongoose.models.Compliance || mongoose.model<ICompliance>('Compliance', ComplianceSchema);

// Health Metrics
export interface IHealthMetric extends Document {
  user: Types.ObjectId;
  metric_type: string;
  value: number;
  value_secondary?: number;
  unit?: string;
  notes?: string;
  recorded_at?: Date;
}
const HealthMetricSchema = new Schema<IHealthMetric>({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  metric_type: { type: String, required: true },
  value: { type: Number, required: true },
  value_secondary: Number,
  unit: String,
  notes: String,
  recorded_at: { type: Date, default: Date.now },
});
export const HealthMetric = mongoose.models.HealthMetric || mongoose.model<IHealthMetric>('HealthMetric', HealthMetricSchema);

// Symptom
export interface ISymptom extends Document {
  user: Types.ObjectId;
  medication: Types.ObjectId;
  symptom_name: string;
  severity: number;
  duration_minutes?: number;
  notes?: string;
  recorded_at?: Date;
  // Physician response fields
  physician_response?: string;
  responded_by?: string;
  responded_by_name?: string;
  responded_at?: Date;
}
const SymptomSchema = new Schema<ISymptom>({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  medication: { type: Schema.Types.ObjectId, ref: 'Medication' },
  symptom_name: { type: String, required: true },
  severity: { type: Number, min: 1, max: 10, required: true },
  duration_minutes: Number,
  notes: String,
  recorded_at: { type: Date, default: Date.now },
  // Physician response fields
  physician_response: String,
  responded_by: { type: Schema.Types.ObjectId, ref: 'User' },
  responded_by_name: String,
  responded_at: Date,
});
export const Symptom = mongoose.models.Symptom || mongoose.model<ISymptom>('Symptom', SymptomSchema);

// Observation
export interface IObservation extends Document {
  user: Types.ObjectId;
  medication: Types.ObjectId;
  note: string;
  observation_type?: string;
  recorded_at?: Date;
}
const ObservationSchema = new Schema<IObservation>({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  medication: { type: Schema.Types.ObjectId, ref: 'Medication' },
  note: { type: String, required: true },
  observation_type: String,
  recorded_at: { type: Date, default: Date.now },
});
export const Observation = mongoose.models.Observation || mongoose.model<IObservation>('Observation', ObservationSchema);

// Triage Record
export interface ITriageMetric {
  metric_type: string;
  value: number;
  value_secondary?: number;
  unit?: string;
}

export interface ITriageRecord extends Document {
  patient: Types.ObjectId;
  doctor: Types.ObjectId;
  nurse: Types.ObjectId;
  metrics: ITriageMetric[];
  notes?: string;
  status?: 'pending' | 'reviewed';
  urgency?: 'low' | 'moderate' | 'high' | 'critical';
  risk_score?: number;
  risk_reasons?: string[];
  created_at?: Date;
}

const TriageMetricSchema = new Schema<ITriageMetric>({
  metric_type: { type: String, required: true },
  value: { type: Number, required: true },
  value_secondary: Number,
  unit: String,
});

const TriageRecordSchema = new Schema<ITriageRecord>({
  patient: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  doctor: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  nurse: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  metrics: { type: [TriageMetricSchema], default: [] },
  notes: String,
  status: { type: String, enum: ['pending', 'reviewed'], default: 'pending' },
  urgency: { type: String, enum: ['low', 'moderate', 'high', 'critical'], default: 'low' },
  risk_score: { type: Number, default: 0, min: 0, max: 100 },
  risk_reasons: { type: [String], default: [] },
  created_at: { type: Date, default: Date.now },
});
export const TriageRecord = mongoose.models.TriageRecord || mongoose.model<ITriageRecord>('TriageRecord', TriageRecordSchema);

// Drug Interaction
export interface IDrugInteraction extends Document {
  medication_1: Types.ObjectId;
  medication_2: Types.ObjectId;
  user: Types.ObjectId;
  severity?: string;
  description?: string;
  recommendation?: string;
  acknowledged?: boolean;
  acknowledged_at?: Date;
  created_at?: Date;
}
const DrugInteractionSchema = new Schema<IDrugInteraction>({
  medication_1: { type: Schema.Types.ObjectId, ref: 'Medication', required: true },
  medication_2: { type: Schema.Types.ObjectId, ref: 'Medication', required: true },
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  severity: String,
  description: String,
  recommendation: String,
  acknowledged: { type: Boolean, default: false },
  acknowledged_at: Date,
  created_at: { type: Date, default: Date.now }
});
export const DrugInteraction = mongoose.models.DrugInteraction || mongoose.model<IDrugInteraction>('DrugInteraction', DrugInteractionSchema);

// Prediction (ML results)
export interface IPrediction extends Document {
  user: Types.ObjectId;
  prediction_type: string;
  prediction_data?: Record<string, any>;
  confidence?: number;
  prediction_date?: Date;
  created_at?: Date;
}
const PredictionSchema = new Schema<IPrediction>({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  prediction_type: { type: String, required: true },
  prediction_data: Schema.Types.Mixed,
  confidence: Number,
  prediction_date: { type: Date, default: Date.now },
  created_at: { type: Date, default: Date.now }
});
export const Prediction = mongoose.models.Prediction || mongoose.model<IPrediction>('Prediction', PredictionSchema);

// Prescription (Physician prescribes to Patient)
export interface IPrescription extends Document {
  patient: Types.ObjectId;
  physician: Types.ObjectId;
  medication_name: string;
  dosage: string;
  frequency: string;
  instructions?: string;
  start_date: Date;
  end_date?: Date;
  is_active?: boolean;
  notes?: string;
  created_at?: Date;
  updated_at?: Date;
}
const PrescriptionSchema = new Schema<IPrescription>({
  patient: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  physician: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  medication_name: { type: String, required: true },
  dosage: { type: String, required: true },
  frequency: { type: String, required: true },
  instructions: String,
  start_date: { type: Date, required: true },
  end_date: Date,
  is_active: { type: Boolean, default: true },
  notes: String,
  created_at: { type: Date, default: Date.now },
  updated_at: { type: Date, default: Date.now },
});
export const Prescription = mongoose.models.Prescription || mongoose.model<IPrescription>('Prescription', PrescriptionSchema);
