import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { User } from '@/lib/models';
import { Types } from 'mongoose';

export async function GET(request: NextRequest) {
  try {
    const currentUser = await getCurrentUser();
    
    if (!currentUser || currentUser.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const email = searchParams.get('email');

    let query: any = {};
    if (email) {
      query.email = { $regex: email, $options: 'i' };
    }

    const users = await User.find(query).select('name email role is_active created_at').lean();
    
    return NextResponse.json({ users });
  } catch (error) {
    console.error('Error fetching users:', error);
    return NextResponse.json({ error: 'Failed to fetch users' }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const currentUser = await getCurrentUser();
    
    if (!currentUser || currentUser.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { userId } = body ?? {};

    if (!userId) {
      return NextResponse.json({ error: 'User ID is required' }, { status: 400 });
    }

    if (!Types.ObjectId.isValid(userId)) {
      return NextResponse.json({ error: 'Invalid user ID' }, { status: 400 });
    }

    const update: Record<string, any> = {};

    // Backwards-compatible: allow status toggle payload { userId, is_active }
    if (typeof body.is_active === 'boolean') {
      update.is_active = body.is_active;
    }

    // Edit user payload: { userId, name, email, role }
    if (typeof body.name === 'string') {
      update.name = body.name.trim();
    }

    if (typeof body.email === 'string') {
      update.email = body.email.trim().toLowerCase();
    }

    if (typeof body.role === 'string') {
      const role = body.role.trim().toLowerCase();
      const allowedRoles = new Set(['admin', 'doctor', 'physician', 'patient']);
      if (!allowedRoles.has(role)) {
        return NextResponse.json({ error: 'Invalid role' }, { status: 400 });
      }
      update.role = role;
    }

    if (Object.keys(update).length === 0) {
      return NextResponse.json({ error: 'No updates provided' }, { status: 400 });
    }

    // If changing email, enforce uniqueness.
    if (typeof update.email === 'string') {
      const existing = await User.findOne({
        email: update.email,
        _id: { $ne: new Types.ObjectId(userId) },
      })
        .select('_id')
        .lean();

      if (existing) {
        return NextResponse.json({ error: 'Email is already in use' }, { status: 409 });
      }
    }

    const user = await User.findByIdAndUpdate(
      userId,
      { $set: update },
      { new: true, runValidators: true }
    ).select('name email role is_active created_at');

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }
    
    return NextResponse.json({ user });
  } catch (error) {
    console.error('Error updating user:', error);
    return NextResponse.json({ error: 'Failed to update user' }, { status: 500 });
  }
}
