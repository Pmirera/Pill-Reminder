import { NextRequest, NextResponse } from 'next/server';
import { generateAllRecommendations } from '@/backend/lib/ml-recommendations';
import dbConnect from '@/backend/lib/mongodb';
import * as jose from 'jose';

const JWT_SECRET = process.env.JWT_SECRET || 'your-32-characters-jwt-secret-goes-here';

// User roles
export type UserRole = 'patient' | 'physician' | 'admin';

// Auth response with user info
interface AuthResult {
  userId: string;
  role: UserRole;
  email: string;
}

// Verify JWT token and get user info
async function verifyAuth(request: NextRequest): Promise<AuthResult | null> {
  try {
    const token = request.cookies.get('token')?.value || 
                  request.headers.get('Authorization')?.replace('Bearer ', '');

    if (!token) {
      return null;
    }

    const secret = new TextEncoder().encode(JWT_SECRET);
    const { payload } = await jose.jwtVerify(token, secret);

    return {
      userId: (payload.id || payload.userId) as string,
      role: (payload.role as UserRole) || 'patient',
      email: (payload.email as string) || '',
    };
  } catch (error) {
    console.error('Auth verification failed:', error);
    return null;
  }
}

// Check if user can access another user's data
function canAccessData(requestor: AuthResult, targetUserId: string): boolean {
  // Users can always access their own data
  if (requestor.userId === targetUserId) {
    return true;
  }

  // Physicians can access their patients' data
  if (requestor.role === 'physician') {
    // In a real app, you'd check if the patient belongs to this physician
    return true;
  }

  // Admins can access all data
  if (requestor.role === 'admin') {
    return true;
  }

  return false;
}

// Role-based access control middleware
async function checkPermission(
  request: NextRequest,
  targetUserId: string
): Promise<{ allowed: boolean; user?: AuthResult; error?: string }> {
  const user = await verifyAuth(request);

  if (!user) {
    return { allowed: false, error: 'Authentication required' };
  }

  if (!canAccessData(user, targetUserId)) {
    return { allowed: false, error: 'Access denied' };
  }

  return { allowed: true, user };
}

export async function POST(request: NextRequest) {
  try {
    await dbConnect();

    const body = await request.json();
    const { userId } = body;

    if (!userId) {
      return NextResponse.json(
        { error: 'User ID is required' },
        { status: 400 }
      );
    }

    // Check authentication and authorization
    const permission = await checkPermission(request, userId);

    if (!permission.allowed) {
      return NextResponse.json(
        { error: permission.error || 'Access denied' },
        { status: 403 }
      );
    }

    const requestingUser = permission.user!;

    // Log access for audit
    console.log(`[ML Recommendations] User ${requestingUser.userId} (${requestingUser.role}) accessed recommendations for user ${userId}`);

    const recommendations = await generateAllRecommendations(userId);

    return NextResponse.json({
      success: true,
      recommendations,
      accessedBy: requestingUser.role,
    });
  } catch (error: any) {
    console.error('Error in ML recommendations API:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to generate recommendations' },
      { status: 500 }
    );
  }
}

// GET endpoint to check ML eligibility
export async function GET(request: NextRequest) {
  try {
    const user = await verifyAuth(request);

    if (!user) {
      return NextResponse.json(
        { authenticated: false, message: 'Authentication required' },
        { status: 401 }
      );
    }

    return NextResponse.json({
      authenticated: true,
      userId: user.userId,
      role: user.role,
      mlAccess: true,
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: 'Failed to verify authentication' },
      { status: 500 }
    );
  }
}
