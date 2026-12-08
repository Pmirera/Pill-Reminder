import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '../../lib/auth';
import { recordSymptom } from '../../lib/db';

export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { medicationId, description, severity } = await request.json();

    if (!description || severity === undefined) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const symptom = await recordSymptom(user.userId, medicationId, description, severity);
    return NextResponse.json(symptom, { status: 201 });
  } catch (error) {
    console.error('Error recording symptom:', error);
    return NextResponse.json({ error: 'Failed to record symptom' }, { status: 500 });
  }
}
