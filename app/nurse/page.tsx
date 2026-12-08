'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import DashboardHeader from '@/frontend/components/DashboardHeader';
import GreetingHelper from '@/frontend/components/GreetingHelper';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { User, Activity, Heart, FileText } from 'lucide-react';

interface Patient {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  assigned_doctor?: { _id: string; name: string; email: string } | null;
  assigned_physician?: { _id: string; name: string; email: string } | null;
}

const defaultForm = {
  patientId: '',
  bloodPressureSystolic: '',
  bloodPressureDiastolic: '',
  weight: '',
  height: '',
  pulse: '',
  temperature: '',
  notes: '',
};

export default function NurseTriagePage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [userName, setUserName] = useState('');
  const [form, setForm] = useState(defaultForm);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    const verifyAndLoad = async () => {
      try {
        const authRes = await fetch('/api/auth/verify', { credentials: 'include' });
        if (!authRes.ok) {
          router.push('/login');
          return;
        }
        const authData = await authRes.json();
        if (!authData.authenticated || authData.user.role !== 'nurse') {
          router.push('/login');
          return;
        }
        setUserName(
          authData.user?.name ||
            authData.user?.email?.split('@')[0] ||
            'Nurse'
        );

        const res = await fetch('/api/nurse/patients');
        if (!res.ok) {
          throw new Error('Failed to load patients');
        }

        const data = await res.json();
        setPatients(data.patients || []);
      } catch (error) {
        console.error('Nurse triage load error:', error);
      } finally {
        setLoading(false);
      }
    };

    verifyAndLoad();
  }, [router]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setMessage(null);

    if (!form.patientId) {
      setMessage({ type: 'error', text: 'Please select a patient before submitting triage details.' });
      return;
    }

    const hasMetric = form.bloodPressureSystolic || form.bloodPressureDiastolic || form.weight || form.height || form.pulse || form.temperature;
    if (!hasMetric) {
      setMessage({ type: 'error', text: 'At least one measurement is required.' });
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/nurse/triage', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Unable to submit triage');
      }

      const priority = data.triage?.urgency ? ` Priority: ${data.triage.urgency.toUpperCase()} (${data.triage.risk_score || 0}/100).` : '';
      setMessage({ type: 'success', text: `Triage details submitted to the assigned doctor successfully.${priority}` });
      setForm(defaultForm);
    } catch (error) {
      console.error('Submit triage error:', error);
      setMessage({ type: 'error', text: error instanceof Error ? error.message : 'Unable to submit triage details.' });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-cyan-50 via-white to-sky-100 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
        <div className="text-center">
          <div className="w-20 h-20 mx-auto mb-4 bg-gradient-to-br from-cyan-500 to-sky-600 rounded-full flex items-center justify-center animate-pulse">
            <Activity className="w-10 h-10 text-white" />
          </div>
          <p className="text-lg font-semibold text-slate-700 dark:text-slate-200">Loading Nurse Triage...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-cyan-50 via-white to-sky-50 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
      <DashboardHeader userName={userName} userRole="nurse" />
      <main className="container mx-auto px-6 py-8">
        <GreetingHelper name={userName} role="nurse" />

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          <Card className="xl:col-span-2 bg-white/90 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-slate-900 dark:text-slate-50">
                <Heart className="w-5 h-5 text-emerald-500" />
                Nurse Triage Entry
              </CardTitle>
              <CardDescription className="text-slate-600 dark:text-slate-300">
                Record vital signs and test measurements, then send them to the assigned doctor.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-2">
                    <User className="w-4 h-4 text-cyan-500" />
                    Select Patient
                  </label>
                  <Select value={form.patientId} onValueChange={(value) => setForm({ ...form, patientId: value })}>
                    <SelectTrigger className="h-11 bg-white border border-slate-200 dark:bg-slate-900 dark:border-slate-700 dark:text-slate-100">
                      <div className="flex items-center gap-2">
                        <SelectValue placeholder="Choose a patient" />
                      </div>
                    </SelectTrigger>
                    <SelectContent className="bg-white dark:bg-slate-900">
                      {patients.map((patient) => (
                        <SelectItem key={patient._id} value={patient._id}>
                          <div className="flex flex-col gap-1 text-left">
                            <span className="font-medium">{patient.name}</span>
                            <span className="text-xs text-slate-500 dark:text-slate-400">{patient.email}</span>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Blood Pressure (Systolic)</label>
                    <Input
                      type="number"
                      value={form.bloodPressureSystolic}
                      onChange={(e) => setForm({ ...form, bloodPressureSystolic: e.target.value })}
                      placeholder="e.g. 120"
                      className="dark:bg-slate-900 dark:border-slate-700 dark:text-slate-100"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Blood Pressure (Diastolic)</label>
                    <Input
                      type="number"
                      value={form.bloodPressureDiastolic}
                      onChange={(e) => setForm({ ...form, bloodPressureDiastolic: e.target.value })}
                      placeholder="e.g. 80"
                      className="dark:bg-slate-900 dark:border-slate-700 dark:text-slate-100"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Weight (kg)</label>
                    <Input
                      type="number"
                      value={form.weight}
                      onChange={(e) => setForm({ ...form, weight: e.target.value })}
                      placeholder="e.g. 72"
                      className="dark:bg-slate-900 dark:border-slate-700 dark:text-slate-100"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Height (cm)</label>
                    <Input
                      type="number"
                      value={form.height}
                      onChange={(e) => setForm({ ...form, height: e.target.value })}
                      placeholder="e.g. 175"
                      className="dark:bg-slate-900 dark:border-slate-700 dark:text-slate-100"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Pulse</label>
                    <Input
                      type="number"
                      value={form.pulse}
                      onChange={(e) => setForm({ ...form, pulse: e.target.value })}
                      placeholder="e.g. 76"
                      className="dark:bg-slate-900 dark:border-slate-700 dark:text-slate-100"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Temperature (°C)</label>
                  <Input
                    type="number"
                    step="0.1"
                    value={form.temperature}
                    onChange={(e) => setForm({ ...form, temperature: e.target.value })}
                    placeholder="e.g. 36.7"
                    className="dark:bg-slate-900 dark:border-slate-700 dark:text-slate-100"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Notes</label>
                  <Textarea
                    value={form.notes}
                    onChange={(e) => setForm({ ...form, notes: e.target.value })}
                    placeholder="Add any exam or triage notes for the doctor"
                    className="min-h-[120px] dark:bg-slate-900 dark:border-slate-700 dark:text-slate-100"
                  />
                </div>

                {message && (
                  <div className={`rounded-xl px-4 py-3 text-sm ${message.type === 'success' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100 dark:bg-emerald-900/30 dark:border-emerald-700 dark:text-emerald-200' : 'bg-red-50 text-red-700 border border-red-100 dark:bg-red-900/30 dark:border-red-700 dark:text-red-200'}`}>
                    {message.text}
                  </div>
                )}

                <Button type="submit" disabled={submitting} className="w-full">
                  {submitting ? 'Submitting...' : 'Submit Triage Details'}
                </Button>
              </form>
            </CardContent>
          </Card>

          <Card className="bg-white/90 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-slate-900 dark:text-slate-50">
                <FileText className="w-5 h-5 text-cyan-500" />
                What the nurse can do
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4 text-sm text-slate-600 dark:text-slate-300">
                <p>Record vital signs, height, weight, and temperature after a patient completes triage.</p>
                <p>These records will be routed to the assigned doctor so they can review findings and plan next steps.</p>
                <p>If a patient does not yet have an assigned doctor, ask an administrator to assign one.</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
