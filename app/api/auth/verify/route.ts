import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { getUserByEmail } from '@/lib/db';

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ authenticated: false }, { status: 401 });
    }

    let name = (user as { name?: string }).name;
    if (!name && user.email) {
      const dbUser = await getUserByEmail(String(user.email));
      name = dbUser?.name;
    }

    return NextResponse.json({ 
      authenticated: true, 
      user: { userId: user.userId, email: user.email, role: user.role, name: name || null } 
    });
  } catch (error) {
    console.error('Auth verification error:', error);
    return NextResponse.json({ authenticated: false }, { status: 401 });
  }
}
