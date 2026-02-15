import dbConnect from './mongodb';
import { Compliance, Medication, HealthMetric, Symptom } from './models';
import { Types } from 'mongoose';

// ============================================
// Medication Timing Optimizer
// ============================================

interface TimingRecommendation {
  medicationId: string;
  medicationName: string;
  currentSchedule: string;
  suggestedSchedule: string;
  confidence: number;
  reasoning: string;
}

export async function optimizeMedicationTiming(
  userId: string,
  medicationId: string
): Promise<TimingRecommendation | null> {
  await dbConnect();

  const medication = await Medication.findById(medicationId).lean();
  if (!medication) return null;

  // Get 60 days of compliance data
  const sixtyDaysAgo = new Date(Date.now() - 60 * 24 * 60 * 60 * 1000);

  const complianceData = await Compliance.aggregate([
    {
      $match: {
        user: new Types.ObjectId(userId),
        medication: new Types.ObjectId(medicationId),
        scheduled_time: { $gte: sixtyDaysAgo },
      },
    },
    {
      $group: {
        _id: { $hour: '$scheduled_time' },
        total: { $sum: 1 },
        taken: { $sum: { $cond: ['$taken', 1, 0] } },
      },
    },
    {
      $project: {
        hour: '$_id',
        total: 1,
        taken: 1,
        successRate: {
          $multiply: [{ $divide: ['$taken', '$total'] }, 100],
        },
      },
    },
    { $sort: { successRate: -1 } },
  ]);

  // Get day of week patterns
  const dayPatterns = await Compliance.aggregate([
    {
      $match: {
        user: new Types.ObjectId(userId),
        medication: new Types.ObjectId(medicationId),
        scheduled_time: { $gte: sixtyDaysAgo },
      },
    },
    {
      $group: {
        _id: { $dayOfWeek: '$scheduled_time' },
        total: { $sum: 1 },
        taken: { $sum: { $cond: ['$taken', 1, 0] } },
      },
    },
    {
      $project: {
        dayOfWeek: '$_id',
        total: 1,
        taken: 1,
        successRate: {
          $multiply: [{ $divide: ['$taken', '$total'] }, 100],
        },
      },
    },
  ]);

  // Find best hours (top 3 by success rate)
  const bestHours = complianceData
    .filter((h: any) => h.total >= 3)
    .sort((a: any, b: any) => b.successRate - a.successRate)
    .slice(0, 3);

  // Calculate confidence based on data quality
  const totalDataPoints = complianceData.reduce((sum: number, h: any) => sum + h.total, 0);
  const confidence = Math.min(100, Math.round((totalDataPoints / 60) * 100));

  // Get current schedule
  const currentHour = new Date(medication.scheduled_time || Date.now()).getHours();
  const currentSchedule = `${String(currentHour).padStart(2, '0')}:00`;

  // Suggest best hour
  const bestHour = bestHours[0]?.hour || currentHour;
  const suggestedSchedule = `${String(bestHour).padStart(2, '0')}:00`;

  // Generate reasoning
  const reasoning = generateTimingReasoning(
    bestHours,
    dayPatterns,
    complianceData,
    currentHour
  );

  return {
    medicationId: medicationId.toString(),
    medicationName: medication.name,
    currentSchedule,
    suggestedSchedule,
    confidence,
    reasoning,
  };
}

function generateTimingReasoning(
  bestHours: any[],
  _dayPatterns: any[],
  allHours: any[],
  currentHour: number
): string {
  if (bestHours.length === 0) {
    return 'Not enough data to suggest optimal timing. Continue tracking your medication adherence.';
  }

  const bestHour = bestHours[0];
  const currentSuccess = allHours.find((h: any) => h.hour === currentHour);
  const currentRate = currentSuccess?.successRate || 0;
  const improvement = Math.round(bestHour.successRate - currentRate);

  if (improvement > 10) {
    return `Your adherence is ${improvement}% higher when taking this medication at ${String(bestHour.hour).padStart(2, '0')}:00. Moving your reminder to this time may improve your consistency.`;
  } else if (improvement > 0) {
    return `You're ${improvement}% more adherent at ${String(bestHour.hour).padStart(2, '0')}:00. Consider adjusting your reminder time.`;
  } else if (improvement < -10) {
    return `Your current schedule at ${String(currentHour).padStart(2, '0')}:00 shows ${Math.abs(improvement)}% better adherence. Keep your current timing.`;
  }

  return 'Your current timing shows good adherence patterns. Small adjustments may further improve consistency.';
}

