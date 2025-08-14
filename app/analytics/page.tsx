'use client';

import { useState, useEffect } from 'react';
import { TrendingUp, Calendar, Brain, Target, Clock, Award } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';

interface AnalyticsData {
  taskCompletion: {
    total: number;
    completed: number;
    inProgress: number;
    pending: number;
  };
  priorityDistribution: {
    high: number;
    medium: number;
    low: number;
  };
  categoryStats: {
    name: string;
    count: number;
    completed: number;
  }[];
  weeklyProgress: {
    day: string;
    completed: number;
    created: number;
  }[];
  aiInsights: {
    suggestion: string;
    impact: string;
    type: 'productivity' | 'time-management' | 'prioritization';
  }[];
}

export default function AnalyticsPage() {
  const [analyticsData, setAnalyticsData] = useState<AnalyticsData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Mock analytics data
    setTimeout(() => {
      const mockData: AnalyticsData = {
        taskCompletion: {
          total: 24,
          completed: 18,
          inProgress: 4,
          pending: 2
        },
        priorityDistribution: {
          high: 6,
          medium: 12,
          low: 6
        },
        categoryStats: [
          { name: 'Work', count: 15, completed: 12 },
          { name: 'Personal', count: 8, completed: 5 },
          { name: 'Finance', count: 5, completed: 4 },
          { name: 'Health', count: 3, completed: 2 }
        ],
        weeklyProgress: [
          { day: 'Mon', completed: 3, created: 2 },
          { day: 'Tue', completed: 4, created: 3 },
          { day: 'Wed', completed: 2, created: 4 },
          { day: 'Thu', completed: 5, created: 2 },
          { day: 'Fri', completed: 3, created: 3 },
          { day: 'Sat', completed: 1, created: 1 },
          { day: 'Sun', completed: 0, created: 2 }
        ],
        aiInsights: [
          {
            suggestion: 'You complete 80% more tasks on Tuesday and Thursday. Consider scheduling important work on these days.',
            impact: 'High',
            type: 'productivity'
          },
          {
            suggestion: 'Your work category has the highest completion rate (80%). Consider applying similar strategies to personal tasks.',
            impact: 'Medium',
            type: 'prioritization'
          },
          {
            suggestion: 'Tasks with AI-suggested deadlines are completed 40% faster. Enable AI deadline suggestions for better time management.',
            impact: 'High',
            type: 'time-management'
          }
        ]
      };

      setAnalyticsData(mockData);
      setIsLoading(false);
    }, 1000);
  }, []);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <TrendingUp className="h-12 w-12 text-blue-600 animate-pulse mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900">Loading analytics...</h2>
          <p className="text-gray-600">Analyzing your productivity patterns</p>
        </div>
      </div>
    );
  }

  if (!analyticsData) return null;

  const completionRate = Math.round((analyticsData.taskCompletion.completed / analyticsData.taskCompletion.total) * 100);

  const getInsightIcon = (type: string) => {
    switch (type) {
      case 'productivity': return <TrendingUp className="h-4 w-4" />;
      case 'time-management': return <Clock className="h-4 w-4" />;
      case 'prioritization': return <Target className="h-4 w-4" />;
      default: return <Brain className="h-4 w-4" />;
    }
  };

  const getInsightColor = (impact: string) => {
    switch (impact) {
      case 'High': return 'bg-red-50 text-red-700 border-red-200';
      case 'Medium': return 'bg-yellow-50 text-yellow-700 border-yellow-200';
      case 'Low': return 'bg-green-50 text-green-700 border-green-200';
      default: return 'bg-gray-50 text-gray-700 border-gray-200';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <TrendingUp className="h-8 w-8 text-blue-600 mr-3" />
              <h1 className="text-xl font-bold text-gray-900">Analytics Dashboard</h1>
            </div>
            <nav className="flex space-x-4">
              <Link href="/" className="text-gray-600 hover:text-gray-900 px-3 py-2 rounded-md text-sm font-medium">
                Dashboard
              </Link>
              <Link href="/context" className="text-gray-600 hover:text-gray-900 px-3 py-2 rounded-md text-sm font-medium">
                Context Input
              </Link>
            </nav>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Overview Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Completion Rate</CardTitle>
              <Award className="h-4 w-4 text-green-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{completionRate}%</div>
              <Progress value={completionRate} className="mt-2" />
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Tasks</CardTitle>
              <Calendar className="h-4 w-4 text-blue-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{analyticsData.taskCompletion.total}</div>
              <p className="text-xs text-muted-foreground">
                {analyticsData.taskCompletion.completed} completed
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">In Progress</CardTitle>
              <Clock className="h-4 w-4 text-yellow-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{analyticsData.taskCompletion.inProgress}</div>
              <p className="text-xs text-muted-foreground">
                {analyticsData.taskCompletion.pending} pending
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">High Priority</CardTitle>
              <Target className="h-4 w-4 text-red-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{analyticsData.priorityDistribution.high}</div>
              <p className="text-xs text-muted-foreground">
                {analyticsData.priorityDistribution.medium} medium, {analyticsData.priorityDistribution.low} low
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Category Performance */}
          <Card>
            <CardHeader>
              <CardTitle>Category Performance</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {analyticsData.categoryStats.map((category) => {
                const completionRate = Math.round((category.completed / category.count) * 100);
                return (
                  <div key={category.name} className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-medium">{category.name}</span>
                      <span className="text-sm text-gray-500">
                        {category.completed}/{category.count} ({completionRate}%)
                      </span>
                    </div>
                    <Progress value={completionRate} />
                  </div>
                );
              })}
            </CardContent>
          </Card>

          {/* Weekly Progress */}
          <Card>
            <CardHeader>
              <CardTitle>Weekly Progress</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {analyticsData.weeklyProgress.map((day) => (
                  <div key={day.day} className="flex items-center justify-between">
                    <span className="text-sm font-medium w-12">{day.day}</span>
                    <div className="flex-1 mx-4">
                      <div className="flex justify-between text-xs text-gray-500 mb-1">
                        <span>Completed: {day.completed}</span>
                        <span>Created: {day.created}</span>
                      </div>
                      <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-green-500 rounded-full"
                          style={{ width: `${Math.min((day.completed / Math.max(day.created, 1)) * 100, 100)}%` }}
                        />
                      </div>
                    </div>
                    <span className="text-sm text-gray-500 w-8 text-right">
                      {day.completed > 0 ? Math.round((day.completed / Math.max(day.created, 1)) * 100) : 0}%
                    </span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* AI Insights */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Brain className="h-5 w-5 text-blue-600" />
              AI Insights & Recommendations
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {analyticsData.aiInsights.map((insight, index) => (
              <div key={index} className="p-4 rounded-lg border bg-white">
                <div className="flex items-start gap-3">
                  <div className="mt-1">
                    {getInsightIcon(insight.type)}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm text-gray-900 mb-2">{insight.suggestion}</p>
                    <div className="flex items-center gap-2">
                      <Badge className={getInsightColor(insight.impact)}>
                        {insight.impact} Impact
                      </Badge>
                      <Badge variant="outline">
                        {insight.type.replace('-', ' ').toUpperCase()}
                      </Badge>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Priority Distribution */}
        <div className="mt-8">
          <Card>
            <CardHeader>
              <CardTitle>Priority Distribution</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-3 gap-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-red-600">{analyticsData.priorityDistribution.high}</div>
                  <p className="text-sm text-gray-600">High Priority</p>
                  <div className="mt-2 h-2 bg-red-100 rounded-full">
                    <div 
                      className="h-full bg-red-500 rounded-full"
                      style={{ 
                        width: `${(analyticsData.priorityDistribution.high / analyticsData.taskCompletion.total) * 100}%` 
                      }}
                    />
                  </div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-yellow-600">{analyticsData.priorityDistribution.medium}</div>
                  <p className="text-sm text-gray-600">Medium Priority</p>
                  <div className="mt-2 h-2 bg-yellow-100 rounded-full">
                    <div 
                      className="h-full bg-yellow-500 rounded-full"
                      style={{ 
                        width: `${(analyticsData.priorityDistribution.medium / analyticsData.taskCompletion.total) * 100}%` 
                      }}
                    />
                  </div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-600">{analyticsData.priorityDistribution.low}</div>
                  <p className="text-sm text-gray-600">Low Priority</p>
                  <div className="mt-2 h-2 bg-green-100 rounded-full">
                    <div 
                      className="h-full bg-green-500 rounded-full"
                      style={{ 
                        width: `${(analyticsData.priorityDistribution.low / analyticsData.taskCompletion.total) * 100}%` 
                      }}
                    />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}