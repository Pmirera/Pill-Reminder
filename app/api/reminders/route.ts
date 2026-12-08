import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { createReminder, getReminders } from '@/lib/db';

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    if (typeof user.userId !== 'string') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const reminders = await getReminders(user.userId);
    return NextResponse.json({ reminders });
  } catch (error) {
    console.error('Error fetching reminders:', error);
    return NextResponse.json({ error: 'Failed to fetch reminders' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      console.log('User not authenticated');
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    if (typeof user.userId !== 'string') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { medicationId, time, daysOfWeek, timezone } = await request.json();
    console.log('Creating reminder:', { medicationId, time, daysOfWeek, userId: user.userId });

    if (
      typeof medicationId !== 'string' ||
      typeof time !== 'string' ||
      !/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(time) ||
      typeof daysOfWeek !== 'string' ||
      !daysOfWeek.trim()
    ) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const days = daysOfWeek.split(',').map(Number);
    if (!days.length || days.some((day) => !Number.isInteger(day) || day < 0 || day > 6) || new Set(days).size !== days.length) {
      return NextResponse.json({ error: 'daysOfWeek must contain unique weekday values from 0 to 6' }, { status: 400 });
    }

    const reminder = await createReminder(user.userId, medicationId, time, daysOfWeek, timezone || 'UTC');
    console.log('Reminder created successfully:', reminder);
    return NextResponse.json(reminder, { status: 201 });
  } catch (error) {
    console.error('Error creating reminder:', error);
    if (error instanceof Error && ['Invalid medication ID', 'Invalid time zone', 'Medication or active prescription not found'].includes(error.message)) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    return NextResponse.json({ error: 'Failed to create reminder', details: error instanceof Error ? error.message : String(error) }, { status: 500 });
  }
}