// ============================================
// Lifestyle Recommender
// ============================================

interface LifestyleRecommendation {
  category: 'sleep' | 'activity' | 'nutrition' | 'stress' | 'general';
  priority: 'high' | 'medium' | 'low';
  title: string;
  description: string;
  actionableTip: string;
  expectedImpact: string;
}

export async function generateLifestyleRecommendations(
  userId: string
): Promise<LifestyleRecommendation[]> {
  await dbConnect();

  const recommendations: LifestyleRecommendation[] = [];

  // Analyze sleep patterns
  const sleepRecs = await analyzeSleepPatterns(userId);
  recommendations.push(...sleepRecs);

  // Analyze activity from compliance patterns
  const activityRecs = await analyzeActivityPatterns(userId);
  recommendations.push(...activityRecs);

  // Analyze stress indicators
  const stressRecs = await analyzeStressIndicators(userId);
  recommendations.push(...stressRecs);

  // Sort by priority
  const priorityOrder = { high: 0, medium: 1, low: 2 };
  recommendations.sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]);

  return recommendations;
}

async function analyzeSleepPatterns(
  userId: string
): Promise<LifestyleRecommendation[]> {
  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

  const complianceByHour = await Compliance.aggregate([
    {
      $match: {
        user: new Types.ObjectId(userId),
        scheduled_time: { $gte: thirtyDaysAgo },
      },
    },
    {
      $group: {
        _id: { $hour: '$scheduled_time' },
        total: { $sum: 1 },
        taken: { $sum: { $cond: ['$taken', 1, 0] } },
      },
    },
    {
      $project: {
        hour: '$_id',
        total: 1,
        taken: 1,
        successRate: { $multiply: [{ $divide: ['$taken', '$total'] }, 100] },
      },
    },
  ]);

  const recs: LifestyleRecommendation[] = [];

  // Late night analysis (11 PM - 5 AM)
  const lateNightDoses = complianceByHour.filter(
    (h: any) => h.hour >= 23 || h.hour <= 5
  );
  const lateNightRate = lateNightDoses.length > 0
    ? lateNightDoses.reduce((sum: number, h: any) => sum + h.successRate, 0) / lateNightDoses.length
    : 0;

  // Morning analysis (6 AM - 10 AM)
  const morningDoses = complianceByHour.filter((h: any) => h.hour >= 6 && h.hour <= 10);
  const morningRate = morningDoses.length > 0
    ? morningDoses.reduce((sum: number, h: any) => sum + h.successRate, 0) / morningDoses.length
    : 0;

  if (lateNightRate > 0 && lateNightRate < morningRate - 15) {
    recs.push({
      category: 'sleep',
      priority: 'high',
      title: 'Avoid Late Night Medications',
      description: 'Your adherence drops significantly during late night hours (11 PM - 5 AM).',
      actionableTip: 'Consider asking your doctor if any medications can be moved to morning doses.',
      expectedImpact: 'Could improve adherence by 15-20%',
    });
  }

  if (morningRate > 85) {
    recs.push({
      category: 'sleep',
      priority: 'low',
      title: 'Morning is Your Best Time',
      description: 'You have excellent medication adherence in the morning hours.',
      actionableTip: 'Schedule important medications between 6 AM - 10 AM.',
      expectedImpact: 'Maintain your 85%+ success rate',
    });
  }

  return recs;
}

