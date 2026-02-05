'use client';

import React from "react"

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Plus } from 'lucide-react';

interface MedicationFormProps {
  onMedicationAdded: () => void;
}

export default function MedicationForm({ onMedicationAdded }: MedicationFormProps) {
  const [name, setName] = useState('');
  const [dosage, setDosage] = useState('');
  const [frequency, setFrequency] = useState('');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await fetch('/api/medications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, dosage, frequency, notes: notes || undefined }),
      });

      if (!response.ok) throw new Error('Failed to add medication');

      setName('');
      setDosage('');
      setFrequency('');
      setNotes('');
      onMedicationAdded();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add medication');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="border-2 border-accent/40">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Plus className="w-5 h-5 text-accent" />
          Add Medication
        </CardTitle>
        <CardDescription>Add a new medication to track</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-semibold">Medication Name</label>
              <Input
                placeholder="e.g., Aspirin"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="border-2 border-primary/20"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold">Dosage</label>
              <Input
                placeholder="e.g., 500mg"
                value={dosage}
                onChange={(e) => setDosage(e.target.value)}
                required
                className="border-2 border-primary/20"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold">Frequency</label>
            <Input
              placeholder="e.g., Twice daily, Every 8 hours"
              value={frequency}
              onChange={(e) => setFrequency(e.target.value)}
              required
              className="border-2 border-primary/20"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold">Notes (Optional)</label>
            <Input
              placeholder="e.g., Take with food"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="border-2 border-primary/20"
            />
          </div>

          {error && <div className="p-3 bg-destructive/10 border border-destructive text-destructive rounded-lg text-sm">{error}</div>}

          <Button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-accent to-yellow-400 hover:opacity-90 text-black font-bold py-5"
          >
            {loading ? 'Adding...' : 'Add Medication'}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
