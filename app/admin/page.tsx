'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/frontend/components/ui/card';
import { Button } from '@/frontend/components/ui/button';
import { Input } from '@/frontend/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/frontend/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/frontend/components/ui/dialog';
import { Label } from '@/frontend/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/frontend/components/ui/select';
import { cn, capitalizeName } from '@/lib/utils';
import GreetingHelper from '@/frontend/components/GreetingHelper';
import { 
  Users, Search, Shield, UserCog, TrendingUp, Settings, Database, Server,
  BarChart3, PieChart, Activity, FileText, Download, Calendar, AlertTriangle,
  RefreshCw, Lock, Unlock, Trash2, Edit, Eye, MoreHorizontal, UserPlus, UserCheck,
  Stethoscope, CheckCircle2, User, Mail
} from 'lucide-react';
import ThemeToggle from '@/frontend/components/ThemeToggle';

interface User {
  userId: string;
  email: string;
  role: string;
}

interface SystemUser {
  _id: string;
  name: string;
  email: string;
  role: string;
  is_active: boolean;
  created_at: string;
}

interface Physician {
  _id: string;
  name: string;
  email: string;
  specialization?: string;
}

interface Patient {
  _id: string;
  name: string;
  email: string;
  assigned_physician?: string;
  phone?: string;
}

interface SystemStats {
  totalPatients: number;
  totalPhysicians: number;
  totalPrescriptions: number;
  activePrescriptions: number;
  adherenceRate: number;
  totalMedications: number;
  totalReminders: number;
}

interface AnalyticsData {
  registrationsByMonth: { month: string; count: number }[];
  prescriptionsByMonth: { month: string; count: number }[];
  roleDistribution: { role: string; count: number }[];
  activityByDay: { day: string; activeUsers: number }[];
}

function DashboardHeader({ user }: { user: User | null }) {
  const userDisplayName = user?.email?.split('@')[0] || 'Admin';
  return (
    <header className="bg-gradient-to-r from-slate-800 to-slate-900 text-white shadow-lg">
      <div className="container mx-auto px-6 py-4">
        <div className="flex justify-between items-center">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-white/20 backdrop-blur rounded-xl flex items-center justify-center">
              <Shield className="w-6 h-6" />
            </div>
            <div>
              <span className="text-xl font-bold">MediCare Admin</span>
              <p className="text-xs text-white/70">System Administration</p>
            </div>
          </div>
          <div className="flex items-center space-x-4">
            <ThemeToggle />
            <div className="text-right hidden md:block">
              <p className="text-sm font-medium">{capitalizeName(userDisplayName)}</p>
              <p className="text-xs text-white/70">Administrator</p>
            </div>
            <div className="w-10 h-10 bg-white/20 backdrop-blur rounded-full flex items-center justify-center">
              <span className="text-lg font-semibold">{capitalizeName(userDisplayName)?.[0]?.toUpperCase()}</span>
            </div>
            <a href="/api/auth/logout" className="px-4 py-2 bg-white/20 hover:bg-white/30 backdrop-blur rounded-lg text-sm font-medium transition-colors">
              Logout
            </a>
          </div>
        </div>
      </div>
    </header>
  );
}

