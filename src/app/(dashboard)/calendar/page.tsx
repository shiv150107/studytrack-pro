'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, BookOpen, Clock, RefreshCw, Target, Loader2 } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { useSubjects } from '@/hooks/useFirestore';
import { cn, formatDate } from '@/lib/utils';
import { toast } from 'sonner';

interface CalendarEvent {
  id: string;
  type: 'study' | 'exam' | 'revision' | 'goal';
  title: string;
  date: string; // ISO date string (YYYY-MM-DD)
  details: string;
}

export default function CalendarPage() {
  const supabase = createClient();
  const { subjects } = useSubjects();

  const [currentDate, setCurrentDate] = useState(new Date());
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDateStr, setSelectedDateStr] = useState<string>(
    new Date().toISOString().split('T')[0]
  );

  const fetchEvents = async () => {
    setLoading(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    // Fetch study logs, exams, revisions, and goals in parallel
    const [studyRes, examRes, revisionRes, goalRes] = await Promise.all([
      supabase.from('study_logs').select('*').eq('user_id', user.id),
      supabase.from('exams').select('*').eq('user_id', user.id),
      supabase.from('revisions').select('*, chapters(name)').eq('user_id', user.id),
      supabase.from('goals').select('*').eq('user_id', user.id).eq('completed', true),
    ]);

    const items: CalendarEvent[] = [];

    if (studyRes.data) {
      studyRes.data.forEach((l) => {
        items.push({
          id: `study-${l.id}`,
          type: 'study',
          title: `Studied ${l.subject_name}`,
          date: l.date,
          details: `${l.duration} minutes logged. Session type: ${l.session_type}. ${l.notes || ''}`,
        });
      });
    }

    if (examRes.data) {
      examRes.data.forEach((e) => {
        items.push({
          id: `exam-${e.id}`,
          type: 'exam',
          title: `${e.name} Exam`,
          date: e.date.split('T')[0],
          details: e.notes || 'No extra exam details.',
        });
      });
    }

    if (revisionRes.data) {
      revisionRes.data.forEach((r) => {
        items.push({
          id: `revision-${r.id}`,
          type: 'revision',
          title: `Revise: ${r.chapters?.name ?? 'Chapter'}`,
          date: r.scheduled_date,
          details: `Spaced recall level R${r.level}. Completed: ${r.completed ? 'Yes' : 'No'}.`,
        });
      });
    }

    if (goalRes.data) {
      goalRes.data.forEach((g) => {
        items.push({
          id: `goal-${g.id}`,
          type: 'goal',
          title: `Goal Met: ${g.title}`,
          date: g.end_date, // use target completion end_date
          details: `Completed target of ${g.target} ${g.unit}. Earned +${g.xp_reward} XP.`,
        });
      });
    }

    setEvents(items);
    setLoading(false);
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  // Compute month layout
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayIndex = new Date(year, month, 1).getDay();

  const monthWeeks = useMemo(() => {
    const tempDays: Array<Date | null> = Array(firstDayIndex).fill(null);
    for (let d = 1; d <= daysInMonth; d++) {
      tempDays.push(new Date(year, month, d));
    }
    // Fill trailing cells to complete grid row of 7
    while (tempDays.length % 7 !== 0) {
      tempDays.push(null);
    }

    const weeks: Array<Array<Date | null>> = [];
    for (let i = 0; i < tempDays.length; i += 7) {
      weeks.push(tempDays.slice(i, i + 7));
    }
    return weeks;
  }, [year, month, firstDayIndex, daysInMonth]);

  const handlePrevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  const getEventsForDate = (dateStr: string) => {
    return events.filter((e) => e.date === dateStr);
  };

  const selectedDayEvents = useMemo(() => {
    return events.filter((e) => e.date === selectedDateStr);
  }, [events, selectedDateStr]);

  return (
    <div className="mx-auto w-full max-w-7xl p-4 md:p-6 lg:p-8 space-y-6">
      {/* Title */}
      <div className="border-b border-white/5 pb-4">
        <h1 className="text-3xl font-bold tracking-tight text-white bg-gradient-to-r from-white to-zinc-400 bg-clip-text text-transparent flex items-center gap-2.5">
          <CalendarIcon className="h-8 w-8 text-indigo-400" />
          Interactive Calendar
        </h1>
        <p className="mt-1 text-sm text-zinc-400">
          Track exams, revisions, study logs, and goals in a consolidated chronological workspace.
          Select any date to see detailed events.
        </p>
      </div>

      {loading ? (
        <div className="flex h-64 items-center justify-center rounded-2xl border border-white/5 bg-white/[0.02]">
          <Loader2 className="h-8 w-8 animate-spin text-indigo-500" />
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Left panel: Calendar Grid */}
          <div className="lg:col-span-2 rounded-2xl border border-white/5 bg-white/[0.01] p-5 space-y-4">
            {/* Header row navigation */}
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-white uppercase tracking-wider font-mono">
                {currentDate.toLocaleString('default', { month: 'long', year: 'numeric' })}
              </h2>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={handlePrevMonth}
                  className="p-2 border border-white/10 rounded-lg bg-white/5 text-zinc-400 hover:text-white transition"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  onClick={handleNextMonth}
                  className="p-2 border border-white/10 rounded-lg bg-white/5 text-zinc-400 hover:text-white transition"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Calendar Grid */}
            <div className="grid grid-cols-7 gap-1.5 text-center text-xs font-semibold text-zinc-500 uppercase tracking-widest pb-2 border-b border-white/5">
              <span>Sun</span>
              <span>Mon</span>
              <span>Tue</span>
              <span>Wed</span>
              <span>Thu</span>
              <span>Fri</span>
              <span>Sat</span>
            </div>

            <div className="space-y-1.5">
              {monthWeeks.map((week, widx) => (
                <div key={widx} className="grid grid-cols-7 gap-1.5">
                  {week.map((day, didx) => {
                    if (!day) return <div key={didx} className="aspect-square bg-transparent" />;

                    const dateStr = day.toISOString().split('T')[0];
                    const isSelected = dateStr === selectedDateStr;
                    const dateEvents = getEventsForDate(dateStr);

                    // Today indicator
                    const todayStr = new Date().toISOString().split('T')[0];
                    const isToday = dateStr === todayStr;

                    return (
                      <button
                        key={didx}
                        onClick={() => setSelectedDateStr(dateStr)}
                        className={cn(
                          'aspect-square rounded-xl border p-2 flex flex-col items-center justify-between hover:bg-white/5 transition focus:outline-none relative group',
                          isSelected
                            ? 'bg-indigo-600/20 border-indigo-500 text-white'
                            : 'bg-white/[0.005] border-white/5 text-zinc-300',
                          isToday && !isSelected && 'border-indigo-400 text-indigo-400 font-bold'
                        )}
                      >
                        <span className="text-xs">{day.getDate()}</span>

                        {/* Event Dot List */}
                        {dateEvents.length > 0 && (
                          <div className="flex gap-1 flex-wrap justify-center mt-1">
                            {dateEvents.map((evt, eidx) => (
                              <span
                                key={evt.id}
                                className={cn(
                                  'h-1.5 w-1.5 rounded-full flex-shrink-0',
                                  evt.type === 'study' && 'bg-blue-400',
                                  evt.type === 'exam' && 'bg-rose-500',
                                  evt.type === 'revision' && 'bg-purple-500',
                                  evt.type === 'goal' && 'bg-emerald-500'
                                )}
                              />
                            ))}
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>

          {/* Right panel: Day Detail List */}
          <div className="space-y-6 rounded-2xl border border-white/5 bg-white/[0.01] p-6 h-fit min-h-[300px]">
            <h2 className="text-lg font-bold text-white border-b border-white/5 pb-3">
              Details: {formatDate(selectedDateStr, 'MMMM d, yyyy')}
            </h2>

            {selectedDayEvents.length === 0 ? (
              <p className="text-xs text-zinc-500">No scheduled exams, revisions, goals, or study logs for this day.</p>
            ) : (
              <div className="space-y-4">
                {selectedDayEvents.map((evt) => (
                  <div key={evt.id} className="p-3 bg-white/[0.01] border border-white/5 rounded-xl space-y-1.5">
                    <span className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider">
                      {evt.type === 'study' && <Clock className="h-3.5 w-3.5 text-blue-400" />}
                      {evt.type === 'exam' && <CalendarIcon className="h-3.5 w-3.5 text-rose-500" />}
                      {evt.type === 'revision' && <RefreshCw className="h-3.5 w-3.5 text-purple-400" />}
                      {evt.type === 'goal' && <Target className="h-3.5 w-3.5 text-emerald-400" />}
                      <span
                        className={cn(
                          evt.type === 'study' && 'text-blue-400',
                          evt.type === 'exam' && 'text-rose-500',
                          evt.type === 'revision' && 'text-purple-400',
                          evt.type === 'goal' && 'text-emerald-400'
                        )}
                      >
                        {evt.type}
                      </span>
                    </span>
                    <span className="font-semibold text-white block text-sm">{evt.title}</span>
                    <p className="text-xs text-zinc-400 leading-relaxed font-sans">{evt.details}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
