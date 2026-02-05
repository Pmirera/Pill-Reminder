import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { checkDrugInteractions } from '@/lib/ml';

export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const medication = searchParams.get('medication');

    if (!medication) {
      return NextResponse.json({ error: 'Medication parameter is required' }, { status: 400 });
    }

    const interactions = await checkDrugInteractions(medication);
    return NextResponse.json(interactions);
  } catch (error) {
    console.error('Error fetching drug interactions:', error);
    return NextResponse.json({ error: 'Failed to fetch drug interactions' }, { status: 500 });
  }
}
