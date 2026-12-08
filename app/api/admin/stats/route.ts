import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { User, Prescription, TriageRecord } from '@/lib/models';

export async function GET() {
  try {
    const currentUser = await getCurrentUser();
    
    if (!currentUser || currentUser.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const [
      totalPatients,
      totalPhysicians,
      totalDoctors,
      totalNurses,
      totalPrescriptions,
      activePrescriptions,
      totalTriage,
      pendingTriage,
    ] = await Promise.all([
      User.countDocuments({ role: 'patient' }),
      User.countDocuments({ role: 'physician' }),
      User.countDocuments({ role: 'doctor' }),
      User.countDocuments({ role: 'nurse' }),
      Prescription.countDocuments(),
      Prescription.countDocuments({ is_active: true }),
      TriageRecord.countDocuments(),
      TriageRecord.countDocuments({ status: 'pending' }),
    ]);
    
    return NextResponse.json({
      totalPatients,
      totalPhysicians,
      totalDoctors,
      totalNurses,
      totalPrescriptions,
      activePrescriptions,
      totalTriage,
      pendingTriage,
    });
  } catch (error) {
    console.error('Error fetching stats:', error);
    return NextResponse.json({ error: 'Failed to fetch stats' }, { status: 500 });
  }
}