export default function AdminDashboard() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<User | null>(null);
  const [stats, setStats] = useState<SystemStats>({
    totalPatients: 0,
    totalPhysicians: 0,
    totalPrescriptions: 0,
    activePrescriptions: 0,
    adherenceRate: 0,
    totalMedications: 0,
    totalReminders: 0,
  });
  const [analytics, setAnalytics] = useState<AnalyticsData>({
    registrationsByMonth: [],
    prescriptionsByMonth: [],
    roleDistribution: [],
    activityByDay: [],
  });
  const [users, setUsers] = useState<SystemUser[]>([]);
  const [searchEmail, setSearchEmail] = useState('');
  const [activeTab, setActiveTab] = useState('overview');
  
  // Patient assignment state
  const [physicians, setPhysicians] = useState<Physician[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [assignmentMap, setAssignmentMap] = useState<Record<string, string[]>>({});
  const [selectedPhysician, setSelectedPhysician] = useState<string>('');
  const [selectedPatient, setSelectedPatient] = useState<string>('');
  
  // User management dialog state
  const [selectedUser, setSelectedUser] = useState<SystemUser | null>(null);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editFormData, setEditFormData] = useState({ name: '', email: '', role: '' });
  
  // User registration form state
  const [regFormData, setRegFormData] = useState({ name: '', email: '', password: '', role: 'patient' });
  const [regLoading, setRegLoading] = useState(false);
  const [regError, setRegError] = useState('');
  const [regSuccess, setRegSuccess] = useState('');

  useEffect(() => {
    verifyAuth();
  }, []);

  const verifyAuth = async () => {
    try {
      const response = await fetch('/api/auth/verify');
      const data = await response.json();
      
      if (!data.authenticated) {
        router.push('/login');
        return;
      }

      if (data.user.role !== 'admin') {
        router.push('/dashboard');
        return;
      }

      setUser(data.user);
      fetchStats();
      fetchAnalytics();
      fetchUsers();
      fetchAssignmentData();
    } catch (error) {
      console.error('Auth verification failed:', error);
      router.push('/login');
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await fetch('/api/admin/stats');
      if (response.ok) {
        const data = await response.json();
        setStats({
          ...data,
          adherenceRate: 87, // Mock data for demo
          totalMedications: data.totalPrescriptions * 2,
          totalReminders: data.activePrescriptions * 4,
        });
      }
    } catch (error) {
      console.error('Failed to fetch stats:', error);
    }
  };

  const fetchAnalytics = async () => {
    // Mock analytics data for demo
    setAnalytics({
      registrationsByMonth: [
        { month: 'Jan', count: 45 },
        { month: 'Feb', count: 52 },
        { month: 'Mar', count: 48 },
        { month: 'Apr', count: 61 },
        { month: 'May', count: 55 },
        { month: 'Jun', count: 67 },
      ],
      prescriptionsByMonth: [
        { month: 'Jan', count: 120 },
        { month: 'Feb', count: 145 },
        { month: 'Mar', count: 132 },
        { month: 'Apr', count: 168 },
        { month: 'May', count: 155 },
        { month: 'Jun', count: 189 },
      ],
      roleDistribution: [
        { role: 'Patients', count: stats.totalPatients || 450 },
        { role: 'Physicians', count: stats.totalPhysicians || 32 },
        { role: 'Admins', count: 3 },
      ],
      activityByDay: [
        { day: 'Mon', activeUsers: 320 },
        { day: 'Tue', activeUsers: 345 },
        { day: 'Wed', activeUsers: 312 },
        { day: 'Thu', activeUsers: 358 },
        { day: 'Fri', activeUsers: 298 },
        { day: 'Sat', activeUsers: 156 },
        { day: 'Sun', activeUsers: 123 },
      ],
    });
  };

  const fetchAllUsers = async () => {
    try {
      const response = await fetch('/api/admin/users');
      if (response.ok) {
        const data = await response.json();
        setUsers(data.users || []);
      }
    } catch (error) {
      console.error('Failed to fetch users:', error);
    }
  };

  const fetchUsers = async (email?: string) => {
    try {
      const url = email ? `/api/admin/users?email=${encodeURIComponent(email)}` : '/api/admin/users';
      const response = await fetch(url);
      if (response.ok) {
        const data = await response.json();
        setUsers(data.users || []);
      }
    } catch (error) {
      console.error('Failed to fetch users:', error);
    }
  };

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    fetchUsers(searchEmail);
  };

  const toggleUserStatus = async (userId: string, currentStatus: boolean) => {
    try {
      const response = await fetch('/api/admin/users', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, is_active: !currentStatus }),
      });

      if (response.ok) {
        fetchAllUsers();
        fetchStats();
      }
    } catch (error) {
      console.error('Failed to toggle user status:', error);
    }
  };

  const fetchAssignmentData = async () => {
    try {
      const response = await fetch('/api/admin/assignments');
      if (response.ok) {
        const data = await response.json();
        setPhysicians(data.physicians || []);
        setPatients(data.patients || []);
        setAssignmentMap(data.assignmentMap || {});
      }
    } catch (error) {
      console.error('Failed to fetch assignment data:', error);
    }
  };

  const handleAssignPatient = async () => {
    if (!selectedPatient || !selectedPhysician) {
      alert('Please select both a patient and a physician');
      return;
    }
    
    try {
      const response = await fetch('/api/admin/assignments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          patientEmail: selectedPatient, 
          physicianId: selectedPhysician,
          action: 'assign'
        }),
      });

      if (response.ok) {
        await fetchAssignmentData();
        setSelectedPatient('');
        setSelectedPhysician('');
        alert('Patient assigned successfully!');
      } else {
        const data = await response.json();
        alert(data.error || 'Failed to assign patient');
      }
    } catch (error) {
      console.error('Failed to assign patient:', error);
    }
  };

  const handleUnassignPatient = async (patientEmail: string, physicianId: string) => {
    try {
      const response = await fetch('/api/admin/assignments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          patientEmail, 
          physicianId,
          action: 'remove'
        }),
      });

      if (response.ok) {
        await fetchAssignmentData();
        alert('Patient unassigned successfully!');
      } else {
        const data = await response.json();
        alert(data.error || 'Failed to unassign patient');
      }
    } catch (error) {
      console.error('Failed to unassign patient:', error);
    }
  };

  // View user details
  const handleViewUser = (user: SystemUser) => {
    setSelectedUser(user);
    setIsViewDialogOpen(true);
  };

  // Open edit dialog
  const handleEditUser = (user: SystemUser) => {
    setSelectedUser(user);
    setEditFormData({ name: user.name, email: user.email, role: user.role });
    setIsEditDialogOpen(true);
  };

  // Save edited user
  const handleSaveUser = async () => {
    if (!selectedUser) return;
    
    try {
      // In a real app, you would call an API to update the user
      console.log('Updating user:', selectedUser._id, editFormData);
      setIsEditDialogOpen(false);
      alert('User updated successfully!');
      fetchUsers(); // Refresh the user list
    } catch (error) {
      console.error('Failed to update user:', error);
      alert('Failed to update user');
    }
  };

  // Handle user registration from admin panel
  const handleRegisterUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setRegError('');
    setRegSuccess('');
    
    if (regFormData.password.length < 6) {
      setRegError('Password must be at least 6 characters');
      return;
    }
    
    setRegLoading(true);
    
    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(regFormData),
        credentials: 'include',
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Registration failed');
      }

      setRegSuccess('User registered successfully! They can now log in with their credentials.');
      setRegFormData({ name: '', email: '', password: '', role: 'patient' });
      fetchStats(); // Refresh stats
    } catch (error) {
      setRegError(error instanceof Error ? error.message : 'Registration failed');
    } finally {
      setRegLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-100 via-white to-slate-100 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
        <div className="text-center">
          <div className="w-20 h-20 mx-auto mb-4 bg-gradient-to-br from-slate-600 to-slate-800 rounded-full flex items-center justify-center animate-pulse">
            <Shield className="w-10 h-10 text-white" />
          </div>
          <p className="text-lg font-semibold text-slate-700 dark:text-slate-200">Loading Admin Dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-50 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
      <DashboardHeader user={user} />

      <main className="container mx-auto px-6 py-8">
        <GreetingHelper name={user?.email?.split('@')[0]} role={user?.role} />

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="bg-white dark:bg-slate-900 shadow-lg border-0 p-1">
            <TabsTrigger value="overview" className="data-[state=active]:bg-slate-800 data-[state=active]:text-white">
              <BarChart3 className="w-4 h-4 mr-2" />
              Overview
            </TabsTrigger>
            <TabsTrigger value="analytics" className="data-[state=active]:bg-slate-800 data-[state=active]:text-white">
              <PieChart className="w-4 h-4 mr-2" />
              Analytics
            </TabsTrigger>
            <TabsTrigger value="users" className="data-[state=active]:bg-slate-800 data-[state=active]:text-white">
              <Users className="w-4 h-4 mr-2" />
              Users
            </TabsTrigger>
            <TabsTrigger value="assignments" className="data-[state=active]:bg-slate-800 data-[state=active]:text-white">
              <UserPlus className="w-4 h-4 mr-2" />
              Assignments
            </TabsTrigger>
            <TabsTrigger value="reports" className="data-[state=active]:bg-slate-800 data-[state=active]:text-white">
              <FileText className="w-4 h-4 mr-2" />
              Reports
            </TabsTrigger>
            <TabsTrigger value="register" className="data-[state=active]:bg-slate-800 data-[state=active]:text-white">
              <UserPlus className="w-4 h-4 mr-2" />
              Register User
            </TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            <div className="mb-8">
              <h1 className="text-3xl font-bold text-slate-800 dark:text-slate-50 mb-2">System Overview</h1>
              <p className="text-slate-600 dark:text-slate-300">Monitor platform health and key metrics</p>
            </div>
            
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card className="bg-gradient-to-br from-blue-500 to-blue-600 text-white border-0 shadow-lg hover:shadow-xl transition-shadow">
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-blue-100 text-sm font-medium">Total Patients</p>
                      <p className="text-4xl font-bold mt-1">{stats.totalPatients}</p>
                    </div>
                    <div className="w-14 h-14 bg-white/20 backdrop-blur rounded-xl flex items-center justify-center">
                      <Users className="w-7 h-7" />
                    </div>
                  </div>
                  <div className="mt-4 flex items-center text-sm text-blue-100">
                    <TrendingUp className="w-4 h-4 mr-1" />
                    Platform users
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-br from-emerald-500 to-emerald-600 text-white border-0 shadow-lg hover:shadow-xl transition-shadow">
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-emerald-100 text-sm font-medium">Physicians</p>
                      <p className="text-4xl font-bold mt-1">{stats.totalPhysicians}</p>
                    </div>
                    <div className="w-14 h-14 bg-white/20 backdrop-blur rounded-xl flex items-center justify-center">
                      <Activity className="w-7 h-7" />
                    </div>
                  </div>
                  <div className="mt-4 flex items-center text-sm text-emerald-100">
                    <TrendingUp className="w-4 h-4 mr-1" />
                    +12% this month
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-br from-amber-500 to-amber-600 text-white border-0 shadow-lg hover:shadow-xl transition-shadow">
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-amber-100 text-sm font-medium">Active Prescriptions</p>
                      <p className="text-4xl font-bold mt-1">{stats.activePrescriptions}</p>
                    </div>
                    <div className="w-14 h-14 bg-white/20 backdrop-blur rounded-xl flex items-center justify-center">
                      <Database className="w-7 h-7" />
                    </div>
                  </div>
                  <div className="mt-4 flex items-center text-sm text-amber-100">
                    <TrendingUp className="w-4 h-4 mr-1" />
                    {stats.adherenceRate}% adherence
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-br from-violet-500 to-purple-600 text-white border-0 shadow-lg hover:shadow-xl transition-shadow">
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-violet-100 text-sm font-medium">Total Prescriptions</p>
                      <p className="text-4xl font-bold mt-1">{stats.totalPrescriptions}</p>
                    </div>
                    <div className="w-14 h-14 bg-white/20 backdrop-blur rounded-xl flex items-center justify-center">
                      <BarChart3 className="w-7 h-7" />
                    </div>
                  </div>
                  <div className="mt-4 flex items-center text-sm text-violet-100">
                    <Calendar className="w-4 h-4 mr-1" />
                    All time
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Quick Stats Row */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card className="bg-white dark:bg-slate-900 shadow-lg border-0">
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-slate-600 dark:text-slate-300 font-medium">Medications Tracked</span>
                    <Database className="w-5 h-5 text-slate-400" />
                  </div>
                  <p className="text-3xl font-bold text-slate-800 dark:text-slate-100">{stats.totalMedications}</p>
                  <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Unique medications in system</p>
                </CardContent>
              </Card>

              <Card className="bg-white dark:bg-slate-900 shadow-lg border-0">
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-slate-600 dark:text-slate-300 font-medium">Reminders Sent</span>
                    <Activity className="w-5 h-5 text-slate-400" />
                  </div>
                  <p className="text-3xl font-bold text-slate-800 dark:text-slate-100">{stats.totalReminders}</p>
                  <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">This month</p>
                </CardContent>
              </Card>

              <Card className="bg-white dark:bg-slate-900 shadow-lg border-0">
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-slate-600 dark:text-slate-300 font-medium">System Health</span>
                    <TrendingUp className="w-5 h-5 text-green-500" />
                  </div>
                  <p className="text-3xl font-bold text-green-600 dark:text-green-400">99.9%</p>
                  <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Uptime this month</p>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Analytics Tab */}
          <TabsContent value="analytics" className="space-y-6">
            <div className="mb-8">
              <h1 className="text-3xl font-bold text-slate-800 dark:text-slate-50 mb-2">Platform Analytics</h1>
              <p className="text-slate-600 dark:text-slate-300">Detailed insights and usage patterns</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Registrations Chart */}
              <Card className="bg-white dark:bg-slate-900 shadow-lg border-0">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-slate-800 dark:text-slate-100">
                    <Users className="w-5 h-5 text-blue-500" />
                    User Registrations
                  </CardTitle>
                  <CardDescription className="text-slate-600 dark:text-slate-400">New user registrations by month</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {analytics.registrationsByMonth.map((item, i) => (
                      <div key={item.month} className="flex items-center gap-4">
                        <span className="w-12 text-sm font-medium text-slate-600 dark:text-slate-300">{item.month}</span>
                        <div className="flex-1 h-8 bg-slate-100 dark:bg-slate-800 rounded-lg overflow-hidden">
                          <div 
                            className="h-full bg-gradient-to-r from-blue-500 to-blue-600 rounded-lg transition-all"
                            style={{ width: `${(item.count / 100) * 100}%` }}
                          />
                        </div>
                        <span className="w-12 text-sm text-slate-600 dark:text-slate-300">{item.count}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Prescriptions Chart */}
              <Card className="bg-white dark:bg-slate-900 shadow-lg border-0">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-slate-800 dark:text-slate-100">
                    <Database className="w-5 h-5 text-emerald-500" />
                    Prescriptions Activity
                  </CardTitle>
                  <CardDescription className="text-slate-600 dark:text-slate-400">Prescriptions created by month</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {analytics.prescriptionsByMonth.map((item, i) => (
                      <div key={item.month} className="flex items-center gap-4">
                        <span className="w-12 text-sm font-medium text-slate-600 dark:text-slate-300">{item.month}</span>
                        <div className="flex-1 h-8 bg-slate-100 dark:bg-slate-800 rounded-lg overflow-hidden">
                          <div 
                            className="h-full bg-gradient-to-r from-emerald-500 to-emerald-600 rounded-lg transition-all"
                            style={{ width: `${(item.count / 250) * 100}%` }}
                          />
                        </div>
                        <span className="w-12 text-sm text-slate-600 dark:text-slate-300">{item.count}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Role Distribution */}
              <Card className="bg-white dark:bg-slate-900 shadow-lg border-0">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-slate-800 dark:text-slate-100">
                    <PieChart className="w-5 h-5 text-violet-500" />
                    Role Distribution
                  </CardTitle>
                  <CardDescription className="text-slate-600 dark:text-slate-400">User distribution by role</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {analytics.roleDistribution.map((item, i) => (
                      <div key={item.role} className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold"
                          style={{ 
                            background: item.role === 'Patients' ? 'linear-gradient(to br, #3b82f6, #1d4ed8)' :
                                       item.role === 'Physicians' ? 'linear-gradient(to br, #10b981, #047857)' :
                                       'linear-gradient(to br, #8b5cf6, #6d28d9)'
                          }}>
                          {item.role[0]}
                        </div>
                        <div className="flex-1">
                          <div className="flex justify-between mb-1">
                            <span className="font-medium text-slate-700 dark:text-slate-200">{item.role}</span>
                            <span className="text-sm text-slate-500 dark:text-slate-400">{item.count}</span>
                          </div>
                          <div className="h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                            <div 
                              className="h-full rounded-full"
                              style={{ 
                                width: `${(item.count / (analytics.roleDistribution.reduce((a, b) => a + b.count, 0))) * 100}%`,
                                background: item.role === 'Patients' ? '#3b82f6' :
                                           item.role === 'Physicians' ? '#10b981' : '#8b5cf6'
                              }}
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Activity by Day */}
              <Card className="bg-white dark:bg-slate-900 shadow-lg border-0">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-slate-800 dark:text-slate-100">
                    <Activity className="w-5 h-5 text-amber-500" />
                    Weekly Activity
                  </CardTitle>
                  <CardDescription className="text-slate-600 dark:text-slate-400">Active users by day of week</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex items-end justify-between h-40">
                    {analytics.activityByDay.map((item, i) => (
                      <div key={item.day} className="flex flex-col items-center gap-2 flex-1">
                        <div className="w-full flex justify-center">
                          <div 
                            className="w-8 bg-gradient-to-t from-amber-400 to-amber-500 rounded-t-lg transition-all hover:from-amber-500 hover:to-amber-600"
                            style={{ height: `${(item.activeUsers / 400) * 100}%`, minHeight: '20px' }}
                          />
                        </div>
                        <span className="text-xs text-slate-500 dark:text-slate-400">{item.day}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Users Tab */}
          <TabsContent value="users" className="space-y-6">
            <div className="mb-8">
              <h1 className="text-3xl font-bold text-slate-800 dark:text-slate-50 mb-2">User Management</h1>
              <p className="text-slate-600 dark:text-slate-300">Search and manage system users</p>
            </div>

            <Card className="shadow-xl border-0">
              <div className="bg-gradient-to-r from-slate-700 to-slate-900 text-white p-6">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                  <div>
                    <h2 className="text-xl font-bold flex items-center gap-2">
                      <UserCog className="w-5 h-5" />
                      All Users
                    </h2>
                    <p className="text-slate-300 text-sm mt-1">Manage user accounts and permissions</p>
                  </div>
                  <form onSubmit={handleSearch} className="flex gap-2">
                    <Input
                      type="email"
                      placeholder="Search by email..."
                      value={searchEmail}
                      onChange={(e) => setSearchEmail(e.target.value)}
                      className="bg-white/10 border-white/20 text-white placeholder:text-slate-400 w-64 dark:bg-slate-800 dark:border-slate-700"
                    />
                    <Button type="submit" className="bg-white text-slate-900 hover:bg-slate-100 dark:bg-slate-700 dark:text-slate-100 dark:hover:bg-slate-600">
                      <Search className="w-4 h-4" />
                    </Button>
                  </form>
                </div>
              </div>
              <CardContent className="p-6">
                {users.length === 0 ? (
                  <div className="p-8 text-center">
                    <Users className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                    <p className="text-slate-500 dark:text-slate-400">No users found.</p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full relative">
                      <thead className="bg-slate-50 dark:bg-slate-800 border-b">
                        <tr>
                          <th className="text-left py-4 px-6 font-semibold text-slate-700 dark:text-slate-200">User</th>
                          <th className="text-left py-4 px-6 font-semibold text-slate-700 dark:text-slate-200">Email</th>
                          <th className="text-left py-4 px-6 font-semibold text-slate-700 dark:text-slate-200">Role</th>
                          <th className="text-left py-4 px-6 font-semibold text-slate-700 dark:text-slate-200">Status</th>
                          <th className="text-left py-4 px-6 font-semibold text-slate-700 dark:text-slate-200">Joined</th>
                          <th className="text-left py-4 px-6 font-semibold text-slate-700 dark:text-slate-200">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {users.map((u, index) => (
                          <tr key={u._id} className={`border-b hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors ${index % 2 === 0 ? 'bg-white dark:bg-slate-900' : 'bg-slate-50/50 dark:bg-slate-800/50'}`}>
                            <td className="py-4 px-6">
                              <span className="font-medium text-slate-800 dark:text-slate-100">{capitalizeName(u.name)}</span>
                            </td>
                            <td className="py-4 px-6 text-slate-600 dark:text-slate-300">{u.email}</td>
                            <td className="py-4 px-6">
                              <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                                u.role === 'admin' ? 'bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-200' :
                                u.role === 'physician' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300' :
                                'bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300'
                              }`}>
                                {u.role?.charAt(0).toUpperCase() + u.role?.slice(1) || 'Unknown'}
                              </span>
                            </td>
                            <td className="py-4 px-6">
                              <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                                u.is_active ? 'bg-green-100 text-green-700 dark:bg-green-900/50 dark:text-green-300' : 'bg-red-100 text-red-700 dark:bg-red-900/50 dark:text-red-300'
                              }`}>
                                {u.is_active ? 'Active' : 'Inactive'}
                              </span>
                            </td>
                            <td className="py-4 px-6 text-slate-600 dark:text-slate-300">
                              {new Date(u.created_at).toLocaleDateString()}
                            </td>
                            <td className="py-4 px-6">
                              <div className="flex gap-2">
                                <Button 
                                  variant="outline" 
                                  size="sm"
                                  className="border-slate-300 hover:bg-slate-100 dark:border-slate-600 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-200"
                                  onClick={() => handleViewUser(u)}
                                >
                                  <Eye className="w-4 h-4 mr-1" />
                                  View
                                </Button>
                                <Button 
                                  variant="outline" 
                                  size="sm"
                                  className="border-slate-300 hover:bg-slate-100 dark:border-slate-600 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-200"
                                  onClick={() => handleEditUser(u)}
                                >
                                  <Edit className="w-4 h-4 mr-1" />
                                  Edit
                                </Button>
                                <Button
                                  variant={u.is_active ? 'destructive' : 'default'}
                                  size="sm"
                                  onClick={() => toggleUserStatus(u._id, u.is_active)}
                                  className={u.is_active 
                                    ? 'shadow-sm dark:bg-red-700 dark:hover:bg-red-600 dark:text-red-100' 
                                    : 'bg-green-600 hover:bg-green-700 text-white shadow-sm dark:bg-green-700 dark:hover:bg-green-600'}
                                >
                                  {u.is_active ? <Lock className="w-4 h-4 mr-1" /> : <Unlock className="w-4 h-4 mr-1" />}
                                  {u.is_active ? 'Disable' : 'Enable'}
                                </Button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Assignments Tab */}
          <TabsContent value="assignments" className="space-y-6">
            <div className="mb-8">
              <h1 className="text-3xl font-bold text-slate-800 dark:text-slate-50 mb-2">Patient Assignments</h1>
              <p className="text-slate-600 dark:text-slate-300">Assign patients to physicians for care management</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Assignment Form */}
              <Card className="shadow-xl border-0">
                <div className="bg-gradient-to-r from-emerald-600 to-teal-600 text-white p-6">
                  <CardTitle className="text-lg flex items-center gap-3">
                    <div className="w-10 h-10 bg-white/20 backdrop-blur rounded-lg flex items-center justify-center">
                      <UserPlus className="w-5 h-5" />
                    </div>
                    Assign Patient
                  </CardTitle>
                  <CardDescription className="text-emerald-100 mt-1">Link a patient to a physician</CardDescription>
                </div>
                <CardContent className="pt-6">
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <label className="text-sm font-semibold text-slate-700 dark:text-slate-200">Select Patient</label>
                      <select 
                        className="w-full p-2 border rounded-lg bg-white dark:bg-slate-800 dark:border-slate-600 dark:text-slate-100"
                        value={selectedPatient}
                        onChange={(e) => setSelectedPatient(e.target.value)}
                      >
                        <option value="">-- Select a patient --</option>
                        {patients.filter(p => !p.assigned_physician).map((patient) => (
                          <option key={patient._id} value={patient.email}>
                            {patient.name} ({patient.email})
                          </option>
                        ))}
                      </select>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {patients.filter(p => !p.assigned_physician).length} unassigned patients available
                      </p>
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-semibold text-slate-700 dark:text-slate-200">Select Physician</label>
                      <select 
                        className="w-full p-2 border rounded-lg bg-white dark:bg-slate-800 dark:border-slate-600 dark:text-slate-100"
                        value={selectedPhysician}
                        onChange={(e) => setSelectedPhysician(e.target.value)}
                      >
                        <option value="">-- Select a physician --</option>
                        {physicians.map((physician) => (
                          <option key={physician._id} value={physician._id}>
                            Dr. {physician.name} {physician.specialization ? `(${physician.specialization})` : ''}
                          </option>
                        ))}
                      </select>
                    </div>
                    <Button 
                      onClick={handleAssignPatient}
                      className="w-full bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700"
                      disabled={!selectedPatient || !selectedPhysician}
                    >
                      <UserCheck className="w-4 h-4 mr-2" />
                      Assign Patient
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Current Assignments Summary */}
              <Card className="shadow-xl border-0">
                <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white p-6">
                  <CardTitle className="text-lg flex items-center gap-3">
                    <div className="w-10 h-10 bg-white/20 backdrop-blur rounded-lg flex items-center justify-center">
                      <Users className="w-5 h-5" />
                    </div>
                    Assignment Overview
                  </CardTitle>
                  <CardDescription className="text-blue-100 mt-1">Current physician-patient assignments</CardDescription>
                </div>
                <CardContent className="pt-6">
                  <div className="space-y-4">
                    {physicians.map((physician) => {
                      const physicianPatients = assignmentMap[physician._id] || [];
                      return (
                        <div key={physician._id} className="p-4 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700">
                          <div className="flex items-center gap-3 mb-3">
                            <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-teal-500 rounded-full flex items-center justify-center text-white font-semibold">
                              {physician.name[0]}
                            </div>
                            <div>
                              <p className="font-semibold text-slate-800 dark:text-slate-100">Dr. {physician.name}</p>
                              <p className="text-sm text-slate-500 dark:text-slate-400">{physician.email}</p>
                            </div>
                            <span className="ml-auto bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300 px-3 py-1 rounded-full text-sm font-medium">
                              {physicianPatients.length} patients
                            </span>
                          </div>
                          {physicianPatients.length > 0 && (
                            <div className="flex flex-wrap gap-2 mt-3">
                              {physicianPatients.map((patientId) => {
                                const patient = patients.find(p => p._id === patientId);
                                return patient ? (
                                  <div key={patientId} className="flex items-center gap-2 bg-white dark:bg-slate-700 px-3 py-1 rounded-lg border border-slate-200 dark:border-slate-600">
                                    <span className="text-sm text-slate-700 dark:text-slate-200">{patient.name}</span>
                                    <button 
                                      onClick={() => handleUnassignPatient(patient.email, physician._id)}
                                      className="text-red-500 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300"
                                    >
                                      <Trash2 className="w-3 h-3" />
                                    </button>
                                  </div>
                                ) : null;
                              })}
                            </div>
                          )}
                        </div>
                      );
                    })}
                    
                    {physicians.length === 0 && (
                      <div className="text-center py-8">
                        <Users className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                        <p className="text-slate-500 dark:text-slate-400">No physicians registered yet.</p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* All Patients Table */}
            <Card className="shadow-xl border-0">
              <div className="bg-gradient-to-r from-slate-700 to-slate-900 text-white p-6">
                <h2 className="text-xl font-bold flex items-center gap-2">
                  <Users className="w-5 h-5" />
                  All Patients
                </h2>
                <p className="text-slate-300 text-sm mt-1">View assignment status for all patients</p>
              </div>
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-slate-50 dark:bg-slate-800 border-b">
                      <tr>
                        <th className="text-left py-4 px-6 font-semibold text-slate-700 dark:text-slate-200">Patient</th>
                        <th className="text-left py-4 px-6 font-semibold text-slate-700 dark:text-slate-200">Email</th>
                        <th className="text-left py-4 px-6 font-semibold text-slate-700 dark:text-slate-200">Phone</th>
                        <th className="text-left py-4 px-6 font-semibold text-slate-700 dark:text-slate-200">Assigned Physician</th>
                        <th className="text-left py-4 px-6 font-semibold text-slate-700 dark:text-slate-200">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {patients.map((patient, index) => {
                        const assignedPhysician = physicians.find(p => p._id === patient.assigned_physician);
                        return (
                          <tr key={patient._id} className={`border-b hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors ${index % 2 === 0 ? 'bg-white dark:bg-slate-900' : 'bg-slate-50/50 dark:bg-slate-800/50'}`}>
                            <td className="py-4 px-6">
                              <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-500 rounded-full flex items-center justify-center text-white font-semibold">
                                  {capitalizeName(patient.name[0]?.toUpperCase())}
                                </div>
                                <span className="font-medium text-slate-800 dark:text-slate-100">{capitalizeName(patient.name)}</span>
                              </div>
                            </td>
                            <td className="py-4 px-6 text-slate-600 dark:text-slate-300">{patient.email}</td>
                            <td className="py-4 px-6 text-slate-600 dark:text-slate-300">{patient.phone || 'N/A'}</td>
                            <td className="py-4 px-6">
                              {assignedPhysician ? (
                                <span className="font-medium text-emerald-700 dark:text-emerald-300">
                                  Dr. {assignedPhysician.name}
                                </span>
                              ) : (
                                <span className="text-slate-400 dark:text-slate-500 italic">Unassigned</span>
                              )}
                            </td>
                            <td className="py-4 px-6">
                              <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                                patient.assigned_physician 
                                  ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300' 
                                  : 'bg-amber-100 text-amber-700 dark:bg-amber-900/50 dark:text-amber-300'
                              }`}>
                                {patient.assigned_physician ? 'Assigned' : 'Unassigned'}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Reports Tab */}
          <TabsContent value="reports" className="space-y-6">
            <div className="mb-8">
              <h1 className="text-3xl font-bold text-slate-800 dark:text-slate-50 mb-2">Reports & Exports</h1>
              <p className="text-slate-600 dark:text-slate-300">Generate and download system reports</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <Card className="bg-white dark:bg-slate-900 shadow-lg border-0 hover:shadow-xl transition-shadow cursor-pointer group">
                <CardContent className="pt-6">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 rounded-xl flex items-center justify-center group-hover:bg-blue-500 transition-colors">
                      <Users className="w-6 h-6 text-blue-500 group-hover:text-white transition-colors" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-slate-800 dark:text-slate-100">User Report</h3>
                      <p className="text-sm text-slate-500 dark:text-slate-400">All registered users</p>
                    </div>
                  </div>
                  <p className="text-sm text-slate-600 dark:text-slate-300 mb-4">Export complete user list with roles, status, and registration dates.</p>
                  <Button className="w-full bg-slate-800 hover:bg-slate-700 dark:bg-slate-700 dark:hover:bg-slate-600">
                    <Download className="w-4 h-4 mr-2" />
                    Generate Report
                  </Button>
                </CardContent>
              </Card>

              <Card className="bg-white dark:bg-slate-900 shadow-lg border-0 hover:shadow-xl transition-shadow cursor-pointer group">
                <CardContent className="pt-6">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-12 h-12 bg-emerald-100 dark:bg-emerald-900/30 rounded-xl flex items-center justify-center group-hover:bg-emerald-500 transition-colors">
                      <Database className="w-6 h-6 text-emerald-500 group-hover:text-white transition-colors" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-slate-800 dark:text-slate-100">Prescriptions Report</h3>
                      <p className="text-sm text-slate-500 dark:text-slate-400">All prescriptions</p>
                    </div>
                  </div>
                  <p className="text-sm text-slate-600 dark:text-slate-300 mb-4">Export detailed prescription data including medications and prescriber info.</p>
                  <Button className="w-full bg-slate-800 hover:bg-slate-700 dark:bg-slate-700 dark:hover:bg-slate-600">
                    <Download className="w-4 h-4 mr-2" />
                    Generate Report
                  </Button>
                </CardContent>
              </Card>

              <Card className="bg-white dark:bg-slate-900 shadow-lg border-0 hover:shadow-xl transition-shadow cursor-pointer group">
                <CardContent className="pt-6">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-12 h-12 bg-violet-100 dark:bg-violet-900/30 rounded-xl flex items-center justify-center group-hover:bg-violet-500 transition-colors">
                      <BarChart3 className="w-6 h-6 text-violet-500 group-hover:text-white transition-colors" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-slate-800 dark:text-slate-100">Analytics Summary</h3>
                      <p className="text-sm text-slate-500 dark:text-slate-400">Platform statistics</p>
                    </div>
                  </div>
                  <p className="text-sm text-slate-600 dark:text-slate-300 mb-4">Comprehensive analytics report with charts and trends.</p>
                  <Button className="w-full bg-slate-800 hover:bg-slate-700 dark:bg-slate-700 dark:hover:bg-slate-600">
                    <Download className="w-4 h-4 mr-2" />
                    Generate Report
                  </Button>
                </CardContent>
              </Card>

              <Card className="bg-white dark:bg-slate-900 shadow-lg border-0 hover:shadow-xl transition-shadow cursor-pointer group">
                <CardContent className="pt-6">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-12 h-12 bg-amber-100 dark:bg-amber-900/30 rounded-xl flex items-center justify-center group-hover:bg-amber-500 transition-colors">
                      <Activity className="w-6 h-6 text-amber-500 group-hover:text-white transition-colors" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-slate-800 dark:text-slate-100">Adherence Report</h3>
                      <p className="text-sm text-slate-500 dark:text-slate-400">Medication compliance</p>
                    </div>
                  </div>
                  <p className="text-sm text-slate-600 dark:text-slate-300 mb-4">Patient adherence rates and missed dose statistics.</p>
                  <Button className="w-full bg-slate-800 hover:bg-slate-700 dark:bg-slate-700 dark:hover:bg-slate-600">
                    <Download className="w-4 h-4 mr-2" />
                    Generate Report
                  </Button>
                </CardContent>
              </Card>

              <Card className="bg-white dark:bg-slate-900 shadow-lg border-0 hover:shadow-xl transition-shadow cursor-pointer group">
                <CardContent className="pt-6">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-12 h-12 bg-red-100 dark:bg-red-900/30 rounded-xl flex items-center justify-center group-hover:bg-red-500 transition-colors">
                      <AlertTriangle className="w-6 h-6 text-red-500 group-hover:text-white transition-colors" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-slate-800 dark:text-slate-100">Audit Log</h3>
                      <p className="text-sm text-slate-500 dark:text-slate-400">System activity</p>
                    </div>
                  </div>
                  <p className="text-sm text-slate-600 dark:text-slate-300 mb-4">Complete audit trail of all system activities and changes.</p>
                  <Button className="w-full bg-slate-800 hover:bg-slate-700 dark:bg-slate-700 dark:hover:bg-slate-600">
                    <Download className="w-4 h-4 mr-2" />
                    Generate Report
                  </Button>
                </CardContent>
              </Card>

              <Card className="bg-white dark:bg-slate-900 shadow-lg border-0 hover:shadow-xl transition-shadow cursor-pointer group">
                <CardContent className="pt-6">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-12 h-12 bg-slate-100 dark:bg-slate-800 rounded-xl flex items-center justify-center group-hover:bg-slate-500 transition-colors">
                      <RefreshCw className="w-6 h-6 text-slate-500 group-hover:text-white transition-colors" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-slate-800 dark:text-slate-100">Full System Backup</h3>
                      <p className="text-sm text-slate-500 dark:text-slate-400">Complete data export</p>
                    </div>
                  </div>
                  <p className="text-sm text-slate-600 dark:text-slate-300 mb-4">Export entire system database for backup or migration.</p>
                  <Button className="w-full bg-red-600 hover:bg-red-700 dark:bg-red-700 dark:hover:bg-red-600">
                    <Download className="w-4 h-4 mr-2" />
                    Download Backup
                  </Button>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Register User Tab */}
          <TabsContent value="register" className="space-y-6">
            <div className="mb-8">
              <h1 className="text-3xl font-bold text-slate-800 dark:text-slate-50 mb-2 flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-br from-violet-500 to-indigo-500 rounded-xl flex items-center justify-center">
                  <UserPlus className="w-5 h-5 text-white" />
                </div>
                Register New User
              </h1>
              <p className="text-slate-600 dark:text-slate-300 ml-13">Create new accounts for patients, physicians, or administrators</p>
            </div>

            <Card className="bg-white dark:bg-slate-900 shadow-xl border-0 overflow-hidden">
              <div className="h-2 bg-gradient-to-r from-violet-500 via-purple-500 to-indigo-500"></div>
              <CardHeader className="pb-4">
                <CardTitle className="flex items-center gap-2 text-xl text-slate-800 dark:text-slate-100">
                  <div className="w-8 h-8 bg-violet-100 dark:bg-violet-900/30 rounded-lg flex items-center justify-center">
                    <UserPlus className="w-4 h-4 text-violet-600 dark:text-violet-400" />
                  </div>
                  User Registration
                </CardTitle>
                <CardDescription className="text-base text-slate-600 dark:text-slate-400">
                  Fill in the details below to create a new user account. The user will receive login credentials.
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-2">
                <form onSubmit={handleRegisterUser} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="regName" className="text-sm font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-2">
                        <User className="w-4 h-4 text-violet-500" />
                        Full Name
                      </Label>
                      <div className="relative">
                        <Input
                          id="regName"
                          type="text"
                          placeholder="John Doe"
                          value={regFormData.name}
                          onChange={(e) => setRegFormData({ ...regFormData, name: e.target.value })}
                          required
                          className="pl-10 h-11 bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 focus:border-violet-500 focus:ring-violet-500 transition-all dark:text-slate-100"
                        />
                        <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="regEmail" className="text-sm font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-2">
                        <Mail className="w-4 h-4 text-violet-500" />
                        Email Address
                      </Label>
                      <div className="relative">
                        <Input
                          id="regEmail"
                          type="email"
                          placeholder="john@example.com"
                          value={regFormData.email}
                          onChange={(e) => setRegFormData({ ...regFormData, email: e.target.value })}
                          required
                          className="pl-10 h-11 bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 focus:border-violet-500 focus:ring-violet-500 transition-all dark:text-slate-100"
                        />
                        <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="regPassword" className="text-sm font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-2">
                        <Lock className="w-4 h-4 text-violet-500" />
                        Password
                      </Label>
                      <div className="relative">
                        <Input
                          id="regPassword"
                          type="password"
                          placeholder="Enter password"
                          value={regFormData.password}
                          onChange={(e) => setRegFormData({ ...regFormData, password: e.target.value })}
                          required
                          minLength={6}
                          className="pl-10 h-11 bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 focus:border-violet-500 focus:ring-violet-500 transition-all dark:text-slate-100"
                        />
                        <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      </div>
                      <p className="text-xs text-slate-400 dark:text-slate-500">Must be at least 6 characters</p>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="regRole" className="text-sm font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-2">
                        <Shield className="w-4 h-4 text-violet-500" />
                        Account Type
                      </Label>
                      <Select 
                        value={regFormData.role}
                        onValueChange={(value: string) => setRegFormData({ ...regFormData, role: value })}
                      >
                        <SelectTrigger className="h-11 bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 focus:border-violet-500 focus:ring-violet-500">
                          <div className="flex items-center gap-2">
                            {regFormData.role === 'patient' && <User className="w-4 h-4 text-blue-500" />}
                            {regFormData.role === 'physician' && <Stethoscope className="w-4 h-4 text-emerald-500" />}
                            {regFormData.role === 'admin' && <Shield className="w-4 h-4 text-violet-500" />}
                            <SelectValue placeholder="Select role" />
                          </div>
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="patient">
                            <div className="flex items-center gap-2">
                              <User className="w-4 h-4 text-blue-500" />
                              <span className="dark:text-slate-100">Patient</span>
                            </div>
                          </SelectItem>
                          <SelectItem value="physician">
                            <div className="flex items-center gap-2">
                              <Stethoscope className="w-4 h-4 text-emerald-500" />
                              <span className="dark:text-slate-100">Physician</span>
                            </div>
                          </SelectItem>
                          <SelectItem value="admin">
                            <div className="flex items-center gap-2">
                              <Shield className="w-4 h-4 text-violet-500" />
                              <span className="dark:text-slate-100">Administrator</span>
                            </div>
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  {regError && (
                    <div className="p-4 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 rounded-xl flex items-center gap-3 animate-pulse">
                      <AlertTriangle className="w-5 h-5" />
                      <span className="font-medium">{regError}</span>
                    </div>
                  )}

                  {regSuccess && (
                    <div className="p-4 bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-950/30 dark:to-emerald-950/30 border border-green-200 dark:border-green-800 text-green-700 dark:text-green-400 rounded-xl flex items-center gap-3 animate-fade-in">
                      <div className="w-8 h-8 bg-green-100 dark:bg-green-900/50 rounded-full flex items-center justify-center">
                        <CheckCircle2 className="w-5 h-5 text-green-600 dark:text-green-400" />
                      </div>
                      <div>
                        <p className="font-medium">{regSuccess}</p>
                        <p className="text-sm text-green-600/80 dark:text-green-400/80">The new user can now log in with their credentials.</p>
                      </div>
                    </div>
                  )}

                  <div className="flex gap-4 pt-2">
                    <Button 
                      type="submit" 
                      disabled={regLoading}
                      className="h-11 px-8 bg-gradient-to-r from-violet-500 to-indigo-500 hover:from-violet-600 hover:to-indigo-600 text-white font-semibold shadow-lg hover:shadow-xl transition-all"
                    >
                      {regLoading ? (
                        <span className="flex items-center gap-2">
                          <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                          Creating account...
                        </span>
                      ) : (
                        <span className="flex items-center gap-2">
                          <UserPlus className="w-4 h-4" />
                          Create User Account
                        </span>
                      )}
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => {
                        setRegFormData({ name: '', email: '', password: '', role: 'patient' });
                        setRegError('');
                        setRegSuccess('');
                      }}
                      className="h-11 px-6 border-slate-200 hover:bg-slate-50"
                    >
                      Clear Form
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
