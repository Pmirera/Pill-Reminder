'use client';

import React, { useEffect, useState } from 'react';
import {
  Sparkles,
  Brain,
  Heart,
  Shield,
  Activity,
  Pill,
  Stethoscope,
  UserCog,
} from 'lucide-react';
import { capitalizeName } from '@/lib/utils';

type GreetingHelperProps = {
  name?: string | null;
  role?: string | null;
};

type RoleContent = {
  icon: React.ReactNode;
  tip: string;
  chips: [string, string];
};

function getRoleContent(role?: string | null): RoleContent {
  switch (role) {
    case 'patient':
      return {
        icon: <Pill className="h-5 w-5" />,
        tip: 'Quick tip: confirm today’s medication reminders, log any symptoms or side effects, and update your vitals so your care team can spot changes early.',
        chips: ['• Take doses on schedule', '• Report side effects promptly'],
      };
    case 'nurse':
      return {
        icon: <Activity className="h-5 w-5" />,
        tip: 'Quick tip: capture blood pressure, pulse, temperature, and weight accurately, then submit triage so the assigned doctor can review before diagnosis.',
        chips: ['• Record vitals before handoff', '• Flag abnormal readings early'],
      };
    case 'doctor':
      return {
        icon: <Stethoscope className="h-5 w-5" />,
        tip: 'Quick tip: review nurse triage entries first, document your clinical assessment clearly, then forward the report to the physician for prescribing.',
        chips: ['• Review triage before diagnosis', '• Send complete reports to physicians'],
      };
    case 'physician':
      return {
        icon: <Heart className="h-5 w-5" />,
        tip: 'Quick tip: check doctor clinical reports and recent vitals, prescribe or adjust medications, and respond to patient symptom alerts that need follow-up.',
        chips: ['• Read doctor reports before prescribing', '• Respond to urgent symptom alerts'],
      };
    case 'admin':
      return {
        icon: <Shield className="h-5 w-5" />,
        tip: 'Quick tip: review new user registrations, confirm nurse–doctor–physician assignments, and keep inactive accounts disabled for a secure workflow.',
        chips: ['• Assign patients to the care team', '• Audit roles and account access'],
      };
    default:
      return {
        icon: <Sparkles className="h-5 w-5" />,
        tip: 'Quick tip: take a moment to review what changed since your last visit and focus on what matters most first.',
        chips: ['• Stay on top of your work', '• Small updates each visit go a long way'],
      };
  }
}

export function GreetingHelper({ name, role }: GreetingHelperProps) {
  const [greeting, setGreeting] = useState<string>('');
  const content = getRoleContent(role);

  useEffect(() => {
    const hour = new Date().getHours();
    let base = 'Hello';
    if (hour < 12) base = 'Good morning';
    else if (hour < 18) base = 'Good afternoon';
    else base = 'Good evening';

    const safeName = name ? capitalizeName(name) : 'there';
    setGreeting(`${base}, ${safeName}!`);
  }, [name]);

  const [chipOne, chipTwo] = content.chips;

  return (
    <section
      aria-label="Personalized greeting and quick tips"
      className="mb-6 rounded-2xl border border-cyan-100 bg-card text-foreground dark:border-slate-700 dark:bg-slate-900 shadow-sm p-4 md:p-5"
    >
      <div className="flex items-start gap-3">
        <div className="mt-1 flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-500 via-teal-500 to-emerald-500 text-white shadow-md">
          {content.icon}
        </div>
        <div className="flex-1">
          <p className="text-xs font-semibold uppercase tracking-wide text-cyan-600 dark:text-cyan-300 flex items-center gap-1">
            {role === 'admin' ? (
              <UserCog className="h-3.5 w-3.5 text-cyan-500 dark:text-cyan-300" />
            ) : (
              <Brain className="h-3.5 w-3.5 text-cyan-500 dark:text-cyan-300" />
            )}
            Smart assistant
          </p>
          <h2 className="mt-1 text-lg font-bold text-gray-900 dark:text-slate-50">
            {greeting || 'Welcome back!'}
          </h2>
          <p className="mt-1 text-sm text-gray-700 dark:text-slate-300">{content.tip}</p>
          <div className="mt-3 flex flex-wrap gap-2 text-xs">
            <span className="rounded-full bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-50 px-3 py-1 shadow-sm">
              {chipOne}
            </span>
            <span className="rounded-full bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-50 px-3 py-1 shadow-sm">
              {chipTwo}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}

export default GreetingHelper;
