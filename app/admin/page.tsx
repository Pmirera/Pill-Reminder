'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Users, Search, Shield, UserCog, TrendingUp, Settings, Database, Server,
  BarChart3, PieChart, Activity, FileText, Download, Calendar, AlertTriangle,
  RefreshCw, Lock, Unlock, Trash2, Edit, Eye, MoreHorizontal
} from 'lucide-react';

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
            <div className="text-right hidden md:block">
              <p className="text-sm font-medium">{user?.email}</p>
              <p className="text-xs text-white/70">Administrator</p>
            </div>
            <div className="w-10 h-10 bg-white/20 backdrop-blur rounded-full flex items-center justify-center">
              <span className="text-lg font-semibold">{user?.email?.[0]?.toUpperCase()}</span>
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

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-100 via-white to-slate-100">
        <div className="text-center">
          <div className="w-20 h-20 mx-auto mb-4 bg-gradient-to-br from-slate-600 to-slate-800 rounded-full flex items-center justify-center animate-pulse">
            <Shield className="w-10 h-10 text-white" />
          </div>
          <p className="text-lg font-semibold text-slate-700">Loading Admin Dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-50">
      <DashboardHeader user={user} />

      <main className="container mx-auto px-6 py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="bg-white shadow-lg border-0 p-1">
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
            <TabsTrigger value="reports" className="data-[state=active]:bg-slate-800 data-[state=active]:text-white">
              <FileText className="w-4 h-4 mr-2" />
              Reports
            </TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            <div className="mb-8">
              <h1 className="text-3xl font-bold text-slate-800 mb-2">System Overview</h1>
              <p className="text-slate-600">Monitor platform health and key metrics</p>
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
              <Card className="bg-white shadow-lg border-0">
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-slate-600 font-medium">Medications Tracked</span>
                    <Database className="w-5 h-5 text-slate-400" />
                  </div>
                  <p className="text-3xl font-bold text-slate-800">{stats.totalMedications}</p>
                  <p className="text-sm text-slate-500 mt-1">Unique medications in system</p>
                </CardContent>
              </Card>

              <Card className="bg-white shadow-lg border-0">
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-slate-600 font-medium">Reminders Sent</span>
                    <Activity className="w-5 h-5 text-slate-400" />
                  </div>
                  <p className="text-3xl font-bold text-slate-800">{stats.totalReminders}</p>
                  <p className="text-sm text-slate-500 mt-1">This month</p>
                </CardContent>
              </Card>

              <Card className="bg-white shadow-lg border-0">
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-slate-600 font-medium">System Health</span>
                    <TrendingUp className="w-5 h-5 text-green-500" />
                  </div>
                  <p className="text-3xl font-bold text-green-600">99.9%</p>
                  <p className="text-sm text-slate-500 mt-1">Uptime this month</p>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Analytics Tab */}
          <TabsContent value="analytics" className="space-y-6">
            <div className="mb-8">
              <h1 className="text-3xl font-bold text-slate-800 mb-2">Platform Analytics</h1>
              <p className="text-slate-600">Detailed insights and usage patterns</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Registrations Chart */}
              <Card className="bg-white shadow-lg border-0">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Users className="w-5 h-5 text-blue-500" />
                    User Registrations
                  </CardTitle>
                  <CardDescription>New user registrations by month</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {analytics.registrationsByMonth.map((item, i) => (
                      <div key={item.month} className="flex items-center gap-4">
                        <span className="w-12 text-sm font-medium text-slate-600">{item.month}</span>
                        <div className="flex-1 h-8 bg-slate-100 rounded-lg overflow-hidden">
                          <div 
                            className="h-full bg-gradient-to-r from-blue-500 to-blue-600 rounded-lg transition-all"
                            style={{ width: `${(item.count / 100) * 100}%` }}
                          />
                        </div>
                        <span className="w-12 text-sm text-slate-600">{item.count}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Prescriptions Chart */}
              <Card className="bg-white shadow-lg border-0">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Database className="w-5 h-5 text-emerald-500" />
                    Prescriptions Activity
                  </CardTitle>
                  <CardDescription>Prescriptions created by month</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {analytics.prescriptionsByMonth.map((item, i) => (
                      <div key={item.month} className="flex items-center gap-4">
                        <span className="w-12 text-sm font-medium text-slate-600">{item.month}</span>
                        <div className="flex-1 h-8 bg-slate-100 rounded-lg overflow-hidden">
                          <div 
                            className="h-full bg-gradient-to-r from-emerald-500 to-emerald-600 rounded-lg transition-all"
                            style={{ width: `${(item.count / 250) * 100}%` }}
                          />
                        </div>
                        <span className="w-12 text-sm text-slate-600">{item.count}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Role Distribution */}
              <Card className="bg-white shadow-lg border-0">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <PieChart className="w-5 h-5 text-violet-500" />
                    Role Distribution
                  </CardTitle>
                  <CardDescription>User distribution by role</CardDescription>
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
                            <span className="font-medium text-slate-700">{item.role}</span>
                            <span className="text-sm text-slate-500">{item.count}</span>
                          </div>
                          <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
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
              <Card className="bg-white shadow-lg border-0">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Activity className="w-5 h-5 text-amber-500" />
                    Weekly Activity
                  </CardTitle>
                  <CardDescription>Active users by day of week</CardDescription>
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
                        <span className="text-xs text-slate-500">{item.day}</span>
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
              <h1 className="text-3xl font-bold text-slate-800 mb-2">User Management</h1>
              <p className="text-slate-600">Search and manage system users</p>
            </div>

            <Card className="shadow-xl border-0 overflow-hidden">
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
                      className="bg-white/10 border-white/20 text-white placeholder:text-slate-400 w-64"
                    />
                    <Button type="submit" className="bg-white text-slate-900 hover:bg-slate-100">
                      <Search className="w-4 h-4" />
                    </Button>
                  </form>
                </div>
              </div>
              <CardContent className="p-0">
                {users.length === 0 ? (
                  <div className="p-8 text-center">
                    <Users className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                    <p className="text-slate-500">No users found.</p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="bg-slate-50 border-b">
                        <tr>
                          <th className="text-left py-4 px-6 font-semibold text-slate-700">User</th>
                          <th className="text-left py-4 px-6 font-semibold text-slate-700">Email</th>
                          <th className="text-left py-4 px-6 font-semibold text-slate-700">Role</th>
                          <th className="text-left py-4 px-6 font-semibold text-slate-700">Status</th>
                          <th className="text-left py-4 px-6 font-semibold text-slate-700">Joined</th>
                          <th className="text-left py-4 px-6 font-semibold text-slate-700">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {users.map((u, index) => (
                          <tr key={u._id} className={`border-b hover:bg-slate-50 transition-colors ${index % 2 === 0 ? 'bg-white' : 'bg-slate-50/50'}`}>
                            <td className="py-4 px-6">
                              <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-gradient-to-br from-slate-500 to-slate-700 rounded-full flex items-center justify-center text-white font-semibold">
                                  {u.name[0]?.toUpperCase()}
                                </div>
                                <span className="font-medium text-slate-800">{u.name}</span>
                              </div>
                            </td>
                            <td className="py-4 px-6 text-slate-600">{u.email}</td>
                            <td className="py-4 px-6">
                              <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                                u.role === 'admin' ? 'bg-slate-200 text-slate-700' :
                                u.role === 'physician' ? 'bg-emerald-100 text-emerald-700' :
                                'bg-blue-100 text-blue-700'
                              }`}>
                                {u.role?.charAt(0).toUpperCase() + u.role?.slice(1) || 'Unknown'}
                              </span>
                            </td>
                            <td className="py-4 px-6">
                              <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                                u.is_active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                              }`}>
                                {u.is_active ? 'Active' : 'Inactive'}
                              </span>
                            </td>
                            <td className="py-4 px-6 text-slate-600">
                              {new Date(u.created_at).toLocaleDateString()}
                            </td>
                            <td className="py-4 px-6">
                              <div className="flex gap-2">
                                <Button variant="ghost" size="sm">
                                  <Eye className="w-4 h-4" />
                                </Button>
                                <Button variant="ghost" size="sm">
                                  <Edit className="w-4 h-4" />
                                </Button>
                                <Button
                                  variant={u.is_active ? 'destructive' : 'default'}
                                  size="sm"
                                  onClick={() => toggleUserStatus(u._id, u.is_active)}
                                  className={u.is_active ? '' : 'bg-green-600 hover:bg-green-700'}
                                >
                                  {u.is_active ? <Lock className="w-4 h-4" /> : <Unlock className="w-4 h-4" />}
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

          {/* Reports Tab */}
          <TabsContent value="reports" className="space-y-6">
            <div className="mb-8">
              <h1 className="text-3xl font-bold text-slate-800 mb-2">Reports & Exports</h1>
              <p className="text-slate-600">Generate and download system reports</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <Card className="bg-white shadow-lg border-0 hover:shadow-xl transition-shadow cursor-pointer group">
                <CardContent className="pt-6">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center group-hover:bg-blue-500 transition-colors">
                      <Users className="w-6 h-6 text-blue-500 group-hover:text-white transition-colors" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-slate-800">User Report</h3>
                      <p className="text-sm text-slate-500">All registered users</p>
                    </div>
                  </div>
                  <p className="text-sm text-slate-600 mb-4">Export complete user list with roles, status, and registration dates.</p>
                  <Button className="w-full bg-slate-800 hover:bg-slate-700">
                    <Download className="w-4 h-4 mr-2" />
                    Generate Report
                  </Button>
                </CardContent>
              </Card>

              <Card className="bg-white shadow-lg border-0 hover:shadow-xl transition-shadow cursor-pointer group">
                <CardContent className="pt-6">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-12 h-12 bg-emerald-100 rounded-xl flex items-center justify-center group-hover:bg-emerald-500 transition-colors">
                      <Database className="w-6 h-6 text-emerald-500 group-hover:text-white transition-colors" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-slate-800">Prescriptions Report</h3>
                      <p className="text-sm text-slate-500">All prescriptions</p>
                    </div>
                  </div>
                  <p className="text-sm text-slate-600 mb-4">Export detailed prescription data including medications and prescriber info.</p>
                  <Button className="w-full bg-slate-800 hover:bg-slate-700">
                    <Download className="w-4 h-4 mr-2" />
                    Generate Report
                  </Button>
                </CardContent>
              </Card>

              <Card className="bg-white shadow-lg border-0 hover:shadow-xl transition-shadow cursor-pointer group">
                <CardContent className="pt-6">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-12 h-12 bg-violet-100 rounded-xl flex items-center justify-center group-hover:bg-violet-500 transition-colors">
                      <BarChart3 className="w-6 h-6 text-violet-500 group-hover:text-white transition-colors" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-slate-800">Analytics Summary</h3>
                      <p className="text-sm text-slate-500">Platform statistics</p>
                    </div>
                  </div>
                  <p className="text-sm text-slate-600 mb-4">Comprehensive analytics report with charts and trends.</p>
                  <Button className="w-full bg-slate-800 hover:bg-slate-700">
                    <Download className="w-4 h-4 mr-2" />
                    Generate Report
                  </Button>
                </CardContent>
              </Card>

              <Card className="bg-white shadow-lg border-0 hover:shadow-xl transition-shadow cursor-pointer group">
                <CardContent className="pt-6">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-12 h-12 bg-amber-100 rounded-xl flex items-center justify-center group-hover:bg-amber-500 transition-colors">
                      <Activity className="w-6 h-6 text-amber-500 group-hover:text-white transition-colors" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-slate-800">Adherence Report</h3>
                      <p className="text-sm text-slate-500">Medication compliance</p>
                    </div>
                  </div>
                  <p className="text-sm text-slate-600 mb-4">Patient adherence rates and missed dose statistics.</p>
                  <Button className="w-full bg-slate-800 hover:bg-slate-700">
                    <Download className="w-4 h-4 mr-2" />
                    Generate Report
                  </Button>
                </CardContent>
              </Card>

              <Card className="bg-white shadow-lg border-0 hover:shadow-xl transition-shadow cursor-pointer group">
                <CardContent className="pt-6">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center group-hover:bg-red-500 transition-colors">
                      <AlertTriangle className="w-6 h-6 text-red-500 group-hover:text-white transition-colors" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-slate-800">Audit Log</h3>
                      <p className="text-sm text-slate-500">System activity</p>
                    </div>
                  </div>
                  <p className="text-sm text-slate-600 mb-4">Complete audit trail of all system activities and changes.</p>
                  <Button className="w-full bg-slate-800 hover:bg-slate-700">
                    <Download className="w-4 h-4 mr-2" />
                    Generate Report
                  </Button>
                </CardContent>
              </Card>

              <Card className="bg-white shadow-lg border-0 hover:shadow-xl transition-shadow cursor-pointer group">
                <CardContent className="pt-6">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-12 h-12 bg-slate-100 rounded-xl flex items-center justify-center group-hover:bg-slate-500 transition-colors">
                      <RefreshCw className="w-6 h-6 text-slate-500 group-hover:text-white transition-colors" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-slate-800">Full System Backup</h3>
                      <p className="text-sm text-slate-500">Complete data export</p>
                    </div>
                  </div>
                  <p className="text-sm text-slate-600 mb-4">Export entire system database for backup or migration.</p>
                  <Button className="w-full bg-red-600 hover:bg-red-700">
                    <Download className="w-4 h-4 mr-2" />
                    Download Backup
                  </Button>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
