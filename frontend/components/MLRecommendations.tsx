'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/frontend/components/ui/card';
import { Button } from '@/frontend/components/ui/button';
import { Badge } from '@/frontend/components/ui/badge';
import { Progress } from '@/frontend/components/ui/progress';
import { 
  Loader2, 
  Clock, 
  TrendingUp, 
  AlertTriangle, 
  CheckCircle, 
  Info,
  Activity,
  Moon,
  Sun,
  Zap,
  Brain
} from 'lucide-react';

interface TimingRecommendation {
  medicationId: string;
  medicationName: string;
  currentSchedule: string;
  suggestedSchedule: string;
  confidence: number;
  reasoning: string;
}

interface LifestyleRecommendation {
  category: 'sleep' | 'activity' | 'nutrition' | 'stress' | 'general';
  priority: 'high' | 'medium' | 'low';
  title: string;
  description: string;
  actionableTip: string;
  expectedImpact: string;
}

interface RiskResult {
  overallScore: number;
  riskLevel: 'low' | 'medium' | 'high';
  factors: Array<{
    factor: string;
    score: number;
    trend: string;
  }>;
  trend: string;
}

interface MLInsight {
  type: 'success' | 'warning' | 'info';
  title: string;
  message: string;
}

interface Recommendations {
  userId: string;
  generatedAt: string;
  timingRecommendations: TimingRecommendation[];
  lifestyleRecommendations: LifestyleRecommendation[];
  riskResult: RiskResult;
  mlInsights: MLInsight[];
}

interface MLRecommendationsProps {
  userId: string;
}

const categoryIcons = {
  sleep: Moon,
  activity: Sun,
  nutrition: Activity,
  stress: Zap,
  general: Brain,
};

const priorityColors = {
  high: 'bg-red-100 text-red-800',
  medium: 'bg-yellow-100 text-yellow-800',
  low: 'bg-green-100 text-green-800',
};

const riskColors = {
  low: 'text-green-600',
  medium: 'text-yellow-600',
  high: 'text-red-600',
};

