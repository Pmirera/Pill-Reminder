'use client';

import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { LogOut, Settings, Shield, Stethoscope, User } from 'lucide-react';
import { useState } from 'react';
import NotificationBell from './NotificationBell';
import { capitalizeName } from '@/lib/utils';
import ThemeToggle from '@/components/ThemeToggle';

interface DashboardHeaderProps {
  userName?: string;
  userRole?: string;
}

export default function DashboardHeader({ userName = 'User', userRole = 'patient' }: DashboardHeaderProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleLogout = async () => {
    setLoading(true);
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      router.push('/login');
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const getRoleInfo = () => {
    switch (userRole) {
      case 'admin':
        return { icon: <Shield className="w-4 h-4" />, label: 'Administrator', color: 'bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-200' };
      case 'nurse':
        return { icon: <User className="w-4 h-4" />, label: 'Nurse', color: 'bg-fuchsia-100 text-fuchsia-700 dark:bg-fuchsia-900/50 dark:text-fuchsia-300' };
    case 'doctor':
      return { icon: <Stethoscope className="w-4 h-4" />, label: 'Doctor', color: 'bg-cyan-100 text-cyan-700 dark:bg-cyan-900/50 dark:text-cyan-300' };
      case 'physician':
        return { icon: <Stethoscope className="w-4 h-4" />, label: 'Physician', color: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300' };
      default:
        return { icon: <User className="w-4 h-4" />, label: 'Patient', color: 'bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300' };
    }
  };

  const getRoleGradient = () => {
    switch (userRole) {
      case 'admin':
        return 'from-slate-700 to-slate-900';
      case 'nurse':
        return 'from-fuchsia-700 to-fuchsia-600';
    case 'doctor':
      return 'from-cyan-500 to-sky-600';
      case 'physician':
        return 'from-emerald-600 to-teal-600';
      default:
        return 'from-cyan-500 to-emerald-600';
    }
  };

  const getSubtitle = () => {
    switch (userRole) {
      case 'admin':
        return 'System Administration';
      case 'nurse':
        return 'Triage & Patient Intake';
    case 'doctor':
      return 'Clinical Assessment & Diagnosis';
      case 'physician':
        return 'Patient Management';
      default:
        return 'Your Health, Our Priority';
    }
  };

  const roleInfo = getRoleInfo();

  return (
    <header 
      className={userRole !== 'nurse' ? `bg-gradient-to-r ${getRoleGradient()} text-white shadow-lg` : 'text-white shadow-lg'}
      style={userRole === 'nurse' ? { background: 'linear-gradient(to right, #ad54b2, #b543a8)' } : undefined}
    >
      <div className="container mx-auto px-6 py-4">
        <div className="flex justify-between items-center">
          {/* Left Side - Logo */}
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-white/20 backdrop-blur rounded-xl flex items-center justify-center">
              <span className="text-xl">💊</span>
            </div>
            <div>
              <span className="text-xl font-bold">MediCare</span>
              <p className="text-xs text-white/70">{getSubtitle()}</p>
            </div>
          </div>

          {/* Right Side - User Info */}
          <div className="flex items-center space-x-4">
            <div className="text-right hidden md:block">
              <p className="text-sm font-medium">{capitalizeName(userName)}</p>
              <p className="text-xs text-white/70">{roleInfo.label}</p>
            </div>
            <div className="w-10 h-10 bg-white/20 backdrop-blur rounded-full flex items-center justify-center">
              <span className="text-lg font-semibold">{capitalizeName(userName)?.[0] || 'U'}</span>
            </div>
            <NotificationBell />
            <ThemeToggle />
            <Button
              onClick={handleLogout}
              disabled={loading}
              className="bg-white/20 hover:bg-white/30 backdrop-blur rounded-lg text-sm font-medium transition-colors"
            >
              Logout
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
}
