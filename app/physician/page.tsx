'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Activity, Pill, FileText, User, Plus, Stethoscope } from 'lucide-react';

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

function DashboardHeader({ user }: { user: User | null }) {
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
              <p className="text-sm font-medium">{user?.email}</p>
              <p className="text-xs text-white/70">Physician</p>
            </div>
            <div className="w-10 h-10 bg-white/20 backdrop-blur rounded-full flex items-center justify-center">
              <span className="text-lg font-semibold">{user?.email?.[0]?.toUpperCase()}</span>
            </div>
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
  const [newPrescription, setNewPrescription] = useState({
    patientEmail: '',
    medicationName: '',
    dosage: '',
    frequency: '',
    instructions: '',
  });

  useEffect(() => {
    verifyAuth();
  }, []);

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
      } else {
        const data = await response.json();
        alert(data.error || 'Failed to create prescription');
      }
    } catch (error) {
      console.error('Failed to create prescription:', error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-emerald-100 via-white to-teal-50">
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
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-teal-50">
      <DashboardHeader user={user} />

      <main className="container mx-auto px-6 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Physician Dashboard</h1>
          <p className="text-gray-600">Manage your patients and prescriptions</p>
        </div>
        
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

          <Card className="bg-gradient-to-br from-violet-500 to-purple-600 text-white border-0 shadow-lg">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-violet-100 text-sm font-medium">Total Rx</p>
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
          <Card className="shadow-xl border-0">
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
                  <label className="text-sm font-semibold text-gray-700">Patient Email</label>
                  <Input
                    type="email"
                    placeholder="patient@example.com"
                    value={newPrescription.patientEmail}
                    onChange={(e) => setNewPrescription({ ...newPrescription, patientEmail: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-gray-700">Medication Name</label>
                  <Input
                    type="text"
                    placeholder="e.g., Aspirin"
                    value={newPrescription.medicationName}
                    onChange={(e) => setNewPrescription({ ...newPrescription, medicationName: e.target.value })}
                    required
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-gray-700">Dosage</label>
                    <Input
                      type="text"
                      placeholder="e.g., 100mg"
                      value={newPrescription.dosage}
                      onChange={(e) => setNewPrescription({ ...newPrescription, dosage: e.target.value })}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-gray-700">Frequency</label>
                    <Input
                      type="text"
                      placeholder="e.g., Twice daily"
                      value={newPrescription.frequency}
                      onChange={(e) => setNewPrescription({ ...newPrescription, frequency: e.target.value })}
                      required
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-gray-700">Instructions (Optional)</label>
                  <Input
                    type="text"
                    placeholder="e.g., Take with food"
                    value={newPrescription.instructions}
                    onChange={(e) => setNewPrescription({ ...newPrescription, instructions: e.target.value })}
                  />
                </div>
                <Button type="submit" className="w-full bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700">
                  <Plus className="w-4 h-4 mr-2" />
                  Create Prescription
                </Button>
              </form>
            </CardContent>
          </Card>

          <Card className="shadow-xl border-0">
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
                  <p className="text-gray-500">No patients assigned yet.</p>
                </div>
              ) : (
                <div className="space-y-3 max-h-80 overflow-y-auto">
                  {patients.map((patient) => (
                    <div key={patient._id} className="p-4 bg-gradient-to-r from-gray-50 to-gray-100 rounded-xl border border-gray-200">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-500 rounded-full flex items-center justify-center text-white font-semibold">
                          {patient.name?.[0]?.toUpperCase() || '?'}
                        </div>
                        <div>
                          <p className="font-semibold text-gray-800">{patient.name}</p>
                          <p className="text-sm text-gray-500">{patient.email}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="col-span-1 lg:col-span-2 shadow-xl border-0">
            <div className="bg-gradient-to-r from-violet-600 to-purple-600 text-white p-6">
              <CardTitle className="text-lg flex items-center gap-3">
                <div className="w-10 h-10 bg-white/20 backdrop-blur rounded-lg flex items-center justify-center">
                  <FileText className="w-5 h-5" />
                </div>
                Recent Prescriptions
              </CardTitle>
              <CardDescription className="text-violet-100 mt-1">Prescriptions you've made</CardDescription>
            </div>
            <CardContent className="pt-6">
              {prescriptions.length === 0 ? (
                <div className="text-center py-8">
                  <FileText className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                  <p className="text-gray-500">No prescriptions yet.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {prescriptions.slice(0, 6).map((rx) => (
                    <div key={rx._id} className="p-4 bg-gradient-to-r from-violet-50 to-purple-50 rounded-xl border border-violet-200">
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="font-semibold text-violet-700">{rx.medication_name}</p>
                          <p className="text-sm text-gray-600">{rx.dosage} - {rx.frequency}</p>
                          <p className="text-sm text-gray-500 mt-1">Patient: {rx.patient?.name}</p>
                        </div>
                        <span className={`text-xs px-2 py-1 rounded ${rx.is_active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'}`}>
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
      </main>
    </div>
  );
}
