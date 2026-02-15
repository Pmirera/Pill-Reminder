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
    const { medications, adherenceRate } = body;

    const prompt = `You are a healthcare AI assistant. Analyze the following medications and provide personalized insights:

Medications:
${medications?.map((med: any) => `- ${med.name}: ${med.dosage} ${med.frequency || med.frequency}`).join('\n') || 'No medications provided'}

Current Adherence Rate: ${adherenceRate || 85}%

Provide:
1. Key insights about the medication regimen
2. Potential interactions to be aware of
3. Tips for improving adherence
4. Lifestyle recommendations

Keep the response concise and actionable.`;

    const data = await callGroqAPI([{ role: 'user', content: prompt }]);

    return NextResponse.json({
      success: true,
      insights: data.choices[0]?.message?.content || 'No insights generated',
    });
  } catch (error: any) {
    console.error('Error in AI insights API:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: error.message || 'Failed to generate AI insights',
      },
      { status: 500 }
    );
  }
}
