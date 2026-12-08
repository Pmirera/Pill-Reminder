import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { User } from '@/lib/models';
import dbConnect from '@/backend/lib/mongodb';

export async function GET(_req: NextRequest) {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser || currentUser.role !== 'nurse') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await dbConnect();

    const patients = await User.find({ role: 'patient' })
      .select('name email phone assigned_doctor assigned_physician')
      .populate('assigned_doctor', 'name email')
      .populate('assigned_physician', 'name email')
      .lean();

    return NextResponse.json({ patients });
  } catch (error) {
    console.error('Error fetching nurse patients:', error);
    return NextResponse.json({ error: 'Failed to fetch patients' }, { status: 500 });
  }
}
