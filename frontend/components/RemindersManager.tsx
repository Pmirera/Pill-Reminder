'use client';

import React from "react"

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Clock, Bell, Calendar, Plus, Trash2, Check, CheckCircle2, AlertTriangle } from 'lucide-react';

interface RemindersManagerProps {
  medicationId: string;
  medicationName: string;
  onReminderAdded?: () => void;
}

const dayConfig = [
  { abbrev: 'sun', full: 'Sunday', short: 'Sun', color: 'from-red-500 to-pink-600', bg: 'bg-red-100 dark:bg-red-900/40', text: 'text-red-700 dark:text-red-300', border: 'border-red-200 dark:border-red-800' },
  { abbrev: 'mon', full: 'Monday', short: 'Mon', color: 'from-pink-500 to-rose-600', bg: 'bg-rose-100 dark:bg-rose-900/40', text: 'text-rose-700 dark:text-rose-300', border: 'border-rose-200 dark:border-rose-800' },
  { abbrev: 'tue', full: 'Tuesday', short: 'Tue', color: 'from-purple-500 to-violet-600', bg: 'bg-purple-100 dark:bg-purple-900/40', text: 'text-purple-700 dark:text-purple-300', border: 'border-purple-200 dark:border-purple-800' },
  { abbrev: 'wed', full: 'Wednesday', short: 'Wed', color: 'from-indigo-500 to-blue-600', bg: 'bg-indigo-100 dark:bg-indigo-900/40', text: 'text-indigo-700 dark:text-indigo-300', border: 'border-indigo-200 dark:border-indigo-800' },
  { abbrev: 'thu', full: 'Thursday', short: 'Thu', color: 'from-cyan-500 to-teal-600', bg: 'bg-cyan-100 dark:bg-cyan-900/40', text: 'text-cyan-700 dark:text-cyan-300', border: 'border-cyan-200 dark:border-cyan-800' },
  { abbrev: 'fri', full: 'Friday', short: 'Fri', color: 'from-emerald-500 to-green-600', bg: 'bg-emerald-100 dark:bg-emerald-900/40', text: 'text-emerald-700 dark:text-emerald-300', border: 'border-emerald-200 dark:border-emerald-800' },
  { abbrev: 'sat', full: 'Saturday', short: 'Sat', color: 'from-amber-500 to-orange-600', bg: 'bg-amber-100 dark:bg-amber-900/40', text: 'text-amber-700 dark:text-amber-300', border: 'border-amber-200 dark:border-amber-800' },
];

// dayIndex: 0=Sunday, 1=Monday, 2=Tuesday, 3=Wednesday, 4=Thursday, 5=Friday, 6=Saturday
const abbrevFromIndex = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];

