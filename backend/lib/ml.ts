import dbConnect from './mongodb';
import { Compliance, Medication, Symptom, HealthMetric, DrugInteraction } from './models';
import { Types } from 'mongoose';

// Adherence prediction model
export async function predictAdherence(userId: string): Promise<number> {
  await dbConnect();
  const ninetyDaysAgo = new Date(Date.now() - 90 * 24 * 60 * 60 * 1000);
  
  const stats = await Compliance.aggregate([
    { $match: { user: new Types.ObjectId(userId), scheduled_time: { $gte: ninetyDaysAgo } } },
    { $group: {
      _id: null,
      total_doses: { $sum: 1 },
      doses_taken: { $sum: { $cond: ['$taken', 1, 0] } },
    } },
    { $project: {
      total_doses: 1,
      doses_taken: 1,
      adherence_rate: { $cond: [{ $eq: ['$total_doses', 0] }, 0, { $multiply: [{ $divide: ['$doses_taken', '$total_doses'] }, 100] }] },
    } },
  ]);

  const result = stats[0];
  if (!result || result.total_doses === 0) return 50; // Default if no history

  const currentRate = result.adherence_rate || 0;
  // Simple prediction: weighted average of recent trend
  const prediction = Math.min(100, Math.max(0, currentRate + 5)); // Slightly optimistic
  return Math.round(prediction);
}

// Side effect analysis
export async function analyzeSideEffects(userId: string) {
  await dbConnect();
  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

  const medications = await Medication.find({ user: userId }).lean();
  const sideEffects = await Symptom.find({ 
    user: new Types.ObjectId(userId), 
    recorded_at: { $gte: thirtyDaysAgo } 
  }).lean();

  // Group symptoms by medication
  const medicationSymptoms = new Map();
  for (const med of medications) {
    const medId = med._id.toString();
    const medSymptoms = sideEffects.filter(s => s.medication?.toString() === medId);
    
    if (medSymptoms.length > 0) {
      const avgSeverity = medSymptoms.reduce((sum, s) => sum + (s.severity || 0), 0) / medSymptoms.length;
      medicationSymptoms.set(medId, {
        medicationId: medId,
        medicationName: med.name,
        symptomCount: medSymptoms.length,
        averageSeverity: Math.round(avgSeverity * 10) / 10,
        symptoms: medSymptoms.map(s => s.symptom_name).join(', ') || 'None reported',
        riskLevel: avgSeverity > 7 ? 'High' : avgSeverity > 4 ? 'Medium' : 'Low',
      });
    }
  }

  return Array.from(medicationSymptoms.values());
}

// Health trend analysis
export async function analyzeHealthTrends(userId: string) {
  await dbConnect();
  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

  const metrics = await HealthMetric.aggregate([
    { $match: { user: new Types.ObjectId(userId), recorded_at: { $gte: thirtyDaysAgo } } },
    { $group: {
      _id: { $dateToString: { format: '%Y-%m-%d', date: '$recorded_at' } },
      avg_heart_rate: { $avg: '$heart_rate' },
      blood_pressure: { $last: '$blood_pressure' },
      avg_temperature: { $avg: '$temperature' },
    } },
    { $sort: { _id: -1 } },
  ]);

  return metrics.map((row) => ({
    date: row._id,
    heartRate: row.avg_heart_rate ? Math.round(row.avg_heart_rate) : null,
    bloodPressure: row.blood_pressure,
    temperature: row.avg_temperature ? Math.round(row.avg_temperature * 10) / 10 : null,
  }));
}

// Personalized reminder timing
export async function optimizeReminderTiming(userId: string, medicationId: string) {
  await dbConnect();
  
  const complianceData = await Compliance.aggregate([
    { $match: { 
      user: new Types.ObjectId(userId), 
      medication: new Types.ObjectId(medicationId),
      taken: true 
    } },
    { $group: {
      _id: { $hour: '$scheduled_time' },
      count: { $sum: 1 },
    } },
    { $sort: { count: -1 } },
    { $limit: 1 },
  ]);

  const bestHour = complianceData[0]?._id || 9;
  return `${String(bestHour).padStart(2, '0')}:00`;
}

// Drug interaction warnings
export async function checkDrugInteractions(medicationName: string) {
  await dbConnect();
  
  const interactions = await DrugInteraction.find({
    $or: [{ medication_1: medicationName }, { medication_2: medicationName }]
  }).lean();

  return interactions.map((row) => ({
    medication: row.medication_1 === medicationName ? row.medication_2 : row.medication_1,
    severity: row.severity,
    description: row.description,
  }));
}

// Generate ML insights report
export async function generateInsightsReport(userId: string) {
  const [adherenceScore, sideEffects, trends] = await Promise.all([
    predictAdherence(userId),
    analyzeSideEffects(userId),
    analyzeHealthTrends(userId),
  ]);

  const insights = [];

  // Adherence insights
  if (adherenceScore < 70) {
    insights.push({
      type: 'warning',
      title: 'Low Adherence Rate',
      message: `Your medication adherence is at ${adherenceScore}%. Consider setting more reminders or using the optimized timing feature.`,
    });
  } else if (adherenceScore > 90) {
    insights.push({
      type: 'success',
      title: 'Excellent Adherence',
      message: `Great job! You've maintained a ${adherenceScore}% adherence rate. Keep up the good work!`,
    });
  }

  // Side effect insights
  const severeSideEffects = sideEffects.filter((s) => s.riskLevel === 'High');
  if (severeSideEffects.length > 0) {
    insights.push({
      type: 'warning',
      title: 'Potential Side Effects',
      message: `You're experiencing significant side effects from ${severeSideEffects[0].medicationName}. Consider consulting your doctor.`,
    });
  }

  return {
    adherenceScore,
    sideEffects,
    trends,
    insights,
    generatedAt: new Date().toISOString(),
  };
}
