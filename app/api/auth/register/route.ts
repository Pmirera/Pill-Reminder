import { NextRequest, NextResponse } from 'next/server';
import { createUser, getUserByEmail } from '@/lib/db';
import { hashPassword, setAuthCookie, createToken } from '@/lib/auth';
import { UserRole } from '@/lib/models';

export async function POST(request: NextRequest) {
  try {
    const { email, password, name, role } = await request.json() as { email: string; password: string; name: string; role?: UserRole };

    if (!email || !password || !name) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // Validate role
    const validRoles: UserRole[] = ['patient', 'doctor', 'physician', 'nurse', 'admin'];
    const userRole: UserRole = validRoles.includes(role as UserRole) ? (role as UserRole) : 'patient';

    // Check if user exists
    const existingUser = await getUserByEmail(email);
    if (existingUser) {
      return NextResponse.json({ error: 'User already exists' }, { status: 409 });
    }

    // Hash password and create user
    const passwordHash = await hashPassword(password);
    const user = await createUser(email, passwordHash, name, userRole);

    // Create auth token with role
    const token = await createToken(user._id.toString(), user.email, userRole);
    await setAuthCookie(token);

    return NextResponse.json(
      { user: { id: user.id, email: user.email, name: user.name, role: user.role } },
      { status: 201 }
    );
  } catch (error) {
    console.error('Registration error:', error);
    return NextResponse.json({ error: 'Registration failed' }, { status: 500 });
  }
}
