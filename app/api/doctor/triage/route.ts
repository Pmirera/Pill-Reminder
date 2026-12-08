import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { User, TriageRecord } from '@/lib/models';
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

    const assignedPatientIds = await User.find({
      role: 'patient',
      assigned_doctor: doctorId,
    }).distinct('_id');

    const unassignedDoctorPatientIds = await User.find({
      role: 'patient',
      $or: [{ assigned_doctor: null }, { assigned_doctor: { $exists: false } }],
    }).distinct('_id');

    const triageRecords = await TriageRecord.find({
      $or: [
        { doctor: doctorId },
        { patient: { $in: assignedPatientIds } },
        { patient: { $in: unassignedDoctorPatientIds }, status: 'pending' },
      ],
    })
      .populate('patient', 'name email')
      .populate('nurse', 'name email')
      .lean();

    const urgencyRank: Record<string, number> = { critical: 3, high: 2, moderate: 1, low: 0 };
    triageRecords.sort((a, b) =>
      (urgencyRank[b.urgency || 'low'] || 0) - (urgencyRank[a.urgency || 'low'] || 0) ||
      new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime()
    );

    return NextResponse.json({ triageRecords });
  } catch (error) {
    console.error('Error fetching doctor triage records:', error);
    return NextResponse.json({ error: 'Failed to fetch triage records' }, { status: 500 });
  }
}