async function analyzeActivityPatterns(
  userId: string
): Promise<LifestyleRecommendation[]> {
  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

  const recentCompliance = await Compliance.find({
    user: userId,
    scheduled_time: { $gte: thirtyDaysAgo },
  })
    .sort({ scheduled_time: -1 })
    .limit(30)
    .lean();

  const takenCount = recentCompliance.filter((c) => c.taken).length;
  const recentAdherence = recentCompliance.length > 0
    ? (takenCount / recentCompliance.length) * 100
    : 0;

  const recs: LifestyleRecommendation[] = [];

  // Check for declining trend
  if (recentCompliance.length >= 14) {
    const firstWeek = recentCompliance.slice(14, 28);
    const secondWeek = recentCompliance.slice(0, 14);

    const firstWeekRate = firstWeek.filter((c) => c.taken).length / firstWeek.length;
    const secondWeekRate = secondWeek.filter((c) => c.taken).length / secondWeek.length;

    if (secondWeekRate < firstWeekRate - 0.1) {
      recs.push({
        category: 'activity',
        priority: 'high',
        title: 'Adherence Declining',
        description: 'Your medication adherence has decreased over the past two weeks.',
        actionableTip: 'Review your routine and consider setting additional reminders.',
        expectedImpact: 'Could prevent further decline in adherence',
      });
    }
  }

  if (recentAdherence < 70) {
    recs.push({
      category: 'activity',
      priority: 'high',
      title: 'Boost Your Medication Routine',
      description: 'Your recent adherence is below 70%. Small changes can help.',
      actionableTip: 'Link taking medications to an existing daily habit like brushing teeth.',
      expectedImpact: 'Aim for 80%+ for better health outcomes',
    });
  } else if (recentAdherence > 90) {
    recs.push({
      category: 'activity',
      priority: 'low',
      title: 'Keep Up the Great Work!',
      description: 'Your adherence is excellent at over 90%.',
      actionableTip: 'Your consistency is making a real difference in your health.',
      expectedImpact: 'Maintain your current success',
    });
  }

  return recs;
}

async function analyzeStressIndicators(
  userId: string
): Promise<LifestyleRecommendation[]> {
  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

  // Check for stress-related symptoms
  const symptoms = await Symptom.find({
    user: userId,
    recorded_at: { $gte: thirtyDaysAgo },
  })
    .sort({ recorded_at: -1 })
    .limit(20)
    .lean();

  const stressKeywords = ['headache', 'anxiety', 'tension', 'fatigue', 'insomnia', 'nervous'];
  const stressSymptoms = symptoms.filter((s) =>
    stressKeywords.some((kw) =>
      s.symptom_name?.toLowerCase().includes(kw)
    )
  );

  const recs: LifestyleRecommendation[] = [];

  if (stressSymptoms.length >= 3) {
    recs.push({
      category: 'stress',
      priority: 'medium',
      title: 'Monitor Stress-Related Symptoms',
      description: `You've reported ${stressSymptoms.length} stress-related symptoms recently.`,
      actionableTip: 'Practice deep breathing exercises and maintain consistent sleep hours.',
      expectedImpact: 'May reduce stress symptom frequency',
    });
  }

  return recs;
}

// ============================================
// Risk Score Calculator
// ============================================

interface RiskFactor {
  factor: string;
  score: number;
  trend: 'improving' | 'stable' | 'declining';
}

interface RiskAssessmentResult {
  overallScore: number;
  riskLevel: 'low' | 'medium' | 'high';
  factors: RiskFactor[];
  trend: 'improving' | 'stable' | 'declining';
}

