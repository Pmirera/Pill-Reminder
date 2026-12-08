import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { recordCompliance, getAdherenceDashboard } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    if (typeof user.userId !== 'string') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const timezone = new URL(request.url).searchParams.get('timezone') || 'UTC';
    const stats = await getAdherenceDashboard(user.userId, timezone);
    return NextResponse.json(stats);
  } catch (error) {
    console.error('Error fetching compliance stats:', error);
    if (error instanceof Error && error.message === 'Invalid time zone') {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    return NextResponse.json({ error: 'Failed to fetch compliance stats' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    if (typeof user.userId !== 'string') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { medicationId, taken, time } = await request.json();

    if (!medicationId || typeof taken !== 'boolean') {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const scheduledTime = time || new Date().toISOString();
    if (typeof scheduledTime !== 'string' || Number.isNaN(new Date(scheduledTime).getTime())) {
      return NextResponse.json({ error: 'Invalid scheduled time' }, { status: 400 });
    }

    const compliance = await recordCompliance(user.userId, medicationId, taken, scheduledTime);

    return NextResponse.json(compliance, { status: 201 });
  } catch (error) {
    console.error('Error recording compliance:', error);
    if (error instanceof Error && (error.message === 'Invalid medication ID' || error.message === 'Medication not found')) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    return NextResponse.json({ error: 'Failed to record compliance' }, { status: 500 });
  }
}
