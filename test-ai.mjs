#!/usr/bin/env node
/**
 * Simple test script to verify Groq AI is working
 */

import 'dotenv/config';

async function testAI() {
  console.log('🧪 Testing Groq AI Integration...\n');

  // Check API key
  if (!process.env.GROQ_API_KEY) {
    console.error('❌ Error: GROQ_API_KEY not found in .env.local');
    console.log('   Get your free API key from: https://console.groq.com\n');
    process.exit(1);
  }

  console.log('✅ API key found\n');

  // Test direct API call
  try {
    console.log('📡 Testing direct API call to Groq...');
    
    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.GROQ_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'llama-3.3-70b-versatile',
        messages: [
          {
            role: 'system',
            content: 'You are a helpful healthcare AI assistant.'
          },
          {
            role: 'user',
            content: 'What are 3 tips for better medication adherence?'
          }
        ],
        temperature: 0.7,
        max_tokens: 256,
      }),
    });

    if (!response.ok) {
      const error = await response.json();
      console.error('❌ API Error:', error);
      process.exit(1);
    }

    const data = await response.json();
    console.log('✅ Groq API working!\n');
    console.log('🤖 AI Response:');
    console.log('─'.repeat(50));
    console.log(data.choices[0]?.message?.content || 'No response');
    console.log('─'.repeat(50));

  } catch (error) {
    console.error('❌ Connection error:', error.message);
    process.exit(1);
  }

  console.log('\n✨ AI integration verified successfully!');
}

testAI();
