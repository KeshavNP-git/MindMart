import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { ScreenWrapper } from '../../components/ui/ScreenWrapper';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { supabase } from '../../lib/supabase';
import { useAuthStore } from '../../store/authStore';
import { Feather } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Tilt3DCard } from '../../components/ui/Tilt3DCard';
import { SpotlightCard } from '../../components/ui/SpotlightCard';
import axios from 'axios';

const MOODS = [
  { label: 'Stressed', emoji: '😫', score: 2, color: '#F43F5E', bg: 'rgba(244,63,94,0.08)', border: 'rgba(244,63,94,0.2)' },
  { label: 'Anxious', emoji: '😰', score: 3, color: '#FB923C', bg: 'rgba(251,146,60,0.08)', border: 'rgba(251,146,60,0.2)' },
  { label: 'Tired', emoji: '🥱', score: 4, color: '#818CF8', bg: 'rgba(129,140,248,0.08)', border: 'rgba(129,140,248,0.2)' },
  { label: 'Calm', emoji: '😌', score: 7, color: '#2DD4BF', bg: 'rgba(45,212,191,0.08)', border: 'rgba(45,212,191,0.2)' },
  { label: 'Focused', emoji: '🧐', score: 8, color: '#10B981', bg: 'rgba(16,185,129,0.08)', border: 'rgba(16,185,129,0.2)' },
  { label: 'Motivated', emoji: '🚀', score: 9, color: '#6366F1', bg: 'rgba(99,102,241,0.08)', border: 'rgba(99,102,241,0.2)' },
];

