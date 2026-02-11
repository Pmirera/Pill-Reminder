'use client';

import React from "react"

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Heart, Activity, Thermometer, CheckCircle2, AlertTriangle } from 'lucide-react';

interface HealthMetricsFormProps {
  onMetricAdded: () => void;
}

export default function HealthMetricsForm({ onMetricAdded }: HealthMetricsFormProps) {
  const [bloodPressureSys, setBloodPressureSys] = useState('');
  const [bloodPressureDia, setBloodPressureDia] = useState('');
  const [heartRate, setHeartRate] = useState('');
  const [temperature, setTemperature] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  const recordMetric = async (metricType: string, value: number, unit: string, valueSecondary?: number) => {
    const response = await fetch('/api/health-metrics', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        metric_type: metricType,
        value,
        value_secondary: valueSecondary,
        unit,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Failed to record metric');
    }

    return response.json();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      // Record blood pressure if provided
      if (bloodPressureSys && bloodPressureDia) {
        await recordMetric(
          'blood_pressure',
          parseInt(bloodPressureSys),
          'mmHg',
          parseInt(bloodPressureDia)
        );
      }

      // Record heart rate if provided
      if (heartRate) {
        await recordMetric('heart_rate', parseInt(heartRate), 'bpm');
      }

      // Record temperature if provided
      if (temperature) {
        await recordMetric('temperature', parseFloat(temperature), '°C');
      }

      if (!bloodPressureSys && !heartRate && !temperature) {
        setError('Please enter at least one metric');
        setLoading(false);
        return;
      }

      setSuccess('Health metrics recorded successfully!');
      setBloodPressureSys('');
      setBloodPressureDia('');
      setHeartRate('');
      setTemperature('');
      onMetricAdded();

      // Clear success message after 3 seconds
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to record metrics');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="bg-white dark:bg-slate-900 shadow-xl border-0 dark:border-slate-800 overflow-hidden">
      <div className="h-2 bg-gradient-to-r from-green-500 via-emerald-500 to-teal-500"></div>
      <CardHeader className="pb-4">
        <CardTitle className="text-lg flex items-center gap-2 text-slate-800 dark:text-slate-100">
          <div className="w-8 h-8 bg-green-100 dark:bg-green-900/40 rounded-lg flex items-center justify-center">
            <Activity className="w-4 h-4 text-green-600 dark:text-green-400" />
          </div>
          Record Health Metrics
        </CardTitle>
        <CardDescription className="text-slate-600 dark:text-slate-400">Track your vital signs and monitor your health</CardDescription>
      </CardHeader>
      <CardContent className="pt-2">
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Blood Pressure */}
          <div className="space-y-2">
            <label className="text-sm font-semibold text-gray-700 dark:text-slate-200 flex items-center gap-2">
              <Heart className="w-4 h-4 text-red-500" />
              Blood Pressure (mmHg)
            </label>
            <div className="flex gap-2 items-center">
              <div className="relative flex-1">
                <Input 
                  type="number" 
                  placeholder="120" 
                  value={bloodPressureSys}
                  onChange={(e) => setBloodPressureSys(e.target.value)}
                  className="pl-10 h-11 bg-gray-50 border-gray-200 focus:border-green-500 focus:ring-green-500 dark:bg-slate-900 dark:border-slate-700 dark:text-slate-50 dark:placeholder:text-slate-500"
                />
                <Heart className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              </div>
              <span className="text-gray-400 font-medium dark:text-slate-400">/</span>
              <div className="relative flex-1">
                <Input 
                  type="number" 
                  placeholder="80" 
                  value={bloodPressureDia}
                  onChange={(e) => setBloodPressureDia(e.target.value)}
                  className="pl-10 h-11 bg-gray-50 border-gray-200 focus:border-green-500 focus:ring-green-500 dark:bg-slate-900 dark:border-slate-700 dark:text-slate-50 dark:placeholder:text-slate-500"
                />
                <Heart className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              </div>
            </div>
          </div>

          {/* Heart Rate */}
          <div className="space-y-2">
            <label className="text-sm font-semibold text-gray-700 dark:text-slate-200 flex items-center gap-2">
              <Activity className="w-4 h-4 text-pink-500" />
              Heart Rate (bpm)
            </label>
            <div className="relative">
              <Input 
                type="number" 
                placeholder="72" 
                value={heartRate}
                onChange={(e) => setHeartRate(e.target.value)}
                className="pl-10 h-11 bg-gray-50 border-gray-200 focus:border-green-500 focus:ring-green-500 dark:bg-slate-900 dark:border-slate-700 dark:text-slate-50 dark:placeholder:text-slate-500"
              />
              <Activity className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            </div>
          </div>

          {/* Temperature */}
          <div className="space-y-2">
            <label className="text-sm font-semibold text-gray-700 dark:text-slate-200 flex items-center gap-2">
              <Thermometer className="w-4 h-4 text-orange-500" />
              Temperature (°C)
            </label>
            <div className="relative">
              <Input 
                type="number" 
                step="0.1"
                placeholder="36.6" 
                value={temperature}
                onChange={(e) => setTemperature(e.target.value)}
                className="pl-10 h-11 bg-gray-50 border-gray-200 focus:border-green-500 focus:ring-green-500 dark:bg-slate-900 dark:border-slate-700 dark:text-slate-50 dark:placeholder:text-slate-500"
              />
              <Thermometer className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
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
            disabled={loading}
            className="w-full h-11 bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white font-semibold shadow-lg hover:shadow-xl transition-all"
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                Recording...
              </span>
            ) : (
              <span className="flex items-center gap-2">
                <Activity className="w-4 h-4" />
                Record Metrics
              </span>
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
