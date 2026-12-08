import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { getPatientsHealthMetrics, getPatientsSymptoms } from '@/lib/db';
import { assessTriage } from '@/lib/triage';

export async function GET(_request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user || (user.role !== 'physician' && user.role !== 'admin')) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }
    if (typeof user.userId !== 'string') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const [metrics, symptoms] = await Promise.all([
      getPatientsHealthMetrics(user.userId, 30),
      getPatientsSymptoms(user.userId, 30),
    ]);

    const patientIds = new Set([
      ...metrics.map((metric: any) => metric.patient && metric.user?.toString()).filter(Boolean),
      ...symptoms.map((symptom: any) => symptom.patient && symptom.user?.toString()).filter(Boolean),
    ]);

    const assessments = Array.from(patientIds).map((patientId) => {
      const patientMetrics = metrics.filter((metric: any) => metric.user?.toString() === patientId);
      const patientSymptoms = symptoms.filter((symptom: any) => symptom.user?.toString() === patientId);
      const patient = patientMetrics[0]?.patient || patientSymptoms[0]?.patient;
      const latest = (type: string) => patientMetrics.find((metric: any) => metric.metric_type === type);
      const bloodPressure = latest('blood_pressure');
      const heartRate = latest('heart_rate');
      const temperature = latest('temperature');
      const assessment = assessTriage({
        systolic: bloodPressure?.value,
        diastolic: bloodPressure?.value_secondary,
        heartRate: heartRate?.value,
        temperature: temperature?.value,
        symptomSeverities: patientSymptoms.map((symptom: any) => symptom.severity),
      });

      return {
        patientId,
        patient,
        ...assessment,
        latestMetrics: {
          bloodPressure: bloodPressure ? {
            systolic: bloodPressure.value,
            diastolic: bloodPressure.value_secondary,
            recorded_at: bloodPressure.recorded_at,
          } : null,
          heartRate: heartRate ? { value: heartRate.value, recorded_at: heartRate.recorded_at } : null,
          temperature: temperature ? { value: temperature.value, recorded_at: temperature.recorded_at } : null,
        },
      };
    });

    const urgencyRank: Record<string, number> = { critical: 3, high: 2, moderate: 1, low: 0 };
    assessments.sort((a, b) => urgencyRank[b.urgency] - urgencyRank[a.urgency] || b.score - a.score);

    return NextResponse.json({ assessments });
  } catch (error) {
    console.error('Error generating patient triage assessments:', error);
    return NextResponse.json({ error: 'Failed to generate triage assessments' }, { status: 500 });
  }
}
