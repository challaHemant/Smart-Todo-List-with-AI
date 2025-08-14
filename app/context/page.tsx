'use client';

import { useState, useEffect } from 'react';
import { MessageSquare, Mail, FileText, Brain, Calendar, Upload, Trash2, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { toast } from 'sonner';
import Link from 'next/link';

interface ContextEntry {
  id: string;
  content: string;
  source_type: 'whatsapp' | 'email' | 'notes' | 'calendar';
  timestamp: string;
  processed_insights?: string[];
  ai_analysis?: {
    sentiment: string;
    keywords: string[];
    urgency_level: number;
    suggested_tasks: string[];
  };
}

interface AIRecommendation {
  task_title: string;
  suggested_deadline: string;
  priority_score: number;
  reasoning: string;
  category: string;
}

export default function ContextPage() {
  const [contextEntries, setContextEntries] = useState<ContextEntry[]>([]);
  const [newEntry, setNewEntry] = useState({
    content: '',
    source_type: 'notes' as const
  });
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [aiRecommendations, setAiRecommendations] = useState<AIRecommendation[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [sourceFilter, setSourceFilter] = useState<string>('all');
  const [filteredEntries, setFilteredEntries] = useState<ContextEntry[]>([]);
  const [showRecommendations, setShowRecommendations] = useState(false);

  // Mock data
  useEffect(() => {
    const mockEntries: ContextEntry[] = [
      {
        id: '1',
        content: 'Meeting with John about project timeline moved to Friday 3PM. Need to prepare slides and budget overview.',
        source_type: 'email',
        timestamp: '2025-01-10T14:30:00Z',
        processed_insights: ['Meeting rescheduled', 'Preparation needed', 'Budget discussion'],
        ai_analysis: {
          sentiment: 'neutral',
          keywords: ['meeting', 'timeline', 'slides', 'budget'],
          urgency_level: 70,
          suggested_tasks: ['Prepare presentation slides', 'Review budget overview']
        }
      },
      {
        id: '2',
        content: 'Mom texted: "Don\'t forget dinner Sunday at 6PM. Bring dessert!"',
        source_type: 'whatsapp',
        timestamp: '2025-01-09T10:15:00Z',
        processed_insights: ['Family commitment', 'Bring item'],
        ai_analysis: {
          sentiment: 'positive',
          keywords: ['dinner', 'Sunday', 'dessert'],
          urgency_level: 40,
          suggested_tasks: ['Buy dessert for Sunday dinner']
        }
      },
      {
        id: '3',
        content: 'Reminder: Annual health checkup appointment scheduled for next week. Insurance card expires this month.',
        source_type: 'notes',
        timestamp: '2025-01-08T09:00:00Z',
        processed_insights: ['Health appointment', 'Insurance renewal'],
        ai_analysis: {
          sentiment: 'neutral',
          keywords: ['health', 'checkup', 'insurance'],
          urgency_level: 60,
          suggested_tasks: ['Renew insurance card', 'Prepare for health checkup']
        }
      }
    ];

    setContextEntries(mockEntries);
    setFilteredEntries(mockEntries);
  }, []);

  // Filter entries
  useEffect(() => {
    let filtered = contextEntries.filter(entry => {
      const matchesSearch = entry.content.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesSource = sourceFilter === 'all' || entry.source_type === sourceFilter;
      return matchesSearch && matchesSource;
    });

    // Sort by timestamp descending
    filtered.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
    setFilteredEntries(filtered);
  }, [contextEntries, searchTerm, sourceFilter]);

  const getSourceIcon = (source: string) => {
    switch (source) {
      case 'whatsapp': return <MessageSquare className="h-4 w-4 text-green-600" />;
      case 'email': return <Mail className="h-4 w-4 text-blue-600" />;
      case 'notes': return <FileText className="h-4 w-4 text-gray-600" />;
      case 'calendar': return <Calendar className="h-4 w-4 text-purple-600" />;
      default: return <FileText className="h-4 w-4 text-gray-600" />;
    }
  };

  const getSourceColor = (source: string) => {
    switch (source) {
      case 'whatsapp': return 'bg-green-100 text-green-800 border-green-200';
      case 'email': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'notes': return 'bg-gray-100 text-gray-800 border-gray-200';
      case 'calendar': return 'bg-purple-100 text-purple-800 border-purple-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getUrgencyColor = (level: number) => {
    if (level >= 70) return 'bg-red-100 text-red-800';
    if (level >= 40) return 'bg-yellow-100 text-yellow-800';
    return 'bg-green-100 text-green-800';
  };

  const handleAddEntry = () => {
    if (!newEntry.content.trim()) {
      toast.error('Please enter some content');
      return;
    }

    const entry: ContextEntry = {
      id: Date.now().toString(),
      content: newEntry.content,
      source_type: newEntry.source_type,
      timestamp: new Date().toISOString(),
      processed_insights: ['Processing...'], // Mock processing
      ai_analysis: {
        sentiment: 'neutral',
        keywords: ['analyzing...'],
        urgency_level: 50,
        suggested_tasks: []
      }
    };

    setContextEntries(prev => [entry, ...prev]);
    setNewEntry({ content: '', source_type: 'notes' });
    toast.success('Context entry added successfully!');

    // Simulate AI processing
    setTimeout(() => {
      setContextEntries(prev => prev.map(e => 
        e.id === entry.id 
          ? {
              ...e,
              processed_insights: ['Content analyzed', 'Keywords extracted'],
              ai_analysis: {
                sentiment: 'neutral',
                keywords: entry.content.toLowerCase().split(' ').slice(0, 3),
                urgency_level: Math.floor(Math.random() * 100),
                suggested_tasks: [`Task related to: ${entry.content.split(' ').slice(0, 3).join(' ')}`]
              }
            }
          : e
      ));
    }, 2000);
  };

  const handleAnalyzeContext = async () => {
    setIsAnalyzing(true);
    
    // Mock AI analysis
    setTimeout(() => {
      const mockRecommendations: AIRecommendation[] = [
        {
          task_title: 'Prepare presentation slides for John meeting',
          suggested_deadline: '2025-01-17',
          priority_score: 85,
          reasoning: 'Meeting moved to Friday, slides mentioned as needed preparation',
          category: 'Work'
        },
        {
          task_title: 'Buy dessert for family dinner',
          suggested_deadline: '2025-01-12',
          priority_score: 45,
          reasoning: 'Family commitment on Sunday, need to bring dessert',
          category: 'Personal'
        },
        {
          task_title: 'Renew insurance card',
          suggested_deadline: '2025-01-31',
          priority_score: 70,
          reasoning: 'Insurance expires this month, important for health appointment',
          category: 'Health'
        }
      ];

      setAiRecommendations(mockRecommendations);
      setShowRecommendations(true);
      setIsAnalyzing(false);
      toast.success('AI analysis completed! Check recommendations below.');
    }, 3000);
  };

  const deleteEntry = (id: string) => {
    setContextEntries(prev => prev.filter(entry => entry.id !== id));
    toast.success('Context entry deleted');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <Brain className="h-8 w-8 text-blue-600 mr-3" />
              <h1 className="text-xl font-bold text-gray-900">Context Input & Analysis</h1>
            </div>
            <nav className="flex space-x-4">
              <Link href="/" className="text-gray-600 hover:text-gray-900 px-3 py-2 rounded-md text-sm font-medium">
                Dashboard
              </Link>
              <Link href="/analytics" className="text-gray-600 hover:text-gray-900 px-3 py-2 rounded-md text-sm font-medium">
                Analytics
              </Link>
            </nav>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Add Context Entry */}
          <div className="lg:col-span-1">
            <Card>
              <CardHeader>
                <CardTitle>Add Context Entry</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="source">Source Type</Label>
                  <Select 
                    value={newEntry.source_type} 
                    onValueChange={(value: any) => setNewEntry(prev => ({ ...prev, source_type: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="whatsapp">WhatsApp</SelectItem>
                      <SelectItem value="email">Email</SelectItem>
                      <SelectItem value="notes">Personal Notes</SelectItem>
                      <SelectItem value="calendar">Calendar</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="content">Content</Label>
                  <Textarea
                    id="content"
                    value={newEntry.content}
                    onChange={(e) => setNewEntry(prev => ({ ...prev, content: e.target.value }))}
                    placeholder="Paste message, email content, or add notes..."
                    rows={6}
                  />
                </div>
                <Button onClick={handleAddEntry} className="w-full">
                  <Upload className="h-4 w-4 mr-2" />
                  Add Context
                </Button>
                
                <div className="pt-4 border-t">
                  <Button 
                    onClick={handleAnalyzeContext} 
                    disabled={isAnalyzing || contextEntries.length === 0}
                    variant="outline"
                    className="w-full"
                  >
                    <Brain className={`h-4 w-4 mr-2 ${isAnalyzing ? 'animate-spin' : ''}`} />
                    {isAnalyzing ? 'Analyzing...' : 'Analyze All Context'}
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* AI Recommendations */}
            {showRecommendations && aiRecommendations.length > 0 && (
              <Card className="mt-6">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Brain className="h-5 w-5 text-blue-600" />
                    AI Recommendations
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {aiRecommendations.map((rec, index) => (
                    <div key={index} className="p-4 border rounded-lg">
                      <div className="flex justify-between items-start mb-2">
                        <h4 className="font-medium text-sm">{rec.task_title}</h4>
                        <Badge className="ml-2">
                          Priority: {rec.priority_score}
                        </Badge>
                      </div>
                      <p className="text-xs text-gray-600 mb-2">{rec.reasoning}</p>
                      <div className="flex justify-between text-xs text-gray-500">
                        <span>Due: {new Date(rec.suggested_deadline).toLocaleDateString()}</span>
                        <span>{rec.category}</span>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}
          </div>

          {/* Context History */}
          <div className="lg:col-span-2">
            <div className="mb-6">
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                  <Input
                    placeholder="Search context entries..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
                <Select value={sourceFilter} onValueChange={setSourceFilter}>
                  <SelectTrigger className="w-[150px]">
                    <SelectValue placeholder="Filter by source" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Sources</SelectItem>
                    <SelectItem value="whatsapp">WhatsApp</SelectItem>
                    <SelectItem value="email">Email</SelectItem>
                    <SelectItem value="notes">Notes</SelectItem>
                    <SelectItem value="calendar">Calendar</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-4">
              {filteredEntries.length === 0 ? (
                <Card>
                  <CardContent className="flex flex-col items-center justify-center py-12">
                    <FileText className="h-12 w-12 text-gray-400 mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No context entries found</h3>
                    <p className="text-gray-600 text-center">
                      Start by adding messages, emails, or notes to help AI understand your context.
                    </p>
                  </CardContent>
                </Card>
              ) : (
                filteredEntries.map((entry) => (
                  <Card key={entry.id} className="hover:shadow-md transition-shadow">
                    <CardContent className="p-6">
                      <div className="flex justify-between items-start mb-3">
                        <div className="flex items-center gap-2">
                          <Badge className={getSourceColor(entry.source_type)}>
                            {getSourceIcon(entry.source_type)}
                            {entry.source_type.charAt(0).toUpperCase() + entry.source_type.slice(1)}
                          </Badge>
                          <span className="text-sm text-gray-500">
                            {new Date(entry.timestamp).toLocaleDateString()} at {new Date(entry.timestamp).toLocaleTimeString()}
                          </span>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => deleteEntry(entry.id)}
                          className="text-red-500 hover:text-red-700"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                      
                      <p className="text-gray-900 mb-4">{entry.content}</p>
                      
                      {entry.ai_analysis && (
                        <div className="border-t pt-4 space-y-3">
                          <div className="flex items-center gap-2">
                            <Brain className="h-4 w-4 text-blue-500" />
                            <span className="font-medium text-sm">AI Analysis</span>
                            <Badge className={getUrgencyColor(entry.ai_analysis.urgency_level)}>
                              Urgency: {entry.ai_analysis.urgency_level}%
                            </Badge>
                          </div>
                          
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                            <div>
                              <span className="font-medium">Sentiment:</span>
                              <Badge variant="outline" className="ml-2">
                                {entry.ai_analysis.sentiment}
                              </Badge>
                            </div>
                            <div>
                              <span className="font-medium">Keywords:</span>
                              <div className="mt-1 flex flex-wrap gap-1">
                                {entry.ai_analysis.keywords.map((keyword, idx) => (
                                  <Badge key={idx} variant="secondary" className="text-xs">
                                    {keyword}
                                  </Badge>
                                ))}
                              </div>
                            </div>
                          </div>
                          
                          {entry.ai_analysis.suggested_tasks.length > 0 && (
                            <div>
                              <span className="font-medium text-sm">Suggested Tasks:</span>
                              <ul className="mt-1 text-sm text-gray-600 list-disc list-inside">
                                {entry.ai_analysis.suggested_tasks.map((task, idx) => (
                                  <li key={idx}>{task}</li>
                                ))}
                              </ul>
                            </div>
                          )}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}