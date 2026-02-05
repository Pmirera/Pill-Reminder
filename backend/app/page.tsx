'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ArrowRight, Zap, TrendingUp, Shield } from 'lucide-react';

export default function Page() {
  const router = useRouter();

  useEffect(() => {
    // Check if user is authenticated
    const checkAuth = async () => {
      try {
        const response = await fetch('/api/auth/verify', {
          credentials: 'include',
        });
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

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-primary/5 to-secondary/5">
      {/* Navigation */}
      <nav className="border-b border-primary/20 bg-white/50 backdrop-blur-md">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-gradient-to-br from-primary to-secondary rounded-full flex items-center justify-center text-xl">
              💊
            </div>
            <span className="text-2xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
              MediCare
            </span>
          </div>
          <div className="flex gap-4">
            <Link href="/login">
              <Button variant="ghost" className="text-foreground hover:text-primary">
                Log In
              </Button>
            </Link>
            <Link href="/register">
              <Button className="bg-gradient-to-r from-primary to-secondary text-white">
                Get Started
              </Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-20 text-center">
        <div className="mb-8">
          <h1 className="text-5xl md:text-7xl font-black text-balance mb-6">
            Your AI-Powered <br />
            <span className="bg-gradient-to-r from-primary via-secondary to-accent bg-clip-text text-transparent">
              Medication Companion
            </span>
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-8">
            Never miss a dose. Get intelligent reminders, track your health metrics in real-time, and receive AI-powered insights to enhance
            your medication adherence and overall wellness.
          </p>
        </div>

        {/* CTA Buttons */}
        <div className="flex gap-4 justify-center mb-16">
          <Link href="/register">
            <Button size="lg" className="bg-gradient-to-r from-primary to-secondary text-white text-lg px-8 py-6 rounded-full">
              Start Free <ArrowRight className="ml-2 w-5 h-5" />
            </Button>
          </Link>
          <Link href="/login">
            <Button size="lg" variant="outline" className="border-2 border-primary text-primary text-lg px-8 py-6 rounded-full bg-transparent">
              Sign In
            </Button>
          </Link>
        </div>

        {/* Feature Highlights */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 my-20">
          <div className="p-6 bg-white rounded-xl border-2 border-primary/20 hover:border-primary/50 transition-colors">
            <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4 mx-auto">
              <Zap className="w-6 h-6 text-primary" />
            </div>
            <h3 className="font-bold text-lg mb-2">Smart Reminders</h3>
            <p className="text-muted-foreground">AI-optimized notification timing based on your daily patterns for maximum adherence.</p>
          </div>

          <div className="p-6 bg-white rounded-xl border-2 border-secondary/20 hover:border-secondary/50 transition-colors">
            <div className="w-12 h-12 bg-secondary/10 rounded-lg flex items-center justify-center mb-4 mx-auto">
              <TrendingUp className="w-6 h-6 text-secondary" />
            </div>
            <h3 className="font-bold text-lg mb-2">Health Analytics</h3>
            <p className="text-muted-foreground">Track vitals, symptoms, and side effects with intelligent trend analysis and predictions.</p>
          </div>

          <div className="p-6 bg-white rounded-xl border-2 border-accent/20 hover:border-accent/50 transition-colors">
            <div className="w-12 h-12 bg-accent/10 rounded-lg flex items-center justify-center mb-4 mx-auto">
              <Shield className="w-6 h-6 text-accent" />
            </div>
            <h3 className="font-bold text-lg mb-2">Drug Insights</h3>
            <p className="text-muted-foreground">Get warned about potential drug interactions and personalized medication guidance.</p>
          </div>
        </div>

        {/* Benefits Section */}
        <div className="bg-white rounded-xl border-2 border-primary/20 p-12 my-16">
          <h2 className="text-4xl font-bold mb-8 text-foreground">Why Choose MediCare?</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[
              { title: 'Real-time ML Analysis', desc: 'Advanced machine learning algorithms analyze your health data instantly.' },
              { title: 'Medication Adherence', desc: 'Improve compliance rates by up to 40% with smart reminders.' },
              { title: 'Health Tracking', desc: 'Monitor blood pressure, heart rate, temperature, and symptoms.' },
              { title: 'Side Effect Monitoring', desc: 'Early detection of potential side effects and interactions.' },
              { title: 'Mood & Energy Logs', desc: 'Track how medications affect your daily mood and energy levels.' },
              { title: 'Secure & Private', desc: 'Your health data is encrypted and stored securely.' },
            ].map((item, i) => (
              <div key={i} className="flex gap-4">
                <div className="w-6 h-6 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center flex-shrink-0 mt-1">
                  <span className="text-white text-sm font-bold">✓</span>
                </div>
                <div>
                  <h4 className="font-bold text-foreground mb-1">{item.title}</h4>
                  <p className="text-muted-foreground text-sm">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Final CTA */}
        <div className="bg-gradient-to-r from-primary via-secondary to-accent rounded-xl p-12 text-white mb-16">
          <h2 className="text-3xl font-bold mb-4">Ready to Take Control?</h2>
          <p className="mb-6 text-white/90 max-w-xl mx-auto">Join thousands managing their health better with MediCare's intelligent medication system.</p>
          <Link href="/register">
            <Button size="lg" className="bg-white text-primary hover:bg-white/90 text-lg px-8 py-6 rounded-full font-bold">
              Get Started Now <ArrowRight className="ml-2 w-5 h-5" />
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-primary/20 bg-white/50 backdrop-blur-md py-8">
        <div className="container mx-auto px-4 text-center text-muted-foreground">
          <p>&copy; 2024 MediCare. Your health, our priority. Always consult your healthcare provider.</p>
        </div>
      </footer>
    </div>
  );
}
