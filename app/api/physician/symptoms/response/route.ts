import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import mongoose from 'mongoose';

export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser() as { userId?: string; role?: string; name?: string; email?: string } | null;
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Only physicians and admins can respond to symptoms
    if (user.role !== 'physician' && user.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const { symptomId, response } = await request.json();

    if (!symptomId || !response) {
      return NextResponse.json({ error: 'Symptom ID and response are required' }, { status: 400 });
    }

    // Connect to the database
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/pill_reminder');

    // Import the Symptom model
    const { Symptom } = await import('@/lib/models');
    
    // Update the symptom with physician's response
    console.log('Adding response to symptom:', symptomId, 'response:', response);
    const symptom = await Symptom.findByIdAndUpdate(
      symptomId,
      {
        physician_response: response,
        responded_by: new mongoose.Types.ObjectId(user.userId),
        responded_by_name: (user.name || user.email || 'Physician') as string,
        responded_at: new Date()
      },
      { new: true }
    );
    console.log('Updated symptom:', symptom);

    if (!symptom) {
      return NextResponse.json({ error: 'Symptom not found' }, { status: 404 });
    }

    return NextResponse.json({ 
      message: 'Response added successfully',
      symptom 
    });
  } catch (error) {
    console.error('Error adding physician response:', error);
    return NextResponse.json({ error: 'Failed to add response' }, { status: 500 });
  }
}
