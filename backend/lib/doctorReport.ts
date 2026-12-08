import mongoose, { Schema, Document, Types } from 'mongoose';

export interface IDoctorReport extends Document {
  patient: Types.ObjectId;
  doctor: Types.ObjectId;
  physician?: Types.ObjectId;
  chiefComplaint: string;
  history?: string;
  examFindings?: string;
  assessment: string;
  plan?: string;
  status?: 'submitted' | 'reviewed';
  created_at?: Date;
  updated_at?: Date;
}

const DoctorReportSchema = new Schema<IDoctorReport>({
  patient: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  doctor: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  physician: { type: Schema.Types.ObjectId, ref: 'User' },
  chiefComplaint: { type: String, required: true },
  history: String,
  examFindings: String,
  assessment: { type: String, required: true },
  plan: String,
  status: { type: String, enum: ['submitted', 'reviewed'], default: 'submitted' },
  created_at: { type: Date, default: Date.now },
  updated_at: { type: Date, default: Date.now },
});

export const DoctorReport =
  mongoose.models.DoctorReport || mongoose.model<IDoctorReport>('DoctorReport', DoctorReportSchema);

