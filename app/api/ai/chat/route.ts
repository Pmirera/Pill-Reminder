import { NextRequest, NextResponse } from 'next/server';

// Simple function to call Groq API directly
async function callGroqAPI(messages: any[]) {
  const apiKey = process.env.GROQ_API_KEY;
  
  if (!apiKey) {
    throw new Error('MISSING_API_KEY:GROQ_API_KEY is not configured in .env.local');
  }

  const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'llama-3.3-70b-versatile',
      messages,
      temperature: 0.7,
      max_tokens: 1024,
    }),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(`GROQ_API_ERROR:${errorData.error?.message || response.statusText}`);
  }

  const data = await response.json();
  return data;
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { message, context } = body || {};

    if (!message || typeof message !== 'string') {
      return NextResponse.json(
        { success: false, error: 'Message is required' },
        { status: 400 },
      );
    }

    const systemPrompt = `You are a helpful healthcare AI assistant. You can provide general health information, medication reminders, wellness tips, and answer health-related questions. Always encourage users to consult healthcare professionals for medical advice.`;

    const messages = [
      { role: 'system', content: systemPrompt },
    ];

    if (context) {
      messages.push({ role: 'user', content: `Context: ${JSON.stringify(context)}` });
    }

    messages.push({ role: 'user', content: message });

    const data = await callGroqAPI(messages);

    return NextResponse.json({
      success: true,
      response: data.choices[0]?.message?.content || 'No response generated',
    });
  } catch (error: any) {
    console.error('Error in AI chat API:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: error.message || 'Failed to get AI response',
      },
      { status: 500 }
    );
  }
}
