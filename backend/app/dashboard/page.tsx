'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import DashboardHeader from '@/components/DashboardHeader';
import MedicationForm from '@/components/MedicationForm';
import MedicationsList from '@/components/MedicationsList';
import HealthMetricsForm from '@/components/HealthMetricsForm';
import InsightsCard from '@/components/InsightsCard';
import HealthAnalytics from '@/components/HealthAnalytics';
import AdherenceChart from '@/components/AdherenceChart';
import SymptomsTracker from '@/components/SymptomsTracker';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Activity, Pill, Brain, BarChart3 } from 'lucide-react';

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const response = await fetch('/api/auth/verify', {
          credentials: 'include',
        });

        if (!response.ok) {
          console.log('[v0] Auth verification failed, redirecting to login');
          router.push('/login');
          return;
        }

        const data = await response.json();
        if (data.authenticated) {
          console.log('[v0] User authenticated:', data.user);
          setUser({ 
            name: data.user?.email?.split('@')[0] || 'User',
            email: data.user?.email,
            id: data.user?.userId
          });
        } else {
          console.log('[v0] Not authenticated, redirecting to login');
          router.push('/login');
        }
      } catch (error) {
        console.error('[v0] Auth check error:', error);
        router.push('/login');
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, [router]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <div className="w-16 h-16 mx-auto mb-4 bg-gradient-to-br from-primary to-secondary rounded-full flex items-center justify-center">
            <span className="text-3xl animate-bounce">💊</span>
          </div>
          <p className="text-lg font-semibold text-foreground">Loading your health dashboard...</p>
        </div>
      </div>
    );
  }

  const handleDataUpdated = () => {
    setRefreshKey((prev) => prev + 1);
  };

  return (
    <div className="min-h-screen bg-background">
      <DashboardHeader userName={user?.name} />

      <main className="container mx-auto px-4 py-8">
        {/* Hero Section with Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <Card className="bg-gradient-to-br from-primary/10 to-primary/5 border-2 border-primary/20">
            <CardContent className="pt-6">
              <div className="text-center">
                <Pill className="w-8 h-8 text-primary mx-auto mb-2" />
                <p className="text-sm text-muted-foreground">Active Medications</p>
                <p className="text-3xl font-bold text-primary mt-1">--</p>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-secondary/10 to-secondary/5 border-2 border-secondary/20">
            <CardContent className="pt-6">
              <div className="text-center">
                <Activity className="w-8 h-8 text-secondary mx-auto mb-2" />
                <p className="text-sm text-muted-foreground">Daily Check-ins</p>
                <p className="text-3xl font-bold text-secondary mt-1">--</p>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-accent/10 to-accent/5 border-2 border-accent/20">
            <CardContent className="pt-6">
              <div className="text-center">
                <Brain className="w-8 h-8 text-accent mx-auto mb-2" />
                <p className="text-sm text-muted-foreground">AI Insights</p>
                <p className="text-3xl font-bold text-accent mt-1">Ready</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content Tabs */}
        <Tabs defaultValue="overview" className="mb-8">
          <div className="flex justify-between items-center mb-4">
            <TabsList className="grid w-full grid-cols-4 bg-muted p-1 rounded-lg border border-primary/20">
              <TabsTrigger value="overview" className="data-[state=active]:bg-primary data-[state=active]:text-white">
                Overview
              </TabsTrigger>
              <TabsTrigger value="medications" className="data-[state=active]:bg-primary data-[state=active]:text-white">
                Medications
              </TabsTrigger>
              <TabsTrigger value="health" className="data-[state=active]:bg-primary data-[state=active]:text-white">
                Health Metrics
              </TabsTrigger>
              <TabsTrigger value="symptoms" className="data-[state=active]:bg-primary data-[state=active]:text-white">
                Symptoms
              </TabsTrigger>
            </TabsList>
            <Link href="/analytics">
              <Button className="ml-4 bg-gradient-to-r from-secondary to-blue-500 hover:opacity-90 text-white">
                <BarChart3 className="w-4 h-4 mr-2" />
                Analytics
              </Button>
            </Link>
          </div>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            <InsightsCard refresh={refreshKey} />

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div>
                <h2 className="text-2xl font-bold mb-4 text-foreground">Quick Add</h2>
                <MedicationForm onMedicationAdded={handleDataUpdated} />
              </div>
              <div>
                <h2 className="text-2xl font-bold mb-4 text-foreground">Track Vitals</h2>
                <HealthMetricsForm onMetricAdded={handleDataUpdated} />
              </div>
            </div>
          </TabsContent>

          {/* Medications Tab */}
          <TabsContent value="medications" className="space-y-6">
            <MedicationsList refresh={refreshKey} />
            <div className="pt-4">
              <h2 className="text-2xl font-bold mb-4 text-foreground">Add New Medication</h2>
              <MedicationForm onMedicationAdded={handleDataUpdated} />
            </div>
          </TabsContent>

          {/* Health Metrics Tab */}
          <TabsContent value="health" className="space-y-6">
            <Card className="border-2 border-secondary/20">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Activity className="w-5 h-5 text-secondary" />
                  Health Tracking
                </CardTitle>
                <CardDescription>Monitor your vital signs and health indicators</CardDescription>
              </CardHeader>
              <CardContent>
                <HealthMetricsForm onMetricAdded={handleDataUpdated} />
              </CardContent>
            </Card>

            <HealthAnalytics refresh={refreshKey} />
            <AdherenceChart refresh={refreshKey} />
          </TabsContent>

          {/* Symptoms Tab */}
          <TabsContent value="symptoms" className="space-y-6">
            <SymptomsTracker onSymptomAdded={handleDataUpdated} />

            <Card className="border-2 border-destructive/20">
              <CardHeader>
                <CardTitle>Side Effects Overview</CardTitle>
                <CardDescription>Track and monitor any side effects</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">Use the form above to report side effects and symptoms. Our AI will analyze patterns to help you manage them.</p>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Footer Note */}
        <div className="mt-12 p-6 bg-gradient-to-r from-primary/5 to-secondary/5 border-2 border-primary/20 rounded-lg text-center">
          <p className="text-sm text-muted-foreground">
            💡 <span className="font-semibold">Pro Tip:</span> Regularly update your medication status and health metrics for better AI-powered insights and adherence predictions.
          </p>
        </div>
      </main>
    </div>
  );
}
