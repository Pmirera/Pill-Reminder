'use client';

import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { AlertTriangle, AlertCircle, Send, CheckCircle2, MessageSquare, Stethoscope, RefreshCw } from 'lucide-react';

interface Symptom {
  _id: string;
  symptom_name: string;
  severity: number;
  recorded_at: string;
  medication?: { name: string };
  physician_response?: string;
  responded_at?: string;
}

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
  const [pastSymptoms, setPastSymptoms] = useState<Symptom[]>([]);
  const [loadingSymptoms, setLoadingSymptoms] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchSymptoms();
  }, []);

  const fetchSymptoms = async () => {
    try {
      console.log('Fetching symptoms...');
      const response = await fetch('/api/symptoms?days=30');
      console.log('Fetching symptoms, status:', response.status);
      if (response.ok) {
        const data = await response.json();
        console.log('Symptoms fetched:', JSON.stringify(data));
        setPastSymptoms(data);
      } else {
        const error = await response.json();
        console.error('Error fetching symptoms:', error);
      }
    } catch (err) {
      console.error('Failed to fetch symptoms:', err);
    } finally {
      setLoadingSymptoms(false);
      setRefreshing(false);
    }
  };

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
      fetchSymptoms();

      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to record symptom');
    } finally {
      setLoading(false);
    }
  };

  const getSeverityColor = () => {
    const s = parseInt(severity);
    if (s <= 3) return 'text-green-500';
    if (s <= 6) return 'text-yellow-500';
    return 'text-red-500';
  };

  return (
    <Card className="bg-white dark:bg-slate-900 shadow-xl border-0 dark:border-slate-800 overflow-hidden">
      <div className="h-2 bg-gradient-to-r from-amber-500 via-orange-500 to-red-500"></div>
      <CardHeader className="pb-4">
        <CardTitle className="text-lg flex items-center gap-2">
          <div className="w-8 h-8 bg-amber-100 rounded-lg flex items-center justify-center">
            <AlertTriangle className="w-4 h-4 text-amber-600" />
          </div>
          Report Side Effects
        </CardTitle>
        <CardDescription>
          {medicationName ? `For ${medicationName}` : 'Report any side effects or symptoms'}
        </CardDescription>
      </CardHeader>
      
      <CardContent className="pt-2">
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-2">
            <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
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
            <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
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
            <div className="flex justify-between text-xs text-gray-400 px-1">
              <span>Mild</span>
              <span>Moderate</span>
              <span>Severe</span>
            </div>
          </div>

          {error && (
            <div className="p-4 bg-red-50 border border-red-200 text-red-600 rounded-xl flex items-center gap-3 animate-pulse">
              <AlertTriangle className="w-5 h-5" />
              <span className="font-medium">{error}</span>
            </div>
          )}

          {success && (
            <div className="p-4 bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 text-green-700 rounded-xl flex items-center gap-3 animate-fade-in">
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

      {/* Past Symptoms Section */}
      {pastSymptoms.length > 0 && (
        <div className="border-t border-gray-100 dark:border-slate-800 p-6 bg-gray-50 dark:bg-slate-800/50">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-800 dark:text-slate-50 flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-amber-500" />
              Recent Symptoms & Responses
            </h3>
            <button
              onClick={() => { setRefreshing(true); fetchSymptoms(); }}
              disabled={refreshing}
              className="p-2 rounded-lg hover:bg-gray-200 dark:hover:bg-slate-700 transition-colors"
              title="Refresh symptoms"
            >
              <RefreshCw className={`w-4 h-4 text-gray-500 dark:text-slate-400 ${refreshing ? 'animate-spin' : ''}`} />
            </button>
          </div>
          <div className="space-y-3 max-h-64 overflow-y-auto">
            {pastSymptoms.map((s) => (
              <div 
                key={s._id} 
                className="p-4 bg-white dark:bg-slate-900 rounded-xl border border-gray-100 dark:border-slate-700 shadow-sm"
              >
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2">
                    <AlertCircle className={`w-4 h-4 ${s.severity >= 7 ? 'text-red-500' : s.severity >= 4 ? 'text-yellow-500' : 'text-green-500'}`} />
                    <span className="font-medium text-gray-800 dark:text-slate-50">{s.symptom_name}</span>
                  </div>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${s.severity >= 7 ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' : s.severity >= 4 ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400' : 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'}`}>
                    Severity: {s.severity}/10
                  </span>
                </div>
                <div className="text-xs text-gray-500 dark:text-slate-400 mb-2">
                  {s.medication ? `Medication: ${s.medication.name} • ` : ''}
                  {new Date(s.recorded_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                </div>
                {s.physician_response ? (
                  <div className="mt-3 p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-100 dark:border-blue-800 rounded-lg">
                    <div className="flex items-center gap-2 mb-1">
                      <Stethoscope className="w-4 h-4 text-blue-500" />
                      <span className="text-sm font-semibold text-blue-700 dark:text-blue-400">Physician Response</span>
                    </div>
                    <p className="text-sm text-gray-700 dark:text-slate-300">{s.physician_response}</p>
                    {s.responded_at && (
                      <p className="text-xs text-gray-500 dark:text-slate-400 mt-1">
                        {new Date(s.responded_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                      </p>
                    )}
                  </div>
                ) : (
                  <div className="mt-2 p-2 bg-gray-50 dark:bg-slate-800 rounded-lg text-xs text-gray-500 dark:text-slate-400 flex items-center gap-2">
                    <MessageSquare className="w-3 h-3" />
                    Awaiting physician response...
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {loadingSymptoms && (
        <div className="border-t border-gray-100 dark:border-slate-800 p-6 bg-gray-50 dark:bg-slate-800/50">
          <div className="flex items-center justify-center py-4">
            <div className="w-6 h-6 border-2 border-amber-500/30 border-t-amber-500 rounded-full animate-spin"></div>
            <span className="ml-2 text-gray-500 dark:text-slate-400">Loading symptoms...</span>
          </div>
        </div>
      )}
    </Card>
  );
}
