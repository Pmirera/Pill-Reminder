'use client';

import React from "react"

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Clock, Trash2 } from 'lucide-react';

interface RemindersManagerProps {
  medicationId: string;
  medicationName: string;
  onReminderAdded?: () => void;
}

export default function RemindersManager({ medicationId, medicationName, onReminderAdded }: RemindersManagerProps) {
  const [time, setTime] = useState('09:00');
  const [daysOfWeek, setDaysOfWeek] = useState('mon,tue,wed,thu,fri');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [reminders, setReminders] = useState<any[]>([]);

  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const dayAbbrev = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];

  const handleToggleDay = (dayIndex: number) => {
    const abbrev = dayAbbrev[dayIndex];
    const days = daysOfWeek.split(',');

    if (days.includes(abbrev)) {
      setDaysOfWeek(days.filter((d) => d !== abbrev).join(','));
    } else {
      setDaysOfWeek([...days, abbrev].join(','));
    }
  };

  const handleAddReminder = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await fetch('/api/reminders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          medicationId,
          time,
          daysOfWeek,
        }),
      });

      if (!response.ok) throw new Error('Failed to create reminder');

      const reminder = await response.json();
      setReminders([...reminders, reminder]);
      onReminderAdded?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add reminder');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="border-2 border-secondary/40">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Clock className="w-5 h-5 text-secondary" />
          Medication Reminders
        </CardTitle>
        <CardDescription>Set up reminders for {medicationName}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <form onSubmit={handleAddReminder} className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-semibold">Reminder Time</label>
            <Input type="time" value={time} onChange={(e) => setTime(e.target.value)} required className="border-2 border-secondary/20" />
          </div>

          <div className="space-y-3">
            <label className="text-sm font-semibold">Days to Remind</label>
            <div className="grid grid-cols-7 gap-2">
              {days.map((day, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleToggleDay(idx)}
                  className={`p-2 rounded font-semibold text-sm transition-colors ${daysOfWeek.includes(dayAbbrev[idx]) ? 'bg-secondary text-white' : 'bg-muted text-foreground border border-secondary/20'}`}
                >
                  {day.slice(0, 3)}
                </button>
              ))}
            </div>
          </div>

          {error && <div className="p-3 bg-destructive/10 border border-destructive text-destructive rounded-lg text-sm">{error}</div>}

          <Button type="submit" disabled={loading} className="w-full bg-gradient-to-r from-secondary to-blue-500 hover:opacity-90 text-white font-bold py-5">
            {loading ? 'Adding...' : 'Add Reminder'}
          </Button>
        </form>

        {/* Existing Reminders List */}
        {reminders.length > 0 && (
          <div className="pt-4 border-t border-secondary/20">
            <h4 className="font-semibold mb-3">Active Reminders</h4>
            <div className="space-y-2">
              {reminders.map((reminder, idx) => (
                <div key={idx} className="p-3 bg-secondary/10 rounded-lg flex justify-between items-center">
                  <span className="text-sm">
                    <span className="font-semibold">{reminder.reminder_time}</span> on {reminder.days_of_week}
                  </span>
                  <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive">
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
