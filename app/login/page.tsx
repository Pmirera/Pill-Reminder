'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Mail, Lock, ArrowRight, CheckCircle2, Sparkles, Star, Eye, EyeOff } from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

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

      const rolePath =
        userData.user.role === 'admin'
          ? '/admin'
          : userData.user.role === 'physician'
          ? '/physician'
          : userData.user.role === 'doctor'
          ? '/doctor'
          : userData.user.role === 'nurse'
          ? '/nurse'
          : '/dashboard';
      router.push(rolePath);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex relative overflow-hidden bg-gradient-to-br from-cyan-50 via-teal-50 via-emerald-50 to-sky-50 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
      {/* Animated Background Elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-96 h-96 bg-gradient-to-br from-cyan-400/20 to-teal-500/20 rounded-full blur-3xl animate-float"></div>
        <div className="absolute bottom-20 right-20 w-80 h-80 bg-gradient-to-br from-emerald-400/20 to-sky-500/20 rounded-full blur-3xl animate-float" style={{ animationDelay: '2s' }}></div>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-gradient-to-br from-cyan-400/10 to-emerald-400/10 rounded-full blur-3xl animate-pulse-glow"></div>
      </div>

      {/* Left Side - Branding */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-cyan-600 via-teal-600 via-emerald-600 to-sky-600 p-12 flex-col justify-between relative overflow-hidden animate-gradient">
        {/* Animated Background Pattern */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-white/20 rounded-full blur-3xl animate-float"></div>
          <div className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] bg-white/15 rounded-full blur-3xl animate-float" style={{ animationDelay: '3s' }}></div>
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] bg-white/10 rounded-full blur-3xl animate-pulse-glow"></div>
        </div>

        {/* Floating Particles - Only render after mount to prevent hydration mismatch */}
        {mounted && [...Array(20)].map((_, i) => (
          <div
            key={i}
            className="absolute w-1 h-1 bg-white/40 rounded-full animate-pulse"
            style={{
              left: `${((i * 7 + 13) % 100)}%`,
              top: `${((i * 11 + 7) % 100)}%`,
              animationDelay: `${((i * 0.3) % 3)}s`,
              animationDuration: `${2 + ((i * 0.5) % 2)}s`,
            }}
          />
        ))}
        
        <div className="relative z-10">
          <div 
            className={`flex items-center gap-3 mb-12 transform transition-all duration-700 ${mounted ? 'animate-slide-up' : 'opacity-0 translate-y-10'}`}
            style={{ animationDelay: '0.1s' }}
          >
            <div className="w-14 h-14 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center text-3xl shadow-2xl transform hover:scale-110 hover:rotate-6 transition-all duration-300">
              💊
            </div>
            <span className="text-3xl font-black text-white">MediCare</span>
          </div>
          
          <h1 
            className={`text-6xl font-black mb-8 leading-tight transform transition-all duration-700 ${mounted ? 'animate-slide-up' : 'opacity-0 translate-y-10'}`}
            style={{ animationDelay: '0.2s' }}
          >
            Welcome Back<br />
            <span className="text-white/90">Your Health Journey Continues</span>
          </h1>
          <p 
            className={`text-xl text-white/90 mb-12 max-w-md leading-relaxed font-medium transform transition-all duration-700 ${mounted ? 'animate-slide-up' : 'opacity-0 translate-y-10'}`}
            style={{ animationDelay: '0.3s' }}
          >
            Sign in to access your personalized health dashboard, medication reminders, and AI-powered insights.
          </p>
          
          {/* Features */}
          <div className="space-y-5">
            {[
              { icon: '🔔', text: 'Never miss a dose' },
              { icon: '📈', text: 'Track your progress' },
              { icon: '🤖', text: 'AI-powered insights' },
              { icon: '📱', text: 'Access anywhere' },
            ].map((feature, index) => (
              <div 
                key={index} 
                className={`flex items-center gap-4 text-white/95 font-medium transform transition-all duration-500 ${mounted ? 'animate-slide-up' : 'opacity-0 translate-x-10'}`}
                style={{ animationDelay: `${0.4 + index * 0.1}s` }}
              >
                <div className="w-10 h-10 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center shadow-lg">
                  <CheckCircle2 className="w-5 h-5 text-green-300" />
                </div>
                <span className="text-lg">{feature.text}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="relative z-10">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/20 backdrop-blur-md rounded-full text-white text-sm font-semibold border border-white/30 shadow-lg">
            <Sparkles className="w-4 h-4" />
            <span>AI-Powered Health Companion</span>
            <Star className="w-4 h-4 text-yellow-300 fill-yellow-300" />
          </div>
        </div>
      </div>

      {/* Right Side - Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-4 sm:p-8 relative z-10">
        <Card 
          className={`w-full max-w-lg border-0 shadow-2xl bg-white/90 backdrop-blur-xl transform transition-all duration-700 ${mounted ? 'animate-scale-in' : 'opacity-0 scale-95'}`}
          style={{ animationDelay: '0.2s' }}
        >
          <CardHeader className="space-y-3 text-center pb-8 relative">
            {/* Decorative gradient line */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-24 h-1 bg-gradient-to-r from-cyan-500 via-teal-500 to-emerald-500 rounded-full"></div>
            
            {/* Mobile Logo */}
            <div className="lg:hidden flex justify-center mb-6 mt-4">
              <div className="w-20 h-20 bg-gradient-to-br from-cyan-500 via-teal-500 to-emerald-500 rounded-2xl flex items-center justify-center text-4xl shadow-2xl transform hover:scale-110 hover:rotate-6 transition-all duration-300">
                💊
              </div>
            </div>
            <CardTitle className="text-4xl md:text-5xl font-black bg-gradient-to-r from-cyan-600 via-teal-600 to-emerald-600 bg-clip-text text-transparent">
              Welcome Back
            </CardTitle>
            <CardDescription className="text-lg text-gray-600 font-medium">
              Sign in to your MediCare account
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Email */}
              <div className="space-y-3">
                <label className="text-sm font-bold text-gray-700 flex items-center gap-2">
                  <Mail className="w-5 h-5 text-teal-500" />
                  Email Address
                </label>
                <div className="relative group">
                  <Input
                    type="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="pl-12 h-14 bg-white/80 backdrop-blur-sm border-2 border-gray-200 focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 rounded-xl transition-all duration-300 group-hover:border-teal-300 text-base"
                  />
                  <Mail className="w-5 h-5 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2 group-hover:text-teal-500 transition-colors" />
                </div>
              </div>

              {/* Password */}
              <div className="space-y-3">
                <label className="text-sm font-bold text-gray-700 flex items-center gap-2">
                  <Lock className="w-5 h-5 text-teal-500" />
                  Password
                </label>
                <div className="relative group">
                  <Input
                    type={showPassword ? 'text' : 'password'}
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="pl-12 pr-12 h-14 bg-white/80 backdrop-blur-sm border-2 border-gray-200 focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 rounded-xl transition-all duration-300 group-hover:border-teal-300 text-base"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 bg-transparent border-none cursor-pointer p-2 rounded text-gray-400 hover:text-teal-500 transition-colors duration-200"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    title={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                  <Lock className="w-5 h-5 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2 group-hover:text-teal-500 transition-colors" />
                </div>
              </div>

              {/* Forgot Password Link */}
              <div className="flex justify-end">
                <Link 
                  href="/forgot-password" 
                  className="text-sm font-semibold text-teal-600 hover:text-teal-700 hover:underline transition-colors"
                >
                  Forgot password?
                </Link>
              </div>

              {/* Error */}
              {error && (
                <div 
                  className="p-4 bg-gradient-to-r from-red-50 to-orange-50 border-2 border-red-200 text-red-700 rounded-xl text-sm flex items-center gap-2 shadow-lg animate-slide-up"
                >
                  <span className="font-bold">Error:</span> {error}
                </div>
              )}

              {/* Submit */}
              <Button
                type="submit"
                disabled={loading}
                className="group w-full h-14 bg-gradient-to-r from-cyan-600 via-teal-600 to-emerald-600 hover:from-cyan-700 hover:via-teal-700 hover:to-emerald-700 text-white font-bold text-lg shadow-xl hover:shadow-2xl transition-all duration-300 hover:-translate-y-1 hover:scale-[1.02] rounded-xl overflow-hidden relative"
              >
                <span className="relative z-10 flex items-center justify-center gap-2">
                  {loading ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                      Signing in...
                    </>
                  ) : (
                    <>
                      Sign In
                      <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                    </>
                  )}
                </span>
                <div className="absolute inset-0 bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              </Button>
            </form>

            {/* Info Message */}
            <div className="mt-8 text-center p-4 bg-gradient-to-r from-cyan-50 to-teal-50 rounded-xl border border-cyan-100">
              <p className="text-sm text-gray-600 font-medium">
                Contact your administrator if you need access
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
