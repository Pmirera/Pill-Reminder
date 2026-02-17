import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { recordSymptom, getPatientSymptoms } from '@/lib/db';
import mongoose from 'mongoose';

export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser() as { userId?: string } | null;
    if (!user || !user.userId) {
      console.log('Unauthorized in GET /api/symptoms');
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const userId: string = user.userId;
    console.log('Fetching symptoms for user:', userId);
    const { searchParams } = new URL(request.url);
    const days = parseInt(searchParams.get('days') || '30');

    const symptoms = await getPatientSymptoms(userId, days);
    console.log('Found symptoms:', symptoms.length);
    return NextResponse.json(symptoms);
  } catch (error) {
    console.error('Error fetching symptoms:', error);
    return NextResponse.json({ error: 'Failed to fetch symptoms' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser() as { userId?: string } | null;
    if (!user || !user.userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const userId: string = user.userId;
    const { medicationId, description, severity } = await request.json();

    if (!description || severity === undefined) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // Only include medication if medicationId is provided and valid
    const medication = medicationId ? new mongoose.Types.ObjectId(medicationId) : undefined;
    
    console.log('Recording symptom for user:', userId, 'description:', description);
    const symptom = await recordSymptom(userId, medication, description, severity);
    console.log('Symptom recorded:', symptom._id);
    return NextResponse.json(symptom, { status: 201 });
  } catch (error) {
    console.error('Error recording symptom:', error);
    return NextResponse.json({ error: 'Failed to record symptom' }, { status: 500 });
  }
}
