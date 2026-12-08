import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const { email } = await request.json();

    if (!email) {
      return NextResponse.json(
        { error: 'Email is required' },
        { status: 400 }
      );
    }

    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { error: 'Invalid email format' },
        { status: 400 }
      );
    }

    // In a production application, you would:
    // 1. Check if the email exists in your database
    // 2. Generate a unique reset token
    // 3. Store the token with an expiration time
    // 4. Send an email with the reset link

    // For now, we'll return a success response
    // The frontend will show a "check your email" message

    return NextResponse.json(
      { 
        message: 'Password reset instructions sent to your email',
        // In development, you might want to include the reset link
        // For security, this should only be done in development mode
        devNote: process.env.NODE_ENV === 'development' ? 'Reset link would be sent to email' : undefined
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Forgot password error:', error);
    return NextResponse.json(
      { error: 'Failed to process request' },
      { status: 500 }
    );
  }
}