export default function RemindersManager({ medicationId, medicationName, onReminderAdded }: RemindersManagerProps) {
  const [time, setTime] = useState('09:00');
  const [daysOfWeek, setDaysOfWeek] = useState('1,2,3,4,5'); // 1=Monday through 5=Friday (weekdays)
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [reminders, setReminders] = useState<any[]>([]);

  const handleToggleDay = (dayIndex: number) => {
    const days = daysOfWeek.split(',').map(Number);
    
    if (days.includes(dayIndex)) {
      setDaysOfWeek(days.filter((d) => d !== dayIndex).join(','));
    } else {
      setDaysOfWeek([...days, dayIndex].join(','));
    }
  };

  const handleAddReminder = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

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
      setSuccess('Reminder added successfully!');
      onReminderAdded?.();
      
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add reminder');
    } finally {
      setLoading(false);
    }
  };

  const formatDays = (days: string) => {
    if (!days) return 'No days selected';
    const dayList = days.split(',').filter(Boolean).map(Number);
    if (dayList.length === 7) return 'Every day';
    if (dayList.length === 5 && !dayList.includes(6) && !dayList.includes(0)) return 'Weekdays';
    if (dayList.length === 2 && dayList.includes(6) && dayList.includes(0)) return 'Weekends';
    return dayList.map(d => {
      const config = dayConfig.find(c => c.abbrev === abbrevFromIndex[d]);
      return config ? config.short : '';
    }).join(', ');
  };

  const isDaySelected = (dayIndex: number) => {
    return daysOfWeek.split(',').map(Number).includes(dayIndex);
  };

  const getMedicationColor = () => {
    const colors = [
      'from-pink-400 via-rose-500 to-red-500',
      'from-purple-400 via-violet-500 to-indigo-500',
      'from-blue-400 via-cyan-500 to-teal-500',
      'from-emerald-400 via-green-500 to-lime-500',
      'from-amber-400 via-yellow-500 to-orange-500',
    ];
    return colors[medicationName.length % colors.length];
  };

  return (
    <Card className="bg-white dark:bg-slate-900 shadow-xl border-0 dark:border-slate-800 overflow-hidden">
      <div className={`h-2 bg-gradient-to-r ${getMedicationColor()}`}></div>
      <CardHeader className="pb-4">
        <CardTitle className="text-lg flex items-center gap-2 text-slate-800 dark:text-slate-100">
          <div className={`w-8 h-8 bg-gradient-to-br ${getMedicationColor()} rounded-lg flex items-center justify-center`}>
            <Bell className="w-4 h-4 text-white" />
          </div>
          {medicationName}
        </CardTitle>
        <CardDescription className="text-slate-600 dark:text-slate-400">Medication Reminder</CardDescription>
      </CardHeader>
      
      <CardContent className="pt-2 space-y-5">
        <form onSubmit={handleAddReminder} className="space-y-5">
          <div className="space-y-2">
            <label className="text-sm font-semibold text-gray-700 dark:text-slate-200 flex items-center gap-2">
              <Clock className="w-4 h-4 text-gray-400" />
              Reminder Time
            </label>
            <div className="relative">
              <Input 
                type="time" 
                value={time} 
                onChange={(e) => setTime(e.target.value)}
                className="pl-10 h-11 bg-gray-50 border-gray-200 focus:border-violet-500 focus:ring-violet-500 dark:bg-slate-900 dark:border-slate-700 dark:text-slate-50 dark:placeholder:text-slate-500"
              />
              <Clock className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            </div>
          </div>

          <div className="space-y-3">
            <label className="text-sm font-semibold text-gray-700 dark:text-slate-200 flex items-center gap-2">
              <Calendar className="w-4 h-4 text-gray-400" />
              Repeat On
            </label>
            <div className="grid grid-cols-7 gap-2">
              {dayConfig.map((day, index) => (
                <button
                  key={day.abbrev}
                  type="button"
                  onClick={() => handleToggleDay(index)}
                  className={`
                    relative py-2 rounded-lg text-sm font-bold transition-all duration-200 hover:scale-105
                    ${isDaySelected(index) 
                      ? `bg-gradient-to-br ${day.color} text-white shadow-md` 
                      : `${day.bg} ${day.text} ${day.border} border hover:bg-opacity-80`
                    }
                  `}
                >
                  {day.short}
                  {isDaySelected(index) && (
                    <Check className="w-3 h-3 absolute -bottom-1 -right-1 text-white bg-green-500 rounded-full p-0.5" />
                  )}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2 p-3 bg-gray-50 dark:bg-slate-800 rounded-lg border border-gray-200 dark:border-slate-700">
              <div className={`w-2 h-2 rounded-full ${getMedicationColor().split(' ')[0]}`} />
              <span className="text-sm font-medium text-gray-600 dark:text-slate-300">{formatDays(daysOfWeek)}</span>
            </div>
          </div>

          {error && (
            <div className="p-4 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 rounded-xl flex items-center gap-3 animate-pulse">
              <AlertTriangle className="w-5 h-5" />
              <span className="font-medium">{error}</span>
            </div>
          )}

          {success && (
            <div className="p-4 bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-950/30 dark:to-emerald-950/30 border border-green-200 dark:border-green-800 text-green-700 dark:text-green-400 rounded-xl flex items-center gap-3 animate-fade-in">
              <div className="w-8 h-8 bg-green-100 dark:bg-green-900/50 rounded-full flex items-center justify-center">
                <CheckCircle2 className="w-5 h-5 text-green-600 dark:text-green-400" />
              </div>
              <span className="font-medium">{success}</span>
            </div>
          )}

          <Button 
            type="submit" 
            disabled={loading || !daysOfWeek}
            className={`w-full h-11 bg-gradient-to-r from-violet-500 to-indigo-500 hover:from-violet-600 hover:to-indigo-600 text-white font-semibold shadow-lg hover:shadow-xl transition-all`}
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                Adding...
              </span>
            ) : (
              <span className="flex items-center gap-2">
                <Plus className="w-4 h-4" />
                Add Reminder
              </span>
            )}
          </Button>
        </form>

        {reminders.length > 0 && (
          <div className="space-y-3 pt-4 border-t">
            <h4 className="text-sm font-bold text-gray-700 dark:text-slate-200 flex items-center gap-2 uppercase tracking-wide">
              <Bell className="w-4 h-4" />
              Active Reminders
            </h4>
            <div className="space-y-2">
              {reminders.map((reminder, index) => (
                <div 
                  key={reminder._id || reminder.id || index}
                  className="flex items-center justify-between p-4 bg-white dark:bg-slate-900 rounded-xl border-2 border-gray-100 dark:border-slate-700 shadow-sm hover:shadow-md transition-all"
                >
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-lg bg-gradient-to-br ${getMedicationColor()}`}>
                      <Clock className="w-4 h-4 text-white" />
                    </div>
                    <div>
                      <span className="text-lg font-bold text-gray-800 dark:text-slate-100">{reminder.reminder_time}</span>
                      <p className="text-xs text-gray-500 dark:text-slate-400">
                        {formatDays(reminder.days_of_week?.join(',') || '')}
                      </p>
                    </div>
                  </div>
                  <button className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950 transition-colors">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
