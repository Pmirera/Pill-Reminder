'use client';

import { useCallback, useEffect, useState } from 'react';
import { AlertTriangle, CheckCircle2, Clock, Pill } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

interface ScheduledDose {
  reminderId: string;
  medicationId: string;
  medicationName: string;
  scheduledTime: string;
  timezone: string;
  status: 'upcoming' | 'due' | 'missed' | 'taken' | 'skipped';
}

interface DoseScheduleProps {
  refresh?: number;
  onDoseUpdated?: () => void;
}

const statusLabels: Record<ScheduledDose['status'], string> = {
  upcoming: 'Upcoming',
  due: 'Due now',
  missed: 'Missed',
  taken: 'Taken',
  skipped: 'Skipped',
};

export default function DoseSchedule({ refresh, onDoseUpdated }: DoseScheduleProps) {
  const [doses, setDoses] = useState<ScheduledDose[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState<string | null>(null);
  const [error, setError] = useState('');

  const fetchDoses = useCallback(async () => {
    try {
      const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
      const response = await fetch(`/api/compliance?timezone=${encodeURIComponent(timezone)}`);
      if (!response.ok) {
        throw new Error("Unable to load today's medication schedule.");
      }
      const result = await response.json();
      setDoses(result.doses || []);
      setError('');
    } catch (fetchError) {
      console.error('Failed to fetch scheduled doses:', fetchError);
      setError(fetchError instanceof Error ? fetchError.message : "Unable to load today's medication schedule.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchDoses();
    const intervalId = window.setInterval(() => void fetchDoses(), 60_000);
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') void fetchDoses();
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [fetchDoses, refresh]);

  const recordDose = async (dose: ScheduledDose, taken: boolean) => {
    const doseKey = `${dose.reminderId}:${dose.scheduledTime}`;
    setSubmitting(doseKey);
    setError('');
    try {
      const response = await fetch('/api/compliance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          medicationId: dose.medicationId,
          taken,
          time: dose.scheduledTime,
        }),
      });
      if (!response.ok) {
        const result = await response.json();
        throw new Error(result.error || 'Unable to update this dose.');
      }
      await fetchDoses();
      onDoseUpdated?.();
    } catch (submitError) {
      console.error('Failed to record scheduled dose:', submitError);
      setError(submitError instanceof Error ? submitError.message : 'Unable to update this dose.');
    } finally {
      setSubmitting(null);
    }
  };

  return (
    <Card className="border-0 shadow-xl dark:bg-slate-900 dark:border-slate-800">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Pill className="w-5 h-5 text-cyan-600" />
          Today's Medication Schedule
        </CardTitle>
        <CardDescription>
          In-app tracking uses your reminder times. Unlogged doses are marked missed 15 minutes after their scheduled time.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {error && (
          <div role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200">
            {error}
          </div>
        )}
        {loading ? (
          <p className="text-sm text-muted-foreground">Loading your schedule...</p>
        ) : doses.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No doses are scheduled for today. Add a reminder to start schedule-based adherence tracking.
          </p>
        ) : (
          doses.map((dose) => {
            const doseKey = `${dose.reminderId}:${dose.scheduledTime}`;
            const statusColor = dose.status === 'missed'
              ? 'border-red-300 bg-red-50 text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-200'
              : dose.status === 'due'
                ? 'border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-200'
                : dose.status === 'taken'
                  ? 'border-green-300 bg-green-50 text-green-700 dark:border-green-900 dark:bg-green-950/30 dark:text-green-200'
                  : 'border-slate-200 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200';

            return (
              <div key={doseKey} className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border p-4 ${statusColor}`}>
                <div className="flex min-w-0 items-center gap-3">
                  {dose.status === 'missed' ? <AlertTriangle className="h-5 w-5 shrink-0" /> : <Clock className="h-5 w-5 shrink-0" />}
                  <div>
                    <p className="font-semibold">{dose.medicationName}</p>
                    <p className="text-sm opacity-80">
                      {new Date(dose.scheduledTime).toLocaleTimeString([], {
                        timeZone: dose.timezone,
                        hour: 'numeric',
                        minute: '2-digit',
                      })}
                      {' · '}{statusLabels[dose.status]}
                    </p>
                  </div>
                </div>
                {dose.status === 'taken' ? (
                  <span className="inline-flex items-center gap-1 text-sm font-medium">
                    <CheckCircle2 className="h-4 w-4" />
                    Taken
                  </span>
                ) : dose.status === 'upcoming' ? (
                  <span className="text-sm font-medium opacity-80">Scheduled</span>
                ) : (
                  <div className="flex gap-2">
                    <Button size="sm" disabled={submitting === doseKey} onClick={() => void recordDose(dose, true)}>
                      {dose.status === 'skipped' ? 'Mark as taken' : 'Taken'}
                    </Button>
                    {dose.status !== 'skipped' && (
                      <Button size="sm" variant="outline" disabled={submitting === doseKey} onClick={() => void recordDose(dose, false)}>
                        Skipped
                      </Button>
                    )}
                  </div>
                )}
              </div>
            );
          })
        )}
        <p className="pt-2 text-xs text-muted-foreground">
          This tracker records patient-reported doses; it does not verify medication use or provide medical advice.
        </p>
      </CardContent>
    </Card>
  );
}
