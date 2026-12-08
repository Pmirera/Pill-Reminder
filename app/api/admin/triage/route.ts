import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { TriageRecord } from '@/lib/models';
import dbConnect from '@/backend/lib/mongodb';

export async function GET() {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser || currentUser.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await dbConnect();

    const [triageRecords, pending, reviewed, total] = await Promise.all([
      TriageRecord.find()
        .populate('patient', 'name email')
        .populate('nurse', 'name email')
        .populate('doctor', 'name email')
        .lean(),
      TriageRecord.countDocuments({ status: 'pending' }),
      TriageRecord.countDocuments({ status: 'reviewed' }),
      TriageRecord.countDocuments(),
    ]);

    const urgencyRank: Record<string, number> = { critical: 3, high: 2, moderate: 1, low: 0 };
    triageRecords.sort((a, b) =>
      (urgencyRank[b.urgency || 'low'] || 0) - (urgencyRank[a.urgency || 'low'] || 0) ||
      new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime()
    );

    return NextResponse.json({
      triageRecords,
      summary: { total, pending, reviewed },
    });
  } catch (error) {
    console.error('Error fetching admin triage records:', error);
    return NextResponse.json({ error: 'Failed to fetch triage records' }, { status: 500 });
  }
}
