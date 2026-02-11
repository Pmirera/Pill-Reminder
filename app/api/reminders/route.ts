import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { createReminder } from '@/lib/db';

export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      console.log('User not authenticated');
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { medicationId, time, daysOfWeek } = await request.json();
    console.log('Creating reminder:', { medicationId, time, daysOfWeek, userId: user.userId });

    if (!medicationId || !time || !daysOfWeek) {
      console.log('Missing required fields:', { medicationId, time, daysOfWeek });
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const reminder = await createReminder(user.userId, medicationId, time, daysOfWeek);
    console.log('Reminder created successfully:', reminder);
    return NextResponse.json(reminder, { status: 201 });
  } catch (error) {
    console.error('Error creating reminder:', error);
    return NextResponse.json({ error: 'Failed to create reminder', details: error instanceof Error ? error.message : String(error) }, { status: 500 });
  }
}
