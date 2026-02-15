'use client';

import { useState } from 'react';
import MLRecommendations from '@/components/MLRecommendations';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/frontend/components/ui/card';
import { Input } from '@/frontend/components/ui/input';
import { Button } from '@/frontend/components/ui/button';
import { Brain, Sparkles, ArrowRight, Loader2, Clock, TrendingUp, Activity, Pill, Home, BarChart3, Settings, User } from 'lucide-react';
import Link from 'next/link';

export default function TestMLPage() {
  const [userId, setUserId] = useState('');
  const [showRecommendations, setShowRecommendations] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleTest = async () => {
    if (userId.trim()) {
      setLoading(true);
      setShowRecommendations(true);
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
      {/* Navbar */}
      <header className="sticky top-0 z-50 w-full border-b bg-white/80 dark:bg-slate-900/80 backdrop-blur-md">
        <div className="container mx-auto px-4">
          <div className="flex h-16 items-center justify-between">
            {/* Logo */}
            <Link href="/" className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
                <Pill className="h-5 w-5 text-white" />
              </div>
              <span className="font-bold text-lg">PillReminder</span>
            </Link>

            {/* Navigation */}
            <nav className="hidden md:flex items-center gap-6">
              <Link href="/dashboard" className="flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
                <Home className="h-4 w-4" />
                Dashboard
              </Link>
              <Link href="/analytics" className="flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
                <BarChart3 className="h-4 w-4" />
                Analytics
              </Link>
              <Link href="/settings" className="flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
                <Settings className="h-4 w-4" />
                Settings
              </Link>
            </nav>

            {/* User Menu */}
            <div className="flex items-center gap-4">
              <Button variant="ghost" size="sm" className="flex items-center gap-2">
                <User className="h-4 w-4" />
                <span className="hidden sm:inline">Profile</span>
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-12">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 mb-4">
            <Brain className="h-8 w-8 text-white" />
          </div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
            ML Recommendations
          </h1>
          <p className="text-muted-foreground mt-4 max-w-2xl mx-auto">
            Experience our AI-powered personalized health recommendations system. 
            Enter your user ID to see medication timing optimization, lifestyle suggestions, and risk assessments.
          </p>
        </div>

        {!showRecommendations ? (
          <Card className="max-w-md mx-auto border-0 shadow-xl">
            <CardHeader className="text-center pb-2">
              <div className="mx-auto w-12 h-12 rounded-full bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center mb-2">
                <Sparkles className="h-6 w-6 text-purple-600 dark:text-purple-400" />
              </div>
              <CardTitle className="text-xl">Test the ML Engine</CardTitle>
              <CardDescription>
                Enter your user ID to generate personalized recommendations
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="relative">
                <Input
                  value={userId}
                  onChange={(e) => setUserId(e.target.value)}
                  placeholder="Enter user ID (e.g., user123)"
                  className="pl-4 pr-12 h-12 text-lg"
                  onKeyPress={(e) => e.key === 'Enter' && handleTest()}
                />
              </div>
              <Button 
                onClick={handleTest} 
                disabled={!userId.trim() || loading}
                className="w-full h-12 text-lg bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
              >
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                    Analyzing...
                  </>
                ) : (
                  <>
                    Generate Recommendations
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </>
                )}
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="max-w-4xl mx-auto">
            <div className="mb-6">
              <Button 
                variant="outline" 
                onClick={() => setShowRecommendations(false)}
                className="mb-4"
              >
                ← Test Another User
              </Button>
              <MLRecommendations userId={userId} />
            </div>
          </div>
        )}

        {/* Features Section */}
        <div className="mt-16 max-w-4xl mx-auto">
          <h2 className="text-2xl font-bold text-center mb-8">ML Features</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="border-0 shadow-lg bg-white/50 dark:bg-slate-800/50">
              <CardContent className="pt-6">
                <div className="w-10 h-10 rounded-lg bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center mb-4">
                  <Clock className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                </div>
                <h3 className="font-semibold mb-2">Timing Optimizer</h3>
                <p className="text-sm text-muted-foreground">
                  Analyzes your medication adherence patterns to find the optimal times for reminders.
                </p>
              </CardContent>
            </Card>
            
            <Card className="border-0 shadow-lg bg-white/50 dark:bg-slate-800/50">
              <CardContent className="pt-6">
                <div className="w-10 h-10 rounded-lg bg-green-100 dark:bg-green-900/30 flex items-center justify-center mb-4">
                  <TrendingUp className="h-5 w-5 text-green-600 dark:text-green-400" />
                </div>
                <h3 className="font-semibold mb-2">Lifestyle Insights</h3>
                <p className="text-sm text-muted-foreground">
                  Provides personalized suggestions for sleep, activity, and stress management.
                </p>
              </CardContent>
            </Card>
            
            <Card className="border-0 shadow-lg bg-white/50 dark:bg-slate-800/50">
              <CardContent className="pt-6">
                <div className="w-10 h-10 rounded-lg bg-red-100 dark:bg-red-900/30 flex items-center justify-center mb-4">
                  <Activity className="h-5 w-5 text-red-600 dark:text-red-400" />
                </div>
                <h3 className="font-semibold mb-2">Risk Assessment</h3>
                <p className="text-sm text-muted-foreground">
                  Calculates personalized risk scores based on your health metrics and behaviors.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="border-t bg-white/50 dark:bg-slate-900/50 mt-16">
        <div className="container mx-auto px-4 py-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
                <Pill className="h-4 w-4 text-white" />
              </div>
              <span className="font-semibold">PillReminder</span>
              <span className="text-muted-foreground">© {new Date().getFullYear()}</span>
            </div>
            
            <div className="flex items-center gap-6 text-sm text-muted-foreground">
              <Link href="/about" className="hover:text-foreground transition-colors">About</Link>
              <Link href="/privacy" className="hover:text-foreground transition-colors">Privacy</Link>
              <Link href="/terms" className="hover:text-foreground transition-colors">Terms</Link>
              <Link href="/contact" className="hover:text-foreground transition-colors">Contact</Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
