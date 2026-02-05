'use client';

import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { LogOut, Settings, Shield, Stethoscope, User, Activity } from 'lucide-react';
import { useState } from 'react';
import NotificationBell from './NotificationBell';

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
        return { icon: <Shield className="w-4 h-4" />, label: 'Administrator', color: 'bg-violet-100 text-violet-700' };
      case 'physician':
        return { icon: <Stethoscope className="w-4 h-4" />, label: 'Physician', color: 'bg-emerald-100 text-emerald-700' };
      default:
        return { icon: <User className="w-4 h-4" />, label: 'Patient', color: 'bg-blue-100 text-blue-700' };
    }
  };

  const getRoleGradient = () => {
    switch (userRole) {
      case 'admin':
        return 'from-violet-600 to-indigo-600';
      case 'physician':
        return 'from-emerald-600 to-teal-600';
      default:
        return 'from-primary to-secondary';
    }
  };

  const roleInfo = getRoleInfo();

  return (
    <header className={`bg-gradient-to-r ${getRoleGradient()} text-white shadow-lg sticky top-0 z-40`}>
      <div className="container mx-auto px-4 py-6">
        <div className="flex items-center justify-between">
          <Link href={`/${userRole === 'admin' ? 'admin' : userRole === 'physician' ? 'physician' : 'dashboard'}`} className="flex items-center gap-3 hover:opacity-90 transition-opacity">
            <div className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center text-2xl">
              💊
            </div>
            <div>
              <h1 className="text-3xl font-bold">MediCare</h1>
              <p className="text-sm text-white/80">
                {userRole === 'admin' ? 'System Administration' : userRole === 'physician' ? 'Patient Management' : 'Your Health, Our Priority'}
              </p>
            </div>
          </Link>
          <div className="flex items-center gap-3">
            {/* Role Badge */}
            <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full ${roleInfo.color} bg-opacity-90 backdrop-blur-sm`}>
              {roleInfo.icon}
              <span className="text-sm font-medium hidden sm:inline">{roleInfo.label}</span>
            </div>
            
            <div className="hidden md:flex items-center gap-4 pl-4 border-l border-white/20">
              <div className="text-right">
                <p className="text-sm font-semibold">Welcome, {userName}</p>
                <p className="text-xs text-white/80 flex items-center justify-end gap-1">
                  <Activity className="w-3 h-3" />
                  Online
                </p>
              </div>
              <div className="w-10 h-10 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center">
                <span className="text-lg font-semibold">{userName?.[0]?.toUpperCase() || 'U'}</span>
              </div>
            </div>
            
            <NotificationBell />
            <Link href="/settings">
              <Button variant="ghost" size="icon" className="text-white hover:bg-white/20">
                <Settings className="w-5 h-5" />
              </Button>
            </Link>
            <Button
              onClick={handleLogout}
              disabled={loading}
              className="bg-white/20 hover:bg-white/30 text-white border border-white/40"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline ml-2">Logout</span>
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
}
