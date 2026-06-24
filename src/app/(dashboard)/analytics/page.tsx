'use client';

import React, { useState, useMemo } from 'react';
import { BarChart3, TrendingUp, BookOpen, Clock, AlertTriangle, ShieldCheck, HelpCircle } from 'lucide-react';
import { motion } from 'framer-motion';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, Legend, PieChart, Pie, Cell, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar
} from 'recharts';
import { useSubjects, useChapters, useStudyLogs, useDashboardStats } from '@/hooks/useFirestore';
import { cn, formatDate } from '@/lib/utils';
import { SUBJECT_COLORS } from '@/lib/utils';

export default function AnalyticsPage() {
  const { subjects } = useSubjects();
  const { chapters } = useChapters();
  // Fetch logs for the past 30 days
  const dateRange = useMemo(() => {
    const today = new Date();
    const end = today.toISOString().split('T')[0];
    const start = new Date();
    start.setDate(today.getDate() - 29);
    return { start: start.toISOString().split('T')[0], end };
  }, []);

  const { logs } = useStudyLogs(dateRange);
  const { stats, loading } = useDashboardStats();

  const [activeTab, setActiveTab] = useState<'overview' | 'trends' | 'subject' | 'productivity'>('overview');

  // Chart data 1: Study hours trend over 30 days
  const studyHoursTrendData = useMemo(() => {
    const map = new Map<string, number>();
    const cur = new Date(dateRange.start);
    const end = new Date(dateRange.end);
    while (cur <= end) {
      map.set(cur.toISOString().split('T')[0], 0);
      cur.setDate(cur.getDate() + 1);
    }
    logs.forEach((l) => {
      if (map.has(l.date)) {
        map.set(l.date, (map.get(l.date) || 0) + l.duration);
      }
    });

    const arr: any[] = [];
    map.forEach((mins, dateStr) => {
      const parts = dateStr.split('-');
      arr.push({
        name: `${parts[2]}/${parts[1]}`,
        Hours: parseFloat((mins / 60).toFixed(1)),
      });
    });
    return arr;
  }, [logs, dateRange]);

  // Chart data 2: Subject distribution
  const subjectDistributionData = useMemo(() => {
    const map = new Map<string, number>();
    logs.forEach((log) => {
      map.set(log.subjectName, (map.get(log.subjectName) || 0) + log.duration);
    });

    const arr: any[] = [];
    let colorIdx = 0;
    map.forEach((mins, name) => {
      arr.push({
        name,
        value: parseFloat((mins / 60).toFixed(1)),
        color: SUBJECT_COLORS[colorIdx % SUBJECT_COLORS.length],
      });
      colorIdx++;
    });

    if (arr.length === 0) {
      return [{ name: 'No study logs', value: 1, color: '#27272a' }];
    }
    return arr;
  }, [logs]);

  // Chart data 3: Weak chapters (chapters sorted by status / completion ascending)
  const weakChapters = useMemo(() => {
    return chapters
      .filter((c) => c.status !== 'completed')
      .sort((a, b) => a.completionPercentage - b.completionPercentage)
      .slice(0, 5);
  }, [chapters]);

  // Chart data 4: Productivity Radar
  const productivityRadarData = useMemo(() => {
    return [
      { subject: 'Consistency', A: stats.streak * 10, fullMark: 100 },
      { subject: 'Hours Studied', A: Math.min(100, Math.round((stats.todayMinutes / 240) * 100)), fullMark: 100 },
      { subject: 'Syllabus Completed', A: chapters.length ? Math.round((stats.chaptersCompleted / chapters.length) * 100) : 0, fullMark: 100 },
      { subject: 'Productivity Level', A: stats.productivityScore, fullMark: 100 },
    ];
  }, [stats, chapters]);

  return (
    <div className="mx-auto w-full max-w-7xl p-4 md:p-6 lg:p-8 space-y-6">
      {/* Title */}
      <div className="border-b border-white/5 pb-4">
        <h1 className="text-3xl font-bold tracking-tight text-white bg-gradient-to-r from-white to-zinc-400 bg-clip-text text-transparent flex items-center gap-2">
          <BarChart3 className="h-8 w-8 text-indigo-400" />
          Advanced Analytics
        </h1>
        <p className="mt-1 text-sm text-zinc-400">
          Gain deep insights into your study behaviors, subject distributions, syllabus speed, and overall cognitive consistency.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex rounded-xl bg-white/5 p-1 border border-white/5 w-fit max-w-full overflow-x-auto no-scrollbar">
        {(['overview', 'trends', 'subject', 'productivity'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={cn(
              'rounded-lg px-4 py-2 text-xs font-semibold uppercase tracking-wider transition-all duration-200 whitespace-nowrap',
              activeTab === tab ? 'bg-indigo-600 text-white shadow-md' : 'text-zinc-400 hover:text-white'
            )}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Analytics Tabs Content */}
      <div className="space-y-6">
        {activeTab === 'overview' && (
          <div className="space-y-6">
            {/* Overview Stat Row */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="rounded-xl border border-white/5 bg-white/[0.01] p-5">
                <span className="block text-xs text-zinc-500 font-semibold mb-1">Today's Hours</span>
                <span className="text-2xl font-bold text-white">{(stats.todayMinutes / 60).toFixed(1)} hrs</span>
              </div>
              <div className="rounded-xl border border-white/5 bg-white/[0.01] p-5">
                <span className="block text-xs text-zinc-500 font-semibold mb-1">Syllabus Completion</span>
                <span className="text-2xl font-bold text-indigo-400">
                  {chapters.length ? Math.round((stats.chaptersCompleted / chapters.length) * 100) : 0}%
                </span>
              </div>
              <div className="rounded-xl border border-white/5 bg-white/[0.01] p-5">
                <span className="block text-xs text-zinc-500 font-semibold mb-1">Active Streak</span>
                <span className="text-2xl font-bold text-orange-400">{stats.streak} days</span>
              </div>
              <div className="rounded-xl border border-white/5 bg-white/[0.01] p-5">
                <span className="block text-xs text-zinc-500 font-semibold mb-1">Productivity Rating</span>
                <span className="text-2xl font-bold text-emerald-400">{stats.productivityScore} / 100</span>
              </div>
            </div>

            {/* Graphs Grid */}
            <div className="grid gap-6 lg:grid-cols-3">
              {/* Study Trend Area Chart */}
              <div className="lg:col-span-2 rounded-2xl border border-white/5 bg-white/[0.01] p-6 space-y-4">
                <h3 className="text-base font-semibold text-white">Study Hours Trend (Last 30 Days)</h3>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={studyHoursTrendData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                      <defs>
                        <linearGradient id="colorHours" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4} />
                          <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
                      <XAxis dataKey="name" stroke="#71717a" fontSize={10} tickLine={false} />
                      <YAxis stroke="#71717a" fontSize={10} tickLine={false} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#120c24',
                          borderColor: '#27272a',
                          borderRadius: '12px',
                          color: '#fff',
                        }}
                      />
                      <Area type="monotone" dataKey="Hours" stroke="#6366f1" strokeWidth={2} fillOpacity={1} fill="url(#colorHours)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Subject Pie Chart */}
              <div className="rounded-2xl border border-white/5 bg-white/[0.01] p-6 space-y-4 flex flex-col justify-between">
                <h3 className="text-base font-semibold text-white">Subject Weightage</h3>
                <div className="h-48 w-full flex items-center justify-center">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={subjectDistributionData}
                        cx="50%"
                        cy="50%"
                        innerRadius={50}
                        outerRadius={70}
                        paddingAngle={3}
                        dataKey="value"
                      >
                        {subjectDistributionData.map((entry: any, index: number) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                {/* Custom Legend */}
                <div className="flex flex-wrap gap-2 justify-center max-h-24 overflow-y-auto">
                  {subjectDistributionData.map((entry: any, idx: number) => (
                    <span key={idx} className="flex items-center gap-1.5 text-xs text-zinc-400 font-medium">
                      <span className="h-2 w-2 rounded-full" style={{ backgroundColor: entry.color }} />
                      {entry.name} ({entry.value}h)
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'trends' && (
          <div className="rounded-2xl border border-white/5 bg-white/[0.01] p-6 space-y-4">
            <h3 className="text-base font-semibold text-white">Daily Study Load (Hours/Day)</h3>
            <div className="h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={studyHoursTrendData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
                  <XAxis dataKey="name" stroke="#71717a" fontSize={10} tickLine={false} />
                  <YAxis stroke="#71717a" fontSize={10} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#120c24',
                      borderColor: '#27272a',
                      borderRadius: '12px',
                      color: '#fff',
                    }}
                  />
                  <Bar dataKey="Hours" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {activeTab === 'subject' && (
          <div className="grid gap-6 lg:grid-cols-3">
            {/* Subject study time list */}
            <div className="lg:col-span-2 rounded-2xl border border-white/5 bg-white/[0.01] p-6 space-y-4">
              <h3 className="text-base font-semibold text-white">Subject Syllabus Completion</h3>
              <div className="space-y-4">
                {subjects.map((sub) => {
                  const percent = sub.totalChapters ? Math.round((sub.completedChapters / sub.totalChapters) * 100) : 0;
                  return (
                    <div key={sub.id} className="space-y-1.5">
                      <div className="flex justify-between text-sm text-zinc-300 font-medium">
                        <span>{sub.name}</span>
                        <span>{percent}% Completed</span>
                      </div>
                      <div className="h-2 w-full rounded-full bg-zinc-800 overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-300"
                          style={{ width: `${percent}%`, backgroundColor: sub.color }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Weak Chapters List */}
            <div className="rounded-2xl border border-white/5 bg-white/[0.01] p-6 space-y-4">
              <h3 className="text-base font-semibold text-white flex items-center gap-1.5">
                <AlertTriangle className="h-5 w-5 text-amber-500" />
                Priority Chapters (Needs work)
              </h3>
              {weakChapters.length === 0 ? (
                <p className="text-xs text-zinc-500">All chapters are either completed or in progress with high completion scores.</p>
              ) : (
                <div className="space-y-3">
                  {weakChapters.map((chapter) => (
                    <div key={chapter.id} className="p-3 bg-white/[0.02] border border-white/5 rounded-xl space-y-1">
                      <span className="font-semibold text-sm text-white block truncate">{chapter.name}</span>
                      <div className="flex items-center justify-between text-[10px] text-zinc-400 font-semibold uppercase tracking-wider">
                        <span>{chapter.subjectName}</span>
                        <span className="text-amber-500">{chapter.completionPercentage}% Complete</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'productivity' && (
          <div className="grid gap-6 lg:grid-cols-3">
            {/* Radar chart */}
            <div className="lg:col-span-2 rounded-2xl border border-white/5 bg-white/[0.01] p-6 space-y-4 flex flex-col items-center">
              <h3 className="text-base font-semibold text-white w-full text-left">Consistency Profile</h3>
              <div className="h-72 w-full max-w-sm flex items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart cx="50%" cy="50%" outerRadius="80%" data={productivityRadarData}>
                    <PolarGrid stroke="#27272a" />
                    <PolarAngleAxis dataKey="subject" stroke="#a1a1aa" fontSize={11} />
                    <PolarRadiusAxis angle={30} domain={[0, 100]} stroke="#27272a" />
                    <Radar name="Productivity" dataKey="A" stroke="#6366f1" fill="#6366f1" fillOpacity={0.35} />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Cognitive advice */}
            <div className="rounded-2xl border border-white/5 bg-white/[0.01] p-6 space-y-4">
              <h3 className="text-base font-semibold text-white flex items-center gap-1.5">
                <ShieldCheck className="h-5 w-5 text-indigo-400" />
                Productivity Advisor
              </h3>
              <div className="space-y-4 text-sm text-zinc-400 leading-relaxed font-sans">
                <p>
                  Your current study score is <b className="text-white">{stats.productivityScore} / 100</b>, calculated from streak length, target completions, and logged daily study hours.
                </p>
                <div className="border-t border-white/5 pt-4 space-y-3">
                  <h4 className="font-semibold text-white text-xs uppercase tracking-wider">Recommendations</h4>
                  <ul className="list-disc list-inside space-y-2 text-xs">
                    <li>Maintain your study streak to raise your cognitive consistency rating.</li>
                    <li>Avoid studying for more than 4 hours in a single session to prevent fatigue.</li>
                    <li>Ensure you review weak chapters at least twice a week.</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
