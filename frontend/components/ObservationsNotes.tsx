'use client';

import React from "react"

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { FileText } from 'lucide-react';

interface ObservationsNotesProps {
  medicationId?: string;
  medicationName?: string;
  onNoteSaved?: () => void;
}

export default function ObservationsNotes({ medicationId, medicationName, onNoteSaved }: ObservationsNotesProps) {
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const response = await fetch('/api/observations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          medicationId: medicationId || '',
          notes,
        }),
      });

      if (!response.ok) throw new Error('Failed to save observation');

      setSuccess('Observation saved successfully');
      setNotes('');
      onNoteSaved?.();

      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save observation');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="border-2 border-primary/20">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FileText className="w-5 h-5 text-primary" />
          Personal Notes
        </CardTitle>
        <CardDescription>{medicationName ? `For ${medicationName}` : 'Record your observations and experiences'}</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-semibold">Your Observations</label>
            <textarea
              placeholder="e.g., Noticed better sleep quality... Experienced slight dizziness in the morning... Mood improved significantly..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              required
              className="w-full p-3 border-2 border-primary/20 rounded-lg focus:border-primary focus:outline-none resize-none h-28 font-sans"
            />
          </div>

          {error && <div className="p-3 bg-destructive/10 border border-destructive text-destructive rounded-lg text-sm">{error}</div>}

          {success && <div className="p-3 bg-green-100 border border-green-500 text-green-700 rounded-lg text-sm">{success}</div>}

          <Button type="submit" disabled={loading} className="w-full bg-gradient-to-r from-primary to-secondary hover:opacity-90 text-white font-bold py-5">
            {loading ? 'Saving...' : 'Save Observation'}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
