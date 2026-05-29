import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, RefreshControl } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { ScreenWrapper } from '../../components/ui/ScreenWrapper';
import { useAuthStore } from '../../store/authStore';
import { supabase } from '../../lib/supabase';
import { SpotlightCard } from '../../components/ui/SpotlightCard';
import { Tilt3DCard } from '../../components/ui/Tilt3DCard';
import { CountUp } from '../../components/ui/CountUp';

export default function HomeDashboard() {
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  
  const [profile, setProfile] = useState<{ xp: number, level: number } | null>(null);
  const [balance, setBalance] = useState(0);
  const [recentActivity, setRecentActivity] = useState<any[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const fetchProfile = async () => {
    if (user?.id) {
      // 1. Fetch Profile
      const { data } = await supabase.from('profiles').select('xp, level').eq('id', user.id).single();
      if (data) setProfile(data);

      // 2. Fetch Wallet Balance
      const { data: txs } = await supabase.from('reward_transactions').select('*').eq('user_id', user.id).order('created_at', { ascending: false });
      if (txs) {
        let calcBalance = 0;
        txs.forEach(tx => {
          if (tx.transaction_type === 'earned') calcBalance += tx.amount;
          if (tx.transaction_type === 'spent') calcBalance -= tx.amount;
        });
        setBalance(calcBalance);
      }

      // 3. Fetch Recent Activities (completions + transactions combined)
      const { data: completions } = await supabase.from('task_completions').select('*').eq('user_id', user.id).order('created_at', { ascending: false }).limit(3);
      const combined: any[] = [];
      if (completions) {
        completions.forEach(c => combined.push({ ...c, type: 'completion' }));
      }
      if (txs) {
        txs.slice(0, 3).forEach(tx => combined.push({ ...tx, type: 'transaction' }));
      }
      combined.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
      setRecentActivity(combined.slice(0, 4));
    }
  };

  useEffect(() => {
    fetchProfile();
  }, [user]);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchProfile();
    setRefreshing(false);
  };

  const getGreeting = () => {
    const hrs = new Date().getHours();
    if (hrs < 12) return { text: 'Good morning', icon: 'sun', color: '#F59E0B' };
    if (hrs < 18) return { text: 'Good afternoon', icon: 'sunset', color: '#EC4899' };
    return { text: 'Good evening', icon: 'moon', color: '#818CF8' };
  };
  const greeting = getGreeting();

  const displayName = user?.email?.split('@')[0] || 'Friend';
  const xp = profile?.xp || 0;
  const level = profile?.level || 1;
  const xpForNextLevel = level * 200;
  const progressPercent = Math.min((xp / xpForNextLevel) * 100, 100);

  return (
    <ScreenWrapper className="bg-background-light dark:bg-background-dark mesh-glow-1 dark:mesh-glow-dark">
      <ScrollView 
        contentContainerStyle={{ padding: 24, paddingBottom: 110 }}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        
        {/* Header Section */}
        <View className="mb-8 flex-row justify-between items-center">
          <View>
            <View className="flex-row items-center mb-1">
              <Feather name={greeting.icon as any} size={16} color={greeting.color} />
              <Text className="text-gray-400 dark:text-gray-500 text-xs ml-2 font-bold tracking-widest uppercase">{greeting.text},</Text>
            </View>
            <Text className="text-3xl font-black text-text-light dark:text-text-dark capitalize tracking-tight">
              {displayName} 👋
            </Text>
          </View>
          <TouchableOpacity 
            className="w-12 h-12 bg-white/70 dark:bg-surface-dark/70 border border-gray-100 dark:border-gray-800 rounded-2xl items-center justify-center shadow-premium ripple-container hover:scale-105 active:scale-95 transition-all duration-300"
            onPress={() => router.push('/(tabs)/profile')}
          >
            <Feather name="user" size={20} color="#10B981" />
          </TouchableOpacity>
        </View>

        {/* Wellness Stats Row */}
        <View className="flex-row justify-between mb-8">
          {/* Level & XP Progress Card */}
          <SpotlightCard className="flex-1 bg-white/70 dark:bg-surface-dark/70 glass-panel p-6 rounded-[28px] mr-2 border border-white/50 dark:border-white/5 shadow-premium justify-between">
            <View className="flex-row justify-between items-center mb-4">
              <View className="flex-row items-center bg-amber-500/10 border border-amber-500/20 px-3 py-1 rounded-full shadow-glow-gold float-gentle">
                <Feather name="star" size={12} color="#F59E0B" />
                <CountUp target={level} className="ml-1.5 text-xs font-black text-amber-600 dark:text-amber-400" prefix="Lvl " />
              </View>
            </View>
            <Text className="text-gray-400 dark:text-gray-500 text-[10px] font-black tracking-widest uppercase mb-1.5">
              <CountUp target={xp} className="text-gray-400 dark:text-gray-500 text-[10px] font-black" /> / {xpForNextLevel} XP
            </Text>
            <View className="h-2.5 w-full bg-gray-200 dark:bg-gray-800 rounded-full overflow-hidden">
              <View 
                className="h-full bg-gradient-to-r from-amber-400 to-amber-500 rounded-full shadow-glow-gold" 
                style={{ width: `${progressPercent}%` }} 
              />
            </View>
          </SpotlightCard>

          {/* Wallet Coins Card */}
          <SpotlightCard 
            className="flex-1 bg-white/70 dark:bg-surface-dark/70 glass-panel p-6 rounded-[28px] ml-2 border border-white/50 dark:border-white/5 shadow-premium justify-between hover:scale-[1.02] hover:shadow-glow-gold transition-all duration-300"
            spotlightColor="rgba(245, 158, 11, 0.12)"
          >
            <TouchableOpacity onPress={() => router.push('/wallet')} activeOpacity={0.8} className="flex-1">
              <View className="flex-row justify-between items-center mb-2">
                <View className="flex-row items-center bg-primary/10 border border-primary/20 px-3 py-1 rounded-full shadow-glow-amethyst float-gentle-slow">
                  <View className="w-4.5 h-4.5 rounded-full bg-amber-400 items-center justify-center mr-1.5 shadow-sm border border-white/20">
                    <Text className="text-[9px] font-black text-white">M</Text>
                  </View>
                  <Text className="font-black text-xs text-primary">Coins</Text>
                </View>
              </View>
              <CountUp target={balance} className="text-3xl font-black text-text-light dark:text-text-dark mt-2 tracking-tight" />
            </TouchableOpacity>
          </SpotlightCard>
        </View>

        {/* Daily Quote / Mood Card */}
        <SpotlightCard className="bg-gradient-to-tr from-primary/15 via-transparent to-secondary/15 rounded-3xl p-6 mb-8 border border-primary/10 dark:border-white/5 shadow-glow-amethyst relative overflow-hidden glass-panel">
          <View className="absolute right-[-15] bottom-[-20] opacity-5">
            <Feather name="sun" size={100} color="#10B981" />
          </View>
          <View className="flex-row items-center mb-4">
            <View className="w-9 h-9 rounded-xl bg-primary/20 items-center justify-center border border-primary/30">
              <Feather name="feather" size={16} color="#10B981" />
            </View>
            <Text className="ml-2.5 font-black text-primary text-[10px] uppercase tracking-widest">Daily Inspiration</Text>
          </View>
          <Text className="text-text-light dark:text-text-dark text-base font-bold leading-relaxed italic">
            &ldquo;Your mind is a garden, your thoughts are the seeds. You can grow flowers, or you can grow weeds.&rdquo;
          </Text>
        </SpotlightCard>

        {/* Quick Actions */}
        <Text className="text-lg font-black text-text-light dark:text-text-dark mb-4 uppercase tracking-widest text-[10px] opacity-60">Quick Actions</Text>
        <View className="flex-row justify-between flex-wrap mb-6">
          
          <Tilt3DCard 
            className="w-[48%] bg-white/70 dark:bg-surface-dark/70 glass-panel p-5 rounded-3xl mb-4 shadow-premium border border-white/50 dark:border-white/5 flex-col justify-between h-36"
            glowColor="rgba(16,185,129,0.3)"
          >
            <TouchableOpacity onPress={() => router.push('/(tabs)/wellness')} activeOpacity={0.8} className="flex-1 justify-between">
              <View className="w-10 h-10 bg-primary/10 border border-primary/20 rounded-2xl items-center justify-center">
                <Feather name="activity" size={18} color="#10B981" />
              </View>
              <View>
                <Text className="font-extrabold text-text-light dark:text-text-dark text-base">Log Mood</Text>
                <Text className="text-gray-400 dark:text-gray-500 text-[11px] mt-0.5 font-medium">Track your reflections</Text>
              </View>
            </TouchableOpacity>
          </Tilt3DCard>

          <Tilt3DCard 
            className="w-[48%] bg-white/70 dark:bg-surface-dark/70 glass-panel p-5 rounded-3xl mb-4 shadow-premium border border-white/50 dark:border-white/5 flex-col justify-between h-36"
            glowColor="rgba(132,204,22,0.3)"
          >
            <TouchableOpacity onPress={() => router.push('/(tabs)/marketplace')} activeOpacity={0.8} className="flex-1 justify-between">
              <View className="w-10 h-10 bg-secondary/10 border border-secondary/20 rounded-2xl items-center justify-center">
                <Feather name="shopping-bag" size={18} color="#84CC16" />
              </View>
              <View>
                <Text className="font-extrabold text-text-light dark:text-text-dark text-base">Shop Eco</Text>
                <Text className="text-gray-400 dark:text-gray-500 text-[11px] mt-0.5 font-medium">Redeem green goods</Text>
              </View>
            </TouchableOpacity>
          </Tilt3DCard>

        </View>

        {/* Recent Activity */}
        <Text className="text-lg font-black text-text-light dark:text-text-dark mb-4 uppercase tracking-widest text-[10px] opacity-60">Recent Activity</Text>
        <View className="bg-white/70 dark:bg-surface-dark/70 glass-panel p-6 rounded-[32px] border border-white/50 dark:border-white/5 shadow-premium mb-4">
          {recentActivity.length === 0 ? (
            <Text className="text-gray-400 dark:text-gray-500 text-center py-6 text-sm font-semibold">No recent activity. Start logging your mood or redeem rewards!</Text>
          ) : (
            recentActivity.map((activity, idx) => (
              <View 
                key={activity.id || idx} 
                className={`flex-row justify-between items-center py-4 slide-in-item rounded-xl px-1 ${idx < recentActivity.length - 1 ? 'border-b border-gray-100/50 dark:border-gray-800/40' : ''}`}
              >
                <View className="flex-row items-center flex-1 pr-4">
                  <View 
                    className="w-10 h-10 rounded-2xl items-center justify-center mr-3 border"
                    style={{ 
                      backgroundColor: activity.type === 'completion' ? 'rgba(16,185,129,0.08)' : activity.transaction_type === 'earned' ? 'rgba(132,204,22,0.08)' : 'rgba(239,68,68,0.08)',
                      borderColor: activity.type === 'completion' ? 'rgba(16,185,129,0.15)' : activity.transaction_type === 'earned' ? 'rgba(132,204,22,0.15)' : 'rgba(239,68,68,0.15)'
                    }}
                  >
                    <Feather 
                      name={activity.type === 'completion' ? 'check' : activity.transaction_type === 'earned' ? 'arrow-down-left' : 'arrow-up-right'} 
                      size={16} 
                      color={activity.type === 'completion' ? '#10B981' : activity.transaction_type === 'earned' ? '#84CC16' : '#EF4444'} 
                    />
                  </View>
                  <View className="flex-1">
                    <Text className="font-extrabold text-text-light dark:text-text-dark text-sm" numberOfLines={1}>
                      {activity.type === 'completion' ? activity.task_title : activity.description}
                    </Text>
                    <Text className="text-gray-400 text-[10px] font-bold mt-1">
                      {new Date(activity.created_at).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                    </Text>
                  </View>
                </View>
                <Text className={`font-black text-sm ${activity.type === 'completion' ? 'text-primary' : activity.transaction_type === 'earned' ? 'text-secondary' : 'text-red-500'}`}>
                  {activity.type === 'completion' ? `+${activity.xp_awarded} XP` : activity.transaction_type === 'earned' ? `+${activity.amount} M` : `-${activity.amount} M`}
                </Text>
              </View>
            ))
          )}
        </View>

      </ScrollView>
    </ScreenWrapper>
  );
}