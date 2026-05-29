import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, RefreshControl, TouchableOpacity } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { ScreenWrapper } from '../../components/ui/ScreenWrapper';
import { Button } from '../../components/ui/Button';
import { useAuthStore } from '../../store/authStore';
import { supabase } from '../../lib/supabase';
import { useRouter } from 'expo-router';
import { Tilt3DCard } from '../../components/ui/Tilt3DCard';
import { CountUp } from '../../components/ui/CountUp';

export default function Profile() {
  const { user, signOut } = useAuthStore();
  const router = useRouter();
  
  const [profile, setProfile] = useState<{ xp: number, level: number } | null>(null);
  const [moodLogs, setMoodLogs] = useState<any[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const fetchProfileData = async () => {
    if (!user) return;
    
    // Fetch XP & Level
    const { data: pData } = await supabase.from('profiles').select('xp, level').eq('id', user.id).single();
    if (pData) setProfile(pData);

    // Fetch Mood History for basic analytics
    const { data: mData } = await supabase.from('mood_logs').select('mood_score, logged_at').eq('user_id', user.id).order('logged_at', { ascending: false }).limit(7);
    if (mData) setMoodLogs(mData);
  };

  useEffect(() => {
    fetchProfileData();
  }, [user]);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchProfileData();
    setRefreshing(false);
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    signOut();
    router.replace('/(auth)/login');
  };

  const xp = profile?.xp || 0;
  const level = profile?.level || 1;

  // Basic Badge Logic based on Level
  const badges = [];
  if (level >= 1) badges.push({ id: 1, name: 'Seed of Hope', icon: 'smile', color: '#10B981' });
  if (level >= 2) badges.push({ id: 2, name: 'Sprouting Mind', icon: 'sun', color: '#84CC16' });
  if (level >= 5) badges.push({ id: 3, name: 'Rooted Wellness', icon: 'shield', color: '#10B981' });

  return (
    <ScreenWrapper className="bg-background-light dark:bg-background-dark mesh-glow-1 dark:mesh-glow-dark">
      <ScrollView 
        contentContainerStyle={{ padding: 24, paddingBottom: 120, flexGrow: 1 }}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        
        {/* User Info Header */}
        <View className="items-center mb-8 mt-4">
          <View className="w-24 h-24 bg-primary/10 dark:bg-primary/20 rounded-full items-center justify-center mb-4 border-2 border-primary/30 shadow-premium shadow-glow-amethyst float-gentle">
            <Feather name="user" size={44} color="#10B981" />
          </View>
          <Text className="text-2xl font-black text-text-light dark:text-text-dark tracking-tight">{user?.email?.split('@')[0]}</Text>
          <Text className="text-gray-400 dark:text-gray-500 text-xs font-bold mt-1.5">{user?.email}</Text>
        </View>

        {/* Gamification Stats */}
        <View className="flex-row justify-between mb-8">
          <View className="flex-1 bg-white/70 dark:bg-surface-dark/70 glass-panel p-5 rounded-[28px] mr-2 border border-white/50 dark:border-white/5 shadow-premium items-center">
            <Text className="text-gray-400 dark:text-gray-500 text-[10px] font-black uppercase tracking-widest mb-2">Current Level</Text>
            <View className="bg-amber-500/10 border border-amber-500/20 px-3.5 py-1 rounded-full mb-1 shadow-glow-gold">
              <CountUp target={level} className="text-2xl font-black text-amber-600 dark:text-amber-400" />
            </View>
          </View>
          
          <View className="flex-1 bg-white/70 dark:bg-surface-dark/70 glass-panel p-5 rounded-[28px] ml-2 border border-white/50 dark:border-white/5 shadow-premium items-center">
            <Text className="text-gray-400 dark:text-gray-500 text-[10px] font-black uppercase tracking-widest mb-2">Total Progress</Text>
            <View className="bg-primary/10 border border-primary/20 px-3.5 py-1 rounded-full mb-1 shadow-glow-amethyst">
              <CountUp target={xp} suffix=" XP" className="text-2xl font-black text-primary" />
            </View>
          </View>
        </View>

        {/* Badges */}
        <Text className="text-lg font-black text-text-light dark:text-text-dark mb-4 uppercase tracking-widest text-[10px] opacity-60">Earned Achievements</Text>
        <View className="flex-row flex-wrap mb-6">
          {badges.map(badge => (
            <Tilt3DCard key={badge.id} className="items-center mr-6 mb-4 bg-white/70 dark:bg-surface-dark/70 glass-panel p-4 rounded-[28px] border border-white/50 dark:border-white/5 shadow-premium w-[28%] aspect-square justify-center" glowColor={badge.color + '60'}>
              <View className="w-12 h-12 rounded-2xl items-center justify-center mb-2 shadow-sm border border-white/10" style={{ backgroundColor: badge.color + '15' }}>
                <Feather name={badge.icon as any} size={22} color={badge.color} />
              </View>
              <Text className="text-[9px] font-black text-text-light dark:text-text-dark text-center leading-relaxed" numberOfLines={1}>{badge.name}</Text>
            </Tilt3DCard>
          ))}
        </View>

        {/* Wallet Nav */}
        <View className="mb-8">
            <TouchableOpacity 
              onPress={() => router.push('/wallet')}
              className="bg-white/70 dark:bg-surface-dark/70 glass-panel p-5 rounded-3xl mb-3 flex-row items-center justify-between border border-white/50 dark:border-white/5 shadow-premium slide-in-item"
            >
            <View className="flex-row items-center">
              <View className="w-10 h-10 bg-amber-500/10 border border-amber-500/20 rounded-2xl items-center justify-center mr-4 shadow-glow-gold">
                <Feather name="credit-card" size={18} color="#F59E0B" />
              </View>
              <Text className="font-extrabold text-text-light dark:text-text-dark text-sm">MindCoin Wallet</Text>
            </View>
            <Feather name="chevron-right" size={18} color="#94A3B8" />
          </TouchableOpacity>
        </View>

        {/* Analytics Summary */}
        <Text className="text-lg font-black text-text-light dark:text-text-dark mb-4 uppercase tracking-widest text-[10px] opacity-60">Recent Mood logs</Text>
        <View className="bg-white/70 dark:bg-surface-dark/70 glass-panel p-5 rounded-[32px] mb-8 border border-white/50 dark:border-white/5 shadow-premium">
          {moodLogs.length === 0 ? (
            <Text className="text-gray-400 dark:text-gray-500 text-center py-4 text-sm font-semibold">No moods logged yet. Check in on the Wellness tab!</Text>
          ) : (
            <View className="flex-row items-end justify-between h-32 pt-4 px-2">
              {moodLogs.slice().reverse().map((log, idx) => (
                <View key={idx} className="items-center flex-1">
                  <View 
                    className="w-7 bg-secondary rounded-t-lg relative shadow-glow-emerald" 
                    style={{ height: `${log.mood_score * 10}%`, minHeight: 6 }} 
                  />
                  <Text className="text-[8px] font-black text-gray-400 dark:text-gray-500 mt-2">D{idx+1}</Text>
                </View>
              ))}
            </View>
          )}
        </View>

        <Button 
          title="Sign Out" 
          variant="outline" 
          onPress={handleSignOut} 
          className="mt-auto border-red-500 text-red-500 dark:border-red-900/50"
        />

      </ScrollView>
    </ScreenWrapper>
  );
}