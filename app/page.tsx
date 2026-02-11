'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ArrowRight, Zap, TrendingUp, Shield, CheckCircle2, Heart, Brain, Bell, BarChart3, Users, Lock, Sparkles, Star } from 'lucide-react';

export default function LandingPage() {
  const router = useRouter();
  const currentYear = new Date().getFullYear();
  const [mounted, setMounted] = useState(false);
  const [scrollY, setScrollY] = useState(0);
  const [particles, setParticles] = useState<Array<{left: string, top: string, delay: string, duration: string}>>([]);

  useEffect(() => {
    setMounted(true);
    // Generate particles only on client to avoid hydration mismatch
    const newParticles = [...Array(20)].map((_, i) => ({
      left: `${(i * 5.3 + 3) % 97}%`,
      top: `${(i * 7.1 + 2) % 95}%`,
      delay: `${(i * 0.15) % 3}s`,
      duration: `${2 + (i % 3)}s`,
    }));
    setParticles(newParticles);
    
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

    const handleScroll = () => setScrollY(window.scrollY);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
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
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 via-pink-50 to-rose-50 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 animate-gradient relative overflow-hidden">
      {/* Animated Background Elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-72 h-72 bg-gradient-to-br from-violet-400/30 to-purple-500/30 rounded-full blur-3xl animate-float"></div>
        <div className="absolute top-40 right-20 w-96 h-96 bg-gradient-to-br from-pink-400/30 to-rose-500/30 rounded-full blur-3xl animate-float" style={{ animationDelay: '2s' }}></div>
        <div className="absolute bottom-20 left-1/4 w-80 h-80 bg-gradient-to-br from-indigo-400/30 to-blue-500/30 rounded-full blur-3xl animate-float" style={{ animationDelay: '4s' }}></div>
        <div className="absolute top-1/2 right-1/3 w-64 h-64 bg-gradient-to-br from-purple-400/20 to-pink-500/20 rounded-full blur-3xl animate-pulse-glow"></div>
      </div>

      {/* Navigation */}
      <nav className="sticky top-0 z-50 bg-white/70 dark:bg-slate-900/80 backdrop-blur-xl shadow-lg border-b border-white/20 dark:border-slate-800 transition-all duration-300">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3 group cursor-pointer">
            <div className="w-10 h-10 bg-gradient-to-br from-violet-500 via-purple-500 to-pink-500 rounded-xl flex items-center justify-center text-xl shadow-lg transform transition-all duration-300 group-hover:scale-110 group-hover:rotate-6">
              💊
            </div>
            <span className="text-2xl font-bold bg-gradient-to-r from-violet-600 via-purple-600 to-pink-600 bg-clip-text text-transparent animate-gradient">
              MediCare
            </span>
          </div>
          <div className="flex gap-3">
            <Link href="/about">
              <Button variant="ghost" className="text-gray-700 hover:text-violet-600 hover:bg-gradient-to-r hover:from-violet-50 hover:to-purple-50 transition-all duration-300 font-medium">
                About
              </Button>
            </Link>
            <Link href="/login">
              <Button variant="ghost" className="text-gray-700 hover:text-violet-600 hover:bg-gradient-to-r hover:from-violet-50 hover:to-purple-50 transition-all duration-300 font-medium">
                Sign In
              </Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative overflow-hidden min-h-[90vh] flex items-center">
        {/* Animated Sparkles - Only render after mount */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {mounted && particles.map((particle, i) => (
            <div
              key={i}
              className="absolute w-1 h-1 bg-white rounded-full animate-pulse"
              style={{
                left: particle.left,
                top: particle.top,
                animationDelay: particle.delay,
                animationDuration: particle.duration,
              }}
            />
          ))}
        </div>

        <div className="container mx-auto px-4 py-20 relative z-10">
          <div className="text-center max-w-5xl mx-auto">
            {/* Badge */}
            <div 
              className={`inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-violet-100 via-purple-100 to-pink-100 rounded-full text-violet-700 text-sm font-semibold mb-8 shadow-lg border border-white/50 transform transition-all duration-500 ${mounted ? 'animate-slide-up' : 'opacity-0'}`}
              style={{ animationDelay: '0.1s' }}
            >
              <Sparkles className="w-4 h-4 text-violet-500 animate-pulse" />
              <span>AI-Powered Health Companion</span>
              <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
            </div>

            {/* Heading */}
            <h1 
              className={`text-6xl md:text-8xl lg:text-9xl font-black mb-8 leading-tight transform transition-all duration-700 ${mounted ? 'animate-slide-up' : 'opacity-0 translate-y-10'}`}
              style={{ animationDelay: '0.2s' }}
            >
              Your Health,<br />
              <span className="bg-gradient-to-r from-violet-600 via-purple-600 via-pink-600 to-rose-600 bg-clip-text text-transparent animate-gradient inline-block">
                Reimagined
              </span>
            </h1>

            {/* Subheading */}
            <p 
              className={`text-xl md:text-2xl text-gray-700 mb-12 max-w-3xl mx-auto leading-relaxed font-medium transform transition-all duration-700 ${mounted ? 'animate-slide-up' : 'opacity-0 translate-y-10'}`}
              style={{ animationDelay: '0.4s' }}
            >
              Never miss a dose with intelligent reminders. Track your health metrics, 
              receive AI-powered insights, and take control of your wellness journey.
            </p>

            {/* CTA Buttons */}
            <div 
              className={`flex justify-center mb-20 transform transition-all duration-700 ${mounted ? 'animate-scale-in' : 'opacity-0 scale-90'}`}
              style={{ animationDelay: '0.6s' }}
            >
              <Link href="/login">
                <Button 
                  size="lg" 
                  className="group relative text-lg px-12 py-8 rounded-full bg-gradient-to-r from-violet-600 via-purple-600 to-pink-600 text-white shadow-2xl hover:shadow-violet-500/50 transform transition-all duration-300 hover:scale-110 hover:-translate-y-1 overflow-hidden"
                >
                  <span className="relative z-10 flex items-center gap-2">
                    Get Started
                    <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                  </span>
                  <div className="absolute inset-0 bg-gradient-to-r from-pink-600 via-purple-600 to-violet-600 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                </Button>
              </Link>
            </div>

            {/* Trust Badges */}
            <div 
              className={`flex flex-wrap justify-center gap-8 text-gray-600 transform transition-all duration-700 ${mounted ? 'animate-fade-in' : 'opacity-0'}`}
              style={{ animationDelay: '0.8s' }}
            >
              {[
                { icon: <Lock className="w-5 h-5" />, text: 'HIPAA Compliant', color: 'text-green-600' },
                { icon: <Users className="w-5 h-5" />, text: '10k+ Users', color: 'text-blue-600' },
                { icon: <BarChart3 className="w-5 h-5" />, text: 'AI-Powered', color: 'text-purple-600' },
                { icon: <CheckCircle2 className="w-5 h-5" />, text: 'Proven Results', color: 'text-violet-600' },
              ].map((badge, i) => (
                <div 
                  key={i} 
                  className="flex items-center gap-2 text-sm font-medium bg-white/60 backdrop-blur-sm px-4 py-2 rounded-full shadow-md hover:shadow-lg transform transition-all duration-300 hover:scale-110 border border-white/50"
                >
                  <span className={badge.color}>{badge.icon}</span>
                  <span>{badge.text}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 relative">
        <div className="container mx-auto px-4">
          <div className="text-center mb-20">
            <h2 className="text-5xl md:text-6xl font-black mb-6 bg-gradient-to-r from-violet-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
              Everything You Need
            </h2>
            <p className="text-xl text-gray-700 max-w-2xl mx-auto font-medium">
              Powerful features designed to help you manage your health effectively
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, i) => (
              <div 
                key={i} 
                className="group relative bg-white/80 backdrop-blur-sm rounded-3xl p-8 shadow-xl hover:shadow-2xl transition-all duration-500 hover:-translate-y-3 border border-white/50 overflow-hidden"
                style={{ 
                  animationDelay: `${i * 0.1}s`,
                  opacity: mounted ? 1 : 0,
                  transform: mounted ? 'translateY(0)' : 'translateY(30px)',
                  transition: `all 0.6s ease-out ${i * 0.1}s`
                }}
              >
                {/* Gradient overlay on hover */}
                <div className={`absolute inset-0 bg-gradient-to-br ${feature.color} opacity-0 group-hover:opacity-10 transition-opacity duration-500`}></div>
                
                {/* Icon */}
                <div className={`relative z-10 w-16 h-16 ${feature.bg} rounded-2xl flex items-center justify-center mb-6 transform transition-all duration-500 group-hover:scale-110 group-hover:rotate-6 shadow-lg`}>
                  <div className={`${feature.color.replace('from-', 'text-').split(' ')[0]}`}>
                    {feature.icon}
                  </div>
                </div>
                
                <h3 className="relative z-10 text-2xl font-bold mb-3 text-gray-800 group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-violet-600 group-hover:to-pink-600 transition-all duration-500">
                  {feature.title}
                </h3>
                <p className="relative z-10 text-gray-600 leading-relaxed">{feature.desc}</p>
                
                {/* Shine effect */}
                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 animate-shimmer"></div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-24 relative bg-gradient-to-br from-violet-100/50 via-purple-100/50 to-pink-100/50 backdrop-blur-sm">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <div className="space-y-6">
              <h2 className="text-5xl md:text-6xl font-black mb-6 bg-gradient-to-r from-violet-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
                Why Choose MediCare?
              </h2>
              <p className="text-xl text-gray-700 mb-10 font-medium">
                Join thousands who trust MediCare for their health management needs
              </p>
              <div className="space-y-4">
                {benefits.map((benefit, i) => (
                  <div 
                    key={i} 
                    className="group flex gap-4 p-5 bg-white/90 backdrop-blur-sm rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 border border-white/50 hover:-translate-x-2 hover:border-violet-300"
                    style={{ 
                      animationDelay: `${i * 0.1}s`,
                      opacity: mounted ? 1 : 0,
                      transform: mounted ? 'translateX(0)' : 'translateX(-20px)',
                      transition: `all 0.5s ease-out ${i * 0.1}s`
                    }}
                  >
                    <div className="flex-shrink-0 mt-0.5 transform group-hover:scale-110 transition-transform duration-300">
                      {benefit.icon}
                    </div>
                    <div>
                      <h4 className="font-bold text-gray-800 text-lg mb-1 group-hover:text-violet-600 transition-colors">
                        {benefit.title}
                      </h4>
                      <p className="text-gray-600">{benefit.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="relative">
              {/* Animated background card */}
              <div className="absolute inset-0 bg-gradient-to-br from-violet-500 via-purple-500 to-pink-500 rounded-3xl transform rotate-6 animate-pulse-glow shadow-2xl"></div>
              
              {/* Main card */}
              <div className="relative bg-white/95 backdrop-blur-md rounded-3xl p-10 shadow-2xl border border-white/50 transform hover:scale-105 transition-all duration-500">
                <div className="flex items-center gap-5 mb-8">
                  <div className="w-20 h-20 bg-gradient-to-br from-violet-500 via-purple-500 to-pink-500 rounded-2xl flex items-center justify-center text-3xl shadow-xl transform animate-float">
                    💊
                  </div>
                  <div>
                    <p className="text-5xl font-black bg-gradient-to-r from-violet-600 to-pink-600 bg-clip-text text-transparent">
                      92%
                    </p>
                    <p className="text-gray-600 font-semibold text-lg">Adherence Rate</p>
                  </div>
                </div>
                <div className="space-y-4">
                  {['Smart Reminders', 'Health Tracking', 'AI Insights'].map((item, i) => (
                    <div 
                      key={i} 
                      className="flex items-center gap-4 p-4 bg-gradient-to-r from-violet-50 to-purple-50 rounded-xl border border-violet-100 hover:border-violet-300 transition-all duration-300 hover:shadow-md transform hover:-translate-x-1"
                      style={{ 
                        animationDelay: `${i * 0.2}s`,
                        opacity: mounted ? 1 : 0,
                        transform: mounted ? 'translateX(0)' : 'translateX(20px)',
                        transition: `all 0.5s ease-out ${i * 0.2}s`
                      }}
                    >
                      <CheckCircle2 className="w-6 h-6 text-green-500" />
                      <span className="font-semibold text-gray-800">{item}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-24 relative">
        <div className="container mx-auto px-4">
          <div className="text-center mb-20">
            <h2 className="text-5xl md:text-6xl font-black mb-6 bg-gradient-to-r from-violet-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
              Loved by Thousands
            </h2>
            <p className="text-xl text-gray-700 font-medium">See what our users have to say</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {testimonials.map((t, i) => (
              <div 
                key={i} 
                className="group relative bg-white/90 backdrop-blur-sm rounded-3xl p-8 shadow-xl hover:shadow-2xl border border-white/50 transition-all duration-500 hover:-translate-y-2 overflow-hidden"
                style={{ 
                  animationDelay: `${i * 0.15}s`,
                  opacity: mounted ? 1 : 0,
                  transform: mounted ? 'translateY(0) scale(1)' : 'translateY(30px) scale(0.95)',
                  transition: `all 0.6s ease-out ${i * 0.15}s`
                }}
              >
                {/* Gradient accent */}
                <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-violet-500 via-purple-500 to-pink-500"></div>
                
                {/* Quote icon */}
                <div className="absolute top-6 right-6 text-6xl text-violet-100 font-serif">"</div>
                
                <p className="text-gray-700 mb-8 italic text-lg leading-relaxed relative z-10">"{t.text}"</p>
                <div className="flex items-center gap-4 relative z-10">
                  <div className="w-14 h-14 bg-gradient-to-br from-violet-500 via-purple-500 to-pink-500 rounded-full flex items-center justify-center text-white font-bold text-lg shadow-lg transform group-hover:scale-110 transition-transform duration-300">
                    {t.avatar}
                  </div>
                  <div>
                    <p className="font-bold text-gray-800 text-lg">{t.name}</p>
                    <p className="text-sm text-gray-600 font-medium">{t.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 relative">
        <div className="container mx-auto px-4">
          <div className="relative bg-gradient-to-br from-violet-600 via-purple-600 via-pink-600 to-rose-600 rounded-3xl p-16 text-center text-white overflow-hidden shadow-2xl transform hover:scale-[1.02] transition-all duration-500 animate-gradient">
            {/* Animated Background Decorations */}
            <div className="absolute top-0 left-0 w-96 h-96 bg-white/20 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2 animate-float"></div>
            <div className="absolute bottom-0 right-0 w-96 h-96 bg-white/20 rounded-full blur-3xl translate-x-1/2 translate-y-1/2 animate-float" style={{ animationDelay: '2s' }}></div>
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-white/10 rounded-full blur-3xl animate-pulse-glow"></div>
            
            {/* Floating particles */}
            {mounted && particles.slice(0, 15).map((particle, i) => (
              <div
                key={i}
                className="absolute w-2 h-2 bg-white/40 rounded-full animate-float"
                style={{
                  left: particle.left,
                  top: particle.top,
                  animationDelay: particle.delay,
                  animationDuration: particle.duration,
                }}
              />
            ))}
            
            <div className="relative z-10">
              <h2 className="text-5xl md:text-6xl font-black mb-6 transform hover:scale-105 transition-transform duration-300">
                Ready to Transform Your Health?
              </h2>
              <p className="text-xl md:text-2xl text-white/95 mb-12 max-w-3xl mx-auto font-medium leading-relaxed">
                Join thousands of users who trust MediCare for their health management needs
              </p>
              <div className="flex justify-center">
                <Link href="/login">
                  <Button 
                    size="lg" 
                    className="group bg-white text-violet-600 hover:bg-white/95 text-lg px-12 py-8 rounded-full shadow-2xl hover:shadow-white/50 transition-all duration-300 hover:-translate-y-2 hover:scale-105 font-bold"
                  >
                    Get Started Now
                    <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 text-white py-16 border-t border-white/10">
        <div className="absolute inset-0 bg-gradient-to-r from-violet-500/10 via-purple-500/10 to-pink-500/10"></div>
        <div className="container mx-auto px-4 relative z-10">
          <div className="flex flex-col md:flex-row justify-between items-center gap-8">
            <div className="flex items-center gap-3 group cursor-pointer">
              <div className="w-12 h-12 bg-gradient-to-br from-violet-500 via-purple-500 to-pink-500 rounded-xl flex items-center justify-center text-xl shadow-lg transform transition-all duration-300 group-hover:scale-110 group-hover:rotate-6">
                💊
              </div>
              <span className="text-2xl font-black bg-gradient-to-r from-violet-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
                MediCare
              </span>
            </div>
            <div className="text-gray-300 text-center md:text-left">
              <p className="text-sm font-medium">© {currentYear} MediCare.</p>
              <p className="text-sm text-gray-400">Your health, our priority.</p>
            </div>
            <div className="flex gap-6">
              <Link href="/" className="text-gray-300 hover:text-violet-400 transition-all duration-300 hover:scale-110 font-medium">
                Home
              </Link>
              <Link href="/about" className="text-gray-300 hover:text-purple-400 transition-all duration-300 hover:scale-110 font-medium">
                About
              </Link>
              <Link href="/login" className="text-gray-300 hover:text-pink-400 transition-all duration-300 hover:scale-110 font-medium">
                Login
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
