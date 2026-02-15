'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { TrendingUp } from 'lucide-react';

interface AnalyticsProps {
  refresh?: number;
}

export default function HealthAnalytics({ refresh }: AnalyticsProps) {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await fetch('/api/health-metrics');
        if (response.ok) {
          const metrics = await response.json();
          // Transform data for chart
          const chartData = metrics
            .slice(0, 7)
            .reverse()
            .map((m: any) => ({
              date: new Date(m.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
              heartRate: m.heart_rate || 0,
              temperature: m.temperature ? Math.round(m.temperature * 10) / 10 : 0,
            }));
          setData(chartData);
        }
      } catch (error) {
        console.error('Failed to fetch health data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [refresh]);

  if (loading) {
    return (
      <Card className="border-2 border-secondary/20 dark:bg-slate-900">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-slate-800 dark:text-slate-100">
            <TrendingUp className="w-5 h-5 text-secondary" />
            Health Trends
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-64 bg-muted animate-pulse rounded"></div>
        </CardContent>
      </Card>
    );
  }

  if (!data || data.length === 0) {
    return (
      <Card className="border-2 border-secondary/20 dark:bg-slate-900">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-slate-800 dark:text-slate-100">
            <TrendingUp className="w-5 h-5 text-secondary" />
            Health Trends
          </CardTitle>
          <CardDescription className="text-slate-600 dark:text-slate-400">Track your vital signs over time</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-muted-foreground dark:text-slate-400">
            <p>No health data recorded yet. Start by adding your vital signs.</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-2 border-secondary/20 dark:bg-slate-900">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-slate-800 dark:text-slate-100">
          <TrendingUp className="w-5 h-5 text-secondary" />
          Health Trends
        </CardTitle>
        <CardDescription className="text-slate-600 dark:text-slate-400">7-day health metrics overview</CardDescription>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--muted))" />
            <XAxis dataKey="date" />
            <YAxis yAxisId="left" />
            <YAxis yAxisId="right" orientation="right" />
            <Tooltip
              contentStyle={{
                backgroundColor: 'hsl(var(--background))',
                border: '2px solid hsl(var(--secondary))',
                borderRadius: '8px',
              }}
            />
            <Legend />
            <Line yAxisId="left" type="monotone" dataKey="heartRate" stroke="hsl(var(--primary))" strokeWidth={2} name="Heart Rate (bpm)" />
            <Line yAxisId="right" type="monotone" dataKey="temperature" stroke="hsl(var(--accent))" strokeWidth={2} name="Temperature (°C)" />
          </LineChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
