'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import DashboardHeader from '@/components/DashboardHeader';
import HealthAnalytics from '@/components/HealthAnalytics';
import AdherenceChart from '@/components/AdherenceChart';
import AIInsightsCard from '@/components/AIInsightsCard';
import AIChat from '@/components/AIChat';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { ArrowLeft, RefreshCw, Sparkles } from 'lucide-react';
import Link from 'next/link';

export default function AnalyticsPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);
  const [sideEffectsData, setSideEffectsData] = useState<any[]>([]);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const response = await fetch('/api/insights');
        if (response.status === 401) {
          router.push('/login');
        } else {
          setUser({ name: 'User', id: 'user123' }); // In production, get from auth

          // Fetch side effects data
          const insightsData = await response.json();
          if (insightsData.sideEffects) {
            const chartData = insightsData.sideEffects.map((effect: any) => ({
              name: effect.medicationName,
              severity: effect.averageSeverity,
              incidents: effect.symptomCount,
            }));
            setSideEffectsData(chartData);
          }
        }
      } catch (error) {
        router.push('/login');
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, [router]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background dark:bg-slate-950">
        <div className="text-center">
          <div className="w-16 h-16 mx-auto mb-4 bg-gradient-to-br from-primary to-secondary rounded-full flex items-center justify-center">
            <span className="text-3xl animate-bounce">📊</span>
          </div>
          <p className="text-lg font-semibold text-foreground dark:text-white">Loading analytics...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background dark:bg-slate-950">
      <DashboardHeader userName={user?.name} />

      <main className="container mx-auto px-4 py-8">
        {/* Back Button and Title */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <Link href="/dashboard">
              <Button variant="outline" size="sm" className="border-2 border-primary/20 bg-transparent dark:border-slate-600 dark:hover:bg-slate-800 dark:text-slate-200">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Dashboard
              </Button>
            </Link>
            <h1 className="text-4xl font-bold text-slate-800 dark:text-white">Health Analytics</h1>
          </div>
          <Button onClick={() => setRefreshKey((prev) => prev + 1)} variant="outline" className="border-2 border-primary/20 dark:border-slate-600 dark:hover:bg-slate-800 dark:text-slate-200">
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh
          </Button>
        </div>

        {/* AI Insights Section */}
        <div className="mb-8">
          <div className="flex items-center gap-2 mb-4">
            <Sparkles className="h-6 w-6 text-purple-500" />
            <h2 className="text-2xl font-bold text-slate-800 dark:text-white">AI-Powered Insights</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <AIInsightsCard
              userId={user?.id}
              type="insights"
              title="Medication Insights"
              description="Get AI-powered analysis of your medication regimen and adherence patterns"
            />
            <AIInsightsCard
              userId={user?.id}
              type="recommendations"
              title="Health Recommendations"
              description="Personalized wellness tips based on your health metrics and medications"
            />
            <AIInsightsCard
              userId={user?.id}
              type="interactions"
              title="Drug Interaction Analysis"
              description="AI analysis of potential interactions between your medications"
            />
          </div>
        </div>

        {/* Main Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          <AdherenceChart refresh={refreshKey} />
          <HealthAnalytics refresh={refreshKey} />
        </div>

        {/* AI Chat Section */}
        <div className="mb-8">
          <AIChat userId={user?.id} />
        </div>

        {/* Side Effects Analysis */}
        {sideEffectsData.length > 0 && (
          <Card className="border-2 border-destructive/20 mb-6 bg-white dark:bg-slate-900">
            <CardHeader>
              <CardTitle className="text-slate-800 dark:text-white">Side Effects Monitoring</CardTitle>
              <CardDescription className="text-slate-600 dark:text-slate-300">Severity and frequency of reported side effects</CardDescription>
            </CardHeader>
            <CardContent className="pt-6 dark:bg-slate-900">
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={sideEffectsData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--muted))" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'hsl(var(--background))',
                      border: '2px solid hsl(var(--destructive))',
                      borderRadius: '8px',
                    }}
                  />
                  <Legend />
                  <Bar dataKey="severity" stackId="a" fill="hsl(var(--destructive))" name="Avg Severity" />
                  <Bar dataKey="incidents" stackId="a" fill="hsl(var(--accent))" name="Incidents" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        )}

        {/* Insights Summary */}
        <Card className="border-2 border-primary/20 bg-gradient-to-r from-primary/5 to-secondary/5 dark:from-slate-900 dark:to-slate-800">
          <CardHeader>
            <CardTitle className="text-slate-800 dark:text-white">Analytics Summary</CardTitle>
            <CardDescription className="text-slate-600 dark:text-slate-300">Key metrics and recommendations</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="p-4 bg-white dark:bg-slate-900 rounded-lg border border-primary/20">
                <p className="text-sm text-slate-600 dark:text-slate-300 font-semibold">TREND ANALYSIS</p>
                <p className="text-lg font-bold text-primary mt-2">Monitor your health patterns to identify correlations with medications</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">Consistent tracking helps our AI make better predictions</p>
              </div>
              <div className="p-4 bg-white dark:bg-slate-900 rounded-lg border border-secondary/20">
                <p className="text-sm text-slate-600 dark:text-slate-300 font-semibold">ADHERENCE TIPS</p>
                <p className="text-lg font-bold text-secondary mt-2">Improve medication compliance by setting reminders at consistent times</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">70%+ adherence rate significantly improves health outcomes</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
