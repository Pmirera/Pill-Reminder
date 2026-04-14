import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { DoctorReport } from '@/backend/lib/doctorReport';

export async function GET(_req: NextRequest) {
  try {
    const currentUser = await getCurrentUser();

    if (!currentUser || (currentUser.role !== 'physician' && currentUser.role !== 'admin')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const physicianId = (currentUser as any).userId || (currentUser as any)._id;
    if (!physicianId) {
      return NextResponse.json({ error: 'Physician ID not found' }, { status: 500 });
    }

    const reports = await DoctorReport.find({
      physician: physicianId,
      status: 'submitted',
    })
      .sort({ created_at: -1 })
      .limit(50)
      .populate('patient', 'name email')
      .populate('doctor', 'name email')
      .lean();

    return NextResponse.json({ reports });
  } catch (error) {
    console.error('Error fetching doctor reports for physician:', error);
    return NextResponse.json({ error: 'Failed to fetch reports' }, { status: 500 });
  }
}

