'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { CheckCircle2, Circle, Pill } from 'lucide-react';

interface Medication {
  id: string;
  name: string;
  dosage: string;
  frequency: string;
  notes?: string;
  created_at: string;
}

interface MedicationsListProps {
  refresh?: boolean;
}

export default function MedicationsList({ refresh }: MedicationsListProps) {
  const [medications, setMedications] = useState<Medication[]>([]);
  const [loading, setLoading] = useState(true);
  const [recording, setRecording] = useState<string | null>(null);

  useEffect(() => {
    const fetchMedications = async () => {
      try {
        const response = await fetch('/api/medications');
        if (response.ok) {
          const data = await response.json();
          setMedications(data);
        }
      } catch (error) {
        console.error('Failed to fetch medications:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchMedications();
  }, [refresh]);

  const handleRecordCompliance = async (medicationId: string, taken: boolean) => {
    setRecording(medicationId);
    try {
      const response = await fetch('/api/compliance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          medicationId,
          taken,
          time: new Date().toISOString(),
        }),
      });

      if (response.ok) {
        // Show success feedback
        console.log('[v0] Compliance recorded successfully');
      }
    } catch (error) {
      console.error('Failed to record compliance:', error);
    } finally {
      setRecording(null);
    }
  };

  if (loading) {
    return (
      <Card className="border-2 border-primary/20">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-slate-800 dark:text-slate-100">
            <Pill className="w-5 h-5 text-primary" />
            My Medications
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3 animate-pulse">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-16 bg-muted rounded"></div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  if (medications.length === 0) {
    return (
      <Card className="border-2 border-primary/20">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-slate-800 dark:text-slate-100">
            <Pill className="w-5 h-5 text-primary" />
            My Medications
          </CardTitle>
          <CardDescription className="text-slate-600 dark:text-slate-400">No medications added yet</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground dark:text-slate-400">Add medications to start tracking your medication regimen.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-2 border-primary/20">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-slate-800 dark:text-slate-100">
          <Pill className="w-5 h-5 text-primary" />
          My Medications
        </CardTitle>
        <CardDescription className="text-slate-600 dark:text-slate-400">{medications.length} active medication(s)</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {medications.map((med) => (
            <div key={med.id} className="p-4 border-2 border-primary/10 rounded-lg hover:border-primary/30 transition-colors">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <h4 className="font-bold text-lg text-primary dark:text-primary">{med.name}</h4>
                  <div className="mt-1 space-y-1">
                    <p className="text-sm text-muted-foreground dark:text-slate-400">
                      <span className="font-semibold">Dosage:</span> {med.dosage}
                    </p>
                    <p className="text-sm text-muted-foreground dark:text-slate-400">
                      <span className="font-semibold">Frequency:</span> {med.frequency}
                    </p>
                    {med.notes && (
                      <p className="text-sm text-muted-foreground dark:text-slate-400">
                        <span className="font-semibold">Notes:</span> {med.notes}
                      </p>
                    )}
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button
                    onClick={() => handleRecordCompliance(med.id, true)}
                    disabled={recording === med.id}
                    className="bg-green-500 hover:bg-green-600 text-white dark:bg-green-600 dark:hover:bg-green-700 flex items-center gap-2"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    Taken
                  </Button>
                  <Button
                    onClick={() => handleRecordCompliance(med.id, false)}
                    disabled={recording === med.id}
                    variant="outline"
                    className="border-2 border-red-500 text-red-500 hover:bg-red-50 dark:hover:bg-red-950 dark:border-red-400 dark:text-red-400"
                  >
                    <Circle className="w-4 h-4" />
                    Skipped
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
