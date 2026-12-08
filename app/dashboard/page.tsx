'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import DashboardHeader from '@/frontend/components/DashboardHeader';
import MedicationsList from '@/frontend/components/MedicationsList';
import HealthMetricsForm from '@/frontend/components/HealthMetricsForm';
import InsightsCard from '@/frontend/components/InsightsCard';
import HealthAnalytics from '@/frontend/components/HealthAnalytics';
import AdherenceChart from '@/frontend/components/AdherenceChart';
import SymptomsTracker from '@/frontend/components/SymptomsTracker';
import RemindersManager from '@/frontend/components/RemindersManager';
import DoseSchedule from '@/frontend/components/DoseSchedule';
import GreetingHelper from '@/frontend/components/GreetingHelper';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
  Activity, Pill, Brain, BarChart3, FileText, 
  Heart, Thermometer, Droplets, Moon, ChevronRight,
  CheckCircle2, AlertCircle, Clock, AlertTriangle, Sparkles
} from 'lucide-react';
import { capitalizeName } from '@/lib/utils';

interface User {
  name: string;
  email: string;
  id: string;
  role: string;
}

interface Prescription {
  _id: string;
  physician: { name: string; email: string; specialization?: string };
  medication_name: string;
  dosage: string;
  frequency: string;
  instructions?: string;
  is_active: boolean;
  start_date: string;
}

