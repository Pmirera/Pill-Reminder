'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ArrowRight, Heart, Shield, Brain, Users, Target, Award, TrendingUp, Zap, CheckCircle2, Sparkles, Star, Lock, BarChart3, Bell } from 'lucide-react';

export default function AboutPage() {
  const [mounted, setMounted] = useState(false);
  const [particles, setParticles] = useState<Array<{left: string, top: string, delay: string, duration: string}>>([]);
  const currentYear = new Date().getFullYear();

  useEffect(() => {
    setMounted(true);
    const newParticles = [...Array(20)].map((_, i) => ({
      left: `${(i * 5.3 + 3) % 97}%`,
      top: `${(i * 7.1 + 2) % 95}%`,
      delay: `${(i * 0.15) % 3}s`,
      duration: `${2 + (i % 3)}s`,
    }));
    setParticles(newParticles);
  }, []);

  const values = [
    { 
      icon: <Heart className="w-8 h-8" />, 
      title: 'Patient-Centered', 
      desc: 'Your health and wellbeing are at the core of everything we do',
      color: 'from-red-400 to-rose-500',
      bg: 'bg-red-100'
    },
    { 
      icon: <Shield className="w-8 h-8" />, 
      title: 'Secure & Private', 
      desc: 'HIPAA-compliant with enterprise-grade security for your data',
      color: 'from-violet-400 to-purple-500',
      bg: 'bg-violet-100'
    },
    { 
      icon: <Brain className="w-8 h-8" />, 
      title: 'AI-Powered', 
      desc: 'Advanced machine learning for personalized health insights',
      color: 'from-blue-400 to-cyan-500',
      bg: 'bg-blue-100'
    },
    { 
      icon: <Users className="w-8 h-8" />, 
      title: 'Collaborative', 
      desc: 'Connect patients, physicians, and caregivers seamlessly',
      color: 'from-emerald-400 to-green-500',
      bg: 'bg-emerald-100'
    },
  ];

  const stats = [
    { number: '10k+', label: 'Active Users', icon: <Users className="w-6 h-6" /> },
    { number: '92%', label: 'Adherence Rate', icon: <TrendingUp className="w-6 h-6" /> },
    { number: '50k+', label: 'Prescriptions Managed', icon: <Award className="w-6 h-6" /> },
    { number: '99.9%', label: 'Uptime', icon: <Zap className="w-6 h-6" /> },
  ];

  const milestones = [
    { year: '2020', title: 'Founded', desc: 'MediCare was born from a vision to revolutionize healthcare management' },
    { year: '2021', title: 'AI Integration', desc: 'Launched our first AI-powered medication adherence system' },
    { year: '2022', title: '10k Users', desc: 'Reached our first major milestone with 10,000 active users' },
    { year: '2024', title: 'Platform Expansion', desc: 'Expanded to serve patients, physicians, and administrators' },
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
      <nav className="sticky top-0 z-50 bg-white/70 backdrop-blur-xl shadow-lg border-b border-white/20 transition-all duration-300">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3 group cursor-pointer">
            <div className="w-10 h-10 bg-gradient-to-br from-violet-500 via-purple-500 to-pink-500 rounded-xl flex items-center justify-center text-xl shadow-lg transform transition-all duration-300 group-hover:scale-110 group-hover:rotate-6">
              💊
            </div>
            <span className="text-2xl font-bold bg-gradient-to-r from-violet-600 via-purple-600 to-pink-600 bg-clip-text text-transparent animate-gradient">
              MediCare
            </span>
          </Link>
          <div className="flex gap-3">
            <Link href="/">
              <Button variant="ghost" className="text-gray-700 hover:text-violet-600 hover:bg-gradient-to-r hover:from-violet-50 hover:to-purple-50 transition-all duration-300 font-medium">
                Home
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
      <section className="relative overflow-hidden min-h-[70vh] flex items-center pt-20">
        {/* Animated Sparkles */}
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
              <span>About MediCare</span>
              <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
            </div>

            {/* Heading */}
            <h1 
              className={`text-6xl md:text-8xl lg:text-9xl font-black mb-8 leading-tight transform transition-all duration-700 ${mounted ? 'animate-slide-up' : 'opacity-0 translate-y-10'}`}
              style={{ animationDelay: '0.2s' }}
            >
              Transforming Healthcare
              <br />
              <span className="bg-gradient-to-r from-violet-600 via-purple-600 via-pink-600 to-rose-600 bg-clip-text text-transparent animate-gradient inline-block">
                One Dose at a Time
              </span>
            </h1>

            {/* Subheading */}
            <p 
              className={`text-xl md:text-2xl text-gray-700 mb-12 max-w-3xl mx-auto leading-relaxed font-medium transform transition-all duration-700 ${mounted ? 'animate-slide-up' : 'opacity-0 translate-y-10'}`}
              style={{ animationDelay: '0.4s' }}
            >
              We're on a mission to revolutionize medication management and improve health outcomes through intelligent technology and compassionate care.
            </p>
          </div>
        </div>
      </section>

      {/* Mission & Vision Section */}
      <section className="py-24 relative">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 max-w-6xl mx-auto">
            {/* Mission */}
            <div 
              className={`bg-white/90 backdrop-blur-sm rounded-3xl p-10 shadow-2xl border border-white/50 transform transition-all duration-700 ${mounted ? 'animate-slide-up' : 'opacity-0 translate-y-10'}`}
              style={{ animationDelay: '0.2s' }}
            >
              <div className="w-16 h-16 bg-gradient-to-br from-violet-500 via-purple-500 to-pink-500 rounded-2xl flex items-center justify-center mb-6 shadow-lg">
                <Target className="w-8 h-8 text-white" />
              </div>
              <h2 className="text-3xl font-black mb-4 bg-gradient-to-r from-violet-600 to-pink-600 bg-clip-text text-transparent">
                Our Mission
              </h2>
              <p className="text-gray-700 text-lg leading-relaxed">
                To empower individuals and healthcare providers with intelligent tools that ensure medication adherence, improve health outcomes, and enhance the quality of life through innovative technology and data-driven insights.
              </p>
            </div>

            {/* Vision */}
            <div 
              className={`bg-white/90 backdrop-blur-sm rounded-3xl p-10 shadow-2xl border border-white/50 transform transition-all duration-700 ${mounted ? 'animate-slide-up' : 'opacity-0 translate-y-10'}`}
              style={{ animationDelay: '0.4s' }}
            >
              <div className="w-16 h-16 bg-gradient-to-br from-blue-500 via-cyan-500 to-teal-500 rounded-2xl flex items-center justify-center mb-6 shadow-lg">
                <Brain className="w-8 h-8 text-white" />
              </div>
              <h2 className="text-3xl font-black mb-4 bg-gradient-to-r from-blue-600 to-teal-600 bg-clip-text text-transparent">
                Our Vision
              </h2>
              <p className="text-gray-700 text-lg leading-relaxed">
                To become the leading platform for intelligent health management, where AI and human care converge to create a future where no one misses a critical medication and everyone has access to personalized health insights.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-24 relative bg-gradient-to-br from-violet-100/50 via-purple-100/50 to-pink-100/50 backdrop-blur-sm">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-5xl md:text-6xl font-black mb-6 bg-gradient-to-r from-violet-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
              Our Impact
            </h2>
            <p className="text-xl text-gray-700 dark:text-slate-200 font-medium">Numbers that speak for themselves</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 max-w-6xl mx-auto">
            {stats.map((stat, i) => (
              <div 
                key={i}
                className={`group bg-white/90 backdrop-blur-sm rounded-3xl p-8 shadow-xl hover:shadow-2xl border border-white/50 transform transition-all duration-500 hover:-translate-y-3 text-center ${mounted ? 'animate-scale-in' : 'opacity-0 scale-90'}`}
                style={{ animationDelay: `${0.1 + i * 0.1}s` }}
              >
                <div className="w-16 h-16 bg-gradient-to-br from-violet-500 via-purple-500 to-pink-500 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg transform group-hover:scale-110 group-hover:rotate-6 transition-all duration-300 text-white">
                  {stat.icon}
                </div>
                <p className="text-5xl font-black bg-gradient-to-r from-violet-600 to-pink-600 bg-clip-text text-transparent mb-2">
                  {stat.number}
                </p>
                <p className="text-gray-600 dark:text-slate-300 font-semibold text-lg">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Values Section */}
      <section className="py-24 relative">
        <div className="container mx-auto px-4">
          <div className="text-center mb-20">
            <h2 className="text-5xl md:text-6xl font-black mb-6 bg-gradient-to-r from-violet-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
              Our Core Values
            </h2>
            <p className="text-xl text-gray-700 font-medium max-w-2xl mx-auto">
              The principles that guide everything we do
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 max-w-7xl mx-auto">
            {values.map((value, i) => (
              <div 
                key={i}
                className={`group relative bg-white/90 backdrop-blur-sm rounded-3xl p-8 shadow-xl hover:shadow-2xl transition-all duration-500 hover:-translate-y-3 border border-white/50 overflow-hidden ${mounted ? 'animate-scale-in' : 'opacity-0 scale-90'}`}
                style={{ animationDelay: `${0.1 + i * 0.1}s` }}
              >
                {/* Gradient overlay on hover */}
                <div className={`absolute inset-0 bg-gradient-to-br ${value.color} opacity-0 group-hover:opacity-10 transition-opacity duration-500`}></div>
                
                {/* Icon */}
                <div className={`relative z-10 w-16 h-16 ${value.bg} rounded-2xl flex items-center justify-center mb-6 transform transition-all duration-500 group-hover:scale-110 group-hover:rotate-6 shadow-lg`}>
                  <div className={`${value.color.replace('from-', 'text-').split(' ')[0]}`}>
                    {value.icon}
                  </div>
                </div>
                
                <h3 className="relative z-10 text-2xl font-bold mb-3 text-gray-800 group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-violet-600 group-hover:to-pink-600 transition-all duration-500">
                  {value.title}
                </h3>
                <p className="relative z-10 text-gray-600 leading-relaxed">{value.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Timeline Section */}
      <section className="py-24 relative bg-gradient-to-br from-violet-100/50 via-purple-100/50 to-pink-100/50 backdrop-blur-sm">
        <div className="container mx-auto px-4">
          <div className="text-center mb-20">
            <h2 className="text-5xl md:text-6xl font-black mb-6 bg-gradient-to-r from-violet-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
              Our Journey
            </h2>
            <p className="text-xl text-gray-700 font-medium">Key milestones in our growth</p>
          </div>
          <div className="max-w-4xl mx-auto space-y-8">
            {milestones.map((milestone, i) => (
              <div 
                key={i}
                className={`flex gap-8 items-start ${mounted ? 'animate-slide-up' : 'opacity-0 translate-x-10'}`}
                style={{ animationDelay: `${0.2 + i * 0.15}s` }}
              >
                <div className="flex-shrink-0">
                  <div className="w-24 h-24 bg-gradient-to-br from-violet-500 via-purple-500 to-pink-500 rounded-2xl flex flex-col items-center justify-center text-white shadow-xl">
                    <span className="text-2xl font-black">{milestone.year}</span>
                  </div>
                </div>
                <div className="flex-1 bg-white/90 backdrop-blur-sm rounded-2xl p-6 shadow-xl border border-white/50">
                  <h3 className="text-2xl font-bold mb-2 text-gray-800">{milestone.title}</h3>
                  <p className="text-gray-600 text-lg">{milestone.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Overview */}
      <section className="py-24 relative">
        <div className="container mx-auto px-4">
          <div className="text-center mb-20">
            <h2 className="text-5xl md:text-6xl font-black mb-6 bg-gradient-to-r from-violet-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
              Why Choose MediCare?
            </h2>
            <p className="text-xl text-gray-700 font-medium">Comprehensive features for complete health management</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {[
              { icon: <Bell className="w-6 h-6" />, title: 'Smart Reminders', desc: 'AI-optimized notifications' },
              { icon: <BarChart3 className="w-6 h-6" />, title: 'Health Analytics', desc: 'Track your progress' },
              { icon: <Shield className="w-6 h-6" />, title: 'Drug Safety', desc: 'Interaction warnings' },
              { icon: <Brain className="w-6 h-6" />, title: 'AI Insights', desc: 'Personalized recommendations' },
              { icon: <Lock className="w-6 h-6" />, title: 'HIPAA Compliant', desc: 'Enterprise security' },
              { icon: <Users className="w-6 h-6" />, title: 'Multi-Role Support', desc: 'Patients, physicians, admins' },
            ].map((feature, i) => (
              <div 
                key={i}
                className={`bg-white/90 backdrop-blur-sm rounded-2xl p-6 shadow-lg hover:shadow-xl border border-white/50 transform transition-all duration-300 hover:-translate-y-2 ${mounted ? 'animate-scale-in' : 'opacity-0 scale-90'}`}
                style={{ animationDelay: `${0.1 + i * 0.05}s` }}
              >
                <div className="w-12 h-12 bg-gradient-to-br from-violet-500 via-purple-500 to-pink-500 rounded-xl flex items-center justify-center text-white mb-4 shadow-lg">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-bold mb-2 text-gray-800">{feature.title}</h3>
                <p className="text-gray-600">{feature.desc}</p>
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
            
            <div className="relative z-10">
              <h2 className="text-5xl md:text-6xl font-black mb-6 transform hover:scale-105 transition-transform duration-300">
                Ready to Get Started?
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
                    Sign In Now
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
            <Link href="/" className="flex items-center gap-3 group cursor-pointer">
              <div className="w-12 h-12 bg-gradient-to-br from-violet-500 via-purple-500 to-pink-500 rounded-xl flex items-center justify-center text-xl shadow-lg transform transition-all duration-300 group-hover:scale-110 group-hover:rotate-6">
                💊
              </div>
              <span className="text-2xl font-black bg-gradient-to-r from-violet-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
                MediCare
              </span>
            </Link>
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
