import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { User } from '@/lib/models';
import { DoctorReport } from '@/backend/lib/doctorReport';

export async function POST(request: NextRequest) {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser || currentUser.role !== 'doctor') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { patientId, chiefComplaint, history, examFindings, assessment, plan } = await request.json();

    if (!patientId || !chiefComplaint || !assessment) {
      return NextResponse.json(
        { error: 'patientId, chiefComplaint, and assessment are required' },
        { status: 400 },
      );
    }

    const patient = await User.findOne({ _id: patientId, role: 'patient' }).select(
      'assigned_physician',
    );
    if (!patient) {
      return NextResponse.json({ error: 'Patient not found' }, { status: 404 });
    }

    // `getCurrentUser` typically returns a shape with `userId`, not `_id`.
    // Use whichever is available so the `doctor` field is never undefined.
    const doctorId = (currentUser as any)._id || (currentUser as any).userId;
    if (!doctorId) {
      return NextResponse.json({ error: 'Doctor ID not found on current user' }, { status: 500 });
    }

    const report = await DoctorReport.create({
      patient: patientId,
      doctor: doctorId,
      physician: patient.assigned_physician,
      chiefComplaint,
      history,
      examFindings,
      assessment,
      plan,
    });

    return NextResponse.json({ success: true, report });
  } catch (error) {
    console.error('Error creating doctor report:', error);
    return NextResponse.json({ error: 'Failed to create report' }, { status: 500 });
  }
}