interface HealthTip {
  icon: React.ReactNode;
  title: string;
  description: string;
  color: string;
}

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);
  const [selectedMedication, setSelectedMedication] = useState<string | null>(null);
  const [selectedMedicationName, setSelectedMedicationName] = useState<string>('');

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const response = await fetch('/api/auth/verify', { credentials: 'include' });

        if (!response.ok) {
          router.push('/login');
          return;
        }

        const data = await response.json();
        if (data.authenticated) {
          if (data.user.role === 'physician') {
            router.push('/physician');
            return;
          }
          if (data.user.role === 'doctor') {
            router.push('/doctor');
            return;
          }
          if (data.user.role === 'nurse') {
            router.push('/nurse');
            return;
          }
          if (data.user.role === 'admin') {
            router.push('/admin');
            return;
          }

          setUser({ 
            name: data.user?.email?.split('@')[0] || 'User',
            email: data.user?.email,
            id: data.user?.userId,
            role: data.user?.role || 'patient'
          });
          fetchPrescriptions();
        } else {
          router.push('/login');
        }
      } catch (error) {
        console.error('Auth check error:', error);
        router.push('/login');
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, [router]);

  const fetchPrescriptions = async () => {
    try {
      const response = await fetch('/api/prescriptions');
      if (response.ok) {
        const data = await response.json();
        setPrescriptions(data.prescriptions || []);
      }
    } catch (error) {
      console.error('Failed to fetch prescriptions:', error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-cyan-100 via-white to-teal-100">
        <div className="text-center">
          <div className="relative">
            <div className="w-24 h-24 mx-auto mb-6 bg-gradient-to-br from-cyan-500 to-teal-500 rounded-full flex items-center justify-center animate-pulse shadow-lg">
              <Pill className="w-12 h-12 text-white" />
            </div>
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-24 h-24 border-4 border-violet-200 rounded-full animate-spin" style={{ animationDuration: '3s' }}></div>
          </div>
          <p className="text-xl font-semibold text-gray-700 dark:text-slate-200 animate-pulse">Loading your health dashboard...</p>
          <p className="text-gray-500 dark:text-slate-400 mt-2">Preparing your personalized experience</p>
        </div>
      </div>
    );
  }

  const handleDataUpdated = () => {
    setRefreshKey((prev) => prev + 1);
    fetchPrescriptions();
  };

  const handleSetReminder = (medicationId: string, medicationName: string) => {
    setSelectedMedication(medicationId);
    setSelectedMedicationName(medicationName);
  };

  const healthTips: HealthTip[] = [
    { icon: <Droplets className="w-5 h-5" />, title: 'Stay Hydrated', description: 'Drink at least 8 glasses of water daily', color: 'text-blue-500' },
    { icon: <Moon className="w-5 h-5" />, title: 'Good Sleep', description: 'Aim for 7-9 hours of sleep', color: 'text-indigo-500' },
    { icon: <Activity className="w-5 h-5" />, title: 'Stay Active', description: '30 minutes of exercise daily', color: 'text-green-500' },
    { icon: <Heart className="w-5 h-5" />, title: 'Monitor Vitals', description: 'Track your health metrics', color: 'text-red-500' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-cyan-50 via-white to-teal-50 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
      <DashboardHeader userName={user?.name} userRole={user?.role} />

      <main className="container mx-auto px-4 py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-cyan-600 to-teal-600 bg-clip-text text-transparent">
            Welcome back, {capitalizeName(user?.name)}! 👋
          </h1>
          <p className="text-gray-600 dark:text-slate-300 mt-2">Everything you need for your health, in one simple view.</p>
        </div>

        <GreetingHelper name={user?.name} role={user?.role} />

        {/* Section Quick Nav */}
        <div className="mb-8 flex flex-wrap gap-3">
          {[
            { href: '#overview', label: 'Overview', icon: <Activity className="w-4 h-4" /> },
            { href: '#prescriptions', label: 'Prescriptions', icon: <FileText className="w-4 h-4" /> },
            { href: '#health', label: 'Health Tracking', icon: <Heart className="w-4 h-4" /> },
            { href: '#reminders', label: 'Reminders', icon: <Clock className="w-4 h-4" /> },
            { href: '#adherence', label: 'Adherence', icon: <CheckCircle2 className="w-4 h-4" /> },
            { href: '#symptoms', label: 'Symptoms', icon: <AlertCircle className="w-4 h-4" /> },
            { href: '/test-ml', label: 'ML Insights', icon: <Brain className="w-4 h-4" /> },
          ].map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white dark:bg-slate-900/80 shadow-sm border border-cyan-100 dark:border-slate-700 text-sm text-gray-700 dark:text-slate-100 hover:bg-gradient-to-r hover:from-cyan-50 hover:to-teal-50 dark:hover:bg-slate-800 transition-all"
            >
              {item.icon}
              <span>{item.label}</span>
            </a>
          ))}
          <Link href="/analytics" className="ml-auto">
            <Button className="bg-gradient-to-r from-cyan-500 to-teal-500 hover:from-cyan-600 hover:to-teal-600 text-white shadow-lg hover:shadow-xl transition-all">
              <BarChart3 className="w-4 h-4 mr-2" />
              Analytics
            </Button>
          </Link>
        </div>

        {/* Quick Stats */}
        <section id="overview" className="mb-10 scroll-mt-24">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            {[
              { icon: <Pill className="w-6 h-6" />, label: 'Active Medications', value: prescriptions.filter(p => p.is_active).length, color: 'from-cyan-500 to-teal-500', bgColor: 'bg-cyan-100' },
              { icon: <Activity className="w-6 h-6" />, label: 'Health Score', value: '85%', color: 'from-green-500 to-emerald-500', bgColor: 'bg-green-100' },
              { icon: <CheckCircle2 className="w-6 h-6" />, label: 'Adherence', value: '92%', color: 'from-blue-500 to-cyan-500', bgColor: 'bg-blue-100' },
              { icon: <Clock className="w-6 h-6" />, label: 'Next Dose', value: '2h', color: 'from-amber-500 to-orange-500', bgColor: 'bg-amber-100' },
            ].map((stat, index) => (
              <Card key={index} className="border-0 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between mb-2">
                    <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${stat.color} ${stat.bgColor} flex items-center justify-center`}>
                      {stat.icon}
                    </div>
                  </div>
                  <p className="text-2xl font-bold text-gray-800 dark:text-slate-50">{stat.value}</p>
                  <p className="text-sm text-gray-500 dark:text-slate-400">{stat.label}</p>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Health Tips */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            {healthTips.map((tip, index) => (
              <div key={index} className="flex items-center gap-3 p-4 bg-white dark:bg-slate-900 rounded-xl shadow-md hover:shadow-lg transition-shadow border border-transparent dark:border-slate-800">
                <div className={`${tip.color} bg-gray-50 p-3 rounded-lg`}>
                  {tip.icon}
                </div>
                <div>
                  <p className="font-semibold text-gray-800 dark:text-slate-100 text-sm">{tip.title}</p>
                  <p className="text-xs text-gray-500 dark:text-slate-400">{tip.description}</p>
                </div>
              </div>
            ))}
          </div>

          {/* AI/ML Recommendations Card */}
          <div className="mb-8">
            <Link href="/test-ml">
              <Card className="border-0 shadow-lg hover:shadow-xl transition-all bg-gradient-to-r from-teal-500 to-emerald-500 text-white cursor-pointer overflow-hidden relative group">
                <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2 group-hover:scale-150 transition-transform"></div>
                <div className="absolute bottom-0 left-0 w-32 h-32 bg-white/10 rounded-full translate-y-1/2 -translate-x-1/2 group-hover:scale-150 transition-transform"></div>
                <CardContent className="pt-6 pb-6 relative z-10">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <Brain className="w-6 h-6" />
                        <h3 className="text-xl font-bold">AI-Powered Insights</h3>
                      </div>
                      <p className="text-white/90 mb-4">Get personalized medication timing, lifestyle recommendations, and risk assessments powered by ML.</p>
                      <div className="flex items-center gap-2 text-sm font-medium">
                        <span>Explore ML Features</span>
                        <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                      </div>
                    </div>
                    <div className="hidden md:block">
                      <div className="w-16 h-16 rounded-full bg-white/20 flex items-center justify-center">
                        <Sparkles className="w-8 h-8" />
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
          </div>

          {/* Insights + Compact Prescriptions snapshot */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <InsightsCard refresh={refreshKey > 0} />
            </div>

            <Card className="border-0 shadow-xl overflow-hidden dark:bg-slate-900 dark:border-slate-800">
              <div className="bg-gradient-to-r from-cyan-500 to-teal-500 text-white p-6">
                <CardTitle className="flex items-center gap-2">
                  <FileText className="w-5 h-5" />
                  Your Prescriptions
                </CardTitle>
                <CardDescription className="text-cyan-100 mt-1">Medications prescribed for you</CardDescription>
              </div>
              <CardContent className="p-6">
                {prescriptions.length === 0 ? (
                  <div className="text-center py-8">
                    <div className="w-16 h-16 mx-auto mb-4 bg-gray-100 dark:bg-slate-800 rounded-full flex items-center justify-center">
                      <Pill className="w-8 h-8 text-gray-400" />
                    </div>
                    <p className="text-gray-500 dark:text-slate-300">No prescriptions yet</p>
                    <p className="text-sm text-gray-400 dark:text-slate-500 mt-1">Your physician will prescribe medications for you</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {prescriptions.slice(0, 3).map((rx) => (
                      <div key={rx._id} className="p-4 bg-gray-50 dark:bg-slate-900 rounded-xl hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors group">
                        <div className="flex justify-between items-start">
                          <div>
                            <p className="font-semibold text-gray-800 dark:text-slate-100 flex items-center gap-2">
                              {rx.medication_name}
                              <ChevronRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity" />
                            </p>
                            <p className="text-sm text-gray-500 dark:text-slate-300">{rx.dosage} • {rx.frequency}</p>
                          </div>
                          <span className={`px-2 py-1 rounded-full text-xs ${rx.is_active ? 'bg-green-100 text-green-700 dark:bg-green-900/50 dark:text-green-300' : 'bg-gray-100 text-gray-600 dark:bg-slate-800 dark:text-slate-300'}`}>
                            {rx.is_active ? 'Active' : 'Inactive'}
                          </span>
                        </div>
                      </div>
                    ))}
                    {prescriptions.length > 3 && (
                      <p className="text-xs text-gray-500 dark:text-slate-400 mt-1">
                        Showing 3 of {prescriptions.length} prescriptions.
                      </p>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </section>

        {/* Full Prescriptions Section */}
        <section id="prescriptions" className="mb-10 scroll-mt-24">
          <Card className="border-0 shadow-xl overflow-hidden dark:bg-slate-900 dark:border-slate-800">
            <div className="bg-gradient-to-r from-cyan-500 to-teal-500 text-white p-6">
              <CardTitle className="flex items-center gap-2">
                <FileText className="w-5 h-5" />
                All Prescriptions
              </CardTitle>
              <CardDescription className="text-cyan-100 mt-1">Complete list of your prescribed medications</CardDescription>
            </div>
            <CardContent className="p-6">
              {prescriptions.length === 0 ? (
                  <div className="text-center py-16">
                    <div className="w-24 h-24 mx-auto mb-6 bg-gradient-to-br from-cyan-100 to-teal-100 dark:from-slate-800 dark:to-slate-700 rounded-full flex items-center justify-center">
                      <Pill className="w-12 h-12 text-cyan-400" />
                    </div>
                    <h3 className="text-xl font-semibold text-gray-700 dark:text-slate-100 mb-2">No prescriptions yet</h3>
                    <p className="text-gray-500 dark:text-slate-300 max-w-md mx-auto">
                      Your physician will prescribe medications for you. Once prescribed, they will appear here with detailed instructions.
                    </p>
                  </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {prescriptions.map((rx) => (
                    <div key={rx._id} className="p-6 bg-gradient-to-br from-gray-50 to-gray-100 dark:from-slate-900 dark:to-slate-800 rounded-2xl hover:shadow-lg transition-all">
                      <div className="flex justify-between items-start mb-4">
                        <div className="w-12 h-12 bg-gradient-to-br from-cyan-500 to-teal-500 rounded-xl flex items-center justify-center text-white">
                          <Pill className="w-6 h-6" />
                        </div>
                        <span className={`px-3 py-1 rounded-full text-sm font-medium ${rx.is_active ? 'bg-green-100 text-green-700 dark:bg-green-900/50 dark:text-green-300' : 'bg-gray-100 text-gray-600 dark:bg-slate-800 dark:text-slate-300'}`}>
                          {rx.is_active ? 'Active' : 'Inactive'}
                        </span>
                      </div>
                      <h3 className="text-xl font-bold text-gray-800 dark:text-slate-100 mb-2">{rx.medication_name}</h3>
                      <div className="space-y-2 text-sm text-gray-600 dark:text-slate-300">
                        <div className="flex justify-between">
                          <span>Dosage:</span>
                          <span className="font-medium">{rx.dosage}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Frequency:</span>
                          <span className="font-medium">{rx.frequency}</span>
                        </div>
                        {rx.instructions && (
                          <div className="p-3 bg-blue-50 dark:bg-blue-950/40 rounded-lg mt-3">
                            <p className="text-blue-700 dark:text-blue-200 text-xs">💡 {rx.instructions}</p>
                          </div>
                        )}
                        <div className="pt-3 border-t border-gray-200 dark:border-slate-700 mt-3">
                          <p className="text-gray-500 dark:text-slate-400">Prescribed by: Dr. {rx.physician?.name}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </section>

        {/* Health Tracking Section */}
        <section id="health" className="mb-10 scroll-mt-24">
          <div className="mb-4">
            <h2 className="text-2xl font-bold text-gray-800 dark:text-slate-50 flex items-center gap-2">
              <Heart className="w-5 h-5 text-red-500" />
              Health Tracking
            </h2>
            <p className="text-sm text-gray-600 dark:text-slate-300">Record your vitals and see your recent trends.</p>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="border-0 shadow-xl overflow-hidden dark:bg-slate-900 dark:border-slate-800">
              <div className="bg-gradient-to-r from-green-500 to-emerald-500 text-white p-6">
                <CardTitle className="flex items-center gap-2">
                  <Heart className="w-5 h-5" />
                  Track Vitals
                </CardTitle>
                <CardDescription className="text-green-100 mt-1">Record your health metrics</CardDescription>
              </div>
              <CardContent className="p-6">
                <HealthMetricsForm onMetricAdded={handleDataUpdated} />
              </CardContent>
            </Card>

            <div className="space-y-6">
              <HealthAnalytics refresh={refreshKey} />
              <AdherenceChart refresh={refreshKey} />
            </div>
          </div>
        </section>

        {/* Reminders Section */}
        <section id="reminders" className="mb-10 scroll-mt-24">
          <div className="mb-4">
            <h2 className="text-2xl font-bold text-gray-800 dark:text-slate-50 flex items-center gap-2">
              <Clock className="w-5 h-5 text-blue-500" />
              Medication Reminders
            </h2>
            <p className="text-sm text-gray-600 dark:text-slate-300">Never miss a dose: set up reminders for your active prescriptions.</p>
          </div>
          <Card className="border-0 shadow-xl overflow-hidden dark:bg-slate-900 dark:border-slate-800">
            <div className="bg-gradient-to-r from-blue-500 to-cyan-500 text-white p-6">
              <CardTitle className="flex items-center gap-2">
                <Clock className="w-5 h-5" />
                Manage Reminders
              </CardTitle>
              <CardDescription className="text-blue-100 mt-1">Choose a medication and customize your reminders</CardDescription>
            </div>
            <CardContent className="p-6">
              {prescriptions.length === 0 ? (
                <div className="text-center py-16">
                  <div className="w-24 h-24 mx-auto mb-6 bg-gradient-to-br from-blue-100 to-cyan-100 rounded-full flex items-center justify-center">
                    <Pill className="w-12 h-12 text-blue-400" />
                  </div>
                    <h3 className="text-xl font-semibold text-gray-700 dark:text-slate-100 mb-2">No prescriptions yet</h3>
                    <p className="text-gray-500 dark:text-slate-300 max-w-md mx-auto">
                    You need to have prescriptions before you can set up reminders. Contact your physician.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  <p className="text-gray-600 dark:text-slate-300 mb-4">Select a prescription to manage reminders:</p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {prescriptions.filter(p => p.is_active).map((rx, idx) => {
                      const colors = [
                        'from-emerald-500 to-sky-500',
                        'from-purple-500 to-violet-500',
                        'from-cyan-500 to-sky-500',
                        'from-cyan-500 to-teal-500',
                        'from-emerald-500 to-green-500',
                        'from-amber-500 to-orange-500',
                      ];
                      const colorIdx = idx % colors.length;
                      return (
                        <div 
                          key={rx._id} 
                          className={`p-4 rounded-2xl border-2 cursor-pointer transition-all transform hover:scale-102 ${
                            selectedMedication === rx._id 
                              ? 'border-blue-500 bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-slate-800 dark:to-slate-900 shadow-lg' 
                              : 'border-gray-200 hover:border-blue-300 hover:shadow-md bg-white dark:bg-slate-900 dark:border-slate-700'
                          }`}
                          onClick={() => handleSetReminder(rx._id, rx.medication_name)}
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <div className={`w-12 h-12 bg-gradient-to-br ${colors[colorIdx]} rounded-xl flex items-center justify-center text-white shadow-lg`}>
                                <Pill className="w-6 h-6" />
                              </div>
                              <div>
                                <p className="font-bold text-gray-800 dark:text-slate-100">{rx.medication_name}</p>
                                <p className="text-sm text-gray-500 dark:text-slate-300">{rx.dosage} • {rx.frequency}</p>
                              </div>
                            </div>
                            {selectedMedication === rx._id && (
                              <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center shadow-lg">
                                <CheckCircle2 className="w-5 h-5 text-white" />
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {selectedMedication && (
                    <div className="mt-6">
                      <RemindersManager 
                        medicationId={selectedMedication} 
                        medicationName={selectedMedicationName}
                        onReminderAdded={handleDataUpdated}
                      />
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </section>

        <section id="adherence" className="mb-10 scroll-mt-24">
          <DoseSchedule refresh={refreshKey} onDoseUpdated={handleDataUpdated} />
        </section>

        {/* Symptoms Section */}
        <section id="symptoms" className="mb-10 scroll-mt-24">
          <div className="mb-4">
            <h2 className="text-2xl font-bold text-gray-800 dark:text-slate-50 flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-amber-500" />
              Symptoms & Side Effects
            </h2>
            <p className="text-sm text-gray-600 dark:text-slate-300">Report how you feel so your care team can respond quickly.</p>
          </div>
          <Card className="border-0 shadow-xl overflow-hidden dark:bg-slate-900 dark:border-slate-800">
            <div className="bg-gradient-to-r from-amber-500 to-orange-500 text-white p-6">
              <CardTitle className="flex items-center gap-2">
                <AlertCircle className="w-5 h-5" />
                Symptoms Tracker
              </CardTitle>
              <CardDescription className="text-amber-100 mt-1">Report and monitor side effects</CardDescription>
            </div>
            <CardContent className="p-6">
              <SymptomsTracker onSymptomAdded={handleDataUpdated} />
            </CardContent>
          </Card>
        </section>

        {/* Footer */}
        <div className="mt-12 p-8 bg-gradient-to-r from-cyan-50 to-teal-50 dark:from-slate-900 dark:to-slate-800 border border-cyan-100 dark:border-slate-700 rounded-2xl text-center">
          <div className="flex items-center justify-center gap-2 mb-3">
            <Brain className="w-5 h-5 text-cyan-500" />
            <span className="font-semibold text-cyan-700">AI-Powered Insights</span>
          </div>
          <p className="text-gray-600 dark:text-slate-300 max-w-2xl mx-auto">
            💡 <span className="font-medium">Pro Tip:</span> Regularly update your health metrics for better AI-powered insights and adherence predictions. The more data you provide, the smarter your health recommendations become.
          </p>
        </div>
      </main>
    </div>
  );
}
