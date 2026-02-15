import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { generateInsightsReport } from '@/lib/ml';

// Non-AI analytics insights endpoint used by /api/insights
export async function GET() {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const report = await generateInsightsReport(user.userId);
    return NextResponse.json(report);
  } catch (error) {
    console.error('Error generating insights:', error);
    return NextResponse.json({ error: 'Failed to generate insights' }, { status: 500 });
  }
}