export default function MLRecommendations({ userId }: MLRecommendationsProps) {
  const [recommendations, setRecommendations] = useState<Recommendations | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'overview' | 'timing' | 'lifestyle'>('overview');

  useEffect(() => {
    const fetchRecommendations = async () => {
      try {
        const response = await fetch('/api/ml/recommendations', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ userId }),
        });

        const data = await response.json();

        if (data.success) {
          setRecommendations(data.recommendations);
        } else {
          setError(data.error || 'Failed to fetch recommendations');
        }
      } catch (err) {
        setError('Failed to connect to recommendation service');
      } finally {
        setLoading(false);
      }
    };

    if (userId) {
      fetchRecommendations();
    }
  }, [userId]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <span className="ml-2 text-muted-foreground">Analyzing your health data...</span>
      </div>
    );
  }

  if (error) {
    return (
      <Card className="border-destructive">
        <CardContent className="pt-6">
          <div className="text-center">
            <AlertTriangle className="h-8 w-8 mx-auto text-destructive mb-2" />
            <p className="text-destructive">{error}</p>
            <Button variant="outline" className="mt-4" onClick={() => window.location.reload()}>
              Try Again
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!recommendations) {
    return null;
  }

  return (
    <div className="space-y-6">
      {/* Tab Navigation */}
      <div className="flex gap-2 border-b pb-2">
        <Button
          variant={activeTab === 'overview' ? 'default' : 'ghost'}
          size="sm"
          onClick={() => setActiveTab('overview')}
        >
          Overview
        </Button>
        <Button
          variant={activeTab === 'timing' ? 'default' : 'ghost'}
          size="sm"
          onClick={() => setActiveTab('timing')}
        >
          <Clock className="h-4 w-4 mr-1" />
          Timing
        </Button>
        <Button
          variant={activeTab === 'lifestyle' ? 'default' : 'ghost'}
          size="sm"
          onClick={() => setActiveTab('lifestyle')}
        >
          <TrendingUp className="h-4 w-4 mr-1" />
          Lifestyle
        </Button>
      </div>

      {/* Overview Tab */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* Insights */}
          {recommendations.mlInsights.length > 0 && (
            <div className="space-y-2">
              {recommendations.mlInsights.map((insight, index) => (
                <div
                  key={index}
                  className={`p-4 rounded-lg flex items-start gap-3 ${
                    insight.type === 'success'
                      ? 'bg-green-50 border border-green-200'
                      : insight.type === 'warning'
                      ? 'bg-red-50 border border-red-200'
                      : 'bg-blue-50 border border-blue-200'
                  }`}
                >
                  {insight.type === 'success' && <CheckCircle className="h-5 w-5 text-green-600" />}
                  {insight.type === 'warning' && <AlertTriangle className="h-5 w-5 text-red-600" />}
                  {insight.type === 'info' && <Info className="h-5 w-5 text-blue-600" />}
                  <div>
                    <p className="font-medium">{insight.title}</p>
                    <p className="text-sm text-muted-foreground">{insight.message}</p>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Risk Score */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="h-5 w-5" />
                Health Risk Assessment
              </CardTitle>
              <CardDescription>ML-powered analysis of your health status</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-6 mb-6">
                <div className="text-center">
                  <div className={`text-4xl font-bold ${riskColors[recommendations.riskResult.riskLevel]}`}>
                    {recommendations.riskResult.overallScore}
                  </div>
                  <div className="text-sm text-muted-foreground">Overall Score</div>
                </div>
                <div className="flex-1">
                  <div className="flex justify-between mb-2">
                    <span className="text-sm font-medium">Risk Level</span>
                    <Badge className={priorityColors[recommendations.riskResult.riskLevel === 'low' ? 'low' : recommendations.riskResult.riskLevel === 'medium' ? 'medium' : 'high']}>
                      {recommendations.riskResult.riskLevel.toUpperCase()}
                    </Badge>
                  </div>
                  <Progress value={recommendations.riskResult.overallScore} className="h-2" />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                {recommendations.riskResult.factors.map((factor, index) => (
                  <div key={index} className="p-3 bg-muted rounded-lg">
                    <div className="text-sm text-muted-foreground">{factor.factor}</div>
                    <div className="flex items-center gap-2">
                      <span className="text-xl font-bold">{Math.round(factor.score)}</span>
                      {factor.trend === 'improving' && <TrendingUp className="h-4 w-4 text-green-600" />}
                      {factor.trend === 'declining' && <TrendingUp className="h-4 w-4 text-red-600 rotate-180" />}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Timing Tab */}
      {activeTab === 'timing' && (
        <div className="space-y-4">
          <h3 className="text-lg font-semibold">Medication Timing Optimizer</h3>
          {recommendations.timingRecommendations.length === 0 ? (
            <Card>
              <CardContent className="pt-6">
                <p className="text-center text-muted-foreground">
                  No timing data available yet. Keep tracking your medications to get personalized timing recommendations.
                </p>
              </CardContent>
            </Card>
          ) : (
            recommendations.timingRecommendations.map((timing, index) => (
              <Card key={index}>
                <CardHeader>
                  <CardTitle className="text-lg">{timing.medicationName}</CardTitle>
                  <CardDescription>ML Analysis Confidence: {timing.confidence}%</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between mb-4">
                    <div className="text-center">
                      <div className="text-sm text-muted-foreground">Current</div>
                      <div className="text-2xl font-bold">{timing.currentSchedule}</div>
                    </div>
                    <div className="flex-1 mx-4">
                      <div className="border-t-2 border-dashed border-muted-foreground/30 relative">
                        <TrendingUp className="h-5 w-5 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-background" />
                      </div>
                    </div>
                    <div className="text-center">
                      <div className="text-sm text-muted-foreground">Suggested</div>
                      <div className="text-2xl font-bold text-primary">{timing.suggestedSchedule}</div>
                    </div>
                  </div>
                  <div className="p-3 bg-muted rounded-lg">
                    <p className="text-sm">{timing.reasoning}</p>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      )}

      {/* Lifestyle Tab */}
      {activeTab === 'lifestyle' && (
        <div className="space-y-4">
          <h3 className="text-lg font-semibold">Personalized Lifestyle Recommendations</h3>
          {recommendations.lifestyleRecommendations.length === 0 ? (
            <Card>
              <CardContent className="pt-6">
                <p className="text-center text-muted-foreground">
                  No lifestyle recommendations yet. Keep tracking your health metrics and symptoms.
                </p>
              </CardContent>
            </Card>
          ) : (
            recommendations.lifestyleRecommendations.map((rec, index) => {
              const Icon = categoryIcons[rec.category] || Brain;
              return (
                <Card key={index}>
                  <CardContent className="pt-6">
                    <div className="flex items-start gap-4">
                      <div className={`p-2 rounded-lg ${
                        rec.category === 'sleep' ? 'bg-indigo-100 text-indigo-600' :
                        rec.category === 'activity' ? 'bg-orange-100 text-orange-600' :
                        rec.category === 'stress' ? 'bg-purple-100 text-purple-600' :
                        'bg-gray-100 text-gray-600'
                      }`}>
                        <Icon className="h-5 w-5" />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-2">
                          <h4 className="font-semibold">{rec.title}</h4>
                          <Badge className={priorityColors[rec.priority]}>
                            {rec.priority.toUpperCase()}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground mb-3">{rec.description}</p>
                        <div className="p-3 bg-primary/5 rounded-lg mb-2">
                          <p className="text-sm font-medium">💡 {rec.actionableTip}</p>
                        </div>
                        <p className="text-xs text-muted-foreground">Expected Impact: {rec.expectedImpact}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}
