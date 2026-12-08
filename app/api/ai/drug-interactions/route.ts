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
      temperature: 0.3,
      max_tokens: 1536,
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
    const { medications } = body;

    const prompt = `You are a pharmacological AI assistant. Analyze potential drug interactions for the following medications:

${medications?.map((med: any) => `- ${med.name} (${med.dosage}): ${med.instructions || 'No specific instructions'}`).join('\n') || 'No medications provided'}

Provide:
1. Detailed interaction analysis between all medications
2. Severity levels (low, moderate, high)
3. Recommendations for timing doses
4. Foods or other substances to avoid
5. Warning signs to watch for

Format the response clearly with sections.`;

    const data = await callGroqAPI([{ role: 'user', content: prompt }]);

    return NextResponse.json({
      success: true,
      analysis: data.choices[0]?.message?.content || 'No analysis generated',
    });
  } catch (error: any) {
    console.error('Error in AI drug interactions API:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: error.message || 'Failed to analyze drug interactions',
      },
      { status: 500 }
    );
  }
}
