'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/frontend/components/ui/card';
import { Button } from '@/frontend/components/ui/button';
import { Input } from '@/frontend/components/ui/input';
import { Loader2, Bot, Sparkles } from 'lucide-react';

export default function TestAIPage() {
  const [question, setQuestion] = useState('What are 3 tips for better medication adherence?');
  const [response, setResponse] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleTest = async () => {
    if (!question.trim()) return;

    setLoading(true);
    setError('');
    setResponse('');

    try {
      console.log('Sending request to /api/ai/chat...');
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          message: question,
          context: { testMode: true }
        }),
      });

      console.log('Response status:', res.status);
      const data = await res.json();
      console.log('Response data:', data);

      if (data.success) {
        setResponse(data.response);
      } else {
        setError(data.error || 'Failed to get response');
        if (data.hint) {
          setError(`${data.error}\n\nHint: ${data.hint}`);
        }
      }
    } catch (err: any) {
      console.error('Fetch error:', err);
      setError(`Connection error: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background p-8">
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-8">
          <Sparkles className="h-12 w-12 mx-auto mb-4 text-purple-500" />
          <h1 className="text-3xl font-bold">Test Groq AI Integration</h1>
          <p className="text-muted-foreground mt-2">
            Ask a health-related question to test if the AI is working
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bot className="h-5 w-5" />
              AI Chat Test
            </CardTitle>
            <CardDescription>
              Enter a question about medications, health, or wellness
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-2">
              <Input
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder="e.g., What are the best times to take medication?"
                onKeyPress={(e) => e.key === 'Enter' && handleTest()}
              />
              <Button onClick={handleTest} disabled={loading || !question.trim()}>
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Ask'}
              </Button>
            </div>

            {error && (
              <div className="p-4 bg-red-50 text-red-600 rounded-lg whitespace-pre-wrap">
                <strong>Error:</strong>
                {error}
              </div>
            )}

            {response && (
              <div className="p-4 bg-muted rounded-lg">
                <h3 className="font-semibold mb-2">AI Response:</h3>
                <p className="whitespace-pre-wrap">{response}</p>
              </div>
            )}

            <div className="text-sm text-muted-foreground">
              <p>Troubleshooting:</p>
              <ul className="list-disc list-inside mt-2 space-y-1">
                <li>Check browser console (F12) for detailed logs</li>
                <li>Verify GROQ_API_KEY is in .env.local</li>
                <li>Restart dev server after adding API key</li>
              </ul>
            </div>
          </CardContent>
        </Card>

        <div className="mt-8 text-center">
          <p className="text-sm text-muted-foreground">
            Get your API key from: 
            <a 
              href="https://console.groq.com" 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-purple-500 hover:underline ml-1"
            >
              console.groq.com
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}
