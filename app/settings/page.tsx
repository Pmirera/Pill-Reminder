'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import DashboardHeader from '@/components/DashboardHeader';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { ArrowLeft, Bell, Lock, User } from 'lucide-react';
import Link from 'next/link';

export default function SettingsPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [emailReminders, setEmailReminders] = useState(false);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const response = await fetch('/api/insights');
        if (response.status === 401) {
          router.push('/login');
        } else {
          setUser({ name: 'User', email: 'user@example.com' });
        }
      } catch (error) {
        router.push('/login');
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, [router]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <div className="w-16 h-16 mx-auto mb-4 bg-gradient-to-br from-primary to-secondary rounded-full flex items-center justify-center">
            <span className="text-3xl animate-bounce">⚙️</span>
          </div>
          <p className="text-lg font-semibold text-foreground">Loading settings...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <DashboardHeader userName={user?.name} />

      <main className="container mx-auto px-4 py-8">
        {/* Back Button */}
        <div className="mb-8">
          <Link href="/dashboard">
            <Button variant="outline" className="border-2 border-primary/20 bg-transparent">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Dashboard
            </Button>
          </Link>
        </div>

        <h1 className="text-4xl font-bold text-foreground mb-8">Settings</h1>

        {/* Account Settings */}
        <Card className="border-2 border-primary/20 mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="w-5 h-5 text-primary" />
              Account
            </CardTitle>
            <CardDescription>Manage your account information</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-semibold">Full Name</label>
              <Input value={user?.name || ''} disabled className="border-2 border-primary/20 bg-muted" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold">Email</label>
              <Input value={user?.email || ''} disabled className="border-2 border-primary/20 bg-muted" />
            </div>
            <Button className="bg-gradient-to-r from-primary to-secondary text-white">Update Profile</Button>
          </CardContent>
        </Card>

        {/* Notification Settings */}
        <Card className="border-2 border-secondary/20 mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bell className="w-5 h-5 text-secondary" />
              Notifications
            </CardTitle>
            <CardDescription>Control how you receive reminders and alerts</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-secondary/10 rounded-lg border border-secondary/20">
              <div>
                <p className="font-semibold">Push Notifications</p>
                <p className="text-sm text-muted-foreground">Receive medication reminders on your device</p>
              </div>
              <input
                type="checkbox"
                checked={notificationsEnabled}
                onChange={(e) => setNotificationsEnabled(e.target.checked)}
                className="w-5 h-5 cursor-pointer"
              />
            </div>

            <div className="flex items-center justify-between p-4 bg-accent/10 rounded-lg border border-accent/20">
              <div>
                <p className="font-semibold">Email Reminders</p>
                <p className="text-sm text-muted-foreground">Get daily medication summaries via email</p>
              </div>
              <input
                type="checkbox"
                checked={emailReminders}
                onChange={(e) => setEmailReminders(e.target.checked)}
                className="w-5 h-5 cursor-pointer"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold">Quiet Hours (Optional)</label>
              <div className="flex gap-4">
                <div className="flex-1">
                  <label className="text-xs text-muted-foreground">From</label>
                  <Input type="time" defaultValue="22:00" className="border-2 border-secondary/20" />
                </div>
                <div className="flex-1">
                  <label className="text-xs text-muted-foreground">To</label>
                  <Input type="time" defaultValue="08:00" className="border-2 border-secondary/20" />
                </div>
              </div>
            </div>

            <Button className="bg-gradient-to-r from-secondary to-blue-500 text-white w-full">Save Notification Preferences</Button>
          </CardContent>
        </Card>

        {/* Privacy & Security */}
        <Card className="border-2 border-destructive/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Lock className="w-5 h-5 text-destructive" />
              Security
            </CardTitle>
            <CardDescription>Manage your password and data privacy</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="p-4 bg-destructive/10 rounded-lg border border-destructive/20">
              <p className="font-semibold mb-2">Change Password</p>
              <p className="text-sm text-muted-foreground mb-4">Update your password regularly to keep your account secure</p>
              <Button variant="outline" className="border-destructive text-destructive hover:bg-destructive/10 bg-transparent">
                Change Password
              </Button>
            </div>

            <div className="p-4 bg-muted rounded-lg border border-muted-foreground/20">
              <p className="font-semibold mb-2">Data & Privacy</p>
              <p className="text-sm text-muted-foreground">Your health data is encrypted and stored securely. You can request a data export at any time.</p>
              <div className="flex gap-2 mt-4">
                <Button variant="outline">Export Data</Button>
                <Button variant="outline" className="text-destructive border-destructive hover:bg-destructive/10 bg-transparent">
                  Delete Account
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
