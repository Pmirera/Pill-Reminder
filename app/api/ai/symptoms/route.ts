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
      temperature: 0.5,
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
    const { symptoms, medications } = body;

    const symptomsText = symptoms
      ?.map((sym: any) => `- ${sym.name}: ${sym.severity}/10 (${sym.notes || 'No notes'})`)
      .join('\n') || 'No symptoms provided';

    const prompt = `You are a health AI assistant. Analyze the following symptoms in the context of current medications:

Symptoms:
${symptomsText}

Current Medications:
${medications?.map((med: any) => `- ${med.name}`).join('\n') || 'No medications provided'}

Provide:
1. Possible causes or patterns in symptoms
2. Whether symptoms might be medication-related side effects
3. When to seek medical attention
4. Natural remedies or lifestyle changes that might help
5. Questions to ask a healthcare provider

Important: Always advise consulting a healthcare professional for proper diagnosis.`;

    const data = await callGroqAPI([{ role: 'user', content: prompt }]);

    return NextResponse.json({
      success: true,
      analysis: data.choices[0]?.message?.content || 'No analysis generated',
    });
  } catch (error: any) {
    console.error('Error in AI symptoms API:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: error.message || 'Failed to analyze symptoms',
      },
      { status: 500 }
    );
  }
}
