import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { User, Prescription } from '@/lib/models';

export async function GET() {
  try {
    const currentUser = await getCurrentUser();
    
    if (!currentUser || currentUser.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const [totalPatients, totalPhysicians, totalPrescriptions, activePrescriptions] = await Promise.all([
      User.countDocuments({ role: 'patient' }),
      User.countDocuments({ role: 'physician' }),
      Prescription.countDocuments(),
      Prescription.countDocuments({ is_active: true }),
    ]);
    
    return NextResponse.json({
      totalPatients,
      totalPhysicians,
      totalPrescriptions,
      activePrescriptions,
    });
  } catch (error) {
    console.error('Error fetching stats:', error);
    return NextResponse.json({ error: 'Failed to fetch stats' }, { status: 500 });
  }
}
