'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { AlertCircle, CheckCircle, TrendingUp, Brain } from 'lucide-react';

interface Insight {
  type: 'success' | 'warning';
  title: string;
  message: string;
}

interface InsightsCardProps {
  refresh?: boolean;
}

export default function InsightsCard({ refresh }: InsightsCardProps) {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchInsights = async () => {
      try {
        const response = await fetch('/api/insights');
        if (response.ok) {
          const result = await response.json();
          setData(result);
        }
      } catch (error) {
        console.error('Failed to fetch insights:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchInsights();
  }, [refresh]);

  if (loading) {
    return (
      <Card className="border-2 border-primary/20 bg-gradient-to-br from-primary/5 to-secondary/5 dark:from-slate-900 dark:to-slate-900">
        <CardHeader>
          <div className="flex items-center gap-2">
            <Brain className="w-5 h-5 text-primary" />
            <CardTitle className="text-slate-800 dark:text-slate-100">AI Health Insights</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-2 animate-pulse">
            <div className="h-4 bg-muted rounded w-3/4"></div>
            <div className="h-4 bg-muted rounded w-1/2"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!data) {
    return (
      <Card className="border-2 border-primary/20 bg-gradient-to-br from-primary/5 to-secondary/5 dark:from-slate-900 dark:to-slate-900">
        <CardHeader>
          <div className="flex items-center gap-2">
            <Brain className="w-5 h-5 text-primary" />
            <CardTitle className="text-slate-800 dark:text-slate-100">AI Health Insights</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground dark:text-slate-400">No insights available yet. Start tracking your medications and health metrics.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-2 border-primary/20 bg-gradient-to-br from-primary/5 to-secondary/5 dark:from-slate-900 dark:to-slate-900">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Brain className="w-5 h-5 text-primary" />
            <div>
              <CardTitle className="text-slate-800 dark:text-slate-100">AI Health Insights</CardTitle>
              <CardDescription className="text-slate-600 dark:text-slate-400">Powered by ML Analysis</CardDescription>
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Adherence Score */}
        <div className="p-4 bg-white dark:bg-slate-900 rounded-lg border-l-4 border-primary">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-semibold text-muted-foreground dark:text-slate-300">Medication Adherence</p>
              <p className="text-3xl font-bold text-primary mt-1">{data.adherenceScore}%</p>
            </div>
            <TrendingUp className="w-5 h-5 text-primary" />
          </div>
          <div className="mt-3 bg-primary/10 h-2 rounded-full overflow-hidden">
            <div className="bg-primary h-full rounded-full" style={{ width: `${data.adherenceScore}%` }}></div>
          </div>
        </div>

        {/* Insights List */}
        <div className="space-y-2">
          {data.insights && data.insights.map((insight: Insight, index: number) => (
            <div
              key={index}
              className={`p-3 rounded-lg border-l-4 flex gap-3 ${
                insight.type === 'success'
                  ? 'bg-green-50 border-green-500 dark:bg-green-950/40'
                  : 'bg-yellow-50 border-yellow-500 dark:bg-yellow-950/40'
              }`}
            >
              {insight.type === 'success' ? (
                <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400 flex-shrink-0 mt-0.5" />
              ) : (
                <AlertCircle className="w-5 h-5 text-yellow-600 dark:text-yellow-400 flex-shrink-0 mt-0.5" />
              )}
              <div>
                <p className={`font-semibold text-sm ${insight.type === 'success' ? 'text-green-900 dark:text-green-200' : 'text-yellow-900 dark:text-yellow-200'}`}>
                  {insight.title}
                </p>
                <p className={`text-sm ${insight.type === 'success' ? 'text-green-700 dark:text-green-300' : 'text-yellow-700 dark:text-yellow-300'}`}>
                  {insight.message}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Side Effects */}
        {data.sideEffects && data.sideEffects.length > 0 && (
          <div className="pt-2">
            <p className="font-semibold text-sm mb-2 text-foreground dark:text-slate-200">Side Effects Monitoring</p>
            <div className="space-y-2">
              {data.sideEffects.map((effect: any, index: number) => (
                <div key={index} className="p-2 bg-white dark:bg-slate-900 rounded border border-muted dark:border-slate-700">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="font-semibold text-sm dark:text-slate-200">{effect.medicationName}</p>
                      <p className="text-xs text-muted-foreground dark:text-slate-400">{effect.symptoms}</p>
                    </div>
                    <span
                      className={`text-xs px-2 py-1 rounded-full font-semibold ${
                        effect.riskLevel === 'High'
                          ? 'bg-red-100 text-red-700 dark:bg-red-900/50 dark:text-red-300'
                          : effect.riskLevel === 'Medium'
                            ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/50 dark:text-yellow-300'
                            : 'bg-green-100 text-green-700 dark:bg-green-900/50 dark:text-green-300'
                      }`}
                    >
                      {effect.riskLevel}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
