'use client';

import React from "react"

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { AlertTriangle, AlertCircle, Send, CheckCircle2 } from 'lucide-react';

interface SymptomsTrackerProps {
  medicationId?: string;
  medicationName?: string;
  onSymptomAdded?: () => void;
}

export default function SymptomsTracker({ medicationId, medicationName, onSymptomAdded }: SymptomsTrackerProps) {
  const [symptom, setSymptom] = useState('');
  const [severity, setSeverity] = useState('5');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const body: any = {
        description: symptom,
        severity: parseInt(severity),
      };
      
      // Only include medicationId if it's not empty
      if (medicationId) {
        body.medicationId = medicationId;
      }
      
      const response = await fetch('/api/symptoms', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      if (!response.ok) throw new Error('Failed to record symptom');

      setSuccess('Symptom recorded successfully');
      setSymptom('');
      setSeverity('5');
      onSymptomAdded?.();

      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to record symptom');
    } finally {
      setLoading(false);
    }
  };

  const getSeverityColor = () => {
    const s = parseInt(severity);
    if (s <= 3) return 'text-green-500 dark:text-green-400';
    if (s <= 6) return 'text-yellow-500 dark:text-yellow-400';
    return 'text-red-500 dark:text-red-400';
  };

  return (
    <Card className="bg-white dark:bg-slate-900 shadow-xl border-0 dark:border-slate-800 overflow-hidden">
      <div className="h-2 bg-gradient-to-r from-amber-500 via-orange-500 to-red-500"></div>
      <CardHeader className="pb-4">
        <CardTitle className="text-lg flex items-center gap-2 text-slate-800 dark:text-slate-100">
          <div className="w-8 h-8 bg-amber-100 dark:bg-amber-900/40 rounded-lg flex items-center justify-center">
            <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400" />
          </div>
          Report Side Effects
        </CardTitle>
        <CardDescription className="text-slate-600 dark:text-slate-400">
          {medicationName ? `For ${medicationName}` : 'Report any side effects or symptoms'}
        </CardDescription>
      </CardHeader>
      
      <CardContent className="pt-2">
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-2">
            <label className="text-sm font-semibold text-gray-700 dark:text-slate-200 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-amber-500" />
              Symptom Description
            </label>
            <div className="relative">
              <Input
                placeholder="e.g., Headache, Nausea, Dizziness"
                value={symptom}
                onChange={(e) => setSymptom(e.target.value)}
                required
                className="pl-10 h-11 bg-gray-50 border-gray-200 focus:border-amber-500 focus:ring-amber-500 dark:bg-slate-900 dark:border-slate-700 dark:text-slate-50 dark:placeholder:text-slate-500"
              />
              <AlertCircle className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            </div>
          </div>

          <div className="space-y-3">
            <label className="text-sm font-semibold text-gray-700 dark:text-slate-200 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-500" />
              Severity (1-10)
            </label>
            <div className="flex items-center gap-4 p-4 bg-gradient-to-r from-gray-50 to-gray-100 dark:from-slate-800 dark:to-slate-900 rounded-xl border border-gray-200 dark:border-slate-700">
              <input 
                type="range" 
                min="1" 
                max="10" 
                value={severity} 
                onChange={(e) => setSeverity(e.target.value)} 
                className="flex-1 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-amber-500"
              />
              <span className={`w-12 text-center font-bold text-lg ${getSeverityColor()} bg-white dark:bg-slate-900 rounded-lg py-1 shadow-sm`}>
                {severity}
              </span>
            </div>
            <div className="flex justify-between text-xs text-gray-400 dark:text-slate-400 px-1">
              <span>Mild</span>
              <span>Moderate</span>
              <span>Severe</span>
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
              <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                <CheckCircle2 className="w-5 h-5 text-green-600" />
              </div>
              <span className="font-medium">{success}</span>
            </div>
          )}

          <Button 
            type="submit" 
            disabled={loading}
            className="w-full h-11 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white font-semibold shadow-lg hover:shadow-xl transition-all"
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                Recording...
              </span>
            ) : (
              <span className="flex items-center gap-2">
                <Send className="w-4 h-4" />
                Report Symptom
              </span>
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
