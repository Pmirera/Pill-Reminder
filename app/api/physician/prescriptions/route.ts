import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { createPrescription, getPrescriptionsByPhysician, getUserByEmail, assignPhysicianToPatient } from '@/lib/db';

export async function GET() {
  try {
    const currentUser = await getCurrentUser();
    
    if (!currentUser || (currentUser.role !== 'physician' && currentUser.role !== 'admin')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const prescriptions = await getPrescriptionsByPhysician(currentUser.userId);
    
    return NextResponse.json({ prescriptions });
  } catch (error) {
    console.error('Error fetching prescriptions:', error);
    return NextResponse.json({ error: 'Failed to fetch prescriptions' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const currentUser = await getCurrentUser();
    
    if (!currentUser || (currentUser.role !== 'physician' && currentUser.role !== 'admin')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { patientEmail, medicationName, dosage, frequency, instructions } = await request.json();

    if (!patientEmail || !medicationName || !dosage || !frequency) {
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

    // Create prescription
    const prescription = await createPrescription(
      patient._id.toString(),
      currentUser.userId,
      medicationName,
      dosage,
      frequency,
      instructions
    );

    // Assign physician to patient if not already assigned
    if (!patient.assigned_physician) {
      await assignPhysicianToPatient(patient._id.toString(), currentUser.userId);
    }

    return NextResponse.json({ prescription }, { status: 201 });
  } catch (error) {
    console.error('Error creating prescription:', error);
    return NextResponse.json({ error: 'Failed to create prescription' }, { status: 500 });
  }
}
