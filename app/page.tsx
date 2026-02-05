'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ArrowRight, Zap, TrendingUp, Shield, CheckCircle2, Heart, Brain, Bell, BarChart3, Users, Lock } from 'lucide-react';

export default function LandingPage() {
  const router = useRouter();
  const currentYear = new Date().getFullYear();

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const response = await fetch('/api/auth/verify', { credentials: 'include' });
        if (response.ok) {
          const data = await response.json();
          if (data.authenticated) {
            router.push('/dashboard');
          }
        }
      } catch (error) {
        // User is not authenticated, show landing page
      }
    };
    checkAuth();
  }, [router]);

  const features = [
    { icon: <Zap className="w-6 h-6" />, title: 'Smart Reminders', desc: 'AI-optimized notifications based on your daily patterns', color: 'from-amber-400 to-orange-500', bg: 'bg-amber-100' },
    { icon: <TrendingUp className="w-6 h-6" />, title: 'Health Analytics', desc: 'Track vitals with intelligent trend analysis', color: 'from-emerald-400 to-green-500', bg: 'bg-emerald-100' },
    { icon: <Shield className="w-6 h-6" />, title: 'Drug Insights', desc: 'Get warned about drug interactions', color: 'from-violet-400 to-purple-500', bg: 'bg-violet-100' },
    { icon: <Brain className="w-6 h-6" />, title: 'AI Predictions', desc: 'ML-powered adherence predictions', color: 'from-blue-400 to-cyan-500', bg: 'bg-blue-100' },
    { icon: <Bell className="w-6 h-6" />, title: 'Never Miss a Dose', desc: 'Timely reminders you can count on', color: 'from-pink-400 to-rose-500', bg: 'bg-pink-100' },
    { icon: <Heart className="w-6 h-6" />, title: 'Health Tracking', desc: 'Monitor your wellness journey', color: 'from-red-400 to-red-500', bg: 'bg-red-100' },
  ];

  const benefits = [
    { icon: <CheckCircle2 className="w-5 h-5 text-green-500" />, title: 'Real-time ML Analysis', desc: 'Advanced algorithms analyze your health data instantly' },
    { icon: <CheckCircle2 className="w-5 h-5 text-green-500" />, title: '40% Better Adherence', desc: 'Improve compliance with smart reminders' },
    { icon: <CheckCircle2 className="w-5 h-5 text-green-500" />, title: 'Complete Health Stats', desc: 'Track BP, heart rate, temperature, symptoms' },
    { icon: <CheckCircle2 className="w-5 h-5 text-green-500" />, title: 'Side Effect Detection', desc: 'Early warnings for potential interactions' },
    { icon: <CheckCircle2 className="w-5 h-5 text-green-500" />, title: 'Mood & Energy Logs', desc: 'Track medication effects on your daily life' },
    { icon: <CheckCircle2 className="w-5 h-5 text-green-500" />, title: 'Secure & Private', desc: 'Your health data is encrypted & protected' },
  ];

  const testimonials = [
    { name: 'Sarah M.', role: 'Patient', text: 'MediCare helped me never miss my medication. The AI reminders are so helpful!', avatar: 'S' },
    { name: 'Dr. James K.', role: 'Physician', text: 'I can monitor my patients\' adherence easily. A game-changer for my practice.', avatar: 'J' },
    { name: 'Maria L.', role: 'Patient', text: 'The health analytics help me understand my patterns better than ever before.', avatar: 'M' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-violet-50">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-lg shadow-sm">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-violet-500 to-indigo-500 rounded-xl flex items-center justify-center text-xl shadow-lg">
              💊
            </div>
            <span className="text-2xl font-bold bg-gradient-to-r from-violet-600 to-indigo-600 bg-clip-text text-transparent">
              MediCare
            </span>
          </div>
          <div className="flex gap-3">
            <Link href="/login">
              <Button variant="ghost" className="text-gray-600 hover:text-violet-600 hover:bg-violet-50">
                Sign In
              </Button>
            </Link>
            <Link href="/register">
              <Button className="bg-gradient-to-r from-violet-500 to-indigo-500 text-white shadow-lg hover:shadow-xl transition-all">
                Get Started
              </Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative overflow-hidden">
        {/* Background Decoration */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-1/4 -left-20 w-96 h-96 bg-violet-200 rounded-full blur-3xl opacity-30"></div>
          <div className="absolute bottom-1/4 -right-20 w-96 h-96 bg-indigo-200 rounded-full blur-3xl opacity-30"></div>
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-gradient-to-br from-violet-100 to-indigo-100 rounded-full blur-3xl opacity-20"></div>
        </div>

        <div className="container mx-auto px-4 py-20 relative z-10">
          <div className="text-center max-w-4xl mx-auto">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-violet-100 rounded-full text-violet-700 text-sm font-medium mb-6">
              <span className="w-2 h-2 bg-violet-500 rounded-full animate-pulse"></span>
              AI-Powered Health Companion
            </div>

            {/* Heading */}
            <h1 className="text-5xl md:text-7xl font-black mb-6 leading-tight">
              Your Health,<br />
              <span className="bg-gradient-to-r from-violet-600 via-indigo-500 to-purple-500 bg-clip-text text-transparent">
                Reimagined
              </span>
            </h1>

            {/* Subheading */}
            <p className="text-xl text-gray-600 mb-10 max-w-2xl mx-auto leading-relaxed">
              Never miss a dose with intelligent reminders. Track your health metrics, 
              receive AI-powered insights, and take control of your wellness journey.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center mb-16">
              <Link href="/register">
                <Button size="lg" className="bg-gradient-to-r from-violet-500 to-indigo-500 text-white text-lg px-10 py-7 rounded-full shadow-xl hover:shadow-2xl transition-all hover:-translate-y-1">
                  Start Free Trial
                  <ArrowRight className="ml-2 w-5 h-5" />
                </Button>
              </Link>
              <Link href="/login">
                <Button size="lg" variant="outline" className="border-2 border-gray-200 text-gray-700 text-lg px-10 py-7 rounded-full bg-white hover:bg-gray-50 hover:border-violet-300 transition-all">
                  Sign In
                </Button>
              </Link>
            </div>

            {/* Trust Badges */}
            <div className="flex flex-wrap justify-center gap-8 text-gray-500">
              {[
                { icon: <Lock className="w-4 h-4" />, text: 'HIPAA Compliant' },
                { icon: <Users className="w-4 h-4" />, text: '10k+ Users' },
                { icon: <BarChart3 className="w-4 h-4" />, text: 'AI-Powered' },
                { icon: <CheckCircle2 className="w-4 h-4" />, text: 'Proven Results' },
              ].map((badge, i) => (
                <div key={i} className="flex items-center gap-2 text-sm">
                  {badge.icon}
                  <span>{badge.text}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Dashboard Preview */}
          <div className="mt-16 relative">
            <div className="absolute inset-0 bg-gradient-to-t from-gray-50 via-transparent to-transparent z-10 pointer-events-none"></div>
            <div className="bg-gradient-to-br from-violet-500 to-indigo-600 rounded-2xl shadow-2xl p-2 max-w-5xl mx-auto">
              <div className="bg-white rounded-xl p-8">
                <div className="grid grid-cols-4 gap-4 mb-6">
                  {[1, 2, 3, 4].map((i) => (
                    <div key={i} className="bg-gradient-to-br from-violet-50 to-indigo-50 rounded-xl p-4">
                      <div className="w-10 h-10 bg-violet-100 rounded-lg flex items-center justify-center mb-2">
                        <Zap className="w-5 h-5 text-violet-500" />
                      </div>
                      <div className="h-2 bg-violet-200 rounded w-3/4 mb-1"></div>
                      <div className="h-2 bg-gray-200 rounded w-1/2"></div>
                    </div>
                  ))}
                </div>
                <div className="h-48 bg-gradient-to-r from-violet-50 to-indigo-50 rounded-xl flex items-center justify-center">
                  <span className="text-violet-300 font-semibold">Dashboard Preview</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4 text-gray-800">Everything You Need</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Powerful features designed to help you manage your health effectively
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, i) => (
              <div key={i} className="group bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all hover:-translate-y-1 border border-gray-100">
                <div className={`w-14 h-14 ${feature.bg} rounded-xl flex items-center justify-center mb-4 ${feature.color.replace('from-', 'text-').split(' ')[0]}`}>
                  {feature.icon}
                </div>
                <h3 className="text-xl font-bold mb-2">{feature.title}</h3>
                <p className="text-gray-600">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-20 bg-gradient-to-br from-violet-50 to-indigo-50">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-4xl font-bold mb-6 text-gray-800">Why Choose MediCare?</h2>
              <p className="text-gray-600 mb-8 text-lg">
                Join thousands who trust MediCare for their health management needs
              </p>
              <div className="space-y-4">
                {benefits.map((benefit, i) => (
                  <div key={i} className="flex gap-4 p-4 bg-white rounded-xl shadow-sm hover:shadow-md transition-shadow border border-violet-100">
                    <div className="flex-shrink-0 mt-0.5">{benefit.icon}</div>
                    <div>
                      <h4 className="font-semibold text-gray-800">{benefit.title}</h4>
                      <p className="text-gray-500 text-sm">{benefit.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-br from-violet-400 to-indigo-400 rounded-3xl transform rotate-3"></div>
              <div className="relative bg-white rounded-3xl p-8 shadow-2xl border border-violet-100">
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-16 h-16 bg-gradient-to-br from-violet-500 to-indigo-500 rounded-2xl flex items-center justify-center text-2xl">
                    💊
                  </div>
                  <div>
                    <p className="text-3xl font-bold">92%</p>
                    <p className="text-gray-500">Adherence Rate</p>
                  </div>
                </div>
                <div className="space-y-3">
                  {['Smart Reminders', 'Health Tracking', 'AI Insights'].map((item, i) => (
                    <div key={i} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                      <CheckCircle2 className="w-5 h-5 text-green-500" />
                      <span className="font-medium">{item}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4 text-gray-800">Loved by Thousands</h2>
            <p className="text-gray-600">See what our users have to say</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.map((t, i) => (
              <div key={i} className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
                <p className="text-gray-600 mb-6 italic">"{t.text}"</p>
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-gradient-to-br from-violet-500 to-indigo-500 rounded-full flex items-center justify-center text-white font-bold">
                    {t.avatar}
                  </div>
                  <div>
                    <p className="font-semibold">{t.name}</p>
                    <p className="text-sm text-gray-500">{t.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="bg-gradient-to-br from-violet-600 via-purple-600 to-indigo-600 rounded-3xl p-12 text-center text-white relative overflow-hidden">
            {/* Decoration */}
            <div className="absolute top-0 left-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2"></div>
            <div className="absolute bottom-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl translate-x-1/2 translate-y-1/2"></div>
            
            <div className="relative z-10">
              <h2 className="text-4xl font-bold mb-4">Ready to Transform Your Health?</h2>
              <p className="text-xl text-white/90 mb-8 max-w-2xl mx-auto">
                Join MediCare today and experience the future of health management
              </p>
              <Link href="/register">
                <Button size="lg" className="bg-white text-violet-600 hover:bg-white/90 text-lg px-10 py-7 rounded-full shadow-xl hover:shadow-2xl transition-all hover:-translate-y-1">
                  Get Started Free
                  <ArrowRight className="ml-2 w-5 h-5" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-violet-500 to-indigo-500 rounded-xl flex items-center justify-center text-xl">
                💊
              </div>
              <span className="text-xl font-bold">MediCare</span>
            </div>
            <div className="text-gray-400 text-sm">
              © {currentYear} MediCare. Your health, our priority.
            </div>
            <div className="flex gap-6 text-gray-400">
              <Link href="/login" className="hover:text-violet-400 transition-colors">Login</Link>
              <Link href="/register" className="hover:text-indigo-400 transition-colors">Register</Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
