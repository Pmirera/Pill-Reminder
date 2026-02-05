'use client';

import React from "react"

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Heart } from 'lucide-react';

interface HealthMetricsFormProps {
  onMetricAdded: () => void;
}

export default function HealthMetricsForm({ onMetricAdded }: HealthMetricsFormProps) {
  const [bloodPressure, setBloodPressure] = useState('');
  const [heartRate, setHeartRate] = useState('');
  const [temperature, setTemperature] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await fetch('/api/health-metrics', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bloodPressure: bloodPressure || undefined,
          heartRate: heartRate ? parseInt(heartRate) : undefined,
          temperature: temperature ? parseFloat(temperature) : undefined,
        }),
      });

      if (!response.ok) throw new Error('Failed to record metrics');

      setBloodPressure('');
      setHeartRate('');
      setTemperature('');
      onMetricAdded();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to record metrics');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="border-2 border-secondary/40">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Heart className="w-5 h-5 text-secondary" />
          Record Health Metrics
        </CardTitle>
        <CardDescription>Track your vitals and health measurements</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-semibold">Blood Pressure</label>
              <Input
                placeholder="e.g., 120/80"
                value={bloodPressure}
                onChange={(e) => setBloodPressure(e.target.value)}
                className="border-2 border-secondary/20"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold">Heart Rate (bpm)</label>
              <Input
                type="number"
                placeholder="e.g., 72"
                value={heartRate}
                onChange={(e) => setHeartRate(e.target.value)}
                className="border-2 border-secondary/20"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold">Temperature (°C)</label>
              <Input
                type="number"
                placeholder="e.g., 37.5"
                step="0.1"
                value={temperature}
                onChange={(e) => setTemperature(e.target.value)}
                className="border-2 border-secondary/20"
              />
            </div>
          </div>

          {error && <div className="p-3 bg-destructive/10 border border-destructive text-destructive rounded-lg text-sm">{error}</div>}

          <Button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-secondary to-blue-500 hover:opacity-90 text-white font-bold py-5"
          >
            {loading ? 'Recording...' : 'Record Metrics'}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
