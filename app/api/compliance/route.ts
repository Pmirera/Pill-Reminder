import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { recordCompliance, getComplianceStats } from '@/lib/db';

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const stats = await getComplianceStats(user.userId);
    return NextResponse.json(stats);
  } catch (error) {
    console.error('Error fetching compliance stats:', error);
    return NextResponse.json({ error: 'Failed to fetch compliance stats' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { medicationId, taken, time } = await request.json();

    if (!medicationId || taken === undefined) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const compliance = await recordCompliance(
      user.userId,
      medicationId,
      taken,
      time || new Date().toISOString()
    );

    return NextResponse.json(compliance, { status: 201 });
  } catch (error) {
    console.error('Error recording compliance:', error);
    return NextResponse.json({ error: 'Failed to record compliance' }, { status: 500 });
  }
}
