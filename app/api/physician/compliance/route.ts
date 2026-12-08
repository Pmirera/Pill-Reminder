import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { getPatientsAdherenceDashboard } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    if (user.role !== 'physician' && user.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }
    if (typeof user.userId !== 'string') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const timezone = new URL(request.url).searchParams.get('timezone') || 'UTC';
    const patients = await getPatientsAdherenceDashboard(user.userId, timezone);
    return NextResponse.json({ patients });
  } catch (error) {
    console.error('Error fetching patient adherence:', error);
    if (error instanceof Error && error.message === 'Invalid time zone') {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    return NextResponse.json({ error: 'Failed to fetch patient adherence' }, { status: 500 });
  }
}
