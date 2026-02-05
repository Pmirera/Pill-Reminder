import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { createReminder } from '@/lib/db';

export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { medicationId, time, daysOfWeek } = await request.json();

    if (!medicationId || !time || !daysOfWeek) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const reminder = await createReminder(user.userId, medicationId, time, daysOfWeek);
    return NextResponse.json(reminder, { status: 201 });
  } catch (error) {
    console.error('Error creating reminder:', error);
    return NextResponse.json({ error: 'Failed to create reminder' }, { status: 500 });
  }
}
