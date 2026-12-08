import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import {
  assignPhysicianToPatient,
  unassignPhysicianFromPatient,
  assignDoctorToPatient,
  unassignDoctorFromPatient,
  getUserByEmail,
  getPatientsByPhysician,
  getPatientsByDoctor,
  getPhysicians,
  getDoctors,
  getUsersByRole,
} from '@/lib/db';

// GET: Get all unassigned patients and all physicians/doctors
export async function GET() {
  try {
    const currentUser = await getCurrentUser();

    if (!currentUser || currentUser.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const physicians = await getPhysicians();
    const doctors = await getDoctors();
    const patients = await getUsersByRole('patient');

    const assignmentMap: Record<string, string[]> = {};
    for (const physician of physicians) {
      if (physician._id) {
        const physicianPatients = await getPatientsByPhysician(physician._id.toString());
        assignmentMap[physician._id.toString()] = physicianPatients.map((p) => p._id?.toString() || '');
      }
    }

    const doctorAssignmentMap: Record<string, string[]> = {};
    for (const doctor of doctors) {
      if (doctor._id) {
        const doctorPatients = await getPatientsByDoctor(doctor._id.toString());
        doctorAssignmentMap[doctor._id.toString()] = doctorPatients.map((p) => p._id?.toString() || '');
      }
    }

    return NextResponse.json({ physicians, doctors, patients, assignmentMap, doctorAssignmentMap });
  } catch (error) {
    console.error('Error fetching assignment data:', error);
    return NextResponse.json({ error: 'Failed to fetch assignment data' }, { status: 500 });
  }
}

// POST: Assign a patient to a physician or doctor
export async function POST(request: NextRequest) {
  try {
    const currentUser = await getCurrentUser();

    if (!currentUser || currentUser.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { patientEmail, physicianId, doctorId, action } = await request.json();

    if (!patientEmail) {
      return NextResponse.json({ error: 'Patient email is required' }, { status: 400 });
    }

    const patient = await getUserByEmail(patientEmail);
    if (!patient) {
      return NextResponse.json({ error: 'Patient not found' }, { status: 404 });
    }

    if (patient.role !== 'patient') {
      return NextResponse.json({ error: 'User is not a patient' }, { status: 400 });
    }

    if (action === 'remove') {
      if (!physicianId) {
        return NextResponse.json({ error: 'Physician ID is required' }, { status: 400 });
      }
      await unassignPhysicianFromPatient(patient._id.toString());
    } else if (action === 'remove-doctor') {
      await unassignDoctorFromPatient(patient._id.toString());
    } else if (action === 'assign-doctor') {
      if (!doctorId) {
        return NextResponse.json({ error: 'Doctor ID is required' }, { status: 400 });
      }
      await assignDoctorToPatient(patient._id.toString(), doctorId);
    } else {
      if (!physicianId) {
        return NextResponse.json({ error: 'Physician ID is required' }, { status: 400 });
      }
      await assignPhysicianToPatient(patient._id.toString(), physicianId);
    }

    const message =
      action === 'remove'
        ? 'Patient unassigned from physician'
        : action === 'remove-doctor'
          ? 'Patient unassigned from doctor'
          : action === 'assign-doctor'
            ? 'Patient assigned to doctor successfully'
            : 'Patient assigned to physician successfully';

    return NextResponse.json({ success: true, message });
  } catch (error) {
    console.error('Error assigning patient:', error);
    return NextResponse.json({ error: 'Failed to assign patient' }, { status: 500 });
  }
}
