'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/frontend/components/ui/card';
import { Button } from '@/frontend/components/ui/button';
import { Input } from '@/frontend/components/ui/input';
import { Activity, Pill, FileText, User, Plus, Stethoscope, Heart, Thermometer, AlertTriangle, TrendingUp, Calendar, MessageSquare } from 'lucide-react';
import { useToast } from '@/frontend/hooks/use-toast';
import { Toaster } from '@/frontend/components/ui/toaster';
import { capitalizeName } from '@/lib/utils';
import ThemeToggle from '@/frontend/components/ThemeToggle';
import GreetingHelper from '@/frontend/components/GreetingHelper';

interface User {
  userId: string;
  email: string;
  role: string;
}

interface Patient {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  assigned_physician?: string;
}

interface Prescription {
  _id: string;
  patient: { name: string; email: string };
  medication_name: string;
  dosage: string;
  frequency: string;
  instructions?: string;
  is_active: boolean;
  created_at: string;
}

interface HealthMetric {
  _id: string;
  metric_type: string;
  value: number;
  value_secondary?: number;
  unit: string;
  recorded_at: string;
  patient: { name: string; email: string };
}

interface Symptom {
  _id: string;
  symptom_name: string;
  severity: number;
  recorded_at: string;
  patient: { name: string; email: string };
  // Physician response fields
  physician_response?: string;
  responded_by_name?: string;
  responded_at?: string;
}

interface DoctorReportItem {
  _id: string;
  patient: { name: string; email: string };
  doctor: { name: string; email: string };
  chiefComplaint: string;
  assessment: string;
  created_at: string;
}

interface PatientAdherence {
  patient: { _id: string; name: string; email: string };
  total_doses: number;
  doses_taken: number;
  missed_doses: number;
  adherence_rate: number;
}

interface TriageAssessment {
  patientId: string;
  patient?: { name: string; email: string } | null;
  urgency: 'low' | 'moderate' | 'high' | 'critical';
  score: number;
  reasons: string[];
}

function DashboardHeader({ user }: { user: User | null }) {
  const userDisplayName = user?.email?.split('@')[0] || 'Physician';
  return (
    <header className="bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-lg">
      <div className="container mx-auto px-6 py-4">
        <div className="flex justify-between items-center">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-white/20 backdrop-blur rounded-xl flex items-center justify-center">
              <Stethoscope className="w-6 h-6" />
            </div>
            <div>
              <span className="text-xl font-bold">MediCare Physician</span>
              <p className="text-xs text-white/70">Patient Management</p>
            </div>
          </div>
          <div className="flex items-center space-x-4">
            <div className="text-right hidden md:block">
              <p className="text-sm font-medium">{capitalizeName(userDisplayName)}</p>
              <p className="text-xs text-white/70">Physician</p>
            </div>
            <div className="w-10 h-10 bg-white/20 backdrop-blur rounded-full flex items-center justify-center">
              <span className="text-lg font-semibold">{capitalizeName(userDisplayName)?.[0]?.toUpperCase()}</span>
            </div>
            <ThemeToggle />
            <a href="/api/auth/logout" className="px-4 py-2 bg-white/20 hover:bg-white/30 backdrop-blur rounded-lg text-sm font-medium transition-colors">
              Logout
            </a>
          </div>
        </div>
      </div>
    </header>
  );
}

