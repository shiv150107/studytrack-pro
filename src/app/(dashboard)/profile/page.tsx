'use client';

import React, { useState, useEffect } from 'react';
import { User, Mail, Shield, Bell, Check, Loader2, Sparkles, AlertTriangle, Camera } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { createClient } from '@/lib/supabase/client';
import { useDashboardStats } from '@/hooks/useFirestore';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

export default function ProfilePage() {
  const { profile, refreshProfile } = useAuth();
  const { stats } = useDashboardStats();
  const supabase = createClient();

  const [isLoading, setIsLoading] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  // Form states
  const [formName, setFormName] = useState('');
  const [formClass, setFormClass] = useState('10');
  const [formSchool, setFormSchool] = useState('');
  const [formTargetExam, setFormTargetExam] = useState('CBSE Board');
  const [formGoal, setFormGoal] = useState(4);
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);

  // Toggle settings states
  const [pushEnabled, setPushEnabled] = useState(true);
  const [cbseEnabled, setCbseEnabled] = useState(false);

  useEffect(() => {
    if (profile) {
      setFormName(profile.name);
      setFormClass(profile.class);
      setFormSchool(profile.school);
      setFormTargetExam(profile.targetExam);
      setFormGoal(profile.dailyStudyGoal);
      setPhotoUrl(profile.photoUrl);
      setPushEnabled(profile.notificationsEnabled);
      setCbseEnabled(profile.cbseModeEnabled);
    }
  }, [profile]);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { error } = await supabase
        .from('profiles')
        .update({
          name: formName,
          class: formClass,
          school: formSchool,
          target_exam: formTargetExam,
          daily_study_goal: formGoal,
          notifications_enabled: pushEnabled,
          cbse_mode_enabled: cbseEnabled,
          updated_at: new Date().toISOString(),
        })
        .eq('id', user.id);

      if (error) throw error;
      toast.success('Profile updated successfully!');
      await refreshProfile();
    } catch (err: any) {
      console.error(err);
      toast.error(err.message || 'Failed to update profile');
    } finally {
      setIsLoading(false);
    }
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const fileExt = file.name.split('.').pop();
      const filePath = `${user.id}/avatar.${fileExt}`;

      // Upload file to Supabase storage bucket 'avatars'
      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(filePath, file, { upsert: true });

      if (uploadError) throw uploadError;

      // Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from('avatars')
        .getPublicUrl(filePath);

      // Update profiles photo_url
      const { error: profileError } = await supabase
        .from('profiles')
        .update({ photo_url: publicUrl })
        .eq('id', user.id);

      if (profileError) throw profileError;

      setPhotoUrl(publicUrl);
      toast.success('Avatar uploaded successfully!');
      await refreshProfile();
    } catch (err: any) {
      console.error(err);
      toast.error(err.message || 'Failed to upload avatar');
    } finally {
      setIsUploading(false);
    }
  };

  const handleUpgrade = async () => {
    try {
      toast.loading('Redirecting to Stripe Checkout...');
      const response = await fetch('/api/stripe/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ priceId: 'price_monthly' }),
      });
      const data = await response.json();
      if (data.url) {
        window.location.href = data.url;
      } else {
        toast.dismiss();
        toast.error('Failed to create stripe checkout session');
      }
    } catch (e) {
      console.error(e);
      toast.dismiss();
      toast.error('Monetization offline fallback.');
    }
  };

  return (
    <div className="mx-auto w-full max-w-4xl p-4 md:p-6 lg:p-8 space-y-6">
      {/* Title */}
      <div className="border-b border-white/5 pb-4">
        <h1 className="text-3xl font-bold tracking-tight text-white bg-gradient-to-r from-white to-zinc-400 bg-clip-text text-transparent flex items-center gap-2.5">
          <User className="h-8 w-8 text-indigo-400" />
          User Profile
        </h1>
        <p className="mt-1 text-sm text-zinc-400">
          Modify your classroom grade, mock exam syllabus details, daily studying objectives, and view subscription details.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {/* Left column: Profile Card & Sub status */}
        <div className="md:col-span-1 space-y-6">
          {/* Avatar Details */}
          <div className="rounded-xl border border-white/5 bg-white/[0.01] p-6 flex flex-col items-center text-center space-y-4">
            <div className="relative group">
              <div className="h-24 w-24 rounded-full overflow-hidden border-2 border-indigo-500 bg-zinc-800 flex items-center justify-center">
                {photoUrl ? (
                  <img src={photoUrl} alt="Avatar" className="h-full w-full object-cover" />
                ) : (
                  <span className="text-3xl font-bold text-white uppercase">{formName.charAt(0) || 'U'}</span>
                )}
              </div>
              <label htmlFor="avatar-file" className="absolute bottom-0 right-0 p-1.5 bg-indigo-600 rounded-full cursor-pointer hover:bg-indigo-500 transition shadow">
                <Camera className="h-4 w-4 text-white" />
                <input
                  id="avatar-file"
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarUpload}
                  className="hidden"
                  disabled={isUploading}
                />
              </label>
            </div>
            {isUploading && <p className="text-[10px] text-zinc-400 animate-pulse">Uploading photo...</p>}

            <div>
              <h2 className="font-bold text-white text-base">{formName || 'StudyTrack User'}</h2>
              <span className="text-xs text-zinc-500">{profile?.email}</span>
            </div>

            {/* Level stats */}
            <div className="w-full border-t border-white/5 pt-3 grid grid-cols-3 gap-2 text-xs">
              <div>
                <span className="block text-zinc-500">Level</span>
                <span className="font-bold text-white">{profile?.level ?? 1}</span>
              </div>
              <div>
                <span className="block text-zinc-500">XP</span>
                <span className="font-bold text-indigo-400">{profile?.xp ?? 0}</span>
              </div>
              <div>
                <span className="block text-zinc-500">Coins</span>
                <span className="font-bold text-amber-500">{profile?.coins ?? 0}</span>
              </div>
            </div>
          </div>

          {/* Subscription plan card */}
          <div className="rounded-xl border border-white/5 bg-white/[0.01] p-5 space-y-3">
            <h3 className="text-sm font-semibold text-white uppercase tracking-wider flex items-center gap-1.5">
              <Shield className="h-4.5 w-4.5 text-indigo-400" />
              SaaS Plan Status
            </h3>
            <div className="bg-black/20 p-3 rounded-lg border border-white/5 flex items-center justify-between text-xs">
              <span className="text-zinc-400">Current Plan:</span>
              <span className={cn(
                'rounded-full px-2 py-0.5 font-bold uppercase tracking-wider',
                profile?.plan === 'premium' ? 'bg-indigo-600/20 text-indigo-400 border border-indigo-500/20' : 'bg-zinc-800 text-zinc-500'
              )}>
                {profile?.plan}
              </span>
            </div>
            {profile?.plan !== 'premium' && (
              <button
                onClick={handleUpgrade}
                className="w-full flex items-center justify-center gap-1.5 rounded-lg bg-gradient-to-r from-indigo-500 to-purple-600 py-2.5 text-xs font-semibold text-white shadow hover:brightness-110 transition"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Upgrade to Premium (₹199/mo)
              </button>
            )}
          </div>
        </div>

        {/* Right column: Edit forms */}
        <div className="md:col-span-2 rounded-xl border border-white/5 bg-white/[0.01] p-6">
          <h2 className="text-lg font-semibold text-white border-b border-white/5 pb-3 mb-4">
            Profile Settings
          </h2>

          <form onSubmit={handleUpdateProfile} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              {/* Name */}
              <div>
                <label htmlFor="profileNameInput" className="block text-xs text-zinc-400 mb-1">Full Name</label>
                <input
                  id="profileNameInput"
                  type="text"
                  required
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white focus:border-indigo-500 focus:outline-none"
                />
              </div>

              {/* School */}
              <div>
                <label htmlFor="profileSchoolInput" className="block text-xs text-zinc-400 mb-1">School / Institute</label>
                <input
                  id="profileSchoolInput"
                  type="text"
                  value={formSchool}
                  onChange={(e) => setFormSchool(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white focus:border-indigo-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              {/* Class */}
              <div>
                <label htmlFor="profileClassSelect" className="block text-xs text-zinc-400 mb-1">Class / Grade</label>
                <select
                  id="profileClassSelect"
                  value={formClass}
                  onChange={(e) => setFormClass(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-[#120c24] px-4 py-3 text-sm text-white focus:border-indigo-500 focus:outline-none"
                >
                  {['6', '7', '8', '9', '10', '11', '12'].map((cls) => (
                    <option key={cls} value={cls}>Class {cls}</option>
                  ))}
                </select>
              </div>

              {/* Target Exam */}
              <div>
                <label htmlFor="profileExamSelect" className="block text-xs text-zinc-400 mb-1">Target Exam</label>
                <select
                  id="profileExamSelect"
                  value={formTargetExam}
                  onChange={(e) => setFormTargetExam(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-[#120c24] px-4 py-3 text-sm text-white focus:border-indigo-500 focus:outline-none"
                >
                  {['CBSE Board', 'JEE Main', 'JEE Advanced', 'NEET', 'UPSC', 'CAT', 'Other'].map((exam) => (
                    <option key={exam} value={exam}>{exam}</option>
                  ))}
                </select>
              </div>

              {/* Daily Study Goal */}
              <div>
                <label htmlFor="profileGoalInput" className="block text-xs text-zinc-400 mb-1">Daily Study Target (Hrs)</label>
                <input
                  id="profileGoalInput"
                  type="number"
                  min={1}
                  max={24}
                  value={formGoal}
                  onChange={(e) => setFormGoal(parseInt(e.target.value))}
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white focus:border-indigo-500 focus:outline-none"
                />
              </div>
            </div>

            {/* Notification settings & special modes */}
            <div className="border-t border-white/5 pt-4 space-y-4">
              <h3 className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-2">Configurations</h3>
              <div className="flex items-center justify-between">
                <div>
                  <span className="block text-sm font-semibold text-white">Browser Notifications</span>
                  <span className="block text-xs text-zinc-500">Enable spaced recall reminders and session completions.</span>
                </div>
                <input
                  type="checkbox"
                  checked={pushEnabled}
                  onChange={(e) => setPushEnabled(e.target.checked)}
                  className="h-4 w-4 accent-indigo-500"
                />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <span className="block text-sm font-semibold text-white">CBSE Class 10 Syllabus Mode</span>
                  <span className="block text-xs text-zinc-500">Integrate pre-loaded chapter structures and marks weightage.</span>
                </div>
                <input
                  type="checkbox"
                  checked={cbseEnabled}
                  onChange={(e) => setCbseEnabled(e.target.checked)}
                  className="h-4 w-4 accent-indigo-500"
                />
              </div>
            </div>

            {/* Save Profile Button */}
            <div className="flex justify-end pt-4 border-t border-white/5">
              <button
                type="submit"
                disabled={isLoading}
                className="rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 px-5 py-3 text-sm font-semibold text-white hover:brightness-110 active:scale-95 disabled:opacity-50 transition"
              >
                {isLoading ? (
                  <span className="flex items-center gap-2">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Saving...
                  </span>
                ) : (
                  'Save Settings'
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
