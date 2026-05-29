import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { ScreenWrapper } from '../../components/ui/ScreenWrapper';
import { Button } from '../../components/ui/Button';
import { useAuthStore } from '../../store/authStore';
import { supabase } from '../../lib/supabase';
import { SpotlightCard } from '../../components/ui/SpotlightCard';
import { CountUp } from '../../components/ui/CountUp';
import { Skeleton } from '../../components/ui/Skeleton';
import axios from 'axios';

export default function InsightsDashboard() {
  const user = useAuthStore(state => state.user);
  
  const [insight, setInsight] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [recalculating, setRecalculating] = useState(false);
  const [crisisMode, setCrisisMode] = useState(false);
  const [moodLogs, setMoodLogs] = useState<any[]>([]);

  useEffect(() => {
    const init = async () => {
      if (!user?.id) return;
      await Promise.all([
        fetchOrGenerateInsight(),
        fetchMoodLogs()
      ]);
    };
    init();
  }, [user?.id]);

  const fetchMoodLogs = async () => {
    if (user?.id) {
      const { data } = await supabase
        .from('mood_logs')
        .select('*')
        .eq('user_id', user.id)
        .order('logged_at', { ascending: false })
        .limit(7);
      if (data) setMoodLogs(data);
    }
  };

  const fetchOrGenerateInsight = async () => {
    setLoading(true);
    const { data } = await supabase
      .from('behavioral_insights')
      .select('*')
      .eq('user_id', user?.id)
      .order('created_at', { ascending: false })
      .limit(1);

    if (data && data.length > 0 && new Date(data[0].created_at).getTime() > Date.now() - 24*60*60*1000) {
      setInsight(data[0]);
      
      const { data: profile } = await supabase.from('profiles').select('crisis_mode').eq('id', user?.id).single();
      setCrisisMode(profile?.crisis_mode || false);
      setLoading(false);
    } else {
      try {
        const backendUrl = process.env.EXPO_PUBLIC_BACKEND_URL || 'http://localhost:5000';
        const response = await axios.post(`${backendUrl}/api/ai/analyze-behavior`, { userId: user?.id });
        if (response.data.success) {
          setInsight(response.data.insight);
          setCrisisMode(response.data.crisis_mode);
        }
      } catch (err) {
        console.error(err);
      }
      setLoading(false);
    }
  };

  const recalculateInsight = async () => {
    setRecalculating(true);
    try {
      const backendUrl = process.env.EXPO_PUBLIC_BACKEND_URL || 'http://localhost:5000';
      const response = await axios.post(`${backendUrl}/api/ai/analyze-behavior`, { userId: user?.id });
      if (response.data.success) {
        setInsight(response.data.insight);
        setCrisisMode(response.data.crisis_mode);
        Alert.alert("Success 🌿", "AI Behavioral analysis completed successfully!");
      }
    } catch (err: any) {
      console.error(err);
      Alert.alert("Analysis Failed", err.message);
    }
    setRecalculating(false);
  };

  const averageMood = moodLogs.length > 0
    ? (moodLogs.reduce((acc, log) => acc + log.mood_score, 0) / moodLogs.length).toFixed(1)
    : 'N/A';

  const getMoodEmoji = (score: number) => {
    if (score <= 3) return '😢';
    if (score <= 5) return '🥱';
    if (score <= 7) return '😌';
    return '🚀';
  };

  if (loading) {
    return (
      <ScreenWrapper className="bg-background-light dark:bg-background-dark mesh-glow-1 dark:mesh-glow-dark">
        <View className="flex-1 p-6">
          <Text className="text-3xl font-black text-text-light dark:text-text-dark tracking-tight mb-8">AI Insights 🌿</Text>
          <Skeleton width="100%" height={28} borderRadius={14} style={{ marginBottom: 16 }} />
          <Skeleton width="70%" height={16} borderRadius={8} style={{ marginBottom: 32 }} />
          <Skeleton width="100%" height={180} borderRadius={28} style={{ marginBottom: 24 }} />
          <Skeleton width="100%" height={80} borderRadius={20} style={{ marginBottom: 16 }} />
          <Skeleton width="100%" height={80} borderRadius={20} style={{ marginBottom: 16 }} />
          <Skeleton width="60%" height={40} borderRadius={16} />
        </View>
      </ScreenWrapper>
    );
  }

  return (
    <ScreenWrapper className="bg-background-light dark:bg-background-dark mesh-glow-1 dark:mesh-glow-dark">
      <ScrollView 
        contentContainerStyle={{ padding: 24, paddingBottom: 120 }}
        showsVerticalScrollIndicator={false}
      >
        
        {/* Header */}
        <View className="mb-8 flex-row justify-between items-center">
          <View className="flex-1 pr-4">
            <Text className="text-3xl font-black text-text-light dark:text-text-dark tracking-tight mb-2">AI Insights 🌿</Text>
            <Text className="text-gray-500 dark:text-gray-400 text-sm leading-relaxed font-medium">Your personalized emotional growth trends and action plan.</Text>
          </View>
          <TouchableOpacity 
            onPress={recalculateInsight}
            disabled={recalculating}
            className="w-12 h-12 bg-white/70 dark:bg-surface-dark/70 border border-gray-100 dark:border-gray-800 rounded-2xl items-center justify-center shadow-premium ripple-container hover:scale-105 active:scale-95 transition-all duration-300"
          >
            {recalculating ? (
              <ActivityIndicator size="small" color="#10B981" />
            ) : (
              <Feather name="refresh-cw" size={20} color="#10B981" />
            )}
          </TouchableOpacity>
        </View>

        {crisisMode && (
          <View className="bg-red-50/90 dark:bg-red-950/20 p-6 rounded-[32px] mb-8 border border-red-200/50 dark:border-red-900/50 shadow-premium">
            <View className="flex-row items-center mb-4">
              <View className="w-10 h-10 rounded-2xl bg-red-500/10 items-center justify-center mr-3 border border-red-500/20">
                <Feather name="heart" size={20} color="#EF4444" />
              </View>
              <Text className="font-black text-red-650 dark:text-red-400 text-lg">We are here for you</Text>
            </View>
            <Text className="text-red-800 dark:text-red-300 leading-relaxed mb-5 text-sm font-black">
              Our system noticed that you&apos;ve been going through a really difficult time lately. MindMart is a great tool, but sometimes we all need a little extra human support.
            </Text>
            <Button title="Connect with a Professional" onPress={() => {}} className="bg-red-500 shadow-premium shadow-red-500/25" />
          </View>
        )}

        {/* Dynamic Mood History Chart */}
        <View className="bg-white/70 dark:bg-surface-dark/70 glass-panel p-6 rounded-[32px] mb-8 border border-white/50 dark:border-white/5 shadow-premium">
          <View className="flex-row justify-between items-center mb-6">
            <Text className="text-base font-black text-text-light dark:text-text-dark uppercase tracking-widest text-[10px] opacity-60">Mood History (7 Logs)</Text>
            <View className="bg-primary/10 border border-primary/20 px-3.5 py-1 rounded-full shadow-glow-amethyst float-gentle">
              <Text className="text-primary font-black text-xs">Avg: <CountUp target={parseFloat(averageMood as string) || 0} decimals={1} className="text-primary font-black text-xs" />/10</Text>
            </View>
          </View>

          {moodLogs.length === 0 ? (
            <Text className="text-gray-400 dark:text-gray-500 text-center py-6 text-sm font-semibold">No moods logged yet. Visit Wellness to log your mood.</Text>
          ) : (
            <View>
              <View className="flex-row items-end justify-between h-44 pt-6 px-1">
                {moodLogs.slice().reverse().map((log, idx) => (
                  <View key={log.id || idx} className="items-center flex-1">
                    <Text className="text-base mb-2">{getMoodEmoji(log.mood_score)}</Text>
                    <View 
                      className="w-7 bg-primary rounded-t-xl relative shadow-glow-amethyst" 
                      style={{ height: `${log.mood_score * 8.5}%`, minHeight: 8 }}
                    >
                      <View className="absolute -top-6 w-full items-center">
                        <Text className="text-[10px] font-black text-gray-500 dark:text-gray-400">{log.mood_score}</Text>
                      </View>
                    </View>
                    <Text className="text-[9px] font-black text-gray-450 dark:text-gray-550 mt-3 text-center" style={{ width: 45 }} numberOfLines={1}>
                      {new Date(log.logged_at).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                    </Text>
                  </View>
                ))}
              </View>
            </View>
          )}
        </View>

        {insight ? (
          <View>
            <Text className="text-lg font-black text-text-light dark:text-text-dark mb-4 uppercase tracking-widest text-[10px] opacity-60">Weekly Emotional Trend</Text>
            <SpotlightCard className="bg-primary/10 p-6 rounded-[28px] mb-8 border border-primary/20 relative overflow-hidden glass-panel shadow-glow-amethyst">
              <View className="absolute right-[-10] bottom-[-20] opacity-5">
                <Feather name="trending-up" size={80} color="#10B981" />
              </View>
              <Text className="text-text-light dark:text-text-dark text-base font-semibold leading-relaxed">
                {insight.emotional_trend}
              </Text>
            </SpotlightCard>

            <Text className="text-lg font-black text-text-light dark:text-text-dark mb-4 uppercase tracking-widest text-[10px] opacity-60">Adaptive Action Plan</Text>
            {insight.personalized_plan?.map((step: string, idx: number) => (
              <View key={idx} className="bg-white/70 dark:bg-surface-dark/70 glass-panel p-5 rounded-[28px] mb-3.5 shadow-premium border border-white/50 dark:border-white/5 flex-row items-start slide-in-item">
                <View className="w-8 h-8 rounded-xl bg-secondary/10 border border-secondary/20 items-center justify-center mr-4 mt-0.5 shadow-sm">
                  <Text className="font-black text-secondary">{idx + 1}</Text>
                </View>
                <Text className="flex-1 text-text-light dark:text-text-dark text-[15px] font-black leading-relaxed mt-0.5">{step}</Text>
              </View>
            ))}
          </View>
        ) : (
          <View className="bg-white/70 dark:bg-surface-dark/70 glass-panel p-6 rounded-[28px] border border-white/50 dark:border-white/5 shadow-premium items-center">
            <Text className="text-gray-400 dark:text-gray-500 text-center text-sm font-semibold">Not enough data to generate insights yet. Keep logging your moods and completing tasks!</Text>
          </View>
        )}

      </ScrollView>
    </ScreenWrapper>
  );
}