export default function PhysicianDashboard() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<User | null>(null);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
  const [healthMetrics, setHealthMetrics] = useState<HealthMetric[]>([]);
  const [symptoms, setSymptoms] = useState<Symptom[]>([]);
  const [doctorReports, setDoctorReports] = useState<DoctorReportItem[]>([]);
  const [patientAdherence, setPatientAdherence] = useState<PatientAdherence[]>([]);
  const [triageAssessments, setTriageAssessments] = useState<TriageAssessment[]>([]);
  const [respondingTo, setRespondingTo] = useState<string | null>(null);
  const [responseText, setResponseText] = useState('');
  const [submittingResponse, setSubmittingResponse] = useState(false);
  const [newPrescription, setNewPrescription] = useState({
    patientEmail: '',
    medicationName: '',
    dosage: '',
    frequency: '',
    instructions: '',
  });

  const { toast } = useToast();

  useEffect(() => {
    verifyAuth();
  }, []);

  useEffect(() => {
    if (!user) return;

    const refreshMonitoringData = async () => {
      const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
      try {
        const [metricsResponse, symptomsResponse, adherenceResponse, triageResponse] = await Promise.all([
          fetch('/api/physician/health-metrics'),
          fetch('/api/physician/symptoms'),
          fetch(`/api/physician/compliance?timezone=${encodeURIComponent(timezone)}`),
          fetch('/api/physician/triage-assessments'),
        ]);
        if (metricsResponse.ok) {
          const data = await metricsResponse.json();
          setHealthMetrics(data.metrics || []);
        }
        if (symptomsResponse.ok) {
          const data = await symptomsResponse.json();
          setSymptoms(data.symptoms || []);
        }
        if (adherenceResponse.ok) {
          const data = await adherenceResponse.json();
          setPatientAdherence(data.patients || []);
        }
        if (triageResponse.ok) {
          const data = await triageResponse.json();
          setTriageAssessments(data.assessments || []);
        }
      } catch (error) {
        console.error('Failed to refresh patient monitoring data:', error);
      }
    };

    void refreshMonitoringData();
    const intervalId = window.setInterval(() => void refreshMonitoringData(), 60_000);
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') void refreshMonitoringData();
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [user]);

  const verifyAuth = async () => {
    try {
      const response = await fetch('/api/auth/verify');
      const data = await response.json();
      
      if (!data.authenticated) {
        router.push('/login');
        return;
      }

      if (data.user.role !== 'physician' && data.user.role !== 'admin') {
        router.push('/dashboard');
        return;
      }

      setUser(data.user);
      fetchPatients();
      fetchPrescriptions();
      fetchDoctorReports();
    } catch (error) {
      console.error('Auth verification failed:', error);
      router.push('/login');
    } finally {
      setLoading(false);
    }
  };

  const fetchPatients = async () => {
    try {
      const response = await fetch('/api/physician/patients');
      if (response.ok) {
        const data = await response.json();
        setPatients(data.patients || []);
      }
    } catch (error) {
      console.error('Failed to fetch patients:', error);
    }
  };

  const fetchPrescriptions = async () => {
    try {
      const response = await fetch('/api/physician/prescriptions');
      if (response.ok) {
        const data = await response.json();
        setPrescriptions(data.prescriptions || []);
      }
    } catch (error) {
      console.error('Failed to fetch prescriptions:', error);
    }
  };

  const fetchDoctorReports = async () => {
    try {
      const response = await fetch('/api/physician/reports');
      if (response.ok) {
        const data = await response.json();
        setDoctorReports(data.reports || []);
      }
    } catch (error) {
      console.error('Failed to fetch doctor reports:', error);
    }
  };

  // Handle responding to a symptom
  const handleRespondToSymptom = async (symptomId: string) => {
    if (!responseText.trim()) return;
    
    setSubmittingResponse(true);
    try {
      const response = await fetch('/api/physician/symptoms/response', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ symptomId, response: responseText }),
      });

      if (response.ok) {
        const data = await response.json();
        // Update the symptom in the list with the response
        setSymptoms(symptoms.map(s => 
          s._id === symptomId 
            ? { 
                ...s, 
                physician_response: responseText,
                responded_by_name: user?.email?.split('@')[0] || 'Physician',
                responded_at: new Date().toISOString() 
              } 
            : s
        ));
        setRespondingTo(null);
        setResponseText('');
        toast({
          title: 'Response Sent',
          description: 'Your response has been sent to the patient.',
          variant: 'default',
        });
      }
    } catch (error) {
      console.error('Failed to respond to symptom:', error);
      toast({
        title: 'Error',
        description: 'Failed to send response. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setSubmittingResponse(false);
    }
  };

  const handleCreatePrescription = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await fetch('/api/physician/prescriptions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newPrescription),
      });

      if (response.ok) {
        fetchPrescriptions();
        setNewPrescription({
          patientEmail: '',
          medicationName: '',
          dosage: '',
          frequency: '',
          instructions: '',
        });
        toast({
          title: 'Success',
          description: `Prescription for ${newPrescription.medicationName} has been created successfully!`,
          variant: 'default',
        });
      } else {
        const data = await response.json();
        toast({
          title: 'Error',
          description: data.error || 'Failed to create prescription',
          variant: 'destructive',
        });
      }
    } catch (error) {
      console.error('Failed to create prescription:', error);
      toast({
        title: 'Error',
        description: 'An unexpected error occurred',
        variant: 'destructive',
      });
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-emerald-100 via-white to-teal-50 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
        <div className="text-center">
          <div className="w-20 h-20 mx-auto mb-4 bg-gradient-to-br from-emerald-500 to-teal-500 rounded-full flex items-center justify-center animate-pulse">
            <Stethoscope className="w-10 h-10 text-white" />
          </div>
          <p className="text-lg font-semibold text-gray-700">Loading Physician Dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-teal-50 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
      <DashboardHeader user={user} />

      <main className="container mx-auto px-6 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-800 dark:text-slate-50 mb-2">Physician Dashboard</h1>
          <p className="text-gray-600 dark:text-slate-300">Manage your patients and prescriptions</p>
        </div>

        <GreetingHelper name={user?.email?.split('@')[0]} role={user?.role} />
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="bg-gradient-to-br from-blue-500 to-blue-600 text-white border-0 shadow-lg">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-blue-100 text-sm font-medium">My Patients</p>
                  <p className="text-4xl font-bold mt-1">{patients.length}</p>
                </div>
                <div className="w-14 h-14 bg-white/20 backdrop-blur rounded-xl flex items-center justify-center">
                  <User className="w-7 h-7" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-emerald-500 to-emerald-600 text-white border-0 shadow-lg">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-emerald-100 text-sm font-medium">Active Rx</p>
                  <p className="text-4xl font-bold mt-1">{prescriptions.filter(p => p.is_active).length}</p>
                </div>
                <div className="w-14 h-14 bg-white/20 backdrop-blur rounded-xl flex items-center justify-center">
                  <Pill className="w-7 h-7" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-cyan-500 to-teal-600 text-white border-0 shadow-lg">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-cyan-100 text-sm font-medium">Total Rx</p>
                  <p className="text-4xl font-bold mt-1">{prescriptions.length}</p>
                </div>
                <div className="w-14 h-14 bg-white/20 backdrop-blur rounded-xl flex items-center justify-center">
                  <FileText className="w-7 h-7" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="shadow-xl border-0 dark:bg-slate-900 dark:border-slate-800">
            <div className="bg-gradient-to-r from-emerald-600 to-teal-600 text-white p-6">
              <CardTitle className="text-lg flex items-center gap-3">
                <div className="w-10 h-10 bg-white/20 backdrop-blur rounded-lg flex items-center justify-center">
                  <Plus className="w-5 h-5" />
                </div>
                Create Prescription
              </CardTitle>
              <CardDescription className="text-emerald-100 mt-1">Prescribe medication to a patient</CardDescription>
            </div>
            <CardContent className="pt-6">
              <form onSubmit={handleCreatePrescription} className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-gray-700 dark:text-slate-200">Patient Email</label>
                  <Input
                    type="email"
                    placeholder="patient@example.com"
                    value={newPrescription.patientEmail}
                    onChange={(e) => setNewPrescription({ ...newPrescription, patientEmail: e.target.value })}
                    required
                    className="dark:bg-slate-900 dark:text-slate-50 dark:border-slate-700 dark:placeholder:text-slate-500"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-gray-700 dark:text-slate-200">Medication Name</label>
                  <Input
                    type="text"
                    placeholder="e.g., Aspirin"
                    value={newPrescription.medicationName}
                    onChange={(e) => setNewPrescription({ ...newPrescription, medicationName: e.target.value })}
                    required
                    className="dark:bg-slate-900 dark:text-slate-50 dark:border-slate-700 dark:placeholder:text-slate-500"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-gray-700 dark:text-slate-200">Dosage</label>
                    <Input
                      type="text"
                      placeholder="e.g., 100mg"
                      value={newPrescription.dosage}
                      onChange={(e) => setNewPrescription({ ...newPrescription, dosage: e.target.value })}
                      required
                      className="dark:bg-slate-900 dark:text-slate-50 dark:border-slate-700 dark:placeholder:text-slate-500"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-gray-700 dark:text-slate-200">Frequency</label>
                    <Input
                      type="text"
                      placeholder="e.g., Twice daily"
                      value={newPrescription.frequency}
                      onChange={(e) => setNewPrescription({ ...newPrescription, frequency: e.target.value })}
                      required
                      className="dark:bg-slate-900 dark:text-slate-50 dark:border-slate-700 dark:placeholder:text-slate-500"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-gray-700 dark:text-slate-200">Instructions (Optional)</label>
                  <Input
                    type="text"
                    placeholder="e.g., Take with food"
                    value={newPrescription.instructions}
                    onChange={(e) => setNewPrescription({ ...newPrescription, instructions: e.target.value })}
                    className="dark:bg-slate-900 dark:text-slate-50 dark:border-slate-700 dark:placeholder:text-slate-500"
                  />
                </div>
                <Button type="submit" className="w-full bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700">
                  <Plus className="w-4 h-4 mr-2" />
                  Create Prescription
                </Button>
              </form>
            </CardContent>
          </Card>

          <Card className="shadow-xl border-0 dark:bg-slate-900 dark:border-slate-800">
            <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white p-6">
              <CardTitle className="text-lg flex items-center gap-3">
                <div className="w-10 h-10 bg-white/20 backdrop-blur rounded-lg flex items-center justify-center">
                  <User className="w-5 h-5" />
                </div>
                My Patients
              </CardTitle>
              <CardDescription className="text-blue-100 mt-1">Patients assigned to you</CardDescription>
            </div>
            <CardContent className="pt-6">
              {patients.length === 0 ? (
                <div className="text-center py-8">
                  <User className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                  <p className="text-gray-500 dark:text-slate-400">No patients assigned yet.</p>
                </div>
              ) : (
                <div className="space-y-3 max-h-80 overflow-y-auto">
                  {patients.map((patient) => (
                    <div
                      key={patient._id}
                      className="p-4 bg-gradient-to-r from-gray-50 to-gray-100 dark:from-slate-800 dark:to-slate-900 rounded-xl border border-gray-200 dark:border-slate-700"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-500 rounded-full flex items-center justify-center text-white font-semibold">
                          {capitalizeName(patient.name?.[0]) || '?'}
                        </div>
                        <div>
                          <p className="font-semibold text-gray-800 dark:text-slate-100">{capitalizeName(patient.name)}</p>
                          <p className="text-sm text-gray-500 dark:text-slate-300">{patient.email}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="col-span-1 lg:col-span-2 shadow-xl border-0 dark:bg-slate-900 dark:border-slate-800">
            <div className="bg-gradient-to-r from-cyan-600 to-teal-600 text-white p-6">
              <CardTitle className="text-lg flex items-center gap-3">
                <div className="w-10 h-10 bg-white/20 backdrop-blur rounded-lg flex items-center justify-center">
                  <FileText className="w-5 h-5" />
                </div>
                Recent Prescriptions
              </CardTitle>
              <CardDescription className="text-cyan-100 mt-1">Prescriptions you've made</CardDescription>
            </div>
            <CardContent className="pt-6">
              {prescriptions.length === 0 ? (
                <div className="text-center py-8">
                  <FileText className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                  <p className="text-gray-500 dark:text-slate-400">No prescriptions yet.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {prescriptions.slice(0, 6).map((rx) => (
                    <div
                      key={rx._id}
                      className="p-4 bg-gradient-to-r from-cyan-50 to-teal-50 dark:from-slate-800 dark:to-slate-900 rounded-xl border border-cyan-200 dark:border-slate-700"
                    >
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="font-semibold text-cyan-700 dark:text-cyan-200">{rx.medication_name}</p>
                          <p className="text-sm text-gray-600 dark:text-slate-200">{rx.dosage} - {rx.frequency}</p>
                          <p className="text-sm text-gray-500 dark:text-slate-300 mt-1">Patient: {capitalizeName(rx.patient?.name)}</p>
                        </div>
                        <span
                          className={`text-xs px-2 py-1 rounded ${
                            rx.is_active
                              ? 'bg-green-100 text-green-700 dark:bg-green-500/20 dark:text-green-300'
                              : 'bg-gray-100 text-gray-700 dark:bg-slate-700 dark:text-slate-200'
                          }`}
                        >
                          {rx.is_active ? 'Active' : 'Inactive'}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Doctor Reports from initial assessments */}
        <div className="mt-8">
          <h2 className="text-2xl font-bold text-gray-800 mb-4 flex items-center gap-2 dark:text-slate-50">
            <FileText className="w-6 h-6 text-emerald-500" />
            Doctor Clinical Reports
          </h2>
          <Card className="shadow-xl border-0 dark:bg-slate-900 dark:border-slate-800">
            <div className="bg-gradient-to-r from-emerald-600 to-teal-600 text-white p-6">
              <CardTitle className="text-lg flex items-center gap-3">
                <div className="w-10 h-10 bg-white/20 backdrop-blur rounded-lg flex items-center justify-center">
                  <Stethoscope className="w-5 h-5" />
                </div>
                Reports Awaiting Prescription
              </CardTitle>
              <CardDescription className="text-emerald-100 mt-1">
                Review the doctor&apos;s assessment before creating or updating prescriptions.
              </CardDescription>
            </div>
            <CardContent className="pt-6">
              {doctorReports.length === 0 ? (
                <div className="text-center py-8">
                  <FileText className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                  <p className="text-gray-500 dark:text-slate-400">
                    No clinical reports from doctors yet.
                  </p>
                  <p className="text-sm text-gray-400 dark:text-slate-500">
                    Once doctors submit reports for your patients, they will appear here.
                  </p>
                </div>
              ) : (
                <div className="space-y-3 max-h-[26rem] overflow-y-auto">
                  {doctorReports.map((report) => (
                    <div
                      key={report._id}
                      className="p-4 rounded-xl border border-emerald-200 bg-gradient-to-r from-emerald-50 to-teal-50 dark:border-emerald-700 dark:from-slate-900 dark:to-slate-900"
                    >
                      <div className="flex justify-between items-start gap-4">
                        <div className="space-y-1">
                          <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-300 uppercase tracking-wide">
                            Patient
                          </p>
                          <p className="text-sm font-semibold text-gray-900 dark:text-slate-100">
                            {report.patient?.name}
                          </p>
                          <p className="text-xs text-gray-600 dark:text-slate-400">
                            {report.patient?.email}
                          </p>
                        </div>
                        <div className="space-y-1 text-right">
                          <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-300 uppercase tracking-wide">
                            Doctor
                          </p>
                          <p className="text-sm font-semibold text-gray-900 dark:text-slate-100">
                            {report.doctor?.name}
                          </p>
                          <p className="text-xs text-gray-600 dark:text-slate-400">
                            {report.doctor?.email}
                          </p>
                        </div>
                      </div>
                      <div className="mt-3 space-y-1">
                        <p className="text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase">
                          Chief Complaint
                        </p>
                        <p className="text-sm text-gray-800 dark:text-slate-100">
                          {report.chiefComplaint}
                        </p>
                      </div>
                      <div className="mt-2 space-y-1">
                        <p className="text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase">
                          Assessment
                        </p>
                        <p className="text-sm text-gray-800 dark:text-slate-100 line-clamp-3">
                          {report.assessment}
                        </p>
                      </div>
                      <div className="mt-3 flex items-center justify-between text-xs text-gray-500 dark:text-slate-400">
                        <span>
                          Created:{' '}
                          {new Date(report.created_at).toLocaleString(undefined, {
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Patient Medication Adherence */}
        <div className="mt-8">
          <h2 className="text-2xl font-bold text-gray-800 mb-4 flex items-center gap-2">
            <Pill className="w-6 h-6 text-cyan-600" />
            Patient Medication Adherence
          </h2>
          <Card className="shadow-xl border-0 dark:bg-slate-900 dark:border-slate-800">
            <CardHeader>
              <CardTitle>30-Day Dose Tracking</CardTitle>
              <CardDescription>
                Based on patient-reported dose logs and active reminder schedules. A dose is counted missed 15 minutes after its scheduled time if unlogged.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {patientAdherence.length === 0 ? (
                <p className="py-6 text-center text-sm text-gray-500 dark:text-slate-400">
                  No assigned or prescribed patients have adherence data yet.
                </p>
              ) : (
                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                  {[...patientAdherence]
                    .sort((a, b) => b.missed_doses - a.missed_doses || a.adherence_rate - b.adherence_rate)
                    .map((item) => (
                      <div key={item.patient._id} className="rounded-xl border border-cyan-100 bg-cyan-50/60 p-4 dark:border-slate-700 dark:bg-slate-800">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p className="font-semibold text-gray-800 dark:text-slate-100">{capitalizeName(item.patient.name)}</p>
                            <p className="text-sm text-gray-500 dark:text-slate-400">{item.patient.email}</p>
                          </div>
                          <span className="rounded-full bg-white px-3 py-1 text-sm font-bold text-cyan-700 dark:bg-slate-900 dark:text-cyan-300">
                            {item.total_doses > 0 ? `${item.adherence_rate}%` : 'No data'}
                          </span>
                        </div>
                        <p className="mt-3 text-sm text-gray-600 dark:text-slate-300">
                          {item.total_doses > 0
                            ? `${item.doses_taken} taken · ${item.missed_doses} missed · ${item.total_doses} due`
                            : 'No due doses recorded in the last 30 days.'}
                        </p>
                      </div>
                    ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="mt-8">
          <h2 className="text-2xl font-bold text-gray-800 mb-4 flex items-center gap-2 dark:text-slate-100">
            <AlertTriangle className="w-6 h-6 text-amber-500" />
            Intelligent Triage Priorities
          </h2>
          <Card className="shadow-xl border-0 dark:bg-slate-900 dark:border-slate-800">
            <div className="bg-gradient-to-r from-amber-500 to-red-500 text-white p-6">
              <CardTitle className="text-lg flex items-center gap-3">
                <AlertTriangle className="w-5 h-5" />
                Patient Risk Assessment
              </CardTitle>
              <CardDescription className="text-amber-100 mt-1">
                Prioritisation from recent vitals and patient-reported symptoms. This is a clinical review aid, not a diagnosis.
              </CardDescription>
            </div>
            <CardContent className="pt-6">
              {triageAssessments.length === 0 ? (
                <p className="text-sm text-gray-500 dark:text-slate-400">No patient health observations available for triage assessment.</p>
              ) : (
                <div className="space-y-3">
                  {triageAssessments.slice(0, 8).map((assessment) => {
                    const styles = {
                      critical: 'border-red-300 bg-red-50 dark:border-red-800 dark:bg-red-950/40',
                      high: 'border-orange-300 bg-orange-50 dark:border-orange-800 dark:bg-orange-950/40',
                      moderate: 'border-amber-300 bg-amber-50 dark:border-amber-800 dark:bg-amber-950/40',
                      low: 'border-green-300 bg-green-50 dark:border-green-800 dark:bg-green-950/40',
                    }[assessment.urgency];
                    return (
                      <div key={assessment.patientId} className={`rounded-xl border p-4 ${styles}`}>
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div>
                            <p className="font-semibold text-gray-900 dark:text-slate-100">
                              {capitalizeName(assessment.patient?.name) || 'Unknown patient'}
                            </p>
                            <p className="mt-1 text-sm text-gray-600 dark:text-slate-300">
                              {assessment.reasons.join(' • ')}
                            </p>
                          </div>
                          <div className="text-right">
                            <span className="rounded-full px-3 py-1 text-sm font-bold uppercase">
                              {assessment.urgency}
                            </span>
                            <p className="mt-1 text-xs text-gray-500 dark:text-slate-400">Risk score {assessment.score}/100</p>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Patient Health Metrics */}
        <div className="mt-8">
          <h2 className="text-2xl font-bold text-gray-800 mb-4 flex items-center gap-2">
            <Heart className="w-6 h-6 text-red-500" />
            Patient Health Metrics
          </h2>
          <Card className="shadow-xl border-0 dark:bg-slate-900 dark:border-slate-800">
            <div className="bg-gradient-to-r from-red-500 to-orange-500 text-white p-6">
              <CardTitle className="text-lg flex items-center gap-3">
                <div className="w-10 h-10 bg-white/20 backdrop-blur rounded-lg flex items-center justify-center">
                  <TrendingUp className="w-5 h-5" />
                </div>
                Vital Signs Monitoring
              </CardTitle>
              <CardDescription className="text-red-100 mt-1">New patient-entered measurements refresh every minute while this dashboard is active and feed the clinical triage review aid.</CardDescription>
            </div>
            <CardContent className="pt-6">
              {healthMetrics.length === 0 ? (
                <div className="text-center py-8">
                  <Heart className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                  <p className="text-gray-500 dark:text-slate-400">No health metrics recorded yet.</p>
                  <p className="text-sm text-gray-400 dark:text-slate-500">Patients will record their metrics and they'll appear here.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {healthMetrics.slice(0, 9).map((metric) => (
                    <div
                      key={metric._id}
                      className="p-4 bg-gradient-to-br from-red-50 to-orange-50 dark:from-slate-800 dark:to-slate-900 rounded-xl border border-red-200 dark:border-slate-700"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          {metric.metric_type === 'blood_pressure' && <Heart className="w-5 h-5 text-red-500" />}
                          {metric.metric_type === 'heart_rate' && <Activity className="w-5 h-5 text-pink-500" />}
                          {metric.metric_type === 'temperature' && <Thermometer className="w-5 h-5 text-orange-500" />}
                          <span className="font-semibold text-gray-700 dark:text-slate-100 capitalize">
                            {metric.metric_type?.replace('_', ' ')}
                          </span>
                        </div>
                        <span className="text-xs text-gray-400 dark:text-slate-400 flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {new Date(metric.recorded_at).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="text-2xl font-bold text-gray-800 dark:text-slate-50">
                        {metric.value}
                        {metric.value_secondary && `/${metric.value_secondary}`}
                        <span className="text-sm font-normal text-gray-500 dark:text-slate-300 ml-1">{metric.unit}</span>
                      </p>
                      <p className="text-sm text-gray-500 dark:text-slate-300 mt-1">
                        Patient: {capitalizeName(metric.patient?.name) || 'Unknown'}
                      </p>
                      <p className="mt-2 text-xs text-gray-400 dark:text-slate-400">
                        Patient-reported measurement; included in the predefined threshold-based triage review aid.
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Patient Side Effects */}
        <div className="mt-8">
          <h2 className="text-2xl font-bold text-gray-800 mb-4 flex items-center gap-2">
            <AlertTriangle className="w-6 h-6 text-amber-500" />
            Patient Side Effects
          </h2>
          <Card className="shadow-xl border-0 dark:bg-slate-900 dark:border-slate-800">
            <div className="bg-gradient-to-r from-amber-500 to-orange-500 text-white p-6">
              <CardTitle className="text-lg flex items-center gap-3">
                <div className="w-10 h-10 bg-white/20 backdrop-blur rounded-lg flex items-center justify-center">
                  <AlertTriangle className="w-5 h-5" />
                </div>
                Reported Symptoms & Side Effects
              </CardTitle>
              <CardDescription className="text-amber-100 mt-1">Unanswered reports are listed first, then ordered by patient-reported severity and recency. This is a review aid, not a clinical urgency assessment.</CardDescription>
            </div>
            <CardContent className="pt-6">
              {symptoms.length === 0 ? (
                <div className="text-center py-8">
                  <AlertTriangle className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                  <p className="text-gray-500 dark:text-slate-400">No side effects reported yet.</p>
                  <p className="text-sm text-gray-400 dark:text-slate-500">Patients will report symptoms and they'll appear here.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {[...symptoms]
                    .sort((a, b) =>
                      Number(Boolean(a.physician_response)) - Number(Boolean(b.physician_response)) ||
                      b.severity - a.severity ||
                      new Date(b.recorded_at).getTime() - new Date(a.recorded_at).getTime()
                    )
                    .slice(0, 6)
                    .map((symptom) => (
                    <div
                      key={symptom._id}
                      className={`p-4 rounded-xl border-2 ${
                        symptom.severity >= 7
                          ? 'bg-gradient-to-r from-red-50 to-orange-50 dark:from-red-950 dark:to-orange-950 border-red-300 dark:border-red-600'
                          : symptom.severity >= 4
                          ? 'bg-gradient-to-r from-yellow-50 to-amber-50 dark:from-yellow-950 dark:to-amber-950 border-yellow-300 dark:border-amber-600'
                          : 'bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-950 dark:to-emerald-950 border-green-300 dark:border-emerald-600'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div
                            className={`w-10 h-10 rounded-full flex items-center justify-center ${
                              symptom.severity >= 7
                                ? 'bg-red-500 text-white'
                                : symptom.severity >= 4
                                ? 'bg-yellow-500 text-white'
                                : 'bg-green-500 text-white'
                            }`}
                          >
                            <AlertTriangle className="w-5 h-5" />
                          </div>
                          <div>
                            <p className="font-semibold text-gray-800 dark:text-slate-100">{symptom.symptom_name}</p>
                            <p className="text-sm text-gray-500 dark:text-slate-300">
                              Reported by: {capitalizeName(symptom.patient?.name) || 'Unknown'} •{' '}
                              {new Date(symptom.recorded_at).toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <span
                            className={`text-2xl font-bold ${
                              symptom.severity >= 7
                                ? 'text-red-600 dark:text-red-400'
                                : symptom.severity >= 4
                                ? 'text-yellow-600 dark:text-yellow-300'
                                : 'text-green-600 dark:text-green-300'
                            }`}
                          >
                            {symptom.severity}/10
                          </span>
                          <p className="text-xs text-gray-400 dark:text-slate-400 mt-1">Severity</p>
                        </div>
                      </div>
                      
                      {/* Physician Response Section */}
                      {symptom.physician_response ? (
                        <div className="mt-3 pt-3 border-t border-gray-200 dark:border-slate-600">
                          <div className="bg-emerald-50 dark:bg-emerald-900/20 rounded-lg p-3 border border-emerald-200 dark:border-emerald-800">
                            <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 mb-1">
                              ✓ Response from {symptom.responded_by_name || 'Physician'}
                            </p>
                            <p className="text-sm text-gray-700 dark:text-slate-200">{symptom.physician_response}</p>
                            {symptom.responded_at && (
                              <p className="text-xs text-gray-400 dark:text-slate-500 mt-1">
                                {new Date(symptom.responded_at).toLocaleString()}
                              </p>
                            )}
                          </div>
                        </div>
                      ) : (
                        <div className="mt-3 pt-3 border-t border-gray-200 dark:border-slate-600">
                          <span className="inline-flex rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800 dark:bg-amber-900/40 dark:text-amber-200">
                            Awaiting clinician review
                          </span>
                        </div>
                      )}
                      {respondingTo === symptom._id ? (
                        <div className="mt-3 pt-3 border-t border-gray-200 dark:border-slate-600">
                          <div className="space-y-2">
                            <textarea
                              className="w-full p-3 text-sm border border-gray-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-800 text-gray-800 dark:text-slate-100 focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                              placeholder="Type your response to the patient..."
                              value={responseText}
                              onChange={(e) => setResponseText(e.target.value)}
                              rows={2}
                            />
                            <div className="flex gap-2">
                              <Button
                                size="sm"
                                onClick={() => handleRespondToSymptom(symptom._id)}
                                disabled={submittingResponse || !responseText.trim()}
                                className="bg-emerald-600 hover:bg-emerald-700"
                              >
                                {submittingResponse ? 'Sending...' : 'Send Response'}
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => {
                                  setRespondingTo(null);
                                  setResponseText('');
                                }}
                              >
                                Cancel
                              </Button>
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div className="mt-3 pt-3 border-t border-gray-200 dark:border-slate-600">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setRespondingTo(symptom._id)}
                            className="text-emerald-600 border-emerald-300 hover:bg-emerald-50 dark:border-emerald-700 dark:text-emerald-400 dark:hover:bg-emerald-900/20"
                          >
                            <MessageSquare className="w-4 h-4 mr-1" />
                            Respond to Patient
                          </Button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </main>
      <Toaster />
    </div>
  );
}
