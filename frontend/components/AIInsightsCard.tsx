'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/frontend/components/ui/card';
import { Button } from '@/frontend/components/ui/button';
import { Loader2, Sparkles, RefreshCw } from 'lucide-react';

interface AIInsightsCardProps {
  userId: string;
  type: 'insights' | 'recommendations' | 'interactions';
  title: string;
  description: string;
}

export default function AIInsightsCard({ 
  userId, 
  type, 
  title, 
  description 
}: AIInsightsCardProps) {
  const [insights, setInsights] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchInsights = async () => {
    setLoading(true);
    setError(null);

    try {
      const endpointMap = {
        insights: '/api/ai/insights',
        recommendations: '/api/ai/recommendations',
        interactions: '/api/ai/drug-interactions',
      };

      const response = await fetch(endpointMap[type], {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId }),
      });

      const data = await response.json();

      if (data.success) {
        setInsights(data.insights || data.recommendations || data.analysis || '');
      } else {
        setError(data.error || 'Failed to fetch insights');
      }
    } catch (err) {
      setError('An error occurred while fetching insights');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="w-full dark:bg-slate-900">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 dark:text-white">
          <Sparkles className="h-5 w-5 text-purple-500" />
          {title}
        </CardTitle>
        <CardDescription className="dark:text-slate-400">{description}</CardDescription>
      </CardHeader>
      <CardContent>
        {!insights && !loading && (
          <Button 
            onClick={fetchInsights} 
            className="w-full dark:border-slate-600 dark:hover:bg-slate-800"
            variant="outline"
          >
            <Sparkles className="mr-2 h-4 w-4" />
            Generate AI Insights
          </Button>
        )}

        {loading && (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-8 w-8 animate-spin text-purple-500" />
            <span className="ml-2 text-muted-foreground dark:text-slate-400">Analyzing with AI...</span>
          </div>
        )}

        {error && (
          <div className="text-center py-4">
            <p className="text-red-500 mb-4">{error}</p>
            <Button onClick={fetchInsights} variant="outline" className="dark:border-slate-600 dark:hover:bg-slate-800">
              <RefreshCw className="mr-2 h-4 w-4" />
              Try Again
            </Button>
          </div>
        )}

        {insights && (
          <div className="space-y-4">
            <div className="prose prose-sm dark:prose-invert max-w-none dark:text-slate-200">
              {insights.split('\n').map((line, index) => (
                <p key={index}>{line}</p>
              ))}
            </div>
            <Button 
              onClick={fetchInsights} 
              variant="outline" 
              size="sm"
              className="dark:border-slate-600 dark:hover:bg-slate-800"
            >
              <RefreshCw className="mr-2 h-4 w-4" />
              Regenerate
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