export default function Wellness() {
  const user = useAuthStore(state => state.user);
  const router = useRouter();
  const [selectedMood, setSelectedMood] = useState<any>(null);
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [aiTasks, setAiTasks] = useState<any[]>([]);
  const [aiMessage, setAiMessage] = useState('');
  const [completedTasks, setCompletedTasks] = useState<any[]>([]);

  // Fetch recent tasks on load
  useEffect(() => {
    if (user) {
      // 1. Fetch latest recommendations
      supabase
        .from('ai_recommendations')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(1)
        .then(({ data }) => {
          if (data && data.length > 0) {
            setAiTasks(data[0].tasks || []);
            setAiMessage(data[0].message || '');
          }
        });

      // 2. Fetch completed tasks history
      fetchCompletedTasks();
    }
  }, [user]);

  const fetchCompletedTasks = async () => {
    if (user) {
      const { data } = await supabase
        .from('task_completions')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(5);
      if (data) setCompletedTasks(data);
    }
  };

  const logMood = async () => {
    if (!selectedMood) {
      Alert.alert('Please select a mood');
      return;
    }
    
    setLoading(true);
    try {
      // 1. Save Mood
      const { error: moodError } = await supabase
        .from('mood_logs')
        .insert([{
          user_id: user?.id,
          mood_score: selectedMood.score,
          note: notes
        }]);

      if (moodError) throw moodError;

      // 2. Fetch AI Recommendations
      const backendUrl = process.env.EXPO_PUBLIC_BACKEND_URL || 'http://localhost:5000';
      const response = await axios.post(`${backendUrl}/api/wellness/recommend`, {
        userId: user?.id,
        currentMood: selectedMood.label,
        notes: notes
      });

      if (response.data?.recommendation) {
        setAiTasks(response.data.recommendation.tasks);
        setAiMessage(response.data.recommendation.message);
        Alert.alert('Mood Logged! 🌿', 'Mindy has crafted customized wellness goals for your current state.');
        setNotes('');
        setSelectedMood(null);
      }
      
    } catch (error: any) {
      Alert.alert('Error logging mood', error.message);
    }
    setLoading(false);
  };

  const completeTask = async (taskTitle: string) => {
    try {
      const backendUrl = process.env.EXPO_PUBLIC_BACKEND_URL || 'http://localhost:5000';
      const response = await axios.post(`${backendUrl}/api/wellness/complete`, {
        userId: user?.id,
        taskId: null,
        taskTitle: taskTitle
      });

      if (response.data?.success) {
        const { xpAwarded, coinsAwarded, levelUp } = response.data;
        let msg = `You earned ${xpAwarded} XP and ${coinsAwarded} MindCoins!`;
        if (levelUp) {
          msg += `\n\n🎉 Outstanding! You leveled up!`;
        }
        Alert.alert('Habit Done! 🌟', msg);
        // Remove from active list
        setAiTasks(prev => prev.filter(t => t.title !== taskTitle));
        fetchCompletedTasks();
      }
    } catch (error: any) {
      Alert.alert('Error completing task', error.message);
    }
  };

  return (
    <ScreenWrapper className="bg-background-light dark:bg-background-dark mesh-glow-1 dark:mesh-glow-dark">
      <ScrollView 
        contentContainerStyle={{ padding: 24, paddingBottom: 120, flexGrow: 1 }}
        showsVerticalScrollIndicator={false}
      >
        
        {/* Header */}
        <View className="mb-6">
          <Text className="text-3xl font-black text-text-light dark:text-text-dark tracking-tight mb-2">Wellness Hub 🌿</Text>
          <Text className="text-gray-500 dark:text-gray-400 text-sm leading-relaxed">Check in with your feelings, receive AI-personalized habits, and chat with your companion.</Text>
        </View>

        {/* AI Chat Companion Banner */}
        <Tilt3DCard className="mb-8" glowColor="rgba(16,185,129,0.4)">
          <TouchableOpacity 
            onPress={() => router.push('/ai-chat')}
            className="bg-gradient-to-r from-primary to-secondary p-6 rounded-[32px] flex-row items-center justify-between shadow-premium hover:shadow-glow-amethyst transition-all duration-300 active:opacity-95"
          >
            <View className="flex-row items-center flex-1 pr-4">
              <View className="w-14 h-14 bg-white/20 rounded-2xl items-center justify-center mr-4 border border-white/10 float-gentle">
                <Feather name="message-circle" size={26} color="white" />
              </View>
              <View className="flex-1">
                <Text className="text-white font-black text-xl">Chat with Mindy</Text>
                <Text className="text-white/80 text-xs mt-1.5 leading-relaxed font-semibold">Your supportive AI companion is here to listen and guide you.</Text>
              </View>
            </View>
            <View className="w-9 h-9 rounded-full bg-white/20 items-center justify-center">
              <Feather name="chevron-right" size={20} color="white" />
            </View>
          </TouchableOpacity>
        </Tilt3DCard>

        <Text className="text-lg font-black text-text-light dark:text-text-dark mb-4 uppercase tracking-widest text-[10px] opacity-60">How are you feeling today?</Text>

        {/* Tactile Mood Selector */}
        <View className="flex-row flex-wrap justify-between mb-4">
          {MOODS.map((mood, idx) => {
            const isSelected = selectedMood?.label === mood.label;
            return (
              <TouchableOpacity 
                key={idx}
                onPress={() => setSelectedMood(mood)}
                className="w-[30%] aspect-square items-center justify-center rounded-[32px] mb-4 bg-white/70 dark:bg-surface-dark/70 glass-panel border border-white/50 dark:border-white/5 shadow-premium ripple-container hover:scale-[1.04] transition-all-custom"
                style={isSelected ? {
                  borderColor: mood.color,
                  backgroundColor: mood.bg,
                  boxShadow: `0 8px 24px -4px ${mood.color}`,
                  transform: [{ scale: 1.05 }] as any
                } : {}}
              >
                <Text className={`text-3xl mb-1.5 ${isSelected ? '' : 'float-gentle-slow'}`}>{mood.emoji}</Text>
                <Text className="text-xs text-text-light dark:text-text-dark font-black">{mood.label}</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <Input
          placeholder="What's causing this feeling? Add a reflection note (optional)..."
          value={notes}
          onChangeText={setNotes}
          multiline
          numberOfLines={3}
          className="h-24 bg-white/70 dark:bg-surface-dark/70 border-white/40 dark:border-white/5"
        />

        <Button 
          title="Log Mood & Get Action Plan" 
          onPress={logMood} 
          isLoading={loading}
          className="mb-8 shadow-glow-amethyst"
        />

        {/* AI Recommendations */}
        {aiMessage ? (
          <View className="mb-8">
            <SpotlightCard className="bg-primary/10 p-6 rounded-[28px] mb-6 border border-primary/20 relative overflow-hidden glass-panel">
              <View className="absolute left-[-15] top-[-15] opacity-5">
                <Feather name="heart" size={80} color="#10B981" />
              </View>
              <Text className="text-primary font-black text-base italic leading-relaxed">
                &ldquo;{aiMessage}&rdquo;
              </Text>
            </SpotlightCard>

            <Text className="text-lg font-black text-text-light dark:text-text-dark mb-4 uppercase tracking-widest text-[10px] opacity-60">Personalized Action Plan</Text>
            {aiTasks.map((task, idx) => (
              <View key={idx} className="bg-white/70 dark:bg-surface-dark/70 glass-panel p-5 rounded-[28px] mb-3.5 shadow-premium flex-row justify-between items-center border border-white/50 dark:border-white/5 slide-in-item">
                <View className="flex-1 pr-4">
                  <View className="flex-row items-center mb-1.5">
                    <View className="bg-primary/10 border border-primary/20 px-2.5 py-0.5 rounded-full mr-2">
                      <Text className="text-[9px] font-black text-primary uppercase">Personalized</Text>
                    </View>
                  </View>
                  <Text className="font-extrabold text-text-light dark:text-text-dark text-base">{task.title}</Text>
                  <Text className="text-gray-500 dark:text-gray-400 text-sm mt-1 leading-relaxed font-semibold">{task.description}</Text>
                </View>
                <TouchableOpacity 
                  onPress={() => completeTask(task.title)}
                  className="bg-primary/10 border border-primary/20 h-12 w-12 rounded-2xl items-center justify-center ripple-container hover:bg-primary/20 active:scale-95 transition-all duration-300"
                >
                  <Feather name="check" size={20} color="#10B981" />
                </TouchableOpacity>
              </View>
            ))}
          </View>
        ) : null}

        {/* Completed Task History */}
        <Text className="text-lg font-black text-text-light dark:text-text-dark mb-4 uppercase tracking-widest text-[10px] opacity-60">Completed History</Text>
        <View className="bg-white/70 dark:bg-surface-dark/70 glass-panel p-5 rounded-[32px] border border-white/50 dark:border-white/5 shadow-premium mb-4">
          {completedTasks.length === 0 ? (
            <Text className="text-gray-400 dark:text-gray-500 text-center py-6 text-sm font-semibold">No completed tasks yet. Log your mood to get recommendations!</Text>
          ) : (
            completedTasks.map((task, idx) => (
              <View 
                key={task.id || idx} 
                className={`flex-row justify-between items-center py-4.5 slide-in-item rounded-xl px-1 ${idx < completedTasks.length - 1 ? 'border-b border-gray-150/40 dark:border-gray-800/40' : ''}`}
              >
                <View className="flex-row items-center flex-1 pr-4">
                  <View 
                    className="w-10 h-10 rounded-2xl items-center justify-center mr-3.5 bg-secondary/10 border border-secondary/15"
                  >
                    <Feather name="check-circle" size={18} color="#84CC16" />
                  </View>
                  <View className="flex-1">
                    <Text className="font-extrabold text-text-light dark:text-text-dark text-sm" numberOfLines={1}>{task.task_title}</Text>
                    <Text className="text-gray-400 text-[10px] font-bold mt-1">{new Date(task.created_at).toLocaleDateString([], { month: 'short', day: 'numeric' })}</Text>
                  </View>
                </View>
                <View className="items-end">
                  <Text className="text-primary font-black text-xs">+{task.xp_awarded} XP</Text>
                  <Text className="text-amber-500 font-black text-[10px] mt-0.5">+{task.coins_awarded} M</Text>
                </View>
              </View>
            ))
          )}
        </View>

      </ScrollView>
    </ScreenWrapper>
  );
}