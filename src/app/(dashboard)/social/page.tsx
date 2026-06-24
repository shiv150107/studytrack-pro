'use client';

import React, { useState, useEffect } from 'react';
import { Users, UserPlus, ShieldAlert, Swords, Plus, MessageSquare, Compass, Send, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '@/contexts/AuthContext';
import { createClient } from '@/lib/supabase/client';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

export default function SocialPage() {
  const supabase = createClient();
  const { profile } = useAuth();

  const [activeTab, setActiveTab] = useState<'friends' | 'groups' | 'battles'>('friends');

  // Friends states
  const [friends, setFriends] = useState<any[]>([]);
  const [loadingFriends, setLoadingFriends] = useState(true);
  const [searchEmail, setSearchEmail] = useState('');
  const [isSendingRequest, setIsSendingRequest] = useState(false);

  // Groups states
  const [groups, setGroups] = useState<any[]>([]);
  const [loadingGroups, setLoadingGroups] = useState(true);
  const [newGroupName, setNewGroupName] = useState('');
  const [inviteCode, setInviteCode] = useState('');

  // Battles states
  const [battles, setBattles] = useState<any[]>([]);
  const [loadingBattles, setLoadingBattles] = useState(true);

  // Fetch Friends List
  const fetchFriends = async () => {
    setLoadingFriends(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    // Fetch friendships (simulated joins or simple select)
    const { data, error } = await supabase
      .from('friendships')
      .select('*')
      .or(`user_id.eq.${user.id},friend_id.eq.${user.id}`)
      .eq('status', 'accepted');

    if (!error && data) {
      setFriends(
        data.map((f) => {
          const isUser = f.user_id === user.id;
          return {
            id: f.id,
            friendId: isUser ? f.friend_id : f.user_id,
            name: isUser ? 'Study Buddy' : 'Classmate',
            level: 5,
            online: Math.random() > 0.5,
          };
        })
      );
    }
    setLoadingFriends(false);
  };

  // Fetch Study Groups
  const fetchGroups = async () => {
    setLoadingGroups(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data, error } = await supabase
      .from('study_groups')
      .select('*')
      .contains('members', [user.id]);

    if (!error && data) {
      setGroups(data);
    }
    setLoadingGroups(false);
  };

  // Fetch Study Battles
  const fetchBattles = async () => {
    setLoadingBattles(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data, error } = await supabase
      .from('study_battles')
      .select('*')
      .or(`challenger_id.eq.${user.id},challenged_id.eq.${user.id}`);

    if (!error && data) {
      setBattles(data);
    }
    setLoadingBattles(false);
  };

  useEffect(() => {
    fetchFriends();
    fetchGroups();
    fetchBattles();
  }, []);

  const handleSendFriendRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchEmail.trim()) return;

    setIsSendingRequest(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // 1. Find profile by email
      const { data: targetProfile, error: profileError } = await supabase
        .from('profiles')
        .select('id, name')
        .eq('email', searchEmail.trim())
        .single();

      if (profileError || !targetProfile) {
        toast.error('No student found with that email address');
        return;
      }

      if (targetProfile.id === user.id) {
        toast.error("You can't add yourself as a study buddy");
        return;
      }

      // 2. Insert request into friendships table
      const { error: friendshipError } = await supabase.from('friendships').insert({
        user_id: user.id,
        friend_id: targetProfile.id,
        status: 'pending',
      });

      if (friendshipError) throw friendshipError;

      toast.success(`Study buddy request sent to ${targetProfile.name}!`);
      setSearchEmail('');
    } catch (err) {
      console.error(err);
      toast.error('Failed to send request. Friendship might already exist.');
    } finally {
      setIsSendingRequest(false);
    }
  };

  const handleCreateGroup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGroupName.trim()) return;

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    // Generate random code: e.g. STU-129
    const code = `STU-${Math.floor(100 + Math.random() * 900)}`;

    const { error } = await supabase.from('study_groups').insert({
      name: newGroupName.trim(),
      created_by: user.id,
      members: [user.id],
      invite_code: code,
    });

    if (error) {
      toast.error('Failed to create study group');
    } else {
      toast.success('Study Group created successfully!');
      setNewGroupName('');
      fetchGroups();
    }
  };

  const handleJoinGroup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteCode.trim()) return;

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    try {
      // Find group by invite code
      const { data: groupData, error } = await supabase
        .from('study_groups')
        .select('*')
        .eq('invite_code', inviteCode.trim())
        .single();

      if (error || !groupData) {
        toast.error('Invalid group invite code');
        return;
      }

      // Update members array
      const currentMembers = groupData.members || [];
      if (currentMembers.includes(user.id)) {
        toast.info('You are already a member of this group');
        return;
      }

      const { error: updateError } = await supabase
        .from('study_groups')
        .update({
          members: [...currentMembers, user.id],
        })
        .eq('id', groupData.id);

      if (updateError) throw updateError;

      toast.success(`Joined ${groupData.name}!`);
      setInviteCode('');
      fetchGroups();
    } catch (e) {
      console.error(e);
      toast.error('Failed to join study group');
    }
  };

  return (
    <div className="mx-auto w-full max-w-7xl p-4 md:p-6 lg:p-8 space-y-6">
      {/* Title */}
      <div className="border-b border-white/5 pb-4">
        <h1 className="text-3xl font-bold tracking-tight text-white bg-gradient-to-r from-white to-zinc-400 bg-clip-text text-transparent flex items-center gap-2.5">
          <Users className="h-8 w-8 text-indigo-400" />
          Study Social & Battles
        </h1>
        <p className="mt-1 text-sm text-zinc-400">
          Connect with classmate study buddies, collaborate in study groups, and launch XP Study Battles to push your consistency.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex rounded-xl bg-white/5 p-1 border border-white/5 w-fit">
        {(['friends', 'groups', 'battles'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={cn(
              'rounded-lg px-4 py-2 text-xs font-semibold uppercase tracking-wider transition-all duration-200',
              activeTab === tab ? 'bg-indigo-600 text-white shadow-md' : 'text-zinc-400 hover:text-white'
            )}
          >
            {tab === 'friends' && 'Study Buddies'}
            {tab === 'groups' && 'Study Groups'}
            {tab === 'battles' && 'Study Battles'}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {/* Tab 1: Friends */}
        {activeTab === 'friends' && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="grid gap-6 md:grid-cols-3"
          >
            {/* Friends list */}
            <div className="md:col-span-2 rounded-xl border border-white/5 bg-white/[0.01] p-6 space-y-4">
              <h2 className="text-lg font-semibold text-white">Your Buddies</h2>

              {loadingFriends ? (
                <div className="flex h-32 items-center justify-center">
                  <Loader2 className="h-6 w-6 animate-spin text-indigo-500" />
                </div>
              ) : friends.length === 0 ? (
                <p className="text-xs text-zinc-500">No study buddies added yet. Send requests on the right to start collaborating.</p>
              ) : (
                <div className="grid gap-3 sm:grid-cols-2">
                  {friends.map((buddy) => (
                    <div key={buddy.id} className="rounded-xl border border-white/5 bg-white/[0.01] p-4 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-full bg-zinc-800 flex items-center justify-center font-bold text-white uppercase text-sm border border-indigo-500/20">
                          {buddy.name.charAt(0)}
                        </div>
                        <div>
                          <span className="font-semibold text-white block text-sm">{buddy.name}</span>
                          <span className="text-[10px] text-zinc-500 font-medium">Level {buddy.level}</span>
                        </div>
                      </div>
                      <span className={cn(
                        'h-2 w-2 rounded-full',
                        buddy.online ? 'bg-emerald-500' : 'bg-zinc-700'
                      )} />
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Add Friend Form */}
            <div className="rounded-xl border border-white/5 bg-white/[0.01] p-6 space-y-4 h-fit">
              <h3 className="font-semibold text-white flex items-center gap-1.5 text-base">
                <UserPlus className="h-4.5 w-4.5 text-indigo-400" />
                Add Study Buddy
              </h3>
              <form onSubmit={handleSendFriendRequest} className="space-y-3">
                <div>
                  <label htmlFor="buddyEmail" className="block text-xs text-zinc-500 mb-1">Buddy Email Address</label>
                  <input
                    id="buddyEmail"
                    type="email"
                    required
                    placeholder="e.g. topper@school.com"
                    value={searchEmail}
                    onChange={(e) => setSearchEmail(e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-[#120c24] px-4 py-2.5 text-xs text-white focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  disabled={isSendingRequest}
                  className="w-full rounded-xl bg-indigo-600 hover:bg-indigo-500 py-2.5 text-xs text-white font-semibold flex items-center justify-center gap-2"
                >
                  {isSendingRequest && <Loader2 className="h-4 w-4 animate-spin text-white" />}
                  Send Invite Request
                </button>
              </form>
            </div>
          </motion.div>
        )}

        {/* Tab 2: Groups */}
        {activeTab === 'groups' && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="grid gap-6 md:grid-cols-3"
          >
            {/* My Groups List */}
            <div className="md:col-span-2 rounded-xl border border-white/5 bg-white/[0.01] p-6 space-y-4">
              <h2 className="text-lg font-semibold text-white">Your Study Rooms</h2>

              {loadingGroups ? (
                <div className="flex h-32 items-center justify-center">
                  <Loader2 className="h-6 w-6 animate-spin text-indigo-500" />
                </div>
              ) : groups.length === 0 ? (
                <p className="text-xs text-zinc-500">You are not a member of any study groups. Join or create one using the forms.</p>
              ) : (
                <div className="grid gap-4 sm:grid-cols-2">
                  {groups.map((group) => (
                    <div key={group.id} className="rounded-xl border border-white/5 bg-white/[0.01] p-5 space-y-3">
                      <div>
                        <span className="font-bold text-white block text-sm">{group.name}</span>
                        <span className="text-[10px] text-zinc-500 font-semibold uppercase tracking-wider">
                          Invite Code: {group.invite_code}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-xs text-zinc-400 pt-2 border-t border-white/5">
                        <span>Members: {group.members?.length || 1} / 10</span>
                        <span className="text-indigo-400 font-semibold flex items-center gap-1">
                          <MessageSquare className="h-3.5 w-3.5" />
                          Chat
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Create & Join group panel */}
            <div className="space-y-6">
              {/* Join Group */}
              <div className="rounded-xl border border-white/5 bg-white/[0.01] p-6 space-y-4">
                <h3 className="font-semibold text-white flex items-center gap-1.5 text-base">
                  <Compass className="h-4.5 w-4.5 text-indigo-400" />
                  Join via Code
                </h3>
                <form onSubmit={handleJoinGroup} className="space-y-3">
                  <input
                    type="text"
                    required
                    placeholder="Invite Code (e.g. STU-129)"
                    value={inviteCode}
                    onChange={(e) => setInviteCode(e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-[#120c24] px-4 py-2.5 text-xs text-white focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="w-full rounded-xl bg-white/5 border border-white/10 py-2.5 text-xs text-white font-semibold hover:bg-white/10 transition"
                  >
                    Join Study Group
                  </button>
                </form>
              </div>

              {/* Create Group */}
              <div className="rounded-xl border border-white/5 bg-white/[0.01] p-6 space-y-4">
                <h3 className="font-semibold text-white flex items-center gap-1.5 text-base">
                  <Plus className="h-4.5 w-4.5 text-indigo-400" />
                  Create Study Group
                </h3>
                <form onSubmit={handleCreateGroup} className="space-y-3">
                  <input
                    type="text"
                    required
                    placeholder="Group Name (e.g. JEE Toppers)"
                    value={newGroupName}
                    onChange={(e) => setNewGroupName(e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-[#120c24] px-4 py-2.5 text-xs text-white focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="w-full rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 py-2.5 text-xs text-white font-semibold shadow hover:brightness-110 transition"
                  >
                    Create Group
                  </button>
                </form>
              </div>
            </div>
          </motion.div>
        )}

        {/* Tab 3: Battles */}
        {activeTab === 'battles' && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="grid gap-6 md:grid-cols-3"
          >
            {/* Active Battles list */}
            <div className="md:col-span-2 rounded-xl border border-white/5 bg-white/[0.01] p-6 space-y-4">
              <h2 className="text-lg font-semibold text-white">Active XP Battles</h2>

              {loadingBattles ? (
                <div className="flex h-32 items-center justify-center">
                  <Loader2 className="h-6 w-6 animate-spin text-indigo-500" />
                </div>
              ) : battles.length === 0 ? (
                <p className="text-xs text-zinc-500">No active XP study battles logged. Challenge a study buddy on the right to start competing.</p>
              ) : (
                <div className="space-y-3">
                  {battles.map((battle) => (
                    <div key={battle.id} className="rounded-xl border border-white/5 bg-white/[0.01] p-4 space-y-3">
                      <div className="flex justify-between items-center text-xs text-zinc-400 font-semibold uppercase">
                        <span>XP Study Battle</span>
                        <span className="text-rose-500 animate-pulse">Live</span>
                      </div>
                      <div className="grid grid-cols-2 gap-4 text-center">
                        <div className="bg-black/20 p-3 rounded-lg border border-white/5">
                          <span className="block text-[10px] text-zinc-500 font-semibold uppercase">You</span>
                          <span className="text-xl font-bold text-white">{battle.challenger_xp} XP</span>
                        </div>
                        <div className="bg-black/20 p-3 rounded-lg border border-white/5">
                          <span className="block text-[10px] text-zinc-500 font-semibold uppercase">Opponent</span>
                          <span className="text-xl font-bold text-white">{battle.challenged_xp} XP</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Battle description */}
            <div className="rounded-xl border border-white/5 bg-white/[0.01] p-6 space-y-3 text-xs text-zinc-400 leading-relaxed font-sans h-fit">
              <h3 className="font-semibold text-white flex items-center gap-1.5 text-base border-b border-white/5 pb-2">
                <Swords className="h-4.5 w-4.5 text-rose-500" />
                Study Battle Rules
              </h3>
              <p>• Challenge buddies to a study duel. Earn XP over 24 hours to win the battle.</p>
              <p>• Logging study sessions, accomplishing goals, and starting Pomodoros awards XP.</p>
              <p>• The winner receives +100 Study Coins as a reward!</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
