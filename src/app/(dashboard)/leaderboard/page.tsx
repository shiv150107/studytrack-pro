'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { Award, Lock, Sparkles, Loader2, ArrowUp, Star } from 'lucide-react';
import { motion } from 'framer-motion';
import { useAuth } from '@/contexts/AuthContext';
import { createClient } from '@/lib/supabase/client';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

export default function LeaderboardPage() {
  const supabase = createClient();
  const { profile } = useAuth();

  const [activeTab, setActiveTab] = useState<'weekly' | 'monthly' | 'alltime'>('weekly');
  const [boardType, setBoardType] = useState<'class' | 'global'>('class');

  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const isPremium = profile?.plan === 'premium';

  const fetchLeaderboard = async () => {
    setLoading(true);
    try {
      // 1. Fetch user list from profiles table
      let query = supabase.from('profiles').select('id, name, school, xp, level, photo_url');

      if (boardType === 'class' && profile?.school) {
        query = query.eq('school', profile.school);
      }

      // Sort by XP descending
      const { data, error } = await query.order('xp', { ascending: false }).limit(20);

      if (!error && data) {
        setUsers(
          data.map((u, i) => ({
            id: u.id,
            rank: i + 1,
            name: u.name || 'Anonymous Student',
            school: u.school || 'Self Study',
            level: u.level || 1,
            xp: u.xp || 0,
            hoursStudied: Math.round(u.xp / 12), // estimate hours
            photoUrl: u.photo_url,
          }))
        );
      }
    } catch (e) {
      console.error(e);
      toast.error('Failed to load leaderboard entries');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeaderboard();
  }, [boardType]);

  const handleBoardTypeChange = (type: 'class' | 'global') => {
    if (type === 'global' && !isPremium) {
      toast.error('Global Leaderboards are only available to Premium users. Please upgrade.');
      return;
    }
    setBoardType(type);
  };

  // Top 3 Podium allocation
  const podiumUsers = useMemo(() => {
    const gold = users.find((u) => u.rank === 1);
    const silver = users.find((u) => u.rank === 2);
    const bronze = users.find((u) => u.rank === 3);
    return { gold, silver, bronze };
  }, [users]);

  // List of remaining entries (rank > 3)
  const remainingUsers = useMemo(() => {
    return users.filter((u) => u.rank > 3);
  }, [users]);

  return (
    <div className="mx-auto w-full max-w-7xl p-4 md:p-6 lg:p-8 space-y-6">
      {/* Title */}
      <div className="border-b border-white/5 pb-4">
        <h1 className="text-3xl font-bold tracking-tight text-white bg-gradient-to-r from-white to-zinc-400 bg-clip-text text-transparent flex items-center gap-2.5">
          <Award className="h-8 w-8 text-indigo-400" />
          Topper Leaderboard
        </h1>
        <p className="mt-1 text-sm text-zinc-400">
          Compete on academic consistency. Unlock Global ranking scopes with Premium, or check your Class ranking for free.
        </p>
      </div>

      {/* Board type toggles & tab switches */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        {/* Class vs Global */}
        <div className="flex rounded-xl bg-white/5 p-1 border border-white/5 w-fit">
          <button
            onClick={() => handleBoardTypeChange('class')}
            className={cn(
              'rounded-lg px-4 py-2 text-xs font-semibold uppercase tracking-wider transition-all duration-200',
              boardType === 'class' ? 'bg-indigo-600 text-white shadow-md' : 'text-zinc-400 hover:text-white'
            )}
          >
            Class / School
          </button>
          <button
            onClick={() => handleBoardTypeChange('global')}
            className={cn(
              'rounded-lg px-4 py-2 text-xs font-semibold uppercase tracking-wider transition-all duration-200 flex items-center gap-1.5',
              boardType === 'global' ? 'bg-indigo-600 text-white shadow-md' : 'text-zinc-400 hover:text-white'
            )}
          >
            Global Board
            {!isPremium && <Lock className="h-3 w-3 text-zinc-500" />}
          </button>
        </div>

        {/* Time tabs */}
        <div className="flex rounded-xl bg-white/5 p-1 border border-white/5 w-fit">
          {(['weekly', 'monthly', 'alltime'] as const).map((t) => (
            <button
              key={t}
              onClick={() => setActiveTab(t)}
              className={cn(
                'rounded-lg px-3 py-1.5 text-xs font-semibold capitalize transition',
                activeTab === t ? 'bg-indigo-600 text-white' : 'text-zinc-400 hover:text-white'
              )}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="flex h-64 items-center justify-center rounded-2xl border border-white/5 bg-white/[0.02]">
          <Loader2 className="h-8 w-8 animate-spin text-indigo-500" />
        </div>
      ) : users.length === 0 ? (
        <div className="flex flex-col items-center justify-center text-center rounded-2xl border border-white/5 bg-white/[0.02] p-12">
          <Award className="h-10 w-10 text-zinc-600 mb-3" />
          <h3 className="text-base font-semibold text-white">No leaderboard entries</h3>
          <p className="mt-1 text-sm text-zinc-500 max-w-sm">
            Be the first one to log study sessions at your school, {profile?.school || 'Self Study'}!
          </p>
        </div>
      ) : (
        <div className="space-y-8">
          {/* Top 3 Podium layout */}
          <div className="grid grid-cols-3 gap-3 max-w-2xl mx-auto items-end pt-12">
            {/* 2nd place: Silver */}
            {podiumUsers.silver ? (
              <div className="flex flex-col items-center space-y-2">
                <div className="h-12 w-12 rounded-full overflow-hidden border-2 border-slate-400 bg-zinc-800 flex items-center justify-center font-bold text-white text-sm">
                  {podiumUsers.silver.name.charAt(0)}
                </div>
                <span className="text-xs text-zinc-400 font-semibold text-center truncate w-full">{podiumUsers.silver.name}</span>
                <div className="w-full bg-slate-400/10 border-t-2 border-slate-400/50 rounded-t-xl h-24 flex flex-col items-center justify-center text-center p-2">
                  <span className="text-2xl font-bold text-slate-400">2</span>
                  <span className="text-[10px] text-zinc-500 font-bold">{podiumUsers.silver.xp} XP</span>
                </div>
              </div>
            ) : <div />}

            {/* 1st place: Gold */}
            {podiumUsers.gold ? (
              <div className="flex flex-col items-center space-y-2">
                <div className="h-14 w-14 rounded-full overflow-hidden border-2 border-amber-400 bg-zinc-800 flex items-center justify-center font-bold text-white text-sm relative">
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 text-lg">👑</span>
                  {podiumUsers.gold.name.charAt(0)}
                </div>
                <span className="text-xs font-bold text-white text-center truncate w-full">{podiumUsers.gold.name}</span>
                <div className="w-full bg-amber-400/10 border-t-2 border-amber-400/50 rounded-t-xl h-32 flex flex-col items-center justify-center text-center p-2">
                  <span className="text-3xl font-bold text-amber-400">1</span>
                  <span className="text-[10px] text-amber-400 font-bold">{podiumUsers.gold.xp} XP</span>
                </div>
              </div>
            ) : <div />}

            {/* 3rd place: Bronze */}
            {podiumUsers.bronze ? (
              <div className="flex flex-col items-center space-y-2">
                <div className="h-12 w-12 rounded-full overflow-hidden border-2 border-amber-700 bg-zinc-800 flex items-center justify-center font-bold text-white text-sm">
                  {podiumUsers.bronze.name.charAt(0)}
                </div>
                <span className="text-xs text-zinc-400 font-semibold text-center truncate w-full">{podiumUsers.bronze.name}</span>
                <div className="w-full bg-amber-700/10 border-t-2 border-amber-700/50 rounded-t-xl h-20 flex flex-col items-center justify-center text-center p-2">
                  <span className="text-2xl font-bold text-amber-700">3</span>
                  <span className="text-[10px] text-zinc-500 font-bold">{podiumUsers.bronze.xp} XP</span>
                </div>
              </div>
            ) : <div />}
          </div>

          {/* List of remaining ranks */}
          {remainingUsers.length > 0 && (
            <div className="rounded-xl border border-white/5 bg-white/[0.01] overflow-hidden">
              <table className="w-full text-left text-xs text-zinc-400 border-collapse">
                <thead className="bg-white/5 uppercase tracking-wider text-zinc-300 font-semibold">
                  <tr>
                    <th className="p-3.5">Rank</th>
                    <th className="p-3.5">Student</th>
                    <th className="p-3.5">School</th>
                    <th className="p-3.5">Level</th>
                    <th className="p-3.5">Hours studied</th>
                    <th className="p-3.5">XP Balance</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {remainingUsers.map((user) => {
                    const isSelf = user.id === profile?.id;
                    return (
                      <tr key={user.id} className={cn('hover:bg-white/[0.01]', isSelf && 'bg-indigo-600/10 font-bold text-white')}>
                        <td className="p-3.5 font-mono text-zinc-400">{user.rank}</td>
                        <td className="p-3.5 flex items-center gap-2">
                          <div className="h-7 w-7 rounded-full bg-zinc-800 flex items-center justify-center text-white border border-white/10 uppercase text-xs">
                            {user.name.charAt(0)}
                          </div>
                          <span>{user.name}</span>
                        </td>
                        <td className="p-3.5 truncate max-w-[120px]">{user.school}</td>
                        <td className="p-3.5 font-semibold text-white">Lvl {user.level}</td>
                        <td className="p-3.5">{user.hoursStudied} hrs</td>
                        <td className="p-3.5 font-bold text-indigo-400">{user.xp} XP</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
