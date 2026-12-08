import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { getPatientsSymptoms } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Only physicians and admins can access this endpoint
    if (user.role !== 'physician' && user.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const days = parseInt(searchParams.get('days') || '30');

    const symptoms = await getPatientsSymptoms(user.userId, days);
    return NextResponse.json({ symptoms });
  } catch (error) {
    console.error('Error fetching patient symptoms:', error);
    return NextResponse.json({ error: 'Failed to fetch patient symptoms' }, { status: 500 });
  }
}
