import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { User, TriageRecord, Symptom } from '@/lib/models';
import dbConnect from '@/backend/lib/mongodb';
import { assessTriage } from '@/lib/triage';

export async function POST(request: NextRequest) {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser || currentUser.role !== 'nurse') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const {
      patientId,
      bloodPressureSystolic,
      bloodPressureDiastolic,
      weight,
      height,
      pulse,
      temperature,
      notes,
    } = await request.json();

    if (!patientId) {
      return NextResponse.json({ error: 'Patient ID is required' }, { status: 400 });
    }

    await dbConnect();

    const patient = await User.findOne({ _id: patientId, role: 'patient' }).select('assigned_doctor');
    if (!patient) {
      return NextResponse.json({ error: 'Patient not found' }, { status: 404 });
    }

    const doctorId = patient.assigned_doctor;
    if (!doctorId) {
      return NextResponse.json(
        { error: 'No doctor assigned to this patient. Ask an administrator to assign a doctor first.' },
        { status: 400 },
      );
    }

    const metrics: Array<{
      metric_type: string;
      value: number;
      value_secondary?: number;
      unit: string;
    }> = [];
    if (bloodPressureSystolic || bloodPressureDiastolic) {
      metrics.push({
        metric_type: 'blood_pressure',
        value: Number(bloodPressureSystolic) || 0,
        value_secondary: Number(bloodPressureDiastolic) || 0,
        unit: 'mmHg',
      });
    }
    if (weight) {
      metrics.push({ metric_type: 'weight', value: Number(weight), unit: 'kg' });
    }
    if (height) {
      metrics.push({ metric_type: 'height', value: Number(height), unit: 'cm' });
    }
    if (pulse) {
      metrics.push({ metric_type: 'pulse', value: Number(pulse), unit: 'bpm' });
    }
    if (temperature) {
      metrics.push({ metric_type: 'temperature', value: Number(temperature), unit: '°C' });
    }

    if (!metrics.length) {
      return NextResponse.json({ error: 'At least one measurement is required' }, { status: 400 });
    }

    const recentSymptoms = await Symptom.find({
      user: patientId,
      recorded_at: { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) },
    }).select('severity').lean();

    const metricValue = (type: string) => metrics.find((metric) => metric.metric_type === type)?.value;
    const bloodPressure = metrics.find((metric) => metric.metric_type === 'blood_pressure');
    const assessment = assessTriage({
      systolic: bloodPressure?.value,
      diastolic: bloodPressure?.value_secondary,
      heartRate: metricValue('pulse'),
      temperature: metricValue('temperature'),
      symptomSeverities: recentSymptoms.map((symptom) => symptom.severity),
    });

    const nurseId = (currentUser as { userId?: string }).userId;
    if (!nurseId) {
      return NextResponse.json({ error: 'Nurse ID not found' }, { status: 500 });
    }

    const triage = await TriageRecord.create({
      patient: patientId,
      doctor: doctorId,
      nurse: nurseId,
      metrics,
      notes,
      status: 'pending',
      urgency: assessment.urgency,
      risk_score: assessment.score,
      risk_reasons: assessment.reasons,
    });

    return NextResponse.json({ success: true, triage });
  } catch (error) {
    console.error('Error creating nurse triage:', error);
    return NextResponse.json({ error: 'Failed to submit triage' }, { status: 500 });
  }
}
