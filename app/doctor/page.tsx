'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import DashboardHeader from '@/frontend/components/DashboardHeader';
import GreetingHelper from '@/frontend/components/GreetingHelper';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/frontend/components/ui/card';
import { Button } from '@/frontend/components/ui/button';
import { Input } from '@/frontend/components/ui/input';
import { Textarea } from '@/frontend/components/ui/textarea';
import { Stethoscope, User, FileText, CheckCircle2 } from 'lucide-react';

interface User {
  name: string;
  email: string;
  id: string;
  role: string;
}

interface Patient {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  assigned_physician?: {
    _id: string;
    name: string;
    email: string;
  } | null;
}

export default function DoctorDashboard() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedPatientId, setSelectedPatientId] = useState<string>('');
  const [submitting, setSubmitting] = useState(false);
  const [triageRecords, setTriageRecords] = useState<any[]>([]);
  const [form, setForm] = useState({
    chiefComplaint: '',
    history: '',
    examFindings: '',
    assessment: '',
    plan: '',
  });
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
        if (!authData.authenticated) {
          router.push('/login');
          return;
        }
        if (authData.user.role !== 'doctor') {
          // Redirect other roles to their dashboards
          if (authData.user.role === 'physician') {
            router.push('/physician');
          } else if (authData.user.role === 'admin') {
            router.push('/admin');
          } else {
            router.push('/dashboard');
          }
          return;
        }

        setUser({
          name: authData.user?.email?.split('@')[0] || 'Doctor',
          email: authData.user?.email,
          id: authData.user?.userId,
          role: authData.user?.role,
        });

        const patientsRes = await fetch('/api/doctor/patients');
        if (patientsRes.ok) {
          const { patients: pts } = await patientsRes.json();
          setPatients(pts || []);
        }

        const triageRes = await fetch('/api/doctor/triage');
        if (triageRes.ok) {
          const data = await triageRes.json();
          setTriageRecords(data.triageRecords || []);
        }
      } catch (err) {
        console.error('Doctor dashboard auth/load error:', err);
        router.push('/login');
      } finally {
        setLoading(false);
      }
    };

    verifyAndLoad();
  }, [router]);

  const handleSubmitReport = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);

    if (!selectedPatientId) {
      setMessage({ type: 'error', text: 'Please select a patient to create a report for.' });
      return;
    }

    if (!form.chiefComplaint.trim() || !form.assessment.trim()) {
      setMessage({ type: 'error', text: 'Chief complaint and assessment are required.' });
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/doctor/reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patientId: selectedPatientId,
          chiefComplaint: form.chiefComplaint.trim(),
          history: form.history.trim(),
          examFindings: form.examFindings.trim(),
          assessment: form.assessment.trim(),
          plan: form.plan.trim(),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || 'Failed to submit report');
      }

      setMessage({ type: 'success', text: 'Report submitted successfully and shared with the physician.' });
      setForm({
        chiefComplaint: '',
        history: '',
        examFindings: '',
        assessment: '',
        plan: '',
      });
    } catch (err) {
      console.error('Submit doctor report error:', err);
      setMessage({ type: 'error', text: err instanceof Error ? err.message : 'Failed to submit report' });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-cyan-50 via-white to-sky-100 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
        <div className="text-center">
          <div className="w-20 h-20 mx-auto mb-4 bg-gradient-to-br from-cyan-500 to-sky-600 rounded-full flex items-center justify-center animate-pulse">
            <Stethoscope className="w-10 h-10 text-white" />
          </div>
          <p className="text-lg font-semibold text-slate-700 dark:text-slate-200">Loading Doctor Dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-cyan-50 via-white to-sky-50 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
      <DashboardHeader userName={user?.name} userRole="doctor" />

      <main className="container mx-auto px-6 py-8">
        <GreetingHelper name={user?.name} role="doctor" />

        <section className="mb-8">
          <div className="rounded-3xl border border-slate-200/80 bg-white/90 p-6 shadow-lg dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between gap-4 mb-4">
              <div>
                <p className="text-sm uppercase tracking-[0.2em] text-cyan-600 dark:text-cyan-300">Nurse Triage</p>
                <h2 className="text-2xl font-semibold text-slate-900 dark:text-slate-100">Pending triage details</h2>
              </div>
            </div>
            {triageRecords.length > 0 ? (
              <div className="space-y-4">
                {triageRecords.map((record) => (
                  <div key={record._id} className="rounded-2xl border border-slate-200/80 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-950">
                    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2">
                      <div>
                        <p className="text-sm text-slate-500 dark:text-slate-400">Patient</p>
                        <p className="font-semibold text-slate-900 dark:text-slate-100">{record.patient?.name || 'Unknown patient'}</p>
                      </div>
                      <div>
                        <p className="text-sm text-slate-500 dark:text-slate-400">Triage priority</p>
                        <span className={`inline-flex rounded-full px-3 py-1 text-sm font-bold uppercase ${
                          record.urgency === 'critical' ? 'bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300'
                            : record.urgency === 'high' ? 'bg-orange-100 text-orange-700 dark:bg-orange-950 dark:text-orange-300'
                            : record.urgency === 'moderate' ? 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300'
                            : 'bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-300'
                        }`}>
                          {record.urgency || 'low'} · {record.risk_score || 0}/100
                        </span>
                      </div>
                      <div>
                        <p className="text-sm text-slate-500 dark:text-slate-400">Nurse</p>
                        <p className="font-medium text-slate-700 dark:text-slate-300">{record.nurse?.name || 'Nurse'}</p>
                      </div>
                      <div>
                        <p className="text-sm text-slate-500 dark:text-slate-400">Submitted</p>
                        <p className="font-medium text-slate-700 dark:text-slate-300">{new Date(record.created_at).toLocaleString()}</p>
                      </div>
                    </div>
                    <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4">
                      {record.metrics?.map((metric: any, idx: number) => (
                        <div key={idx} className="rounded-2xl bg-white p-3 border border-slate-200 dark:bg-slate-900 dark:border-slate-700">
                          <p className="text-xs uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">{metric.metric_type.replace('_', ' ')}</p>
                          <p className="mt-2 text-lg font-semibold text-slate-900 dark:text-slate-100">
                            {metric.value}
                            {metric.value_secondary ? ` / ${metric.value_secondary}` : ''}
                            {metric.unit ? ` ${metric.unit}` : ''}
                          </p>
                        </div>
                      ))}
                    </div>
                    {record.notes && (
                      <div className="mt-4 rounded-2xl bg-slate-100 p-4 text-sm text-slate-700 dark:bg-slate-950 dark:text-slate-300">
                        <span className="font-medium">Notes:</span> {record.notes}
                      </div>
                    )}
                    {record.risk_reasons?.length > 0 && (
                      <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
                        Assessment: {record.risk_reasons.join(' • ')}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="rounded-2xl border border-slate-200/80 bg-slate-50 p-6 text-sm text-slate-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300">
                No triage details have been submitted yet. Once nurses submit patient vitals, they will appear here for review.
              </div>
            )}
          </div>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          <Card className="lg:col-span-2 bg-white/90 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-slate-900 dark:text-slate-50">
                <FileText className="w-5 h-5 text-cyan-500" />
                Create Clinical Report
              </CardTitle>
              <CardDescription className="text-slate-600 dark:text-slate-300">
                Capture your assessment before the patient is sent to the physician for prescription.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmitReport} className="space-y-5">
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-2">
                    <User className="w-4 h-4 text-cyan-500" />
                    Select Patient
                  </label>
                  <select
                    className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm focus:border-cyan-500 focus:outline-none focus:ring-2 focus:ring-cyan-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                    value={selectedPatientId}
                    onChange={(e) => setSelectedPatientId(e.target.value)}
                  >
                    <option value="">-- Choose a patient --</option>
                    {patients.map((p) => (
                      <option key={p._id} value={p._id}>
                        {p.name} ({p.email})
                      </option>
                    ))}
                  </select>
                  {patients.length === 0 && (
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      No patients are currently assigned to you. Ask an administrator to assign patients to this doctor.
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                      Chief Complaint <span className="text-red-500">*</span>
                    </label>
                    <Input
                      value={form.chiefComplaint}
                      onChange={(e) => setForm({ ...form, chiefComplaint: e.target.value })}
                      placeholder="e.g. Headache for 3 days"
                      className="dark:bg-slate-900 dark:border-slate-700 dark:text-slate-100"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                      History
                    </label>
                    <Input
                      value={form.history}
                      onChange={(e) => setForm({ ...form, history: e.target.value })}
                      placeholder="Relevant medical history"
                      className="dark:bg-slate-900 dark:border-slate-700 dark:text-slate-100"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                    Examination Findings
                  </label>
                  <Textarea
                    value={form.examFindings}
                    onChange={(e) => setForm({ ...form, examFindings: e.target.value })}
                    placeholder="Key examination notes and observations"
                    className="min-h-[80px] dark:bg-slate-900 dark:border-slate-700 dark:text-slate-100"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                      Assessment <span className="text-red-500">*</span>
                    </label>
                    <Textarea
                      value={form.assessment}
                      onChange={(e) => setForm({ ...form, assessment: e.target.value })}
                      placeholder="Working diagnosis, differential diagnosis"
                      className="min-h-[80px] dark:bg-slate-900 dark:border-slate-700 dark:text-slate-100"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                      Plan
                    </label>
                    <Textarea
                      value={form.plan}
                      onChange={(e) => setForm({ ...form, plan: e.target.value })}
                      placeholder="Recommendations, investigations, notes for the physician"
                      className="min-h-[80px] dark:bg-slate-900 dark:border-slate-700 dark:text-slate-100"
                    />
                  </div>
                </div>

                {message && (
                  <div
                    className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm ${
                      message.type === 'success'
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-900/20 dark:text-emerald-300 dark:border-emerald-800'
                        : 'bg-red-50 text-red-700 border border-red-200 dark:bg-red-900/20 dark:text-red-300 dark:border-red-800'
                    }`}
                  >
                    {message.type === 'success' ? (
                      <CheckCircle2 className="w-4 h-4" />
                    ) : (
                      <FileText className="w-4 h-4" />
                    )}
                    <span>{message.text}</span>
                  </div>
                )}

                <div className="flex justify-end">
                  <Button
                    type="submit"
                    disabled={submitting}
                    className="bg-cyan-600 hover:bg-cyan-700 text-white px-6"
                  >
                    {submitting ? 'Submitting…' : 'Submit Report'}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>

          <Card className="bg-white/90 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-slate-900 dark:text-slate-50">
                <Stethoscope className="w-5 h-5 text-cyan-500" />
                Your Role in the Workflow
              </CardTitle>
              <CardDescription className="text-slate-600 dark:text-slate-300">
                Quick reminder of how doctor, physician, and patient work together.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 text-sm text-slate-700 dark:text-slate-300">
              <p>
                Patients registered by the admin are first assigned to you as the doctor. You perform the initial
                clinical assessment and capture your findings here.
              </p>
              <p>
                Once your report is submitted, it becomes available for the assigned physician, who will review your
                assessment and create or adjust prescriptions accordingly.
              </p>
              <ul className="space-y-2 text-xs">
                <li className="flex items-start gap-2">
                  <span className="mt-1 h-1.5 w-1.5 rounded-full bg-cyan-500" />
                  <span>
                    <strong>Step 1:</strong> Select the correct patient from your list.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="mt-1 h-1.5 w-1.5 rounded-full bg-cyan-500" />
                  <span>
                    <strong>Step 2:</strong> Capture a clear chief complaint and concise assessment.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="mt-1 h-1.5 w-1.5 rounded-full bg-cyan-500" />
                  <span>
                    <strong>Step 3:</strong> Add any key exam findings and plan notes to guide the physician.
                  </span>
                </li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
