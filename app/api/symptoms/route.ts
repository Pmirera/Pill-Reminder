import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { recordSymptom } from '@/lib/db';
import mongoose from 'mongoose';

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

    // Only include medication if medicationId is provided and valid
    const medication = medicationId ? new mongoose.Types.ObjectId(medicationId) : undefined;
    
    const symptom = await recordSymptom(user.userId, medication, description, severity);
    return NextResponse.json(symptom, { status: 201 });
  } catch (error) {
    console.error('Error recording symptom:', error);
    return NextResponse.json({ error: 'Failed to record symptom' }, { status: 500 });
  }
}
