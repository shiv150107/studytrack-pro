'use client';

import React, { useState, useEffect } from 'react';
import { Shield, Users, BarChart3, Settings, AlertTriangle, Loader2, ToggleLeft, ToggleRight } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { createClient } from '@/lib/supabase/client';
import { cn, formatDate } from '@/lib/utils';
import { toast } from 'sonner';

interface AdminUser {
  id: string;
  name: string;
  email: string;
  plan: 'free' | 'premium';
  role: 'student' | 'admin';
  createdAt: string;
}

interface AdminFeatureFlag {
  id: string;
  key: string;
  enabled: boolean;
  planRequired: 'free' | 'premium' | null;
  description: string;
}

export default function AdminPage() {
  const supabase = createClient();
  const { profile } = useAuth();

  const [activeSubTab, setActiveSubTab] = useState<'users' | 'flags' | 'reports'>('users');
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [flags, setFlags] = useState<AdminFeatureFlag[]>([]);
  const [reports, setReports] = useState<any[]>([]);

  const [loading, setLoading] = useState(true);

  // Check admin role
  const isAdmin = profile?.role === 'admin';

  const fetchAdminData = async () => {
    setLoading(true);
    try {
      // 1. Fetch user list
      const { data: usersData } = await supabase
        .from('profiles')
        .select('id, name, email, plan, role, created_at')
        .order('created_at', { ascending: false });

      if (usersData) {
        setUsers(
          usersData.map((u) => ({
            id: u.id,
            name: u.name || 'Anonymous Student',
            email: u.email,
            plan: u.plan as 'free' | 'premium',
            role: u.role as 'student' | 'admin',
            createdAt: u.created_at,
          }))
        );
      }

      // 2. Fetch feature flags
      const { data: flagsData } = await supabase.from('feature_flags').select('*');
      if (flagsData) {
        setFlags(
          flagsData.map((f) => ({
            id: f.id,
            key: f.key,
            enabled: f.enabled,
            planRequired: f.plan_required,
            description: f.description || '',
          }))
        );
      }

      // 3. Fetch mock abuse reports
      const { data: reportsData } = await supabase.from('abuse_reports').select('*');
      if (reportsData) setReports(reportsData);
    } catch (e) {
      console.error(e);
      toast.error('Failed to load admin telemetry data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAdmin) fetchAdminData();
  }, [isAdmin]);

  const handleToggleFlag = async (flagId: string, currentEnabled: boolean) => {
    const { error } = await supabase
      .from('feature_flags')
      .update({ enabled: !currentEnabled })
      .eq('id', flagId);

    if (error) {
      toast.error('Failed to toggle feature flag');
    } else {
      toast.success('Feature flag state updated!');
      fetchAdminData();
    }
  };

  const handleTogglePlan = async (userId: string, currentPlan: 'free' | 'premium') => {
    const nextPlan = currentPlan === 'premium' ? 'free' : 'premium';
    const { error } = await supabase
      .from('profiles')
      .update({ plan: nextPlan })
      .eq('id', userId);

    if (error) {
      toast.error('Failed to update user subscription');
    } else {
      toast.success(`User plan updated to ${nextPlan}!`);
      fetchAdminData();
    }
  };

  if (!isAdmin) {
    return (
      <div className="mx-auto w-full max-w-lg p-12 text-center space-y-4">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-rose-500/10 text-rose-400 border border-rose-500/20 mx-auto">
          <Shield className="h-8 w-8" />
        </div>
        <h2 className="text-xl font-bold text-white">Admin Access Required</h2>
        <p className="text-xs text-zinc-500 max-w-sm mx-auto leading-relaxed">
          This workspace dashboard requires explicit user account privileges set to `role = admin` in profiles database.
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-7xl p-4 md:p-6 lg:p-8 space-y-6">
      {/* Title */}
      <div className="border-b border-white/5 pb-4">
        <h1 className="text-3xl font-bold tracking-tight text-white bg-gradient-to-r from-white to-zinc-400 bg-clip-text text-transparent flex items-center gap-2.5">
          <Shield className="h-8 w-8 text-indigo-400" />
          Admin Panel Console
        </h1>
        <p className="mt-1 text-sm text-zinc-400">
          Modify system-wide feature flags, toggle plans, ban users, and view platform telemetry.
        </p>
      </div>

      {/* Stats overview */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="rounded-xl border border-white/5 bg-white/[0.01] p-4 text-center">
          <span className="block text-[10px] text-zinc-500 uppercase tracking-widest mb-1 font-semibold">Total Students</span>
          <span className="text-2xl font-bold text-white">{users.length}</span>
        </div>
        <div className="rounded-xl border border-white/5 bg-white/[0.01] p-4 text-center">
          <span className="block text-[10px] text-zinc-500 uppercase tracking-widest mb-1 font-semibold">Premium users</span>
          <span className="text-2xl font-bold text-indigo-400">
            {users.filter((u) => u.plan === 'premium').length}
          </span>
        </div>
        <div className="rounded-xl border border-white/5 bg-white/[0.01] p-4 text-center">
          <span className="block text-[10px] text-zinc-500 uppercase tracking-widest mb-1 font-semibold">Active flags</span>
          <span className="text-2xl font-bold text-emerald-400">
            {flags.filter((f) => f.enabled).length} / {flags.length}
          </span>
        </div>
        <div className="rounded-xl border border-white/5 bg-white/[0.01] p-4 text-center">
          <span className="block text-[10px] text-zinc-500 uppercase tracking-widest mb-1 font-semibold">Banned reports</span>
          <span className="text-2xl font-bold text-rose-500">{reports.length}</span>
        </div>
      </div>

      {/* Sub tabs switcher */}
      <div className="flex rounded-xl bg-white/5 p-1 border border-white/5 w-fit">
        {(['users', 'flags', 'reports'] as const).map((t) => (
          <button
            key={t}
            onClick={() => setActiveSubTab(t)}
            className={cn(
              'rounded-lg px-4 py-2 text-xs font-semibold uppercase tracking-wider transition-all duration-200',
              activeSubTab === t ? 'bg-indigo-600 text-white shadow-md' : 'text-zinc-400 hover:text-white'
            )}
          >
            {t === 'users' && 'Student list'}
            {t === 'flags' && 'Feature Flags'}
            {t === 'reports' && 'Abuse Reports'}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex h-64 items-center justify-center rounded-2xl border border-white/5 bg-white/[0.02]">
          <Loader2 className="h-8 w-8 animate-spin text-indigo-500" />
        </div>
      ) : (
        <div className="space-y-4">
          {/* Tab 1: User list */}
          {activeSubTab === 'users' && (
            <div className="rounded-xl border border-white/5 bg-white/[0.01] overflow-hidden">
              <table className="w-full text-left text-xs text-zinc-400 border-collapse">
                <thead className="bg-white/5 uppercase tracking-wider text-zinc-300 font-semibold">
                  <tr>
                    <th className="p-3.5">Student</th>
                    <th className="p-3.5">Email</th>
                    <th className="p-3.5">Joined date</th>
                    <th className="p-3.5">System Role</th>
                    <th className="p-3.5">Plan tier</th>
                    <th className="p-3.5">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {users.map((user) => (
                    <tr key={user.id} className="hover:bg-white/[0.01]">
                      <td className="p-3.5 font-semibold text-white">{user.name}</td>
                      <td className="p-3.5 font-mono">{user.email}</td>
                      <td className="p-3.5">{formatDate(user.createdAt)}</td>
                      <td className="p-3.5 capitalize font-semibold">{user.role}</td>
                      <td className="p-3.5">
                        <span className={cn(
                          'rounded-full px-2.5 py-0.5 font-bold uppercase tracking-wider',
                          user.plan === 'premium' ? 'bg-indigo-600/10 text-indigo-400 border border-indigo-500/20' : 'bg-zinc-800 text-zinc-500'
                        )}>
                          {user.plan}
                        </span>
                      </td>
                      <td className="p-3.5">
                        <button
                          onClick={() => handleTogglePlan(user.id, user.plan)}
                          className="rounded-lg bg-white/5 border border-white/10 px-3 py-1.5 hover:bg-white/10 text-[10px] font-semibold text-white transition"
                        >
                          Toggle Plan
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Tab 2: Feature flags */}
          {activeSubTab === 'flags' && (
            <div className="grid gap-4 sm:grid-cols-2">
              {flags.map((flag) => (
                <div key={flag.id} className="rounded-xl border border-white/5 bg-white/[0.01] p-5 flex items-center justify-between gap-4">
                  <div className="space-y-1">
                    <span className="font-bold text-white block text-sm">{flag.key}</span>
                    <p className="text-xs text-zinc-400 font-sans leading-relaxed">{flag.description}</p>
                    {flag.planRequired && (
                      <span className="inline-block rounded bg-indigo-500/15 border border-indigo-500/20 px-1.5 py-0.5 text-[9px] font-bold text-indigo-400 uppercase mt-2">
                        {flag.planRequired} only
                      </span>
                    )}
                  </div>
                  <button onClick={() => handleToggleFlag(flag.id, flag.enabled)}>
                    {flag.enabled ? (
                      <ToggleRight className="h-9 w-9 text-indigo-500" />
                    ) : (
                      <ToggleLeft className="h-9 w-9 text-zinc-600" />
                    )}
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Tab 3: Abuse reports */}
          {activeSubTab === 'reports' && (
            <div className="rounded-xl border border-white/5 bg-white/[0.01] p-6 text-center space-y-3">
              <AlertTriangle className="h-8 w-8 text-zinc-600 mx-auto" />
              <h3 className="text-sm font-semibold text-white">No active abuse reports</h3>
              <p className="text-xs text-zinc-500 max-w-xs mx-auto">
                Any flagged study rooms, groups, or chat accounts will appear here for review.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
