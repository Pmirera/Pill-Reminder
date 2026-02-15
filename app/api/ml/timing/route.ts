import { NextRequest, NextResponse } from 'next/server';
import { optimizeMedicationTiming } from '@/backend/lib/ml-recommendations';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { userId, medicationId } = body;

    if (!userId || !medicationId) {
      return NextResponse.json(
        { error: 'User ID and Medication ID are required' },
        { status: 400 }
      );
    }

    const timing = await optimizeMedicationTiming(userId, medicationId);

    if (!timing) {
      return NextResponse.json(
        { error: 'Medication not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      timing,
    });
  } catch (error: any) {
    console.error('Error in ML timing API:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to optimize timing' },
      { status: 500 }
    );
  }
}
