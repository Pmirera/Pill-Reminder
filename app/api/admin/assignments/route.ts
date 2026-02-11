import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { 
  assignPhysicianToPatient, 
  unassignPhysicianFromPatient,
  getUserByEmail, 
  getPatientsByPhysician, 
  getPhysicians, 
  getUsersByRole 
} from '@/lib/db';

// GET: Get all unassigned patients and all physicians
export async function GET() {
  try {
    const currentUser = await getCurrentUser();
    
    if (!currentUser || currentUser.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get all physicians
    const physicians = await getPhysicians();
    
    // Get all patients (unassigned or assigned)
    const patients = await getUsersByRole('patient');

    // Get patients by physician for the assignment map
    const assignmentMap: Record<string, string[]> = {};
    for (const physician of physicians) {
      if (physician._id) {
        const physicianPatients = await getPatientsByPhysician(physician._id.toString());
        assignmentMap[physician._id.toString()] = physicianPatients.map(p => p._id?.toString() || '');
      }
    }

    return NextResponse.json({ physicians, patients, assignmentMap });
  } catch (error) {
    console.error('Error fetching assignment data:', error);
    return NextResponse.json({ error: 'Failed to fetch assignment data' }, { status: 500 });
  }
}

// POST: Assign a patient to a physician
export async function POST(request: NextRequest) {
  try {
    const currentUser = await getCurrentUser();
    
    if (!currentUser || currentUser.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { patientEmail, physicianId, action } = await request.json();

    if (!patientEmail || !physicianId) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // Find patient by email
    const patient = await getUserByEmail(patientEmail);
    if (!patient) {
      return NextResponse.json({ error: 'Patient not found' }, { status: 404 });
    }

    if (patient.role !== 'patient') {
      return NextResponse.json({ error: 'User is not a patient' }, { status: 400 });
    }

    if (action === 'remove') {
      // Remove physician assignment
      await unassignPhysicianFromPatient(patient._id.toString());
    } else {
      // Assign physician to patient
      await assignPhysicianToPatient(patient._id.toString(), physicianId);
    }

    return NextResponse.json({ success: true, message: action === 'remove' ? 'Patient unassigned' : 'Patient assigned successfully' });
  } catch (error) {
    console.error('Error assigning patient:', error);
    return NextResponse.json({ error: 'Failed to assign patient' }, { status: 500 });
  }
}
