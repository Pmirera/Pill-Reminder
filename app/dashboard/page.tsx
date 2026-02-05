'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import DashboardHeader from '@/components/DashboardHeader';
import MedicationsList from '@/components/MedicationsList';
import HealthMetricsForm from '@/components/HealthMetricsForm';
import InsightsCard from '@/components/InsightsCard';
import HealthAnalytics from '@/components/HealthAnalytics';
import AdherenceChart from '@/components/AdherenceChart';
import SymptomsTracker from '@/components/SymptomsTracker';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { 
  Activity, Pill, Brain, BarChart3, FileText, 
  Heart, Thermometer, Droplets, Moon, ChevronRight,
  CheckCircle2, AlertCircle, Clock, AlertTriangle
} from 'lucide-react';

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
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-violet-100 via-white to-indigo-100">
        <div className="text-center">
          <div className="relative">
            <div className="w-24 h-24 mx-auto mb-6 bg-gradient-to-br from-violet-500 to-indigo-500 rounded-full flex items-center justify-center animate-pulse shadow-lg">
              <Pill className="w-12 h-12 text-white" />
            </div>
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-24 h-24 border-4 border-violet-200 rounded-full animate-spin" style={{ animationDuration: '3s' }}></div>
          </div>
          <p className="text-xl font-semibold text-gray-700 animate-pulse">Loading your health dashboard...</p>
          <p className="text-gray-500 mt-2">Preparing your personalized experience</p>
        </div>
      </div>
    );
  }

  const handleDataUpdated = () => {
    setRefreshKey((prev) => prev + 1);
    fetchPrescriptions();
  };

  const healthTips: HealthTip[] = [
    { icon: <Droplets className="w-5 h-5" />, title: 'Stay Hydrated', description: 'Drink at least 8 glasses of water daily', color: 'text-blue-500' },
    { icon: <Moon className="w-5 h-5" />, title: 'Good Sleep', description: 'Aim for 7-9 hours of sleep', color: 'text-indigo-500' },
    { icon: <Activity className="w-5 h-5" />, title: 'Stay Active', description: '30 minutes of exercise daily', color: 'text-green-500' },
    { icon: <Heart className="w-5 h-5" />, title: 'Monitor Vitals', description: 'Track your health metrics', color: 'text-red-500' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-violet-50 via-white to-indigo-50">
      <DashboardHeader userName={user?.name} userRole={user?.role} />

      <main className="container mx-auto px-4 py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-violet-600 to-indigo-600 bg-clip-text text-transparent">
            Welcome back, {user?.name}! 👋
          </h1>
          <p className="text-gray-600 mt-2">Here's an overview of your health journey</p>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            { icon: <Pill className="w-6 h-6" />, label: 'Active Medications', value: prescriptions.filter(p => p.is_active).length, color: 'from-violet-500 to-purple-500', bgColor: 'bg-violet-100' },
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
                <p className="text-2xl font-bold text-gray-800">{stat.value}</p>
                <p className="text-sm text-gray-500">{stat.label}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Health Tips */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {healthTips.map((tip, index) => (
            <div key={index} className="flex items-center gap-3 p-4 bg-white rounded-xl shadow-md hover:shadow-lg transition-shadow">
              <div className={`${tip.color} bg-gray-50 p-3 rounded-lg`}>
                {tip.icon}
              </div>
              <div>
                <p className="font-semibold text-gray-800 text-sm">{tip.title}</p>
                <p className="text-xs text-gray-500">{tip.description}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Main Content */}
        <Tabs defaultValue="overview" className="mb-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
            <TabsList className="grid w-full md:w-auto grid-cols-4 bg-white shadow-lg p-1 rounded-xl border-0">
              {[
                { value: 'overview', label: 'Overview', icon: <Activity className="w-4 h-4 mr-2" /> },
                { value: 'prescriptions', label: 'Prescriptions', icon: <FileText className="w-4 h-4 mr-2" /> },
                { value: 'health', label: 'Health', icon: <Heart className="w-4 h-4 mr-2" /> },
                { value: 'symptoms', label: 'Symptoms', icon: <AlertCircle className="w-4 h-4 mr-2" /> },
              ].map((tab) => (
                <TabsTrigger 
                  key={tab.value} 
                  value={tab.value}
                  className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-violet-500 data-[state=active]:to-indigo-500 data-[state=active]:text-white rounded-lg transition-all"
                >
                  <span className="flex items-center">{tab.icon}{tab.label}</span>
                </TabsTrigger>
              ))}
            </TabsList>
            <Link href="/analytics">
              <Button className="bg-gradient-to-r from-violet-500 to-indigo-500 hover:from-violet-600 hover:to-indigo-600 text-white shadow-lg hover:shadow-xl transition-all">
                <BarChart3 className="w-4 h-4 mr-2" />
                Analytics
              </Button>
            </Link>
          </div>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2">
                <InsightsCard refresh={refreshKey > 0} />
              </div>
              
              {/* Prescriptions */}
              <Card className="border-0 shadow-xl overflow-hidden">
                <div className="bg-gradient-to-r from-violet-500 to-indigo-500 text-white p-6">
                  <CardTitle className="flex items-center gap-2">
                    <FileText className="w-5 h-5" />
                    Your Prescriptions
                  </CardTitle>
                  <CardDescription className="text-violet-100 mt-1">Medications prescribed for you</CardDescription>
                </div>
                <CardContent className="p-6">
                  {prescriptions.length === 0 ? (
                    <div className="text-center py-8">
                      <div className="w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
                        <Pill className="w-8 h-8 text-gray-400" />
                      </div>
                      <p className="text-gray-500">No prescriptions yet</p>
                      <p className="text-sm text-gray-400 mt-1">Your physician will prescribe medications for you</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {prescriptions.slice(0, 3).map((rx) => (
                        <div key={rx._id} className="p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors cursor-pointer group">
                          <div className="flex justify-between items-start">
                            <div>
                              <p className="font-semibold text-gray-800 flex items-center gap-2">
                                {rx.medication_name}
                                <ChevronRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity" />
                              </p>
                              <p className="text-sm text-gray-500">{rx.dosage} - {rx.frequency}</p>
                            </div>
                            <span className={`px-2 py-1 rounded-full text-xs ${rx.is_active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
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

            {/* Health Metrics Quick Add */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card className="border-0 shadow-xl overflow-hidden hover:shadow-2xl transition-shadow">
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

              <Card className="border-0 shadow-xl overflow-hidden hover:shadow-2xl transition-shadow">
                <div className="bg-gradient-to-r from-amber-500 to-orange-500 text-white p-6">
                  <CardTitle className="flex items-center gap-2">
                    <AlertTriangle className="w-5 h-5" />
                    Report Side Effects
                  </CardTitle>
                  <CardDescription className="text-amber-100 mt-1">Notify about any symptoms</CardDescription>
                </div>
                <CardContent className="p-6">
                  <SymptomsTracker onSymptomAdded={handleDataUpdated} />
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Prescriptions Tab */}
          <TabsContent value="prescriptions" className="space-y-6">
            <Card className="border-0 shadow-xl overflow-hidden">
              <div className="bg-gradient-to-r from-violet-500 to-indigo-500 text-white p-6">
                <CardTitle className="flex items-center gap-2">
                  <FileText className="w-5 h-5" />
                  Your Prescriptions
                </CardTitle>
                <CardDescription className="text-violet-100 mt-1">Medications prescribed by your physician</CardDescription>
              </div>
              <CardContent className="p-6">
                {prescriptions.length === 0 ? (
                  <div className="text-center py-16">
                    <div className="w-24 h-24 mx-auto mb-6 bg-gradient-to-br from-violet-100 to-indigo-100 rounded-full flex items-center justify-center">
                      <Pill className="w-12 h-12 text-violet-400" />
                    </div>
                    <h3 className="text-xl font-semibold text-gray-700 mb-2">No prescriptions yet</h3>
                    <p className="text-gray-500 max-w-md mx-auto">Your physician will prescribe medications for you. Once prescribed, they will appear here with detailed instructions.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {prescriptions.map((rx) => (
                      <div key={rx._id} className="p-6 bg-gradient-to-br from-gray-50 to-gray-100 rounded-2xl hover:shadow-lg transition-all">
                        <div className="flex justify-between items-start mb-4">
                          <div className="w-12 h-12 bg-gradient-to-br from-violet-500 to-indigo-500 rounded-xl flex items-center justify-center text-white">
                            <Pill className="w-6 h-6" />
                          </div>
                          <span className={`px-3 py-1 rounded-full text-sm font-medium ${rx.is_active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
                            {rx.is_active ? 'Active' : 'Inactive'}
                          </span>
                        </div>
                        <h3 className="text-xl font-bold text-gray-800 mb-2">{rx.medication_name}</h3>
                        <div className="space-y-2 text-sm text-gray-600">
                          <div className="flex justify-between">
                            <span>Dosage:</span>
                            <span className="font-medium">{rx.dosage}</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Frequency:</span>
                            <span className="font-medium">{rx.frequency}</span>
                          </div>
                          {rx.instructions && (
                            <div className="p-3 bg-blue-50 rounded-lg mt-3">
                              <p className="text-blue-700 text-xs">💡 {rx.instructions}</p>
                            </div>
                          )}
                          <div className="pt-3 border-t mt-3">
                            <p className="text-gray-500">Prescribed by: Dr. {rx.physician?.name}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Health Tab */}
          <TabsContent value="health" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card className="border-0 shadow-xl overflow-hidden">
                <div className="bg-gradient-to-r from-green-500 to-emerald-500 text-white p-6">
                  <CardTitle className="flex items-center gap-2">
                    <Heart className="w-5 h-5" />
                    Health Tracking
                  </CardTitle>
                  <CardDescription className="text-green-100 mt-1">Monitor your vital signs</CardDescription>
                </div>
                <CardContent className="p-6">
                  <HealthMetricsForm onMetricAdded={handleDataUpdated} />
                </CardContent>
              </Card>

              <div className="space-y-6">
                <HealthAnalytics refresh={refreshKey > 0} />
                <AdherenceChart refresh={refreshKey > 0} />
              </div>
            </div>
          </TabsContent>

          {/* Symptoms Tab */}
          <TabsContent value="symptoms" className="space-y-6">
            <Card className="border-0 shadow-xl overflow-hidden">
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
          </TabsContent>
        </Tabs>

        {/* Footer */}
        <div className="mt-12 p-8 bg-gradient-to-r from-violet-50 to-indigo-50 border border-violet-100 rounded-2xl text-center">
          <div className="flex items-center justify-center gap-2 mb-3">
            <Brain className="w-5 h-5 text-violet-500" />
            <span className="font-semibold text-violet-700">AI-Powered Insights</span>
          </div>
          <p className="text-gray-600 max-w-2xl mx-auto">
            💡 <span className="font-medium">Pro Tip:</span> Regularly update your health metrics for better AI-powered insights and adherence predictions. The more data you provide, the smarter your health recommendations become.
          </p>
        </div>
      </main>
    </div>
  );
}
