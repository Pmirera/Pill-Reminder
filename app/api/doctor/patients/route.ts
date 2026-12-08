import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { User } from '@/lib/models';
import dbConnect from '@/backend/lib/mongodb';

export async function GET(_req: NextRequest) {
  try {
    const currentUser = await getCurrentUser();

    if (!currentUser || currentUser.role !== 'doctor') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const doctorId = (currentUser as { userId?: string }).userId;
    if (!doctorId) {
      return NextResponse.json({ error: 'Doctor ID missing' }, { status: 500 });
    }

    await dbConnect();

    const patients = await User.find({
      role: 'patient',
      assigned_doctor: doctorId,
    })
      .select('name email phone assigned_physician')
      .populate('assigned_physician', 'name email')
      .lean();

    return NextResponse.json({ patients });
  } catch (error) {
    console.error('Error fetching doctor patients:', error);
    return NextResponse.json({ error: 'Failed to fetch patients' }, { status: 500 });
  }
}
