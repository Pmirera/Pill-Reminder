'use client';

import React from "react"

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { AlertTriangle } from 'lucide-react';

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
      const response = await fetch('/api/symptoms', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          medicationId: medicationId || '',
          description: symptom,
          severity: parseInt(severity),
        }),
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

  return (
    <Card className="border-2 border-destructive/40">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <AlertTriangle className="w-5 h-5 text-destructive" />
          Track Side Effects
        </CardTitle>
        <CardDescription>{medicationName ? `For ${medicationName}` : 'Report any side effects or symptoms'}</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-semibold">Symptom Description</label>
            <Input
              placeholder="e.g., Headache, Nausea, Dizziness"
              value={symptom}
              onChange={(e) => setSymptom(e.target.value)}
              required
              className="border-2 border-destructive/20"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold">Severity (1-10)</label>
            <div className="flex items-center gap-4">
              <input type="range" min="1" max="10" value={severity} onChange={(e) => setSeverity(e.target.value)} className="flex-1" />
              <span className="w-8 text-center font-bold text-destructive">{severity}</span>
            </div>
          </div>

          {error && <div className="p-3 bg-destructive/10 border border-destructive text-destructive rounded-lg text-sm">{error}</div>}

          {success && <div className="p-3 bg-green-100 border border-green-500 text-green-700 rounded-lg text-sm">{success}</div>}

          <Button type="submit" disabled={loading} className="w-full bg-destructive hover:bg-destructive/90 text-white font-bold py-5">
            {loading ? 'Recording...' : 'Report Symptom'}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
