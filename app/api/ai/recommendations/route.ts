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
    const { healthMetrics, medications, adherenceRate } = body;

    const metricsText = healthMetrics
      ? `
Current Health Metrics:
- Blood Pressure: ${healthMetrics.bloodPressure || 'Not recorded'}
- Heart Rate: ${healthMetrics.heartRate || 'Not recorded'} bpm
- Weight: ${healthMetrics.weight || 'Not recorded'} kg
- Blood Sugar: ${healthMetrics.bloodSugar || 'Not recorded'} mg/dL
- Sleep: ${healthMetrics.sleepHours || 'Not recorded'} hours/night
`
      : 'No health metrics recorded.';

    const prompt = `You are a wellness AI assistant. Generate personalized health recommendations based on:

${metricsText}

Current Medications:
${medications?.map((med: any) => `- ${med.name} (${med.dosage})`).join('\n') || 'No medications provided'}

Adherence Rate: ${adherenceRate || 85}%

Provide:
1. Top 5 health priorities for the week
2. Specific lifestyle changes recommended
3. Exercise suggestions (if appropriate)
4. Dietary recommendations
5. Mental wellness tips
6. Questions to discuss with your doctor

Keep recommendations practical and achievable.`;

    const data = await callGroqAPI([{ role: 'user', content: prompt }]);

    return NextResponse.json({
      success: true,
      recommendations: data.choices[0]?.message?.content || 'No recommendations generated',
    });
  } catch (error: any) {
    console.error('Error in AI recommendations API:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: error.message || 'Failed to generate health recommendations',
      },
      { status: 500 }
    );
  }
}
