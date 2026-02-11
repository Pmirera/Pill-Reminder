'use client';

import React, { useEffect, useState } from 'react';
import { Sparkles, Brain, Heart, Shield } from 'lucide-react';
import { capitalizeName } from '@/lib/utils';

type GreetingHelperProps = {
  name?: string | null;
  role?: string | null;
};

function getRoleLabel(role?: string | null) {
  if (!role) return 'your health';
  if (role === 'patient') return 'your health';
  if (role === 'physician') return 'your patients';
  if (role === 'admin') return 'your platform';
  return 'your work';
}

export function GreetingHelper({ name, role }: GreetingHelperProps) {
  const [greeting, setGreeting] = useState<string>('');
  const [subtitle, setSubtitle] = useState<string>('');

  useEffect(() => {
    const hour = new Date().getHours();
    let base = 'Hello';
    if (hour < 12) base = 'Good morning';
    else if (hour < 18) base = 'Good afternoon';
    else base = 'Good evening';

    const safeName = name ? capitalizeName(name) : 'there';
    setGreeting(`${base}, ${safeName}!`);

    let message: string;
    switch (role) {
      case 'patient':
        message =
          'Quick tip: update your vitals, confirm today’s doses, and log any symptoms so your care team has the full picture.';
        break;
      case 'physician':
        message =
          'Quick tip: skim today’s new vitals and symptoms, then review recent prescriptions to spot who may need follow‑up.';
        break;
      case 'admin':
        message =
          'Quick tip: glance at key stats, check user activity, and ensure assignments and access are up to date.';
        break;
      default:
        message =
          'Quick tip: take a moment to review what changed since your last visit and focus on what matters most first.';
    }
    setSubtitle(message);
  }, [name, role]);

  const roleLabel = getRoleLabel(role);

  return (
    <section
      aria-label="Personalized greeting and quick tips"
      className="mb-6 rounded-2xl border border-violet-100 bg-card text-foreground dark:border-slate-700 dark:bg-slate-900 shadow-sm p-4 md:p-5"
    >
      <div className="flex items-start gap-3">
        <div className="mt-1 flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500 via-purple-500 to-pink-500 text-white shadow-md">
          {role === 'physician' ? (
            <Heart className="h-5 w-5" />
          ) : role === 'admin' ? (
            <Shield className="h-5 w-5" />
          ) : (
            <Sparkles className="h-5 w-5" />
          )}
        </div>
        <div className="flex-1">
          <p className="text-xs font-semibold uppercase tracking-wide text-violet-600 dark:text-violet-300 flex items-center gap-1">
            <Brain className="h-3.5 w-3.5 text-violet-500 dark:text-violet-300" />
            Smart assistant
          </p>
          <h2 className="mt-1 text-lg font-bold text-gray-900 dark:text-slate-50">
            {greeting || 'Welcome back!'}
          </h2>
          <p className="mt-1 text-sm text-gray-700 dark:text-slate-300">{subtitle}</p>
          <div className="mt-3 flex flex-wrap gap-2 text-xs">
            <span className="rounded-full bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-50 px-3 py-1 shadow-sm">
              • Stay on top of {roleLabel}
            </span>
            <span className="rounded-full bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-50 px-3 py-1 shadow-sm">
              • Small updates each visit go a long way
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}

export default GreetingHelper;

