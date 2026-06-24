'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { Target, Plus, Trophy, Flame, Calendar, Trash2, Loader2, X, AlertCircle } from 'lucide-react';
import { motion } from 'framer-motion';
import { createClient } from '@/lib/supabase/client';
import { GoalRing } from '@/components/goals/GoalRing';
import { useGamification } from '@/hooks/useFirestore';
import { cn, formatDate } from '@/lib/utils';
import { toast } from 'sonner';
import type { Goal, GoalType, GoalUnit } from '@/types';

export default function GoalsPage() {
  const supabase = createClient();
  const { awardXp, awardCoins } = useGamification();

  const [goals, setGoals] = useState<Goal[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);

  // Form states
  const [formType, setFormType] = useState<GoalType>('daily');
  const [formTitle, setFormTitle] = useState('');
  const [formTarget, setFormTarget] = useState(4);
  const [formUnit, setFormUnit] = useState<GoalUnit>('hours');
  const [formDays, setFormDays] = useState(1);

  const fetchGoals = async () => {
    setLoading(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data, error } = await supabase
      .from('goals')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });

    if (!error && data) {
      setGoals(
        data.map((g) => ({
          id: g.id,
          userId: g.user_id,
          type: g.type as GoalType,
          title: g.title,
          target: g.target,
          current: g.current,
          unit: g.unit as GoalUnit,
          startDate: g.start_date,
          endDate: g.end_date,
          completed: g.completed,
          xpReward: g.xp_reward,
          createdAt: g.created_at,
        }))
      );
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchGoals();
  }, []);

  const handleCreateGoal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle || formTarget <= 0) {
      toast.error('Title and Target are required');
      return;
    }

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const startDate = new Date().toISOString().split('T')[0];
    const endDateObj = new Date();
    endDateObj.setDate(endDateObj.getDate() + formDays);
    const endDate = endDateObj.toISOString().split('T')[0];

    const xpReward = formType === 'daily' ? 50 : formType === 'weekly' ? 150 : 400;

    const { error } = await supabase.from('goals').insert({
      user_id: user.id,
      type: formType,
      title: formTitle,
      target: formTarget,
      current: 0,
      unit: formUnit,
      start_date: startDate,
      end_date: endDate,
      completed: false,
      xp_reward: xpReward,
    });

    if (error) {
      toast.error('Failed to create goal');
    } else {
      toast.success('Goal scheduled successfully!');
      setModalOpen(false);
      setFormTitle('');
      setFormTarget(4);
      setFormDays(1);
      fetchGoals();
    }
  };

  const handleDeleteGoal = async (id: string) => {
    if (confirm('Delete this goal?')) {
      const { error } = await supabase.from('goals').delete().eq('id', id);
      if (!error) {
        toast.success('Goal deleted');
        fetchGoals();
      } else {
        toast.error('Failed to delete goal');
      }
    }
  };

  const handleUpdateProgress = async (goal: Goal, amount: number) => {
    const nextVal = Math.min(goal.target, Math.max(0, goal.current + amount));
    const nextCompleted = nextVal >= goal.target;

    const { error } = await supabase
      .from('goals')
      .update({
        current: nextVal,
        completed: nextCompleted,
      })
      .eq('id', goal.id);

    if (error) {
      toast.error('Failed to update progress');
      return;
    }

    if (nextCompleted && !goal.completed) {
      toast.success(`🎉 Goal Accomplished: ${goal.title}! Earned +${goal.xpReward} XP!`);
      await awardXp(goal.xpReward, `Accomplished goal: ${goal.title}`);
      await awardCoins(Math.round(goal.xpReward * 0.2));
    }

    fetchGoals();
  };

  // Group goals into types
  const dailyGoals = useMemo(() => goals.filter((g) => g.type === 'daily'), [goals]);
  const weeklyGoals = useMemo(() => goals.filter((g) => g.type === 'weekly'), [goals]);
  const monthlyGoals = useMemo(() => goals.filter((g) => g.type === 'monthly'), [goals]);

  return (
    <div className="mx-auto w-full max-w-7xl p-4 md:p-6 lg:p-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white bg-gradient-to-r from-white to-zinc-400 bg-clip-text text-transparent flex items-center gap-2">
            <Target className="h-8 w-8 text-indigo-400" />
            Goal Tracker
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            Define daily, weekly, or monthly milestones. Reach your targets to earn XP and level up.
          </p>
        </div>
        <button
          onClick={() => setModalOpen(true)}
          className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 px-5 py-3 text-sm font-semibold text-white shadow-lg hover:brightness-110 active:scale-95 transition-all duration-150 sm:self-center"
        >
          <Plus className="h-4 w-4" />
          Add Custom Goal
        </button>
      </div>

      {loading ? (
        <div className="flex h-64 items-center justify-center rounded-2xl border border-white/5 bg-white/[0.02]">
          <Loader2 className="h-8 w-8 animate-spin text-indigo-500" />
        </div>
      ) : (
        <div className="space-y-8">
          {/* Daily Goals */}
          <div className="space-y-4">
            <h2 className="text-lg font-bold text-white flex items-center gap-2 border-b border-white/5 pb-2">
              <Flame className="h-5 w-5 text-orange-500" />
              Daily Milestones
            </h2>
            {dailyGoals.length === 0 ? (
              <p className="text-xs text-zinc-500 bg-white/[0.005] p-4 border border-white/5 rounded-xl">No daily goals scheduled. Tap "Add Custom Goal" above to create one!</p>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {dailyGoals.map((g) => (
                  <div key={g.id} className="rounded-xl border border-white/5 bg-white/[0.01] p-5 flex items-center justify-between gap-4">
                    <div className="space-y-2">
                      <span className="font-semibold text-white block text-sm">{g.title}</span>
                      <span className="text-xs text-zinc-400 block">
                        Target: {g.target} {g.unit} (Due {formatDate(g.endDate)})
                      </span>
                      {/* Control buttons */}
                      {!g.completed && (
                        <div className="flex items-center gap-1.5 pt-1">
                          <button
                            onClick={() => handleUpdateProgress(g, 1)}
                            className="rounded-lg bg-indigo-600 hover:bg-indigo-500 px-2.5 py-1 text-[10px] font-semibold text-white transition"
                          >
                            +1 {g.unit === 'hours' ? 'Hour' : 'Chapter'}
                          </button>
                          <button
                            onClick={() => handleDeleteGoal(g.id)}
                            className="p-1.5 text-zinc-500 hover:text-rose-500 rounded-lg transition"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      )}
                    </div>
                    <GoalRing
                      percentage={(g.current / g.target) * 100}
                      size={70}
                      strokeWidth={6}
                      color="#6366f1"
                      value={`${g.current}/${g.target}`}
                    />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Weekly Goals */}
          <div className="space-y-4">
            <h2 className="text-lg font-bold text-white flex items-center gap-2 border-b border-white/5 pb-2">
              <Trophy className="h-5 w-5 text-amber-500" />
              Weekly Challenges
            </h2>
            {weeklyGoals.length === 0 ? (
              <p className="text-xs text-zinc-500 bg-white/[0.005] p-4 border border-white/5 rounded-xl">No weekly goals scheduled.</p>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {weeklyGoals.map((g) => (
                  <div key={g.id} className="rounded-xl border border-white/5 bg-white/[0.01] p-5 flex items-center justify-between gap-4">
                    <div className="space-y-2">
                      <span className="font-semibold text-white block text-sm">{g.title}</span>
                      <span className="text-xs text-zinc-400 block">
                        Target: {g.target} {g.unit} (Due {formatDate(g.endDate)})
                      </span>
                      {!g.completed && (
                        <div className="flex items-center gap-1.5 pt-1">
                          <button
                            onClick={() => handleUpdateProgress(g, 1)}
                            className="rounded-lg bg-indigo-600 hover:bg-indigo-500 px-2.5 py-1 text-[10px] font-semibold text-white transition"
                          >
                            +1 {g.unit}
                          </button>
                          <button
                            onClick={() => handleDeleteGoal(g.id)}
                            className="p-1.5 text-zinc-500 hover:text-rose-500 rounded-lg transition"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      )}
                    </div>
                    <GoalRing
                      percentage={(g.current / g.target) * 100}
                      size={70}
                      strokeWidth={6}
                      color="#f59e0b"
                      value={`${g.current}/${g.target}`}
                    />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Add Goal Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#120c24] p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-white/5 pb-3">
              <h3 className="text-lg font-semibold text-white">Create Goal Target</h3>
              <button
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1 text-zinc-400 hover:bg-white/5 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCreateGoal} className="space-y-4">
              {/* Type */}
              <div>
                <label className="block text-xs text-zinc-400 mb-1">Goal Frequency</label>
                <div className="flex rounded-xl bg-white/5 p-1 border border-white/5 w-full">
                  {(['daily', 'weekly', 'monthly'] as const).map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setFormType(t)}
                      className={cn(
                        'flex-1 rounded-lg py-2 text-xs font-semibold text-center capitalize transition',
                        formType === t ? 'bg-indigo-600 text-white shadow-md' : 'text-zinc-400 hover:text-white'
                      )}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              {/* Title */}
              <div>
                <label htmlFor="goalTitle" className="block text-xs text-zinc-400 mb-1">Goal Description</label>
                <input
                  id="goalTitle"
                  type="text"
                  required
                  placeholder="e.g. Study Physics, Complete Calculus exercises"
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white placeholder-zinc-500 focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                {/* Target */}
                <div>
                  <label htmlFor="goalTarget" className="block text-xs text-zinc-400 mb-1">Target Value</label>
                  <input
                    id="goalTarget"
                    type="number"
                    required
                    min={1}
                    value={formTarget}
                    onChange={(e) => setFormTarget(parseInt(e.target.value))}
                    className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white focus:border-indigo-500 focus:outline-none"
                  />
                </div>

                {/* Unit */}
                <div>
                  <label htmlFor="goalUnit" className="block text-xs text-zinc-400 mb-1">Unit</label>
                  <select
                    id="goalUnit"
                    value={formUnit}
                    onChange={(e) => setFormUnit(e.target.value as GoalUnit)}
                    className="w-full rounded-xl border border-white/10 bg-[#120c24] px-4 py-3 text-sm text-white focus:border-indigo-500 focus:outline-none"
                  >
                    <option value="hours">Hours</option>
                    <option value="chapters">Chapters</option>
                    <option value="sessions">Sessions</option>
                  </select>
                </div>
              </div>

              {/* Days to Deadline */}
              <div>
                <label htmlFor="goalDuration" className="block text-xs text-zinc-400 mb-1">Days to Complete</label>
                <input
                  id="goalDuration"
                  type="number"
                  required
                  min={1}
                  max={365}
                  value={formDays}
                  onChange={(e) => setFormDays(parseInt(e.target.value))}
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white focus:border-indigo-500 focus:outline-none"
                />
              </div>

              {/* Action Buttons */}
              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-white/10 bg-transparent px-4 py-2.5 text-sm text-zinc-400 hover:bg-white/5 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg hover:brightness-110"
                >
                  Create Goal
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
