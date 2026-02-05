'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Mail, Lock, ArrowRight, CheckCircle2 } from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
        credentials: 'include',
      });

      if (!response.ok) {
        let errorMessage = 'Login failed';
        try {
          const data = await response.json();
          errorMessage = data.error || errorMessage;
        } catch {
          console.error('Non-JSON response received:', response.status);
        }
        throw new Error(errorMessage);
      }

      const userData = await response.json();

      await new Promise(resolve => setTimeout(resolve, 100));

      const verifyResponse = await fetch('/api/auth/verify', {
        credentials: 'include',
      });

      if (!verifyResponse.ok) {
        throw new Error('Authentication verification failed');
      }

      const rolePath = userData.user.role === 'admin' ? '/admin' : userData.user.role === 'physician' ? '/physician' : '/dashboard';
      router.push(rolePath);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* Left Side - Branding */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-violet-600 via-purple-600 to-indigo-700 p-12 flex-col justify-between relative overflow-hidden">
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-white rounded-full blur-3xl"></div>
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-white rounded-full blur-3xl"></div>
        </div>
        
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-12 h-12 bg-white/20 backdrop-blur rounded-xl flex items-center justify-center text-2xl">
              💊
            </div>
            <span className="text-2xl font-bold">MediCare</span>
          </div>
          
          <h1 className="text-5xl font-bold mb-6 leading-tight">
            Welcome Back<br />
            <span className="text-purple-200">Your Health Journey Continues</span>
          </h1>
          <p className="text-xl text-purple-100 mb-8 max-w-md">
            Sign in to access your personalized health dashboard, medication reminders, and AI-powered insights.
          </p>
          
          {/* Features */}
          <div className="space-y-4">
            {[
              { icon: '🔔', text: 'Never miss a dose' },
              { icon: '📈', text: 'Track your progress' },
              { icon: '🤖', text: 'AI-powered insights' },
              { icon: '📱', text: 'Access anywhere' },
            ].map((feature, index) => (
              <div key={index} className="flex items-center gap-3 text-purple-100">
                <CheckCircle2 className="w-5 h-5 text-green-400" />
                <span>{feature.text}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="relative z-10 text-purple-200 text-sm">
          © 2024 MediCare. All rights reserved.
        </div>
      </div>

      {/* Right Side - Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-4 sm:p-8 bg-gradient-to-br from-gray-50 to-gray-100">
        <Card className="w-full max-w-lg border-0 shadow-2xl">
          <CardHeader className="space-y-2 text-center pb-8">
            {/* Mobile Logo */}
            <div className="lg:hidden flex justify-center mb-4">
              <div className="w-16 h-16 bg-gradient-to-br from-violet-500 to-indigo-500 rounded-2xl flex items-center justify-center text-3xl shadow-lg">
                💊
              </div>
            </div>
            <CardTitle className="text-3xl font-bold bg-gradient-to-r from-violet-600 to-indigo-600 bg-clip-text text-transparent">
              Welcome Back
            </CardTitle>
            <CardDescription className="text-base text-gray-500">
              Sign in to your MediCare account
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Email */}
              <div className="space-y-2">
                <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                  <Mail className="w-4 h-4 text-violet-500" />
                  Email Address
                </label>
                <div className="relative">
                  <Input
                    type="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="pl-10 h-12 bg-gray-50 border-gray-200 focus:border-violet-500 focus:ring-violet-500"
                  />
                  <Mail className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                </div>
              </div>

              {/* Password */}
              <div className="space-y-2">
                <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                  <Lock className="w-4 h-4 text-violet-500" />
                  Password
                </label>
                <div className="relative">
                  <Input
                    type="password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="pl-10 h-12 bg-gray-50 border-gray-200 focus:border-violet-500 focus:ring-violet-500"
                  />
                  <Lock className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                </div>
              </div>

              {/* Forgot Password Link */}
              <div className="flex justify-end">
                <Link href="/forgot-password" className="text-sm text-violet-600 hover:text-violet-700 hover:underline">
                  Forgot password?
                </Link>
              </div>

              {/* Error */}
              {error && (
                <div className="p-4 bg-red-50 border border-red-200 text-red-600 rounded-xl text-sm flex items-center gap-2">
                  <span className="font-semibold">Error:</span> {error}
                </div>
              )}

              {/* Submit */}
              <Button
                type="submit"
                disabled={loading}
                className="w-full h-12 bg-gradient-to-r from-violet-500 to-indigo-500 hover:from-violet-600 hover:to-indigo-600 text-white font-semibold text-lg shadow-lg hover:shadow-xl transition-all"
              >
                {loading ? (
                  <span className="flex items-center gap-2">
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                    Signing in...
                  </span>
                ) : (
                  <span className="flex items-center justify-center gap-2">
                    Sign In
                    <ArrowRight className="w-5 h-5" />
                  </span>
                )}
              </Button>
            </form>

            {/* Register Link */}
            <div className="mt-8 text-center">
              <p className="text-gray-500">
                Don't have an account?{' '}
                <Link href="/register" className="text-violet-600 font-semibold hover:text-violet-700 hover:underline">
                  Create one
                </Link>
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
