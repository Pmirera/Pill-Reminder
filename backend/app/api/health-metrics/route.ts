import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '../../lib/auth';
import { recordHealthMetric, getHealthMetrics } from '../../lib/db';

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const metrics = await getHealthMetrics(user.userId);
    return NextResponse.json(metrics);
  } catch (error) {
    console.error('Error fetching health metrics:', error);
    return NextResponse.json({ error: 'Failed to fetch health metrics' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { metric_type, value, value_secondary, unit, notes } = await request.json();

    if (!metric_type || typeof value !== 'number') {
      return NextResponse.json({ error: 'metric_type and value are required' }, { status: 400 });
    }

    const metric = await recordHealthMetric(user.userId, metric_type, value, value_secondary, unit, notes);
    return NextResponse.json(metric, { status: 201 });
  } catch (error) {
    console.error('Error recording health metric:', error);
    return NextResponse.json({ error: 'Failed to record health metric' }, { status: 500 });
  }
}
