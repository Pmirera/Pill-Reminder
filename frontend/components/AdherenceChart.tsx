'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import { CheckCircle2 } from 'lucide-react';

interface AdherenceChartProps {
  refresh?: number;
}

export default function AdherenceChart({ refresh }: AdherenceChartProps) {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<any>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
        const response = await fetch(`/api/compliance?timezone=${encodeURIComponent(timezone)}`);
        if (response.ok) {
          const result = await response.json();
          setStats(result);

          if (result.total_doses) {
            const taken = result.doses_taken || 0;
            const missed = (result.total_doses || 0) - taken;

            setData([
              { name: 'Taken', value: taken, fill: 'hsl(var(--primary))' },
              { name: 'Missed', value: missed, fill: 'hsl(var(--muted-foreground))' },
            ]);
          }
        }
      } catch (error) {
        console.error('Failed to fetch adherence data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [refresh]);

  if (loading) {
    return (
      <Card className="border-2 border-primary/20 dark:bg-slate-900">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-slate-800 dark:text-slate-100">
            <CheckCircle2 className="w-5 h-5 text-primary" />
            Medication Adherence
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-64 bg-muted animate-pulse rounded"></div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-2 border-primary/20 dark:bg-slate-900">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-slate-800 dark:text-slate-100">
          <CheckCircle2 className="w-5 h-5 text-primary" />
          30-Day Adherence
        </CardTitle>
        <CardDescription className="text-slate-600 dark:text-slate-400">Medication compliance rate</CardDescription>
      </CardHeader>
      <CardContent>
        {data.length > 0 ? (
          <div>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie data={data} cx="50%" cy="50%" labelLine={false} label={({ name, value }) => `${name}: ${value}`} outerRadius={80} fill="#8884d8" dataKey="value">
                  {data.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => `${value} doses`} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>

            <div className="mt-6 grid grid-cols-3 gap-4">
              <div className="p-3 bg-primary/10 dark:bg-primary/20 rounded-lg text-center">
                <p className="text-xs text-muted-foreground font-semibold">ADHERENCE RATE</p>
                <p className="text-2xl font-bold text-primary mt-1">{stats?.adherence_rate || 0}%</p>
              </div>
              <div className="p-3 bg-green-100 dark:bg-green-900/30 rounded-lg text-center">
                <p className="text-xs text-muted-foreground font-semibold">DOSES TAKEN</p>
                <p className="text-2xl font-bold text-green-600 dark:text-green-400 mt-1">{stats?.doses_taken || 0}</p>
              </div>
              <div className="p-3 bg-red-100 dark:bg-red-900/30 rounded-lg text-center">
                <p className="text-xs text-muted-foreground font-semibold">DOSES MISSED</p>
                <p className="text-2xl font-bold text-red-600 dark:text-red-400 mt-1">{(stats?.total_doses || 0) - (stats?.doses_taken || 0)}</p>
              </div>
            </div>
          </div>
        ) : (
          <div className="text-center py-8 text-muted-foreground dark:text-slate-400">
            <p>No compliance data recorded yet. Start logging your medications.</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
