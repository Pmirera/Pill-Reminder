export type TriageUrgency = 'low' | 'moderate' | 'high' | 'critical';

export interface TriageAssessment {
  urgency: TriageUrgency;
  score: number;
  reasons: string[];
}

interface TriageVitals {
  systolic?: number;
  diastolic?: number;
  heartRate?: number;
  temperature?: number;
  symptomSeverities?: number[];
}

const urgencyRank: Record<TriageUrgency, number> = {
  low: 0,
  moderate: 1,
  high: 2,
  critical: 3,
};

export function assessTriage(vitals: TriageVitals): TriageAssessment {
  const reasons: string[] = [];
  let score = 0;
  let urgency: TriageUrgency = 'low';

  const raise = (level: TriageUrgency, points: number, reason: string) => {
    score = Math.max(score, points);
    if (urgencyRank[level] > urgencyRank[urgency]) urgency = level;
    reasons.push(reason);
  };

  const { systolic, diastolic, heartRate, temperature, symptomSeverities = [] } = vitals;

  if (systolic !== undefined || diastolic !== undefined) {
    if ((systolic !== undefined && (systolic >= 180 || systolic < 70)) ||
        (diastolic !== undefined && (diastolic >= 120 || diastolic < 40))) {
      raise('critical', 95, 'Blood pressure is in a critical range');
    } else if ((systolic !== undefined && (systolic >= 160 || systolic < 90)) ||
               (diastolic !== undefined && (diastolic >= 100 || diastolic < 60))) {
      raise('high', 75, 'Blood pressure is markedly abnormal');
    } else if ((systolic !== undefined && (systolic >= 140 || systolic < 100)) ||
               (diastolic !== undefined && (diastolic >= 90))) {
      raise('moderate', 45, 'Blood pressure is elevated or outside the normal range');
    }
  }

  if (heartRate !== undefined) {
    if (heartRate >= 130 || heartRate < 40) {
      raise('critical', 90, 'Heart rate is in a critical range');
    } else if (heartRate >= 120 || heartRate < 50) {
      raise('high', 70, 'Heart rate is markedly abnormal');
    } else if (heartRate >= 100 || heartRate < 60) {
      raise('moderate', 40, 'Heart rate is outside the usual resting range');
    }
  }

  if (temperature !== undefined) {
    if (temperature >= 40 || temperature < 35) {
      raise('critical', 95, 'Body temperature is in a critical range');
    } else if (temperature >= 39 || temperature < 35.5) {
      raise('high', 72, 'Body temperature is markedly abnormal');
    } else if (temperature >= 37.5) {
      raise('moderate', 42, 'Body temperature is elevated');
    }
  }

  const maxSymptomSeverity = Math.max(0, ...symptomSeverities);
  if (maxSymptomSeverity >= 9) {
    raise('critical', 88, 'Patient-reported symptom severity is critical');
  } else if (maxSymptomSeverity >= 7) {
    raise('high', 68, 'Patient-reported symptom severity is high');
  } else if (maxSymptomSeverity >= 4) {
    raise('moderate', 38, 'Patient-reported symptom severity is moderate');
  }

  if (!reasons.length) {
    reasons.push('No predefined critical, high, or moderate thresholds triggered');
  }

  return { urgency, score: Math.min(score, 100), reasons };
}
