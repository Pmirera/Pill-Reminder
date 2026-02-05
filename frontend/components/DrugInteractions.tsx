'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { AlertCircle, Shield } from 'lucide-react';

interface DrugInteractionsProps {
  medications: Array<{ name: string }>;
  refresh?: number;
}

export default function DrugInteractions({ medications, refresh }: DrugInteractionsProps) {
  const [interactions, setInteractions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchInteractions = async () => {
      try {
        const allInteractions: any[] = [];

        for (const med of medications) {
          const response = await fetch(`/api/drug-interactions?medication=${encodeURIComponent(med.name)}`);
          if (response.ok) {
            const data = await response.json();
            allInteractions.push(...data);
          }
        }

        setInteractions(allInteractions);
      } catch (error) {
        console.error('Failed to fetch interactions:', error);
      } finally {
        setLoading(false);
      }
    };

    if (medications.length > 0) {
      fetchInteractions();
    } else {
      setLoading(false);
    }
  }, [medications, refresh]);

  if (loading) {
    return (
      <Card className="border-2 border-yellow-300/40">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-yellow-600" />
            Drug Interactions
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2 animate-pulse">
            <div className="h-4 bg-muted rounded w-3/4"></div>
            <div className="h-4 bg-muted rounded w-1/2"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-2 border-yellow-300/40">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Shield className="w-5 h-5 text-yellow-600" />
          Drug Interactions
        </CardTitle>
        <CardDescription>Check for potential medication interactions</CardDescription>
      </CardHeader>
      <CardContent>
        {interactions.length > 0 ? (
          <div className="space-y-3">
            {interactions.map((interaction, idx) => (
              <div key={idx} className="p-4 bg-yellow-50 border-l-4 border-yellow-500 rounded">
                <div className="flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <p className="font-semibold text-yellow-900">{interaction.medication}</p>
                    <p className="text-sm text-yellow-800 mt-1">{interaction.description}</p>
                    <span className={`inline-block mt-2 text-xs px-2 py-1 rounded font-semibold ${interaction.severity === 'high' ? 'bg-red-200 text-red-800' : 'bg-yellow-200 text-yellow-800'}`}>
                      {interaction.severity?.toUpperCase() || 'MODERATE'}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8 text-muted-foreground">
            <p>No known interactions detected with your current medications.</p>
            <p className="text-xs mt-2">Always consult your doctor before starting new medications.</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
