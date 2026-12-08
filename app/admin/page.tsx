'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/frontend/components/ui/card';
import { Button } from '@/frontend/components/ui/button';
import { Input } from '@/frontend/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/frontend/components/ui/tabs';
import AdminDialog from '@/frontend/components/AdminDialog';
import { Label } from '@/frontend/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/frontend/components/ui/select';
import { cn, capitalizeName } from '@/lib/utils';
import GreetingHelper from '@/frontend/components/GreetingHelper';
import ThemeToggle from '@/components/ThemeToggle';
import { 
  Users, Search, Shield, UserCog, TrendingUp, Settings, Database, Server,
  BarChart3, PieChart, Activity, FileText, Download, Calendar, AlertTriangle,
  RefreshCw, Lock, Unlock, Trash2, Edit, Eye, MoreHorizontal, UserPlus, UserCheck,
  Stethoscope, CheckCircle2, User, Mail, Heart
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

interface Physician {
  _id: string;
  name: string;
  email: string;
  specialization?: string;
}

interface Doctor {
  _id: string;
  name: string;
  email: string;
}

interface Patient {
  _id: string;
  name: string;
  email: string;
  assigned_physician?: string;
  assigned_doctor?: string;
  phone?: string;
}

interface SystemStats {
  totalPatients: number;
  totalPhysicians: number;
  totalDoctors: number;
  totalNurses: number;
  totalPrescriptions: number;
  activePrescriptions: number;
  adherenceRate: number;
  totalMedications: number;
  totalReminders: number;
  totalTriage: number;
  pendingTriage: number;
}

interface TriageMetric {
  metric_type: string;
  value: number;
  value_secondary?: number;
  unit?: string;
}

interface TriageRecordItem {
  _id: string;
  patient?: { name: string; email: string };
  nurse?: { name: string; email: string };
  doctor?: { name: string; email: string };
  metrics: TriageMetric[];
  notes?: string;
  status?: 'pending' | 'reviewed';
  urgency?: 'low' | 'moderate' | 'high' | 'critical';
  risk_score?: number;
  risk_reasons?: string[];
  created_at?: string;
}

function formatMetricLabel(type: string) {
  return type.replace(/_/g, ' ');
}

function TriageRecordCard({ record }: { record: TriageRecordItem }) {
  const status = record.status || 'pending';
  const urgency = record.urgency || 'low';

  return (
    <div className="rounded-2xl border border-slate-200/80 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-950">
      <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 flex-1">
          <div>
            <p className="text-sm text-slate-500 dark:text-slate-400">Patient</p>
            <p className="font-semibold text-slate-900 dark:text-slate-100">{record.patient?.name || 'Unknown patient'}</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">{record.patient?.email}</p>
          </div>
          <div>
            <p className="text-sm text-slate-500 dark:text-slate-400">Nurse</p>
            <p className="font-medium text-slate-700 dark:text-slate-300">{record.nurse?.name || 'Nurse'}</p>
          </div>
          <div>
            <p className="text-sm text-slate-500 dark:text-slate-400">Assigned Doctor</p>
            <p className="font-medium text-slate-700 dark:text-slate-300">{record.doctor?.name || 'Unassigned'}</p>
          </div>
          <div>
            <p className="text-sm text-slate-500 dark:text-slate-400">Submitted</p>
            <p className="font-medium text-slate-700 dark:text-slate-300">
              {record.created_at ? new Date(record.created_at).toLocaleString() : '—'}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <span className={cn(
            'inline-flex w-fit rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-wide',
            urgency === 'critical' ? 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300'
              : urgency === 'high' ? 'bg-orange-100 text-orange-700 dark:bg-orange-900/40 dark:text-orange-300'
              : urgency === 'moderate' ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300'
              : 'bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300',
          )}>
            {urgency} · {record.risk_score || 0}/100
          </span>
          <span
            className={cn(
              'inline-flex w-fit rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-wide',
              status === 'reviewed'
                ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300'
                : 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300',
            )}
          >
            {status}
          </span>
        </div>
      </div>
      <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4">
        {record.metrics?.map((metric, idx) => (
          <div key={idx} className="rounded-2xl bg-white p-3 border border-slate-200 dark:bg-slate-900 dark:border-slate-700">
            <p className="text-xs uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">
              {formatMetricLabel(metric.metric_type)}
            </p>
            <p className="mt-2 text-lg font-semibold text-slate-900 dark:text-slate-100">
              {metric.value}
              {metric.value_secondary ? ` / ${metric.value_secondary}` : ''}
              {metric.unit ? ` ${metric.unit}` : ''}
            </p>
          </div>
        ))}
      </div>
      {record.notes && (
        <div className="mt-4 rounded-2xl bg-slate-100 p-4 text-sm text-slate-700 dark:bg-slate-900 dark:text-slate-300">
          <span className="font-medium">Notes:</span> {record.notes}
        </div>
      )}
      {(record.risk_reasons?.length || 0) > 0 && (
        <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
          Assessment: {(record.risk_reasons || []).join(' • ')}
        </p>
      )}
    </div>
  );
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
    <header className="bg-gradient-to-r from-slate-700 to-slate-900 text-white shadow-lg dark:from-slate-800 dark:to-slate-950">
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
              <p className="text-sm font-medium">{capitalizeName(userDisplayName)}</p>
              <p className="text-xs text-white/70">Administrator</p>
            </div>
            <div className="w-10 h-10 bg-white/20 backdrop-blur rounded-full flex items-center justify-center">
              <span className="text-lg font-semibold">{capitalizeName(userDisplayName)?.[0]?.toUpperCase()}</span>
            </div>
            <ThemeToggle />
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
    totalDoctors: 0,
    totalNurses: 0,
    totalPrescriptions: 0,
    activePrescriptions: 0,
    adherenceRate: 0,
    totalMedications: 0,
    totalReminders: 0,
    totalTriage: 0,
    pendingTriage: 0,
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
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [assignmentMap, setAssignmentMap] = useState<Record<string, string[]>>({});
  const [doctorAssignmentMap, setDoctorAssignmentMap] = useState<Record<string, string[]>>({});
  const [selectedPhysician, setSelectedPhysician] = useState<string>('');
  const [selectedDoctor, setSelectedDoctor] = useState<string>('');
  const [selectedPatient, setSelectedPatient] = useState<string>('');
  const [selectedDoctorPatient, setSelectedDoctorPatient] = useState<string>('');
  
  // User management dialog state
  const [selectedUser, setSelectedUser] = useState<SystemUser | null>(null);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editFormData, setEditFormData] = useState({ name: '', email: '', role: '' });
  const [editSaving, setEditSaving] = useState(false);
  const [editError, setEditError] = useState('');
  const [editSuccess, setEditSuccess] = useState('');
  
  // Report generation state
  const [generatingReport, setGeneratingReport] = useState<string | null>(null);

  // Wrapper to track dialog state changes
  const handleViewDialogChange = (open: boolean) => {
    setIsViewDialogOpen(open);
  };

  const handleEditDialogChange = (open: boolean) => {
    setIsEditDialogOpen(open);
    if (!open) {
      setEditError('');
      setEditSuccess('');
      setEditSaving(false);
    }
  };
  
  // User registration form state
  const [regFormData, setRegFormData] = useState({ name: '', email: '', password: '', role: 'patient' });
  const [regLoading, setRegLoading] = useState(false);
  const [regError, setRegError] = useState('');
  const [regSuccess, setRegSuccess] = useState('');

  const [triageRecords, setTriageRecords] = useState<TriageRecordItem[]>([]);
  const [triageLoading, setTriageLoading] = useState(false);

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
      fetchTriageRecords();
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
          adherenceRate: 87,
          totalMedications: data.totalPrescriptions * 2,
          totalReminders: data.activePrescriptions * 4,
          totalDoctors: data.totalDoctors || 0,
          totalNurses: data.totalNurses || 0,
          totalTriage: data.totalTriage || 0,
          pendingTriage: data.pendingTriage || 0,
        });
      }
    } catch (error) {
      console.error('Failed to fetch stats:', error);
    }
  };

  const fetchTriageRecords = async () => {
    setTriageLoading(true);
    try {
      const response = await fetch('/api/admin/triage');
      if (response.ok) {
        const data = await response.json();
        setTriageRecords(data.triageRecords || []);
        if (data.summary) {
          setStats((prev) => ({
            ...prev,
            totalTriage: data.summary.total ?? prev.totalTriage,
            pendingTriage: data.summary.pending ?? prev.pendingTriage,
          }));
        }
      }
    } catch (error) {
      console.error('Failed to fetch triage records:', error);
    } finally {
      setTriageLoading(false);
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
        setDoctors(data.doctors || []);
        setPatients(data.patients || []);
        setAssignmentMap(data.assignmentMap || {});
        setDoctorAssignmentMap(data.doctorAssignmentMap || {});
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
          action: 'remove',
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

  const handleAssignDoctor = async () => {
    if (!selectedDoctorPatient || !selectedDoctor) {
      alert('Please select both a patient and a doctor');
      return;
    }

    try {
      const response = await fetch('/api/admin/assignments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patientEmail: selectedDoctorPatient,
          doctorId: selectedDoctor,
          action: 'assign-doctor',
        }),
      });

      if (response.ok) {
        await fetchAssignmentData();
        setSelectedDoctorPatient('');
        setSelectedDoctor('');
        alert('Patient assigned to doctor successfully!');
      } else {
        const data = await response.json();
        alert(data.error || 'Failed to assign patient to doctor');
      }
    } catch (error) {
      console.error('Failed to assign patient to doctor:', error);
    }
  };

  // View user details
  const handleViewUser = useCallback((user: SystemUser) => {
    console.log('handleViewUser called with user:', user);
    setSelectedUser(user);
    setIsViewDialogOpen(true);
    console.log('Dialog should now be open - state set directly');
  }, []);

  // Open edit dialog
  const handleEditUser = useCallback((user: SystemUser) => {
    setSelectedUser(user);
    setEditFormData({ name: user.name, email: user.email, role: user.role });
    setEditError('');
    setEditSuccess('');
    setIsEditDialogOpen(true);
  }, []);

  // Save edited user
  const handleSaveUser = async () => {
    if (!selectedUser) return;
    setEditError('');
    setEditSuccess('');

    const name = editFormData.name?.trim();
    const email = editFormData.email?.trim().toLowerCase();
    const role = editFormData.role?.trim().toLowerCase();

    if (!name) {
      setEditError('Name is required.');
      return;
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setEditError('Please enter a valid email address.');
      return;
    }
    if (!['admin', 'doctor', 'physician', 'patient'].includes(role)) {
      setEditError('Please select a valid role.');
      return;
    }

    setEditSaving(true);
    try {
      const response = await fetch('/api/admin/users', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: selectedUser._id,
          name,
          email,
          role,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error || 'Failed to update user');
      }

      const updated = data?.user as SystemUser | undefined;
      if (updated?._id) {
        setUsers((prev) => prev.map((u) => (u._id === updated._id ? { ...u, ...updated } : u)));
        setSelectedUser((prev) => (prev?._id === updated._id ? { ...prev, ...updated } : prev));
      }

      setEditSuccess('User updated successfully.');
      setIsEditDialogOpen(false);
    } catch (error) {
      console.error('Failed to update user:', error);
      setEditError(error instanceof Error ? error.message : 'Failed to update user');
    } finally {
      setEditSaving(false);
    }
  };

  // Generate and download reports
  const generateReport = async (reportType: string, format: 'pdf' | 'csv' | 'print' = 'pdf') => {
    setGeneratingReport(reportType);
    try {
      let data;

      // Fetch data first (common for all formats)
      switch (reportType) {
        case 'users':
          const usersRes = await fetch('/api/admin/users');
          const usersData = await usersRes.json();
          // Handle both array and wrapped response
          data = Array.isArray(usersData) ? usersData : (usersData.users || usersData.data || []);
          break;
        case 'prescriptions':
          const presRes = await fetch('/api/prescriptions');
          const presData = await presRes.json();
          data = Array.isArray(presData) ? presData : (presData.prescriptions || presData.data || []);
          break;
        case 'analytics':
          const analyticsRes = await fetch('/api/admin/stats');
          const analyticsData = await analyticsRes.json();
          data = Array.isArray(analyticsData) ? analyticsData : (analyticsData.stats || analyticsData.data || analyticsData);
          break;
        case 'adherence':
          const adherenceRes = await fetch('/api/compliance');
          const adherenceData = await adherenceRes.json();
          data = Array.isArray(adherenceData) ? adherenceData : (adherenceData.compliance || adherenceData.data || []);
          break;
        case 'audit':
          data = {
            generated_at: new Date().toISOString(),
            system: 'Pill Reminder System',
            note: 'Audit log functionality requires backend implementation'
          };
          break;
        case 'backup':
          const [users, prescriptions, medications, reminders] = await Promise.all([
            fetch('/api/admin/users').then(r => r.json()),
            fetch('/api/prescriptions').then(r => r.json()),
            fetch('/api/medications').then(r => r.json()),
            fetch('/api/reminders').then(r => r.json())
          ]);
          // Extract arrays from responses
          const extractArray = (resp: any) => Array.isArray(resp) ? resp : (resp.users || resp.data || resp.prescriptions || resp.medications || resp.reminders || []);
          data = { 
            users: extractArray(users), 
            prescriptions: extractArray(prescriptions), 
            medications: extractArray(medications), 
            reminders: extractArray(reminders), 
            exported_at: new Date().toISOString() 
          };
          break;
        default:
          throw new Error('Unknown report type');
      }

      // Handle print mode - open in new window and print
      if (format === 'print') {
        const printContent = generatePDFHTML(data, reportType, 'Report');
        const printWindow = window.open('', '_blank');
        if (printWindow) {
          printWindow.document.write(printContent);
          printWindow.document.close();
          printWindow.onload = () => {
            printWindow.print();
          };
        }
        alert(`${reportType.charAt(0).toUpperCase() + reportType.slice(1)} report ready for printing!`);
        return;
      }

      // Initialize filename for download modes
      let filename: string = `${reportType}_report_${new Date().toISOString().split('T')[0]}`;
      let mimeType: string;
      let content: string;

      // Generate content based on format
      if (reportType === 'backup') {
        // Full backup is always JSON
        content = JSON.stringify(data, null, 2);
        mimeType = 'application/json';
        filename += '.json';
      } else if (format === 'csv') {
        // Convert data to CSV
        content = convertToCSV(data, reportType);
        mimeType = 'text/csv';
        filename += '.csv';
      } else {
        // Generate PDF as printable HTML
        content = generatePDFHTML(data, reportType, filename);
        mimeType = 'text/html';
        filename += '.html';
      }

      // Create and download the file
      const blob = new Blob([content], { type: mimeType });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      alert(`${reportType.charAt(0).toUpperCase() + reportType.slice(1)} report (${format.toUpperCase()}) downloaded successfully!\n\nTo print: Open the file and use Ctrl+P / Cmd+P`);
    } catch (error) {
      console.error('Failed to generate report:', error);
      alert('Failed to generate report. Please try again.');
    } finally {
      setGeneratingReport(null);
    }
  };

  // Convert JSON data to CSV format
  const convertToCSV = (data: any, reportType: string): string => {
    if (!Array.isArray(data)) {
      // Wrap single object in array
      data = [data];
    }
    
    if (data.length === 0) return '';
    
    // Get all unique keys from all objects
    const allKeys = new Set<string>();
    data.forEach((item: any) => {
      if (item && typeof item === 'object') {
        Object.keys(item).forEach(key => allKeys.add(key));
      }
    });
    
    const headers = Array.from(allKeys);
    const csvRows: string[] = [];
    
    // Add header row
    csvRows.push(headers.join(','));
    
    // Add data rows
    data.forEach((item: any) => {
      const row = headers.map(header => {
        const value = item[header];
        // Handle special values
        if (value === null || value === undefined) return '';
        if (typeof value === 'object') return JSON.stringify(value);
        // Escape quotes and wrap in quotes if contains comma
        const strValue = String(value);
        if (strValue.includes(',') || strValue.includes('"') || strValue.includes('\n')) {
          return `"${strValue.replace(/"/g, '""')}"`;
        }
        return strValue;
      });
      csvRows.push(row.join(','));
    });
    
    return csvRows.join('\n');
  };

  // Generate printable HTML for PDF
  const generatePDFHTML = (data: any, reportType: string, title: string): string => {
    const reportTitle = reportType.charAt(0).toUpperCase() + reportType.slice(1).replace('_', ' ');
    const generatedDate = new Date().toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });

    let tableRows = '';
    
    if (Array.isArray(data) && data.length > 0) {
      // Get headers from first object
      const headers = Object.keys(data[0]);
      
      // Header row
      tableRows += `<tr style="background-color: #f3f4f6;">`;
      headers.forEach(header => {
        tableRows += `<th style="padding: 12px; text-align: left; border-bottom: 2px solid #e5e7eb; font-weight: 600; color: #374151;">${header.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}</th>`;
      });
      tableRows += `</tr>`;
      
      // Data rows (limit to first 100 for performance)
      data.slice(0, 100).forEach((item: any, index: number) => {
        tableRows += `<tr style="${index % 2 === 0 ? 'background-color: #ffffff;' : 'background-color: #f9fafb;'}">`;
        headers.forEach(header => {
          const value = item[header];
          let displayValue = '';
          if (value === null || value === undefined) {
            displayValue = '-';
          } else if (typeof value === 'boolean') {
            displayValue = value ? 'Yes' : 'No';
          } else if (typeof value === 'object') {
            displayValue = JSON.stringify(value).substring(0, 50);
          } else {
            displayValue = String(value);
          }
          tableRows += `<td style="padding: 10px 12px; border-bottom: 1px solid #e5e7eb; color: #4b5563;">${displayValue}</td>`;
        });
        tableRows += `</tr>`;
      });
      
      if (data.length > 100) {
        tableRows += `<tr><td colspan="${headers.length}" style="padding: 12px; text-align: center; color: #6b7280; font-style: italic;">... and ${data.length - 100} more records (truncated for printing)</td></tr>`;
      }
    } else if (data && typeof data === 'object') {
      // Single object - display as key-value pairs
      Object.entries(data).forEach(([key, value]) => {
        let displayValue = '';
        if (value === null || value === undefined) {
          displayValue = '-';
        } else if (typeof value === 'object') {
          displayValue = JSON.stringify(value, null, 2);
        } else {
          displayValue = String(value);
        }
        tableRows += `<tr>
          <td style="padding: 10px 12px; border-bottom: 1px solid #e5e7eb; font-weight: 600; color: #374151; width: 30%;">${key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}</td>
          <td style="padding: 10px 12px; border-bottom: 1px solid #e5e7eb; color: #4b5563;">${displayValue}</td>
        </tr>`;
      });
    }

    return `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>${reportTitle} - Pill Reminder System</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: 'Segoe UI', Arial, sans-serif; padding: 40px; color: #1f2937; }
    .header { text-align: center; margin-bottom: 30px; padding-bottom: 20px; border-bottom: 2px solid #e5e7eb; }
    .header h1 { font-size: 28px; color: #111827; margin-bottom: 8px; }
    .header .subtitle { color: #6b7280; font-size: 14px; }
    .meta { margin-top: 20px; padding: 15px; background-color: #f9fafb; border-radius: 8px; }
    .meta p { margin: 5px 0; color: #4b5563; font-size: 13px; }
    table { width: 100%; border-collapse: collapse; margin-top: 20px; font-size: 13px; }
    .footer { margin-top: 40px; padding-top: 20px; border-top: 1px solid #e5e7eb; text-align: center; color: #9ca3af; font-size: 12px; }
    @media print {
      body { padding: 20px; }
      .no-print { display: none; }
    }
    @page { margin: 1cm; }
  </style>
</head>
<body>
  <div class="header">
    <h1>${reportTitle}</h1>
    <p class="subtitle">Pill Reminder System</p>
    <div class="meta">
      <p><strong>Generated:</strong> ${generatedDate}</p>
      <p><strong>Report Type:</strong> ${reportType}</p>
      <p><strong>Total Records:</strong> ${Array.isArray(data) ? data.length : 'N/A'}</p>
    </div>
  </div>
  
  <table>
    ${tableRows}
  </table>
  
  <div class="footer">
    <p>This report was automatically generated by the Pill Reminder System Admin Dashboard</p>
    <p>Page generated on ${generatedDate}</p>
  </div>
  
  <div class="no-print" style="position: fixed; top: 20px; right: 20px;">
    <button onclick="window.print()" style="padding: 12px 24px; background: #4f46e5; color: white; border: none; border-radius: 6px; cursor: pointer; font-size: 14px;">
      🖨️ Print Report
    </button>
  </div>
</body>
</html>`;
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
            <TabsTrigger value="triage" className="data-[state=active]:bg-slate-800 data-[state=active]:text-white">
              <Heart className="w-4 h-4 mr-2" />
              Nurse Triage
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
              <Card className="bg-gradient-to-br from-blue-500 to-blue-600 text-white border-0 shadow-lg hover:shadow-xl transition-shadow dark:from-blue-600 dark:to-blue-700">
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-blue-100 dark:text-blue-200 text-sm font-medium">Total Patients</p>
                      <p className="text-4xl font-bold mt-1">{stats.totalPatients}</p>
                    </div>
                    <div className="w-14 h-14 bg-white/20 backdrop-blur rounded-xl flex items-center justify-center">
                      <Users className="w-7 h-7" />
                    </div>
                  </div>
                  <div className="mt-4 flex items-center text-sm text-blue-100 dark:text-blue-200">
                    <TrendingUp className="w-4 h-4 mr-1" />
                    Platform users
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-br from-emerald-500 to-emerald-600 text-white border-0 shadow-lg hover:shadow-xl transition-shadow dark:from-emerald-600 dark:to-emerald-700">
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-emerald-100 dark:text-emerald-200 text-sm font-medium">Physicians</p>
                      <p className="text-4xl font-bold mt-1">{stats.totalPhysicians}</p>
                    </div>
                    <div className="w-14 h-14 bg-white/20 backdrop-blur rounded-xl flex items-center justify-center">
                      <Activity className="w-7 h-7" />
                    </div>
                  </div>
                  <div className="mt-4 flex items-center text-sm text-emerald-100 dark:text-emerald-200">
                    <TrendingUp className="w-4 h-4 mr-1" />
                    +12% this month
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-br from-amber-500 to-amber-600 text-white border-0 shadow-lg hover:shadow-xl transition-shadow dark:from-amber-600 dark:to-amber-700">
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-amber-100 dark:text-amber-200 text-sm font-medium">Active Prescriptions</p>
                      <p className="text-4xl font-bold mt-1">{stats.activePrescriptions}</p>
                    </div>
                    <div className="w-14 h-14 bg-white/20 backdrop-blur rounded-xl flex items-center justify-center">
                      <Database className="w-7 h-7" />
                    </div>
                  </div>
                  <div className="mt-4 flex items-center text-sm text-amber-100 dark:text-amber-200">
                    <TrendingUp className="w-4 h-4 mr-1" />
                    {stats.adherenceRate}% adherence
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-br from-cyan-500 to-teal-600 text-white border-0 shadow-lg hover:shadow-xl transition-shadow dark:from-cyan-600 dark:to-teal-700">
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-cyan-100 text-sm font-medium">Total Prescriptions</p>
                      <p className="text-4xl font-bold mt-1">{stats.totalPrescriptions}</p>
                    </div>
                    <div className="w-14 h-14 bg-white/20 backdrop-blur rounded-xl flex items-center justify-center">
                      <BarChart3 className="w-7 h-7" />
                    </div>
                  </div>
                  <div className="mt-4 flex items-center text-sm text-cyan-100 dark:text-cyan-200">
                    <Calendar className="w-4 h-4 mr-1" />
                    All time
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Quick Stats Row */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card className="bg-white shadow-lg border-0 dark:bg-slate-800">
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-slate-600 font-medium dark:text-slate-300">Pending Triage</span>
                    <Heart className="w-5 h-5 text-amber-500" />
                  </div>
                  <p className="text-3xl font-bold text-slate-800 dark:text-slate-100">{stats.pendingTriage}</p>
                  <p className="text-sm text-slate-500 mt-1 dark:text-slate-400">Awaiting doctor review</p>
                </CardContent>
              </Card>

              <Card className="bg-white shadow-lg border-0 dark:bg-slate-800">
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-slate-600 font-medium dark:text-slate-300">Total Triage Submissions</span>
                    <Activity className="w-5 h-5 text-cyan-500" />
                  </div>
                  <p className="text-3xl font-bold text-slate-800 dark:text-slate-100">{stats.totalTriage}</p>
                  <p className="text-sm text-slate-500 mt-1 dark:text-slate-400">{stats.totalNurses} nurses · {stats.totalDoctors} doctors</p>
                </CardContent>
              </Card>

              <Card className="bg-white shadow-lg border-0 dark:bg-slate-800">
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-slate-600 font-medium dark:text-slate-300">System Health</span>
                    <TrendingUp className="w-5 h-5 text-green-500" />
                  </div>
                  <p className="text-3xl font-bold text-green-600 dark:text-green-400">99.9%</p>
                  <p className="text-sm text-slate-500 mt-1 dark:text-slate-400">Uptime this month</p>
                </CardContent>
              </Card>
            </div>

            <Card className="bg-white shadow-lg border-0 dark:bg-slate-800">
              <CardHeader className="flex flex-row items-center justify-between gap-4">
                <div>
                  <CardTitle className="flex items-center gap-2 text-slate-900 dark:text-slate-50">
                    <Heart className="w-5 h-5 text-cyan-500" />
                    Recent Nurse Triage
                  </CardTitle>
                  <CardDescription className="dark:text-slate-400">
                    Latest vital sign submissions from nurses across the platform
                  </CardDescription>
                </div>
                <Button variant="outline" onClick={() => setActiveTab('triage')} className="dark:border-slate-600 dark:text-slate-100">
                  View all
                </Button>
              </CardHeader>
              <CardContent>
                {triageLoading ? (
                  <p className="text-sm text-slate-500 dark:text-slate-400">Loading triage records...</p>
                ) : triageRecords.length > 0 ? (
                  <div className="space-y-4">
                    {triageRecords.slice(0, 3).map((record) => (
                      <TriageRecordCard key={record._id} record={record} />
                    ))}
                  </div>
                ) : (
                  <div className="rounded-2xl border border-slate-200/80 bg-slate-50 p-6 text-sm text-slate-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300">
                    No nurse triage submissions yet. Once nurses record patient vitals, they will appear here.
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Analytics Tab */}
          <TabsContent value="analytics" className="space-y-6">
            <div className="mb-8">
              <h1 className="text-3xl font-bold text-slate-800 mb-2">Platform Analytics</h1>
              <p className="text-slate-600">Detailed insights and usage patterns</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Registrations Chart */}
              <Card className="bg-white shadow-lg border-0 dark:bg-slate-800">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Users className="w-5 h-5 text-blue-500" />
                    User Registrations
                  </CardTitle>
                  <CardDescription className="dark:text-slate-400">New user registrations by month</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {analytics.registrationsByMonth.map((item, i) => (
                      <div key={item.month} className="flex items-center gap-4">
                        <span className="w-12 text-sm font-medium text-slate-600 dark:text-slate-400">{item.month}</span>
                        <div className="flex-1 h-8 bg-slate-100 rounded-lg overflow-hidden dark:bg-slate-700">
                          <div 
                            className="h-full bg-gradient-to-r from-blue-500 to-blue-600 rounded-lg transition-all"
                            style={{ width: `${(item.count / 100) * 100}%` }}
                          />
                        </div>
                        <span className="w-12 text-sm text-slate-600 dark:text-slate-400">{item.count}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Prescriptions Chart */}
              <Card className="bg-white shadow-lg border-0 dark:bg-slate-800">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Database className="w-5 h-5 text-emerald-500" />
                    Prescriptions Activity
                  </CardTitle>
                  <CardDescription className="dark:text-slate-400">Prescriptions created by month</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {analytics.prescriptionsByMonth.map((item, i) => (
                      <div key={item.month} className="flex items-center gap-4">
                        <span className="w-12 text-sm font-medium text-slate-600 dark:text-slate-400">{item.month}</span>
                        <div className="flex-1 h-8 bg-slate-100 rounded-lg overflow-hidden dark:bg-slate-700">
                          <div 
                            className="h-full bg-gradient-to-r from-emerald-500 to-emerald-600 rounded-lg transition-all"
                            style={{ width: `${(item.count / 250) * 100}%` }}
                          />
                        </div>
                        <span className="w-12 text-sm text-slate-600 dark:text-slate-400">{item.count}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Role Distribution */}
              <Card className="bg-white shadow-lg border-0 dark:bg-slate-800">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <PieChart className="w-5 h-5 text-cyan-500" />
                    Role Distribution
                  </CardTitle>
                  <CardDescription className="dark:text-slate-400">User distribution by role</CardDescription>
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
                            <span className="font-medium text-slate-700 dark:text-slate-300">{item.role}</span>
                            <span className="text-sm text-slate-500 dark:text-slate-400">{item.count}</span>
                          </div>
                          <div className="h-2 bg-slate-100 rounded-full overflow-hidden dark:bg-slate-700">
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
              <Card className="bg-white shadow-lg border-0 dark:bg-slate-800">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Activity className="w-5 h-5 text-amber-500" />
                    Weekly Activity
                  </CardTitle>
                  <CardDescription className="dark:text-slate-400">Active users by day of week</CardDescription>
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
              <h1 className="text-3xl font-bold text-slate-800 dark:text-slate-100 mb-2">User Management</h1>
              <p className="text-slate-600 dark:text-slate-400">Search and manage system users</p>
            </div>

            <Card className="shadow-xl border-0 dark:bg-slate-800">
              <div className="bg-gradient-to-r from-slate-700 to-slate-900 text-white p-6 dark:from-slate-800 dark:to-slate-950">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                  <div>
                    <h2 className="text-xl font-bold flex items-center gap-2">
                      <UserCog className="w-5 h-5" />
                      All Users
                    </h2>
                    <p className="text-slate-200 text-sm mt-1">Manage user accounts and permissions</p>
                  </div>
                  <form onSubmit={handleSearch} className="flex gap-2">
                    <Input
                      type="email"
                      placeholder="Search by email..."
                      value={searchEmail}
                      onChange={(e) => setSearchEmail(e.target.value)}
                      className="bg-white/10 border-white/20 text-white placeholder:text-slate-300 w-64"
                    />
                    <Button type="submit" className="bg-white text-slate-900 hover:bg-slate-100">
                      <Search className="w-4 h-4" />
                    </Button>
                  </form>
                </div>
              </div>
              <CardContent className="p-6">
                {users.length === 0 ? (
                  <div className="p-8 text-center">
                    <Users className="w-12 h-12 text-slate-400 mx-auto mb-3" />
                    <p className="text-slate-600 dark:text-slate-300">No users found.</p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full relative">
                      <thead className="bg-slate-50 border-b dark:bg-slate-900">
                        <tr>
                          <th className="text-left py-4 px-6 font-semibold text-slate-700 dark:text-slate-300">User</th>
                          <th className="text-left py-4 px-6 font-semibold text-slate-700 dark:text-slate-300">Email</th>
                          <th className="text-left py-4 px-6 font-semibold text-slate-700 dark:text-slate-300">Role</th>
                          <th className="text-left py-4 px-6 font-semibold text-slate-700 dark:text-slate-300">Status</th>
                          <th className="text-left py-4 px-6 font-semibold text-slate-700 dark:text-slate-300">Joined</th>
                          <th className="text-left py-4 px-6 font-semibold text-slate-700 dark:text-slate-300">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {users.map((u, index) => (
                          <tr 
                            key={u._id} 
                            className={`border-b hover:bg-slate-50 transition-colors dark:hover:bg-slate-700/50 ${index % 2 === 0 ? 'bg-white dark:bg-slate-800' : 'bg-slate-50/50 dark:bg-slate-800/50'}`}
                            onClick={(e) => e.stopPropagation()}
                          >
                            <td className="py-4 px-6">
                              <span className="font-medium text-slate-800 dark:text-slate-200">
                                  {capitalizeName(u.name)}
                              </span>
                            </td>
                            <td className="py-4 px-6 text-slate-600 dark:text-slate-300">{u.email}</td>
                            <td className="py-4 px-6">
                              <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                                u.role === 'admin'
                                  ? 'bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-200'
                                  : u.role === 'doctor'
                                  ? 'bg-cyan-100 text-cyan-700 dark:bg-cyan-900/50 dark:text-cyan-300'
                                  : u.role === 'physician'
                                  ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300'
                                  : 'bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300'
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
                            <td className="py-4 px-6 relative" onClick={(e) => e.stopPropagation()}>
                              <div className="flex gap-2 relative z-10 pointer-events-auto">
                                <button
                                  type="button"
                                  className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 h-9 px-3 border-2 border-slate-400 bg-white text-slate-800 hover:bg-slate-100 hover:text-slate-900 shadow-sm dark:border-slate-500 dark:bg-slate-700 dark:text-slate-100 dark:hover:bg-slate-600 dark:hover:text-white cursor-pointer"
                                  onClick={(e) => {
                                    e.preventDefault();
                                    e.stopPropagation();
                                    console.log('View button clicked for user:', u.email);
                                    handleViewUser(u);
                                  }}
                                >
                                  <Eye className="w-4 h-4" />
                                  View
                                </button>
                                <button
                                  type="button"
                                  className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 h-9 px-3 border-2 border-slate-400 bg-white text-slate-800 hover:bg-slate-100 hover:text-slate-900 shadow-sm dark:border-slate-500 dark:bg-slate-700 dark:text-slate-100 dark:hover:bg-slate-600 dark:hover:text-white cursor-pointer"
                                  onClick={(e) => {
                                    e.preventDefault();
                                    e.stopPropagation();
                                    console.log('Edit button clicked for user:', u.email);
                                    handleEditUser(u);
                                  }}
                                >
                                  <Edit className="w-4 h-4" />
                                  Edit
                                </button>
                                <button
                                  type="button"
                                  className={`inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 h-9 px-3 shadow-sm cursor-pointer ${
                                    u.is_active 
                                      ? 'bg-red-600 hover:bg-red-700 text-white dark:bg-red-700 dark:hover:bg-red-600' 
                                      : 'bg-green-600 hover:bg-green-700 text-white dark:bg-green-600 dark:hover:bg-green-700'
                                  }`}
                                  onClick={(e) => {
                                    e.preventDefault();
                                    e.stopPropagation();
                                    toggleUserStatus(u._id, u.is_active);
                                  }}
                                >
                                  {u.is_active ? <Lock className="w-4 h-4" /> : <Unlock className="w-4 h-4" />}
                                  {u.is_active ? 'Disable' : 'Enable'}
                                </button>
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
              <h1 className="text-3xl font-bold text-slate-800 dark:text-slate-100 mb-2">Patient Assignments</h1>
              <p className="text-slate-600 dark:text-slate-400">Assign patients to doctors for triage review and physicians for care management</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Doctor Assignment Form */}
              <Card className="shadow-xl border-0 dark:bg-slate-800">
                <div className="bg-gradient-to-r from-cyan-600 to-sky-600 text-white p-6">
                  <CardTitle className="text-lg flex items-center gap-3">
                    <div className="w-10 h-10 bg-white/20 backdrop-blur rounded-lg flex items-center justify-center">
                      <UserPlus className="w-5 h-5" />
                    </div>
                    Assign Patient to Doctor
                  </CardTitle>
                  <CardDescription className="text-cyan-100 mt-1">Link a patient to a doctor for triage review</CardDescription>
                </div>
                <CardContent className="pt-6">
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <label className="text-sm font-semibold text-slate-700">Select Patient</label>
                      <select
                        className="w-full p-2 border rounded-lg bg-white"
                        value={selectedDoctorPatient}
                        onChange={(e) => setSelectedDoctorPatient(e.target.value)}
                      >
                        <option value="">-- Select a patient --</option>
                        {patients.filter((p) => !p.assigned_doctor).map((patient) => (
                          <option key={patient._id} value={patient.email}>
                            {patient.name} ({patient.email})
                          </option>
                        ))}
                      </select>
                      <p className="text-xs text-slate-500">
                        {patients.filter((p) => !p.assigned_doctor).length} patients without a doctor
                      </p>
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-semibold text-slate-700">Select Doctor</label>
                      <select
                        className="w-full p-2 border rounded-lg bg-white"
                        value={selectedDoctor}
                        onChange={(e) => setSelectedDoctor(e.target.value)}
                      >
                        <option value="">-- Select a doctor --</option>
                        {doctors.map((doctor) => (
                          <option key={doctor._id} value={doctor._id}>
                            Dr. {doctor.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <Button
                      onClick={handleAssignDoctor}
                      className="w-full bg-gradient-to-r from-cyan-600 to-sky-600 hover:from-cyan-700 hover:to-sky-700"
                      disabled={!selectedDoctorPatient || !selectedDoctor}
                    >
                      <UserCheck className="w-4 h-4 mr-2" />
                      Assign to Doctor
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Physician Assignment Form */}
              <Card className="shadow-xl border-0 dark:bg-slate-800">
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
                      <label className="text-sm font-semibold text-slate-700">Select Patient</label>
                      <select 
                        className="w-full p-2 border rounded-lg bg-white"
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
                      <p className="text-xs text-slate-500">
                        {patients.filter(p => !p.assigned_physician).length} unassigned patients available
                      </p>
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-semibold text-slate-700">Select Physician</label>
                      <select 
                        className="w-full p-2 border rounded-lg bg-white"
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
              <Card className="shadow-xl border-0 dark:bg-slate-800">
                <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white p-6 dark:from-blue-700 dark:to-indigo-700">
                  <CardTitle className="text-lg flex items-center gap-3">
                    <div className="w-10 h-10 bg-white/20 backdrop-blur rounded-lg flex items-center justify-center">
                      <Users className="w-5 h-5" />
                    </div>
                    Assignment Overview
                  </CardTitle>
                  <CardDescription className="text-blue-100 mt-1 dark:text-blue-200">Current physician-patient assignments</CardDescription>
                </div>
                <CardContent className="pt-6">
                  <div className="space-y-4">
                    {physicians.map((physician) => {
                      const physicianPatients = assignmentMap[physician._id] || [];
                      return (
                        <div key={physician._id} className="p-4 bg-slate-50 rounded-xl border border-slate-200 dark:bg-slate-700 dark:border-slate-600">
                          <div className="flex items-center gap-3 mb-3">
                            <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-teal-500 rounded-full flex items-center justify-center text-white font-semibold">
                              {physician.name[0]}
                            </div>
                            <div>
                              <p className="font-semibold text-slate-800 dark:text-slate-200">Dr. {physician.name}</p>
                              <p className="text-sm text-slate-500 dark:text-slate-400">{physician.email}</p>
                            </div>
                            <span className="ml-auto bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-sm font-medium dark:bg-blue-900/50 dark:text-blue-300">
                              {physicianPatients.length} patients
                            </span>
                          </div>
                          {physicianPatients.length > 0 && (
                            <div className="flex flex-wrap gap-2 mt-3">
                              {physicianPatients.map((patientId) => {
                                const patient = patients.find(p => p._id === patientId);
                                return patient ? (
                                  <div key={patientId} className="flex items-center gap-2 bg-white px-3 py-1 rounded-lg border border-slate-200">
                                    <span className="text-sm text-slate-700">{patient.name}</span>
                                    <button 
                                      onClick={() => handleUnassignPatient(patient.email, physician._id)}
                                      className="text-red-500 hover:text-red-700"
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
                        <p className="text-slate-500">No physicians registered yet.</p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* All Patients Table */}
            <Card className="shadow-xl border-0 dark:bg-slate-800">
              <div className="bg-gradient-to-r from-slate-700 to-slate-900 text-white p-6 dark:from-slate-800 dark:to-slate-950">
                <h2 className="text-xl font-bold flex items-center gap-2">
                  <Users className="w-5 h-5" />
                  All Patients
                </h2>
                <p className="text-slate-300 text-sm mt-1 dark:text-slate-400">View assignment status for all patients</p>
              </div>
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-slate-50 border-b dark:bg-slate-900">
                      <tr>
                        <th className="text-left py-4 px-6 font-semibold text-slate-700 dark:text-slate-300">Patient</th>
                        <th className="text-left py-4 px-6 font-semibold text-slate-700 dark:text-slate-300">Email</th>
                        <th className="text-left py-4 px-6 font-semibold text-slate-700 dark:text-slate-300">Phone</th>
                        <th className="text-left py-4 px-6 font-semibold text-slate-700 dark:text-slate-300">Assigned Doctor</th>
                        <th className="text-left py-4 px-6 font-semibold text-slate-700 dark:text-slate-300">Assigned Physician</th>
                        <th className="text-left py-4 px-6 font-semibold text-slate-700 dark:text-slate-300">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {patients.map((patient, index) => {
                        const assignedPhysician = physicians.find((p) => p._id === patient.assigned_physician);
                        const assignedDoctor = doctors.find((d) => d._id === patient.assigned_doctor);
                        return (
                          <tr key={patient._id} className={`border-b hover:bg-slate-50 transition-colors dark:hover:bg-slate-700/50 ${index % 2 === 0 ? 'bg-white dark:bg-slate-800' : 'bg-slate-50/50 dark:bg-slate-800/50'}`}>
                            <td className="py-4 px-6">
                              <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-500 rounded-full flex items-center justify-center text-white font-semibold">
                                  {capitalizeName(patient.name[0]?.toUpperCase())}
                                </div>
                                <span className="font-medium text-slate-800 dark:text-slate-200">{capitalizeName(patient.name)}</span>
                              </div>
                            </td>
                            <td className="py-4 px-6 text-slate-600 dark:text-slate-400">{patient.email}</td>
                            <td className="py-4 px-6 text-slate-600 dark:text-slate-400">{patient.phone || 'N/A'}</td>
                            <td className="py-4 px-6">
                              {assignedDoctor ? (
                                <span className="font-medium text-cyan-700 dark:text-cyan-400">
                                  Dr. {assignedDoctor.name}
                                </span>
                              ) : (
                                <span className="text-slate-400 italic">Unassigned</span>
                              )}
                            </td>
                            <td className="py-4 px-6">
                              {assignedPhysician ? (
                                <span className="font-medium text-emerald-700 dark:text-emerald-400">
                                  Dr. {assignedPhysician.name}
                                </span>
                              ) : (
                                <span className="text-slate-400 italic">Unassigned</span>
                              )}
                            </td>
                            <td className="py-4 px-6">
                              <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                                patient.assigned_doctor && patient.assigned_physician
                                  ? 'bg-emerald-100 text-emerald-700'
                                  : patient.assigned_doctor || patient.assigned_physician
                                    ? 'bg-amber-100 text-amber-700'
                                    : 'bg-slate-100 text-slate-700'
                              }`}>
                                {patient.assigned_doctor && patient.assigned_physician
                                  ? 'Fully assigned'
                                  : patient.assigned_doctor || patient.assigned_physician
                                    ? 'Partially assigned'
                                    : 'Unassigned'}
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

          {/* Nurse Triage Tab */}
          <TabsContent value="triage" className="space-y-6">
            <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div>
                <h1 className="text-3xl font-bold text-slate-800 dark:text-slate-100 mb-2">Nurse Triage Records</h1>
                <p className="text-slate-600 dark:text-slate-400">
                  Monitor all vital sign submissions from nurses, assigned doctors, and review status
                </p>
              </div>
              <Button
                onClick={fetchTriageRecords}
                disabled={triageLoading}
                className="bg-gradient-to-r from-cyan-600 to-teal-600 hover:from-cyan-700 hover:to-teal-700 text-white"
              >
                <RefreshCw className={cn('w-4 h-4 mr-2', triageLoading && 'animate-spin')} />
                Refresh
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card className="bg-gradient-to-br from-amber-500 to-orange-600 text-white border-0 shadow-lg">
                <CardContent className="pt-6">
                  <p className="text-amber-100 text-sm font-medium">Pending Review</p>
                  <p className="text-4xl font-bold mt-1">{stats.pendingTriage}</p>
                  <p className="text-sm text-amber-100 mt-2">Waiting for doctor assessment</p>
                </CardContent>
              </Card>
              <Card className="bg-gradient-to-br from-cyan-500 to-teal-600 text-white border-0 shadow-lg">
                <CardContent className="pt-6">
                  <p className="text-cyan-100 text-sm font-medium">Total Submissions</p>
                  <p className="text-4xl font-bold mt-1">{stats.totalTriage}</p>
                  <p className="text-sm text-cyan-100 mt-2">All nurse triage entries</p>
                </CardContent>
              </Card>
              <Card className="bg-gradient-to-br from-emerald-500 to-teal-600 text-white border-0 shadow-lg">
                <CardContent className="pt-6">
                  <p className="text-emerald-100 text-sm font-medium">Reviewed</p>
                  <p className="text-4xl font-bold mt-1">{Math.max(stats.totalTriage - stats.pendingTriage, 0)}</p>
                  <p className="text-sm text-emerald-100 mt-2">Completed by doctors</p>
                </CardContent>
              </Card>
            </div>

            <Card className="shadow-xl border-0 dark:bg-slate-800">
              <div className="bg-gradient-to-r from-cyan-600 to-teal-600 text-white p-6">
                <CardTitle className="text-lg flex items-center gap-3">
                  <div className="w-10 h-10 bg-white/20 backdrop-blur rounded-lg flex items-center justify-center">
                    <Heart className="w-5 h-5" />
                  </div>
                  All Triage Submissions
                </CardTitle>
                <CardDescription className="text-cyan-100 mt-1">
                  Patient vitals recorded by nurses and routed to assigned doctors
                </CardDescription>
              </div>
              <CardContent className="pt-6">
                {triageLoading ? (
                  <div className="rounded-2xl border border-slate-200/80 bg-slate-50 p-6 text-sm text-slate-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300">
                    Loading triage records...
                  </div>
                ) : triageRecords.length > 0 ? (
                  <div className="space-y-4">
                    {triageRecords.map((record) => (
                      <TriageRecordCard key={record._id} record={record} />
                    ))}
                  </div>
                ) : (
                  <div className="rounded-2xl border border-slate-200/80 bg-slate-50 p-6 text-sm text-slate-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300">
                    No triage details have been submitted yet. Once nurses submit patient vitals, they will appear here for monitoring.
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Reports Tab */}
          <TabsContent value="reports" className="space-y-6">
            <div className="mb-8">
              <div className="flex items-center justify-between">
                <div>
              <h1 className="text-3xl font-bold text-slate-800 mb-2">Reports & Exports</h1>
                  <p className="text-slate-600">Generate, print, or download system reports</p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <Card className="bg-white shadow-lg border-0 hover:shadow-xl transition-shadow cursor-pointer group dark:bg-slate-800">
                <CardContent className="pt-6">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center group-hover:bg-blue-500 transition-colors dark:bg-blue-900/30">
                      <Users className="w-6 h-6 text-blue-500 group-hover:text-white transition-colors dark:group-hover:text-white" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-slate-800 dark:text-slate-200">User Report</h3>
                      <p className="text-sm text-slate-500 dark:text-slate-400">All registered users</p>
                    </div>
                  </div>
                  <p className="text-sm text-slate-600 mb-4 dark:text-slate-400">Export complete user list with roles, status, and registration dates.</p>
                  <div className="flex gap-2">
                    <Button 
                      className="flex-1 bg-blue-600 hover:bg-blue-700"
                      onClick={() => generateReport('users', 'print')}
                      disabled={generatingReport === 'users'}
                    >
                      <FileText className="w-4 h-4 mr-1" />
                      Print
                  </Button>
                    <Button 
                      className="flex-1 bg-slate-800 hover:bg-slate-700 dark:bg-slate-700 dark:hover:bg-slate-600"
                      onClick={() => generateReport('users', 'pdf')}
                      disabled={generatingReport === 'users'}
                    >
                      PDF
                    </Button>
                    <Button 
                      className="flex-1 bg-emerald-600 hover:bg-emerald-700"
                      onClick={() => generateReport('users', 'csv')}
                      disabled={generatingReport === 'users'}
                    >
                      CSV
                    </Button>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-white shadow-lg border-0 hover:shadow-xl transition-shadow cursor-pointer group dark:bg-slate-800">
                <CardContent className="pt-6">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-12 h-12 bg-emerald-100 rounded-xl flex items-center justify-center group-hover:bg-emerald-500 transition-colors dark:bg-emerald-900/30">
                      <Database className="w-6 h-6 text-emerald-500 group-hover:text-white transition-colors dark:group-hover:text-white" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-slate-800 dark:text-slate-200">Prescriptions Report</h3>
                      <p className="text-sm text-slate-500 dark:text-slate-400">All prescriptions</p>
                    </div>
                  </div>
                  <p className="text-sm text-slate-600 mb-4 dark:text-slate-400">Export detailed prescription data including medications and prescriber info.</p>
                  <div className="flex gap-2">
                    <Button 
                      className="flex-1 bg-blue-600 hover:bg-blue-700"
                      onClick={() => generateReport('prescriptions', 'print')}
                      disabled={generatingReport === 'prescriptions'}
                    >
                      <FileText className="w-4 h-4 mr-1" />
                      Print
                  </Button>
                    <Button 
                      className="flex-1 bg-slate-800 hover:bg-slate-700 dark:bg-slate-700 dark:hover:bg-slate-600"
                      onClick={() => generateReport('prescriptions', 'pdf')}
                      disabled={generatingReport === 'prescriptions'}
                    >
                      PDF
                    </Button>
                    <Button 
                      className="flex-1 bg-emerald-600 hover:bg-emerald-700"
                      onClick={() => generateReport('prescriptions', 'csv')}
                      disabled={generatingReport === 'prescriptions'}
                    >
                      CSV
                    </Button>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-white shadow-lg border-0 hover:shadow-xl transition-shadow cursor-pointer group dark:bg-slate-800">
                <CardContent className="pt-6">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-12 h-12 bg-cyan-100 rounded-xl flex items-center justify-center group-hover:bg-cyan-500 transition-colors dark:bg-cyan-900/30">
                      <BarChart3 className="w-6 h-6 text-cyan-500 group-hover:text-white transition-colors dark:group-hover:text-white" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-slate-800 dark:text-slate-200">Analytics Summary</h3>
                      <p className="text-sm text-slate-500 dark:text-slate-400">Platform statistics</p>
                    </div>
                  </div>
                  <p className="text-sm text-slate-600 mb-4 dark:text-slate-400">Comprehensive analytics report with charts and trends.</p>
                  <div className="flex gap-2">
                    <Button 
                      className="flex-1 bg-blue-600 hover:bg-blue-700"
                      onClick={() => generateReport('analytics', 'print')}
                      disabled={generatingReport === 'analytics'}
                    >
                      <FileText className="w-4 h-4 mr-1" />
                      Print
                  </Button>
                    <Button 
                      className="flex-1 bg-slate-800 hover:bg-slate-700 dark:bg-slate-700 dark:hover:bg-slate-600"
                      onClick={() => generateReport('analytics', 'pdf')}
                      disabled={generatingReport === 'analytics'}
                    >
                      PDF
                    </Button>
                    <Button 
                      className="flex-1 bg-emerald-600 hover:bg-emerald-700"
                      onClick={() => generateReport('analytics', 'csv')}
                      disabled={generatingReport === 'analytics'}
                    >
                      CSV
                    </Button>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-white shadow-lg border-0 hover:shadow-xl transition-shadow cursor-pointer group dark:bg-slate-800">
                <CardContent className="pt-6">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-12 h-12 bg-amber-100 rounded-xl flex items-center justify-center group-hover:bg-amber-500 transition-colors dark:bg-amber-900/30">
                      <Activity className="w-6 h-6 text-amber-500 group-hover:text-white transition-colors dark:group-hover:text-white" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-slate-800 dark:text-slate-200">Adherence Report</h3>
                      <p className="text-sm text-slate-500 dark:text-slate-400">Medication compliance</p>
                    </div>
                  </div>
                  <p className="text-sm text-slate-600 mb-4 dark:text-slate-400">Patient adherence rates and missed dose statistics.</p>
                  <div className="flex gap-2">
                    <Button 
                      className="flex-1 bg-blue-600 hover:bg-blue-700"
                      onClick={() => generateReport('adherence', 'print')}
                      disabled={generatingReport === 'adherence'}
                    >
                      <FileText className="w-4 h-4 mr-1" />
                      Print
                  </Button>
                    <Button 
                      className="flex-1 bg-slate-800 hover:bg-slate-700 dark:bg-slate-700 dark:hover:bg-slate-600"
                      onClick={() => generateReport('adherence', 'pdf')}
                      disabled={generatingReport === 'adherence'}
                    >
                      PDF
                    </Button>
                    <Button 
                      className="flex-1 bg-emerald-600 hover:bg-emerald-700"
                      onClick={() => generateReport('adherence', 'csv')}
                      disabled={generatingReport === 'adherence'}
                    >
                      CSV
                    </Button>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-white shadow-lg border-0 hover:shadow-xl transition-shadow cursor-pointer group dark:bg-slate-800">
                <CardContent className="pt-6">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center group-hover:bg-red-500 transition-colors dark:bg-red-900/30">
                      <AlertTriangle className="w-6 h-6 text-red-500 group-hover:text-white transition-colors dark:group-hover:text-white" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-slate-800 dark:text-slate-200">Audit Log</h3>
                      <p className="text-sm text-slate-500 dark:text-slate-400">System activity</p>
                    </div>
                  </div>
                  <p className="text-sm text-slate-600 mb-4 dark:text-slate-400">Complete audit trail of all system activities and changes.</p>
                  <div className="flex gap-2">
                    <Button 
                      className="flex-1 bg-blue-600 hover:bg-blue-700"
                      onClick={() => generateReport('audit', 'print')}
                      disabled={generatingReport === 'audit'}
                    >
                      <FileText className="w-4 h-4 mr-1" />
                      Print
                  </Button>
                    <Button 
                      className="flex-1 bg-slate-800 hover:bg-slate-700 dark:bg-slate-700 dark:hover:bg-slate-600"
                      onClick={() => generateReport('audit', 'pdf')}
                      disabled={generatingReport === 'audit'}
                    >
                      PDF
                    </Button>
                    <Button 
                      className="flex-1 bg-emerald-600 hover:bg-emerald-700"
                      onClick={() => generateReport('audit', 'csv')}
                      disabled={generatingReport === 'audit'}
                    >
                      CSV
                    </Button>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-white shadow-lg border-0 hover:shadow-xl transition-shadow cursor-pointer group dark:bg-slate-800">
                <CardContent className="pt-6">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-12 h-12 bg-slate-100 rounded-xl flex items-center justify-center group-hover:bg-slate-500 transition-colors dark:bg-slate-700">
                      <RefreshCw className="w-6 h-6 text-slate-500 group-hover:text-white transition-colors dark:text-slate-400 dark:group-hover:text-white" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-slate-800 dark:text-slate-200">Full System Backup</h3>
                      <p className="text-sm text-slate-500 dark:text-slate-400">Complete data export</p>
                    </div>
                  </div>
                  <p className="text-sm text-slate-600 mb-4 dark:text-slate-400">Export entire system database for backup or migration.</p>
                  <Button 
                    className="w-full bg-red-600 hover:bg-red-700 dark:bg-red-700 dark:hover:bg-red-600"
                    onClick={() => generateReport('backup')}
                    disabled={generatingReport === 'backup'}
                  >
                    <Download className="w-4 h-4 mr-2" />
                    {generatingReport === 'backup' ? 'Generating...' : 'Download Backup'}
                  </Button>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Register User Tab */}
          <TabsContent value="register" className="space-y-6">
            <div className="mb-8">
              <h1 className="text-3xl font-bold text-slate-800 dark:text-slate-100 mb-2 flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-br from-cyan-500 to-teal-500 rounded-xl flex items-center justify-center">
                  <UserPlus className="w-5 h-5 text-white" />
                </div>
                Register New User
              </h1>
              <p className="text-slate-600 dark:text-slate-400 ml-13">Create new accounts for patients, physicians, or administrators</p>
            </div>

            <Card className="bg-white shadow-xl border-0 overflow-hidden dark:bg-slate-800">
              <div className="h-2 bg-gradient-to-r from-cyan-500 via-teal-500 to-sky-500"></div>
              <CardHeader className="pb-4">
                <CardTitle className="flex items-center gap-2 text-xl dark:text-slate-100">
                  <div className="w-8 h-8 bg-cyan-100 rounded-lg flex items-center justify-center dark:bg-cyan-900/30">
                    <UserPlus className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
                  </div>
                  User Registration
                </CardTitle>
                <CardDescription className="text-base dark:text-slate-400">
                  Fill in the details below to create a new user account. The user will receive login credentials.
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-2">
                <form onSubmit={handleRegisterUser} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="regName" className="text-sm font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-2">
                        <User className="w-4 h-4 text-cyan-500" />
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
                          className="pl-10 h-11 bg-slate-50 border-slate-200 focus:border-violet-500 focus:ring-violet-500 transition-all dark:bg-slate-700 dark:border-slate-600 dark:text-white"
                        />
                        <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="regEmail" className="text-sm font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-2">
                        <Mail className="w-4 h-4 text-cyan-500" />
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
                          className="pl-10 h-11 bg-slate-50 border-slate-200 focus:border-violet-500 focus:ring-violet-500 transition-all dark:bg-slate-700 dark:border-slate-600 dark:text-white"
                        />
                        <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="regPassword" className="text-sm font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-2">
                        <Lock className="w-4 h-4 text-cyan-500" />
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
                          className="pl-10 h-11 bg-slate-50 border-slate-200 focus:border-violet-500 focus:ring-violet-500 transition-all dark:bg-slate-700 dark:border-slate-600 dark:text-white"
                        />
                        <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      </div>
                      <p className="text-xs text-slate-400">Must be at least 6 characters</p>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="regRole" className="text-sm font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-2">
                        <Shield className="w-4 h-4 text-cyan-500" />
                        Account Type
                      </Label>
                      <Select 
                        value={regFormData.role}
                        onValueChange={(value: string) => setRegFormData({ ...regFormData, role: value })}
                      >
                        <SelectTrigger className="h-11 bg-slate-50 border-slate-200 focus:border-violet-500 focus:ring-violet-500 dark:bg-slate-700 dark:border-slate-600 dark:text-white">
                          <div className="flex items-center gap-2">
                            {regFormData.role === 'patient' && <User className="w-4 h-4 text-blue-500" />}
                            {regFormData.role === 'doctor' && <Stethoscope className="w-4 h-4 text-cyan-500" />}
                            {regFormData.role === 'physician' && <Stethoscope className="w-4 h-4 text-emerald-500" />}
                            {regFormData.role === 'nurse' && <User className="w-4 h-4 text-fuchsia-500" />}
                            {regFormData.role === 'admin' && <Shield className="w-4 h-4 text-cyan-500" />}
                            <SelectValue placeholder="Select role" />
                          </div>
                        </SelectTrigger>
                        <SelectContent className="bg-white border-slate-200 shadow-xl dark:bg-slate-900 dark:border-slate-700">
                          <SelectItem
                            value="patient"
                            className="cursor-pointer py-2.5 pr-3 leading-snug focus:bg-blue-50 focus:text-slate-900 dark:focus:bg-blue-900/25 dark:focus:text-slate-50"
                          >
                            <div className="flex flex-col gap-0.5">
                              <div className="flex items-center gap-2">
                                <User className="h-4 w-4 text-blue-500" />
                                <span className="font-medium text-slate-900 dark:text-slate-50">Patient</span>
                              </div>
                              <span className="text-xs text-slate-600 dark:text-slate-300">
                                Access to patient dashboard
                              </span>
                            </div>
                          </SelectItem>
                          <SelectItem
                            value="doctor"
                            className="cursor-pointer py-2.5 pr-3 leading-snug focus:bg-cyan-50 focus:text-slate-900 dark:focus:bg-cyan-900/25 dark:focus:text-slate-50"
                          >
                            <div className="flex flex-col gap-0.5">
                              <div className="flex items-center gap-2">
                                <Stethoscope className="h-4 w-4 text-cyan-500" />
                                <span className="font-medium text-slate-900 dark:text-slate-50">Doctor</span>
                              </div>
                              <span className="text-xs text-slate-600 dark:text-slate-300">
                                Performs diagnosis and forwards reports to physicians
                              </span>
                            </div>
                          </SelectItem>
                          <SelectItem
                            value="physician"
                            className="cursor-pointer py-2.5 pr-3 leading-snug focus:bg-emerald-50 focus:text-slate-900 dark:focus:bg-emerald-900/25 dark:focus:text-slate-50"
                          >
                            <div className="flex flex-col gap-0.5">
                              <div className="flex items-center gap-2">
                                <Stethoscope className="h-4 w-4 text-emerald-500" />
                                <span className="font-medium text-slate-900 dark:text-slate-50">Physician</span>
                              </div>
                              <span className="text-xs text-slate-600 dark:text-slate-300">
                                Access to physician dashboard
                              </span>
                            </div>
                          </SelectItem>
                          <SelectItem
                            value="nurse"
                            className="cursor-pointer py-2.5 pr-3 leading-snug focus:bg-fuchsia-50 focus:text-slate-900 dark:focus:bg-fuchsia-900/25 dark:focus:text-slate-50"
                          >
                            <div className="flex flex-col gap-0.5">
                              <div className="flex items-center gap-2">
                                <User className="h-4 w-4 text-fuchsia-500" />
                                <span className="font-medium text-slate-900 dark:text-slate-50">Nurse</span>
                              </div>
                              <span className="text-xs text-slate-600 dark:text-slate-300">
                                Record patient vitals and send triage details to doctors
                              </span>
                            </div>
                          </SelectItem>
                          <SelectItem
                            value="admin"
                            className="cursor-pointer py-2.5 pr-3 leading-snug focus:bg-cyan-50 focus:text-slate-900 dark:focus:bg-cyan-900/25 dark:focus:text-slate-50"
                          >
                            <div className="flex flex-col gap-0.5">
                              <div className="flex items-center gap-2">
                                <Shield className="h-4 w-4 text-cyan-500" />
                                <span className="font-medium text-slate-900 dark:text-slate-50">Administrator</span>
                              </div>
                              <span className="text-xs text-slate-600 dark:text-slate-300">
                                Full system access
                              </span>
                            </div>
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  {regError && (
                    <div className="p-4 bg-red-50 border border-red-200 text-red-600 rounded-xl flex items-center gap-3 animate-pulse dark:bg-red-900/20 dark:border-red-800 dark:text-red-400">
                      <AlertTriangle className="w-5 h-5" />
                      <span className="font-medium">{regError}</span>
                    </div>
                  )}

                  {regSuccess && (
                    <div className="p-4 bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 text-green-700 rounded-xl flex items-center gap-3 animate-fade-in dark:from-green-900/20 dark:to-emerald-900/20 dark:border-green-800 dark:text-green-400">
                      <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center dark:bg-green-800">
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
                      className="h-11 px-8 bg-gradient-to-r from-cyan-500 to-teal-500 hover:from-cyan-600 hover:to-teal-600 text-white font-semibold shadow-lg hover:shadow-xl transition-all"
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
                      className="h-11 px-6 border-slate-200 hover:bg-slate-50 dark:border-slate-600 dark:hover:bg-slate-700 dark:text-slate-300"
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

      {/* DEBUG: Test overlay - Removed */}

      {/* View User Dialog */}
      <AdminDialog
        open={isViewDialogOpen}
        onOpenChange={handleViewDialogChange}
        title="User Details"
        description="View detailed information about this user account"
      >
        {selectedUser ? (
          <div className="space-y-6 pt-2">
            {/* Primary identity row */}
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 rounded-xl border border-slate-200/70 bg-slate-50/60 px-4 py-3 dark:border-slate-700 dark:bg-slate-900/60">
              <div>
                <p className="text-xs font-semibold tracking-wide text-slate-500 dark:text-slate-400 uppercase">
                  Full name
                </p>
                <p className="text-lg font-semibold text-slate-900 dark:text-slate-50">
                  {capitalizeName(selectedUser.name)}
                </p>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                  {selectedUser.email}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 md:justify-end">
                <span
                  className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-medium ${
                    selectedUser.role === 'admin'
                      ? 'bg-slate-900 text-slate-100 dark:bg-slate-100 dark:text-slate-900'
                      : selectedUser.role === 'physician'
                      ? 'bg-emerald-600/10 text-emerald-700 border border-emerald-500/40 dark:bg-emerald-500/10 dark:text-emerald-300'
                      : 'bg-blue-600/10 text-blue-700 border border-blue-500/40 dark:bg-blue-500/10 dark:text-blue-300'
                  }`}
                >
                  {selectedUser.role?.charAt(0).toUpperCase() + selectedUser.role?.slice(1)}
                </span>
                <span
                  className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-medium ${
                    selectedUser.is_active
                      ? 'bg-green-600/10 text-green-700 border border-green-500/40 dark:bg-green-500/10 dark:text-green-300'
                      : 'bg-red-600/10 text-red-700 border border-red-500/40 dark:bg-red-500/10 dark:text-red-300'
                  }`}
                >
                  {selectedUser.is_active ? 'Active' : 'Inactive'}
                </span>
              </div>
            </div>

            {/* Meta information grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-dashed border-slate-200 dark:border-slate-700">
              <div className="space-y-1">
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">
                  User ID
                </p>
                <p className="rounded-md bg-slate-100 px-3 py-1 font-mono text-xs text-slate-800 dark:bg-slate-900 dark:text-slate-200">
                  {selectedUser._id}
                </p>
              </div>
              <div className="space-y-1">
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">
                  Joined
                </p>
                <p className="text-sm font-medium text-slate-800 dark:text-slate-100">
                  {new Date(selectedUser.created_at).toLocaleDateString()}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Account age helps you understand how long this user has been active on the
                  platform.
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div className="py-4">
            <p className="text-slate-600 dark:text-slate-400">No user selected</p>
          </div>
        )}
      </AdminDialog>

      {/* Edit User Dialog */}
      <AdminDialog
        open={isEditDialogOpen}
        onOpenChange={handleEditDialogChange}
        title="Edit User"
        description="Update user information. Changes will be saved immediately."
      >
        {selectedUser ? (
          <div className="space-y-6">
            {/* Context banner */}
            <div className="rounded-xl border border-slate-200/70 bg-slate-50/60 px-4 py-3 dark:border-slate-700 dark:bg-slate-900/60">
              <p className="text-xs font-semibold tracking-wide text-slate-500 dark:text-slate-400 uppercase">
                Editing
              </p>
              <p className="text-sm font-semibold text-slate-900 dark:text-slate-50">
                {capitalizeName(selectedUser.name)} <span className="text-slate-500 dark:text-slate-400 font-normal">•</span>{' '}
                <span className="text-slate-600 dark:text-slate-300 font-medium">{selectedUser.email}</span>
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                <span className="inline-flex items-center rounded-full px-3 py-1 text-xs font-medium border border-slate-300/60 text-slate-700 dark:border-slate-600 dark:text-slate-200">
                  Current role: {selectedUser.role}
                </span>
                <span
                  className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-medium ${
                    selectedUser.is_active
                      ? 'bg-green-600/10 text-green-700 border border-green-500/40 dark:bg-green-500/10 dark:text-green-300'
                      : 'bg-red-600/10 text-red-700 border border-red-500/40 dark:bg-red-500/10 dark:text-red-300'
                  }`}
                >
                  {selectedUser.is_active ? 'Active' : 'Inactive'}
                </span>
              </div>
            </div>

            {/* Inline feedback */}
            {editError && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-900/20 dark:text-red-300">
                {editError}
              </div>
            )}
            {editSuccess && (
              <div className="rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700 dark:border-green-900/50 dark:bg-green-900/20 dark:text-green-300">
                {editSuccess}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="space-y-2">
              <Label htmlFor="editName" className="dark:text-slate-300">Full Name</Label>
              <Input
                id="editName"
                type="text"
                value={editFormData.name}
                onChange={(e) => setEditFormData({ ...editFormData, name: e.target.value })}
                className="dark:bg-slate-800 dark:border-slate-600 dark:text-slate-100"
                disabled={editSaving}
              />
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Use the legal name that should appear in records.
              </p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="editEmail" className="dark:text-slate-300">Email</Label>
              <Input
                id="editEmail"
                type="email"
                value={editFormData.email}
                onChange={(e) => setEditFormData({ ...editFormData, email: e.target.value })}
                className="dark:bg-slate-800 dark:border-slate-600 dark:text-slate-100"
                disabled={editSaving}
              />
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Changing email affects login and notifications.
              </p>
            </div>
            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="editRole" className="dark:text-slate-300">Role</Label>
              <Select 
                value={editFormData.role}
                onValueChange={(value: string) => setEditFormData({ ...editFormData, role: value })}
                disabled={editSaving}
              >
                <SelectTrigger className="dark:bg-slate-800 dark:border-slate-600 dark:text-slate-100">
                  <SelectValue placeholder="Select role" />
                </SelectTrigger>
                <SelectContent className="bg-white border-slate-200 shadow-xl dark:bg-slate-900 dark:border-slate-700">
                  <SelectItem 
                    value="patient" 
                    className="cursor-pointer py-2.5 pr-3 leading-snug focus:bg-blue-50 focus:text-slate-900 dark:focus:bg-blue-900/25 dark:focus:text-slate-50"
                  >
                    <div className="flex flex-col gap-0.5">
                      <div className="flex items-center gap-2">
                        <span className="h-2 w-2 rounded-full bg-blue-500" />
                        <span className="font-medium text-slate-900 dark:text-slate-50">Patient</span>
                      </div>
                      <span className="text-xs text-slate-600 dark:text-slate-300">
                        Access to patient dashboard
                      </span>
                    </div>
                  </SelectItem>
                  <SelectItem
                    value="doctor"
                    className="cursor-pointer py-2.5 pr-3 leading-snug focus:bg-cyan-50 focus:text-slate-900 dark:focus:bg-cyan-900/25 dark:focus:text-slate-50"
                  >
                    <div className="flex flex-col gap-0.5">
                      <div className="flex items-center gap-2">
                        <span className="h-2 w-2 rounded-full bg-cyan-500" />
                        <span className="font-medium text-slate-900 dark:text-slate-50">Doctor</span>
                      </div>
                      <span className="text-xs text-slate-600 dark:text-slate-300">
                        Performs diagnosis and forwards reports to physicians
                      </span>
                    </div>
                  </SelectItem>
                  <SelectItem 
                    value="physician" 
                    className="cursor-pointer py-2.5 pr-3 leading-snug focus:bg-emerald-50 focus:text-slate-900 dark:focus:bg-emerald-900/25 dark:focus:text-slate-50"
                  >
                    <div className="flex flex-col gap-0.5">
                      <div className="flex items-center gap-2">
                        <span className="h-2 w-2 rounded-full bg-emerald-500" />
                        <span className="font-medium text-slate-900 dark:text-slate-50">Physician</span>
                      </div>
                      <span className="text-xs text-slate-600 dark:text-slate-300">
                        Access to physician dashboard
                      </span>
                    </div>
                  </SelectItem>
                  <SelectItem 
                    value="admin" 
                    className="cursor-pointer py-2.5 pr-3 leading-snug focus:bg-slate-100 focus:text-slate-900 dark:focus:bg-slate-800 dark:focus:text-slate-50"
                  >
                    <div className="flex flex-col gap-0.5">
                      <div className="flex items-center gap-2">
                        <span className="h-2 w-2 rounded-full bg-slate-500" />
                        <span className="font-medium text-slate-900 dark:text-slate-50">Admin</span>
                      </div>
                      <span className="text-xs text-slate-600 dark:text-slate-300">
                        Full system access
                      </span>
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Role controls which dashboard and permissions the user has.
              </p>
            </div>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-slate-200 dark:border-slate-700">
              <Button 
                type="button"
                variant="outline" 
                onClick={() => handleEditDialogChange(false)}
                className="border-slate-300 hover:bg-slate-100 text-slate-800 dark:border-slate-500 dark:bg-slate-700 dark:hover:bg-slate-600 dark:text-slate-50"
                disabled={editSaving}
              >
                Cancel
              </Button>
              <Button 
                type="button"
                onClick={handleSaveUser}
                disabled={editSaving}
                className="bg-slate-800 hover:bg-slate-700 text-white dark:bg-slate-600 dark:hover:bg-slate-500 disabled:opacity-60"
              >
                {editSaving ? 'Saving…' : 'Save Changes'}
              </Button>
            </div>
          </div>
        ) : (
          <div className="py-4">
            <p className="text-slate-600 dark:text-slate-400">No user selected</p>
          </div>
        )}
      </AdminDialog>
    </div>
  );
}
