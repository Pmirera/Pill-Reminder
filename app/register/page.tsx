'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Shield, Stethoscope, User, Mail, Lock, UserPlus, ArrowRight, CheckCircle2, AlertTriangle } from 'lucide-react';

export default function RegisterPage() {
  const router = useRouter();
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [role, setRole] = useState('patient');
  const [formLoading, setFormLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const checkAdminAuth = async () => {
      try {
        const response = await fetch('/api/auth/verify', { credentials: 'include' });
        const data = await response.json();
        
        if (!data.authenticated || data.user.role !== 'admin') {
          // Not an admin, redirect to home or login
          router.push('/login');
          return;
        }
        
        setIsAdmin(true);
      } catch (error) {
        router.push('/login');
      } finally {
        setFormLoading(false);
      }
    };
    
    checkAdminAuth();
  }, [router]);

  // Show loading while checking auth
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100">
        <div className="text-center">
          <div className="w-16 h-16 mx-auto mb-4 bg-gradient-to-br from-cyan-500 to-teal-500 rounded-full flex items-center justify-center animate-pulse">
            <Shield className="w-8 h-8 text-white" />
          </div>
          <p className="text-lg font-semibold text-gray-600">Verifying admin access...</p>
        </div>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    setFormLoading(true);

    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password, role }),
        credentials: 'include',
      });

      if (!response.ok) {
        let errorMessage = 'Registration failed';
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
      setError(err instanceof Error ? err.message : 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  const roleOptions = [
    { value: 'patient', label: 'Patient', icon: <User className="w-4 h-4" />, description: 'Receive medication reminders and track your health', color: 'bg-blue-500' },
    { value: 'doctor', label: 'Doctor', icon: <Stethoscope className="w-4 h-4" />, description: 'Perform diagnosis and create reports for physicians', color: 'bg-cyan-500' },
    { value: 'physician', label: 'Physician', icon: <Stethoscope className="w-4 h-4" />, description: 'Prescribe medications and monitor patients', color: 'bg-emerald-500' },
    { value: 'nurse', label: 'Nurse', icon: <User className="w-4 h-4" />, description: 'Record patient vitals and send triage notes to doctors', color: 'bg-fuchsia-500' },
    { value: 'admin', label: 'Admin', icon: <Shield className="w-4 h-4" />, description: 'Manage the entire system', color: 'bg-cyan-500' },
  ];

  return (
    <div className="min-h-screen flex">
      {/* Left Side - Branding */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-cyan-600 via-teal-600 to-emerald-700 p-12 flex-col justify-between relative overflow-hidden">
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
            Register New User<br />
            <span className="text-emerald-200">Admin Panel Access</span>
          </h1>
          <p className="text-xl text-emerald-100 mb-8 max-w-md">
            Create new user accounts for patients, physicians, or administrators.
          </p>
          
          {/* Features */}
          <div className="space-y-4">
            {[
              { icon: '💊', text: 'Smart medication reminders' },
              { icon: '📊', text: 'Health analytics & insights' },
              { icon: '👨‍⚕️', text: 'Physician-patient coordination' },
              { icon: '🔒', text: 'Secure & private' },
            ].map((feature, index) => (
              <div key={index} className="flex items-center gap-3 text-teal-100">
                <CheckCircle2 className="w-5 h-5 text-green-400" />
                <span>{feature.text}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="relative z-10 text-teal-200 text-sm">
          © 2024 MediCare. All rights reserved.
        </div>
      </div>

      {/* Right Side - Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-4 sm:p-8 bg-gradient-to-br from-gray-50 to-gray-100">
        <Card className="w-full max-w-lg border-0 shadow-2xl">
          <CardHeader className="space-y-2 text-center pb-8">
            {/* Mobile Logo */}
            <div className="lg:hidden flex justify-center mb-4">
              <div className="w-16 h-16 bg-gradient-to-br from-cyan-500 to-emerald-500 rounded-2xl flex items-center justify-center text-3xl shadow-lg">
                💊
              </div>
            </div>
            <CardTitle className="text-3xl font-bold bg-gradient-to-r from-cyan-600 to-emerald-600 bg-clip-text text-transparent">
              Create New User
            </CardTitle>
            <CardDescription className="text-base text-gray-500">
              Register a new patient, physician, or administrator
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Name */}
              <div className="space-y-2">
                <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                  <User className="w-4 h-4 text-cyan-500" />
                  Full Name
                </label>
                <div className="relative">
                  <Input
                    type="text"
                    placeholder="John Doe"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    className="pl-10 h-12 bg-gray-50 border-gray-200 focus:border-teal-500 focus:ring-teal-500"
                  />
                  <User className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                </div>
              </div>

              {/* Email */}
              <div className="space-y-2">
                <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                  <Mail className="w-4 h-4 text-cyan-500" />
                  Email Address
                </label>
                <div className="relative">
                  <Input
                    type="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="pl-10 h-12 bg-gray-50 border-gray-200 focus:border-teal-500 focus:ring-teal-500"
                  />
                  <Mail className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                </div>
              </div>

              {/* Password */}
              <div className="space-y-2">
                <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                  <Lock className="w-4 h-4 text-cyan-500" />
                  Password
                </label>
                <div className="relative">
                  <Input
                    type="password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="pl-10 h-12 bg-gray-50 border-gray-200 focus:border-teal-500 focus:ring-teal-500"
                  />
                  <Lock className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                </div>
              </div>

              {/* Confirm Password */}
              <div className="space-y-2">
                <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                  <Lock className="w-4 h-4 text-cyan-500" />
                  Confirm Password
                </label>
                <div className="relative">
                  <Input
                    type="password"
                    placeholder="••••••••"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                    className="pl-10 h-12 bg-gray-50 border-gray-200 focus:border-teal-500 focus:ring-teal-500"
                  />
                  <Lock className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                </div>
              </div>

              {/* Role Selection */}
              <div className="space-y-3">
                <label className="text-sm font-semibold text-gray-700">Account Type</label>
                <div className="grid grid-cols-3 gap-3">
                  {roleOptions.map((option) => (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => setRole(option.value)}
                      className={`relative p-4 rounded-xl border-2 transition-all duration-300 ${
                        role === option.value
                          ? 'border-teal-500 bg-teal-50 shadow-md'
                          : 'border-gray-200 hover:border-teal-300 hover:bg-gray-50'
                      }`}
                    >
                      <div className={`w-10 h-10 ${option.color} rounded-lg flex items-center justify-center text-white mx-auto mb-2`}>
                        {option.icon}
                      </div>
                      <p className={`text-sm font-medium ${role === option.value ? 'text-teal-700' : 'text-gray-600'}`}>
                        {option.label}
                      </p>
                      {role === option.value && (
                        <div className="absolute top-2 right-2 w-4 h-4 bg-teal-500 rounded-full flex items-center justify-center">
                          <CheckCircle2 className="w-3 h-3 text-white" />
                        </div>
                      )}
                    </button>
                  ))}
                </div>
                <p className="text-sm text-gray-500 bg-gray-50 p-3 rounded-lg">
                  {roleOptions.find(r => r.value === role)?.description}
                </p>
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
                disabled={formLoading}
                className="w-full h-12 bg-gradient-to-r from-cyan-500 to-emerald-500 hover:from-cyan-600 hover:to-emerald-600 text-white font-semibold text-lg shadow-lg hover:shadow-xl transition-all"
              >
                {formLoading ? (
                  <span className="flex items-center gap-2">
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                    Creating account...
                  </span>
                ) : (
                  <span className="flex items-center justify-center gap-2">
                    Create Account
                    <ArrowRight className="w-5 h-5" />
                  </span>
                )}
              </Button>
            </form>

            {/* Login Link */}
            <div className="mt-8 text-center">
              <p className="text-gray-500">
                Already have an account?{' '}
                <Link href="/login" className="text-teal-600 font-semibold hover:text-teal-700 hover:underline">
                  Sign in
                </Link>
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