export async function calculateRiskAssessment(
  userId: string
): Promise<RiskAssessmentResult> {
  await dbConnect();

  const factors: RiskFactor[] = [];

  // 1. Adherence Risk
  const ninetyDaysAgo = new Date(Date.now() - 90 * 24 * 60 * 60 * 1000);

  const adherenceStats = await Compliance.aggregate([
    {
      $match: {
        user: new Types.ObjectId(userId),
        scheduled_time: { $gte: ninetyDaysAgo },
      },
    },
    {
      $group: {
        _id: null,
        total: { $sum: 1 },
        taken: { $sum: { $cond: ['$taken', 1, 0] } },
      },
    },
  ]);

  const adherenceScore = adherenceStats[0]?.total > 0
    ? (adherenceStats[0].taken / adherenceStats[0].total) * 100
    : 50;

  factors.push({
    factor: 'Medication Adherence',
    score: adherenceScore,
    trend: 'stable',
  });

  // 2. Side Effect Risk
  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

  const symptoms = await Symptom.find({
    user: userId,
    recorded_at: { $gte: thirtyDaysAgo },
  }).lean();

  const highSeveritySymptoms = symptoms.filter((s) => s.severity >= 7);
  const sideEffectRisk = symptoms.length > 0
    ? Math.min(100, (highSeveritySymptoms.length / symptoms.length) * 100)
    : 0;

  factors.push({
    factor: 'Side Effect Risk',
    score: 100 - sideEffectRisk,
    trend: 'stable',
  });

  // 3. Health Metric Risk
  const latestMetrics = await HealthMetric.findOne({ user: userId })
    .sort({ recorded_at: -1 })
    .lean();

  let healthScore = 100;
  if (latestMetrics) {
    if (latestMetrics.heart_rate && latestMetrics.heart_rate > 100) healthScore -= 10;
    if (latestMetrics.heart_rate && latestMetrics.heart_rate < 60) healthScore -= 5;
  }

  factors.push({
    factor: 'Health Metrics',
    score: healthScore,
    trend: 'stable',
  });

  // Calculate overall score (weighted average)
  const weights = { adherence: 0.5, sideEffects: 0.3, health: 0.2 };
  const overallScore =
    factors[0].score * weights.adherence +
    factors[1].score * weights.sideEffects +
    factors[2].score * weights.health;

  // Determine risk level
  let riskLevel: 'low' | 'medium' | 'high';
  if (overallScore >= 75) riskLevel = 'low';
  else if (overallScore >= 50) riskLevel = 'medium';
  else riskLevel = 'high';

  const trend: 'improving' | 'stable' | 'declining' = 'stable';

  return {
    overallScore: Math.round(overallScore),
    riskLevel,
    factors,
    trend,
  };
}

// ============================================
// Main Recommendation Generator
// ============================================

export interface PersonalizedRecommendations {
  userId: string;
  generatedAt: string;
  timingRecommendations: TimingRecommendation[];
  lifestyleRecommendations: LifestyleRecommendation[];
  riskResult: RiskAssessmentResult;
  mlInsights: Array<{
    type: 'success' | 'warning' | 'info';
    title: string;
    message: string;
  }>;
}

export async function generateAllRecommendations(
  userId: string
): Promise<PersonalizedRecommendations> {
  await dbConnect();

  // Get all medications
  const medications = await Medication.find({ user: userId }).lean();

  // Generate timing recommendations for each medication
  const timingPromises = medications.map((med) =>
    optimizeMedicationTiming(userId, med._id.toString())
  );
  const timingResults = await Promise.all(timingPromises);
  const timingRecommendations = timingResults.filter((r): r is TimingRecommendation => r !== null);

  // Generate lifestyle recommendations
  const lifestyleRecommendations = await generateLifestyleRecommendations(userId);

  // Calculate risk assessment
  const riskResult = await calculateRiskAssessment(userId);

  // Generate insights
  const mlInsights: PersonalizedRecommendations['mlInsights'] = [];

  if (riskResult.overallScore >= 80) {
    mlInsights.push({
      type: 'success',
      title: 'Excellent Health Status',
      message: 'Your overall health metrics are looking great! Keep maintaining your current routine.',
    });
  } else if (riskResult.overallScore < 50) {
    mlInsights.push({
      type: 'warning',
      title: 'Attention Needed',
      message: 'Your health metrics indicate some areas need attention. Review the recommendations below.',
    });
  }

  // Timing insights
  const significantImprovements = timingRecommendations.filter(
    (t) => t.confidence > 50 && t.currentSchedule !== t.suggestedSchedule
  );
  if (significantImprovements.length > 0) {
    mlInsights.push({
      type: 'info',
      title: 'Timing Optimization Available',
      message: `${significantImprovements.length} medication(s) could have better adherence with adjusted timing.`,
    });
  }

  return {
    userId,
    generatedAt: new Date().toISOString(),
    timingRecommendations,
    lifestyleRecommendations,
    riskResult,
    mlInsights,
  };
}
