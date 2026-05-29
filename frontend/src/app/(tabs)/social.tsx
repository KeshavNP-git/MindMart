import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, TextInput, Alert } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { ScreenWrapper } from '../../components/ui/ScreenWrapper';
import { Button } from '../../components/ui/Button';
import { supabase } from '../../lib/supabase';
import { useAuthStore } from '../../store/authStore';
import { SpotlightCard } from '../../components/ui/SpotlightCard';
import { Tilt3DCard } from '../../components/ui/Tilt3DCard';
import { MagneticButton } from '../../components/ui/MagneticButton';
import { CountUp } from '../../components/ui/CountUp';
import axios from 'axios';

export default function SocialFeed() {
  const user = useAuthStore(state => state.user);
  
  const [activeTab, setActiveTab] = useState<'feed' | 'groups' | 'challenges'>('feed');

  // Feed State
  const [posts, setPosts] = useState<any[]>([]);
  const [newPostContent, setNewPostContent] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [posting, setPosting] = useState(false);

  // Groups & Challenges State
  const [groups, setGroups] = useState<any[]>([]);
  const [challenges, setChallenges] = useState<any[]>([]);

  useEffect(() => {
    fetchPosts();
    fetchGroupsAndChallenges();

    const subscription = supabase
      .channel('public:social_posts')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'social_posts' }, payload => {
        if (payload.new.status === 'active') {
          setPosts(prev => [payload.new, ...prev]);
        }
      })
      .subscribe();

    return () => {
      supabase.removeChannel(subscription);
    };
  }, [user]);

  const fetchPosts = async () => {
    const { data } = await supabase
      .from('social_posts')
      .select('*, profiles(email)')
      .eq('status', 'active')
      .order('created_at', { ascending: false })
      .limit(20);
      
    if (data) setPosts(data);
  };

  const fetchGroupsAndChallenges = async () => {
    if (!user) return;
    try {
      const backendUrl = process.env.EXPO_PUBLIC_BACKEND_URL || 'http://localhost:5000';
      const [gRes, cRes] = await Promise.all([
        axios.get(`${backendUrl}/api/social/groups?userId=${user.id}`),
        axios.get(`${backendUrl}/api/social/challenges?userId=${user.id}`)
      ]);
      if (gRes.data?.success) setGroups(gRes.data.groups);
      if (cRes.data?.success) setChallenges(cRes.data.challenges);
    } catch (err) {
      console.error("Error fetching social data:", err);
    }
  };

  const submitPost = async () => {
    if (!newPostContent.trim()) return;
    setPosting(true);

    try {
      const backendUrl = process.env.EXPO_PUBLIC_BACKEND_URL || 'http://localhost:5000';
      const response = await axios.post(`${backendUrl}/api/social/post`, {
        userId: user?.id,
        content: newPostContent,
        isAnonymous: isAnonymous
      });

      if (response.data.success) {
        Alert.alert("Posted! 🌿", "Your wellness reflection is being reviewed for safety and will appear shortly.");
        setNewPostContent('');
      }
    } catch (error: any) {
      Alert.alert('Error posting reflection', error.message);
    }
    setPosting(false);
  };

  const handleReaction = async (postId: string, reaction: string) => {
    try {
      const backendUrl = process.env.EXPO_PUBLIC_BACKEND_URL || 'http://localhost:5000';
      const response = await axios.post(`${backendUrl}/api/social/posts/react`, {
        userId: user?.id,
        postId,
        reactionType: reaction
      });
      if (response.data.success) {
        setPosts(prev => prev.map(p => {
          if (p.id === postId) {
            return { ...p, reactions_count: response.data.count };
          }
          return p;
        }));
      }
    } catch (error: any) {
      console.error("Reaction error:", error);
    }
  };

  const toggleGroupMembership = async (groupId: string, isJoined: boolean) => {
    try {
      const backendUrl = process.env.EXPO_PUBLIC_BACKEND_URL || 'http://localhost:5000';
      const endpoint = isJoined ? 'leave' : 'join';
      const response = await axios.post(`${backendUrl}/api/social/groups/${endpoint}`, {
        userId: user?.id,
        groupId
      });
      if (response.data.success) {
        Alert.alert("Success 🌿", isJoined ? "Left group successfully." : "Joined group successfully!");
        fetchGroupsAndChallenges();
      }
    } catch (error: any) {
      Alert.alert("Membership Error", error.message);
    }
  };

  const joinChallenge = async (challengeId: string) => {
    try {
      const backendUrl = process.env.EXPO_PUBLIC_BACKEND_URL || 'http://localhost:5000';
      const response = await axios.post(`${backendUrl}/api/social/challenges/join`, {
        userId: user?.id,
        challengeId
      });
      if (response.data.success) {
        Alert.alert("Success 🚀", "Challenge joined successfully! Keep tracking your habits to gain progress.");
        fetchGroupsAndChallenges();
      }
    } catch (error: any) {
      Alert.alert("Challenge Error", error.message);
    }
  };

  return (
    <ScreenWrapper className="bg-background-light dark:bg-background-dark mesh-glow-1 dark:mesh-glow-dark">
      <ScrollView 
        contentContainerStyle={{ padding: 24, paddingBottom: 120 }}
        showsVerticalScrollIndicator={false}
      >
        
        <View className="mb-6">
          <Text className="text-3xl font-black text-text-light dark:text-text-dark tracking-tight mb-2">Community 🌿</Text>
          <Text className="text-gray-500 dark:text-gray-400 text-sm leading-relaxed">A safe, supportive space for shared wellness and environmental growth.</Text>
        </View>

        {/* Custom Tabs */}
        <View className="flex-row bg-gray-200/50 dark:bg-gray-800/50 p-1.5 rounded-2xl mb-8 border border-white/30 dark:border-white/5">
          {['feed', 'groups', 'challenges'].map((tab) => {
            const isSelected = activeTab === tab;
            return (
              <TouchableOpacity 
                key={tab}
                onPress={() => setActiveTab(tab as any)}
                className={`flex-1 py-2.5 rounded-xl items-center ${isSelected ? 'bg-white dark:bg-surface-dark shadow-premium' : ''}`}
              >
                <Text className={`font-black text-sm capitalize ${isSelected ? 'text-primary-dark dark:text-primary' : 'text-gray-500 dark:text-gray-400'}`}>{tab}</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* FEED TAB */}
        {activeTab === 'feed' && (
          <View>
            {/* Post Creation */}
            <SpotlightCard className="bg-white/70 dark:bg-surface-dark/70 glass-panel p-6 rounded-[32px] mb-8 border border-white/50 dark:border-white/5 shadow-premium">
              <TextInput 
                placeholder="Share a wellness reflection, small win, or daily gratitude..."
                placeholderTextColor="#94A3B8"
                className="text-text-light dark:text-text-dark text-base mb-4 min-h-[70px] leading-relaxed font-semibold"
                multiline
                numberOfLines={3}
                value={newPostContent}
                onChangeText={setNewPostContent}
              />
              <View className="flex-row items-center justify-between mt-2 border-t border-gray-150/40 dark:border-gray-800/40 pt-4.5">
                <TouchableOpacity className="flex-row items-center" onPress={() => setIsAnonymous(!isAnonymous)}>
                  <View className={`w-5 h-5 rounded-lg border ${isAnonymous ? 'bg-primary border-primary' : 'border-gray-300 dark:border-gray-700'} items-center justify-center mr-2.5`}>
                    {isAnonymous && <Feather name="check" size={12} color="white" />}
                  </View>
                  <Text className="text-gray-400 dark:text-gray-500 text-xs font-black uppercase tracking-wider">Post Anonymously</Text>
                </TouchableOpacity>
                <Button title="Share" onPress={submitPost} isLoading={posting} className="px-6 h-11 shadow-glow-amethyst" />
              </View>
            </SpotlightCard>

            <Text className="text-lg font-black text-text-light dark:text-text-dark mb-4 uppercase tracking-widest text-[10px] opacity-60">Recent Reflections</Text>
            {posts.map(post => (
              <View key={post.id} className="bg-white/70 dark:bg-surface-dark/70 glass-panel p-6 rounded-[32px] mb-4 border border-white/50 dark:border-white/5 shadow-premium slide-in-item">
                <View className="flex-row items-center mb-4">
                  <View className="w-10 h-10 bg-primary/10 rounded-2xl items-center justify-center mr-3 border border-primary/20 shadow-sm">
                    <Feather name={post.is_anonymous ? 'eye-off' : 'user'} size={18} color="#10B981" />
                  </View>
                  <View>
                    <Text className="font-extrabold text-text-light dark:text-text-dark">
                      {post.is_anonymous ? 'Anonymous Member' : (post.profiles?.email?.split('@')[0] || 'Member')}
                    </Text>
                    <Text className="text-xs text-gray-400 dark:text-gray-500 mt-0.5 font-bold">
                      {new Date(post.created_at).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                    </Text>
                  </View>
                </View>
                
                <Text className="text-gray-600 dark:text-gray-350 leading-relaxed mb-4 text-base font-semibold">{post.content}</Text>
                
                <View className="flex-row items-center justify-between border-t border-gray-150/40 dark:border-gray-800/40 pt-4">
                  <View className="flex-row items-center">
                    <TouchableOpacity 
                      onPress={() => handleReaction(post.id, 'support')} 
                      className="bg-primary/10 border border-primary/25 px-4 py-2 rounded-full mr-2.5 ripple-container active:bg-primary/20 shadow-glow-amethyst"
                    >
                      <Text className="text-primary font-black text-xs">🙏 Support</Text>
                    </TouchableOpacity>
                    <TouchableOpacity 
                      onPress={() => handleReaction(post.id, 'inspired')} 
                      className="bg-amber-500/10 border border-amber-500/25 px-4 py-2 rounded-full ripple-container active:bg-amber-500/20 shadow-glow-gold"
                    >
                      <Text className="text-amber-600 dark:text-amber-400 font-black text-xs">✨ Inspired</Text>
                    </TouchableOpacity>
                  </View>
                  {post.reactions_count > 0 && (
                    <Text className="text-xs text-gray-400 dark:text-gray-500 font-black uppercase tracking-wider">{post.reactions_count} support</Text>
                  )}
                </View>
              </View>
            ))}
            {posts.length === 0 && <Text className="text-gray-400 dark:text-gray-500 text-center py-10 text-sm font-semibold">No reflections yet.</Text>}
          </View>
        )}

        {/* GROUPS TAB */}
        {activeTab === 'groups' && (
          <View>
            <Text className="text-lg font-black text-text-light dark:text-text-dark mb-4 uppercase tracking-widest text-[10px] opacity-60">Find Your Tribe</Text>
            {groups.map(g => (
              <View key={g.id} className="bg-white/70 dark:bg-surface-dark/70 glass-panel p-5 rounded-[28px] mb-4 border border-white/50 dark:border-white/5 shadow-premium flex-row items-center justify-between slide-in-item">
                <View className="flex-row items-center flex-1 pr-4">
                  <View className="w-12 h-12 bg-primary/10 rounded-2xl items-center justify-center mr-4 border border-primary/20 shadow-sm">
                    <Feather name="users" size={22} color="#10B981" />
                  </View>
                  <View className="flex-1">
                    <Text className="font-extrabold text-text-light dark:text-text-dark text-base" numberOfLines={1}>{g.name}</Text>
                    <Text className="text-gray-400 dark:text-gray-500 text-xs mt-0.5 font-bold">{g.members} members joined</Text>
                  </View>
                </View>
                <TouchableOpacity 
                  onPress={() => toggleGroupMembership(g.id, g.isJoined)}
                  className={`px-5 py-2.5 rounded-2xl border ${g.isJoined ? 'bg-gray-150 dark:bg-gray-800/80 border-transparent shadow-sm' : 'bg-primary border-primary/20 shadow-glow-amethyst'}`}
                >
                  <Text className={`font-black text-xs ${g.isJoined ? 'text-gray-400 dark:text-gray-300 font-semibold' : 'text-white'}`}>
                    {g.isJoined ? 'Joined' : 'Join'}
                  </Text>
                </TouchableOpacity>
              </View>
            ))}
            {groups.length === 0 && <Text className="text-gray-400 dark:text-gray-500 text-center py-10 text-sm font-semibold">No groups available.</Text>}
          </View>
        )}

        {/* CHALLENGES TAB */}
        {activeTab === 'challenges' && (
          <View>
            <Text className="text-lg font-black text-text-light dark:text-text-dark mb-4 uppercase tracking-widest text-[10px] opacity-60">Shared Growth Challenges</Text>
            {challenges.map(c => (
              <Tilt3DCard key={c.id} className="mb-5" glowColor="rgba(16,185,129,0.4)">
                <SpotlightCard className="bg-gradient-to-tr from-primary to-secondary p-6 rounded-[32px] shadow-premium shadow-glow-amethyst relative overflow-hidden">
                <View className="absolute right-[-20] bottom-[-20] opacity-10">
                  <Feather name="activity" size={120} color="white" />
                </View>
                
                <View className="flex-row justify-between items-center mb-4">
                  <Text className="font-black text-white text-lg flex-1 pr-4" numberOfLines={1}>{c.title}</Text>
                  <View className="bg-white/20 border border-white/10 px-3 py-1 rounded-full float-gentle">
                    <Text className="text-white font-black text-[9px] uppercase tracking-wider">Active</Text>
                  </View>
                </View>
                
                <Text className="text-white/90 text-sm font-black mb-2.5">Challenge Progress: <CountUp target={c.progress} suffix="%" className="text-white/90 text-sm font-black" /></Text>
                <View className="h-2.5 w-full bg-black/20 rounded-full overflow-hidden">
                  <View className="h-full bg-white rounded-full shadow-premium" style={{ width: `${c.progress}%` }} />
                </View>
                
                <MagneticButton 
                  onPress={() => !c.isJoined && joinChallenge(c.id)}
                  disabled={c.isJoined}
                  className={`mt-6 py-3.5 rounded-2xl items-center ${c.isJoined ? 'bg-white/30' : 'bg-white shadow-premium active:scale-98'}`}
                >
                  <Text className={`font-black text-xs uppercase tracking-wider ${c.isJoined ? 'text-white' : 'text-primary font-black'}`}>
                    {c.isJoined ? 'Joined ✔' : 'Participate'}
                  </Text>
                </MagneticButton>
              </SpotlightCard>
              </Tilt3DCard>
            ))}
            {challenges.length === 0 && <Text className="text-gray-400 dark:text-gray-500 text-center py-10 text-sm font-semibold">No challenges available.</Text>}
          </View>
        )}

      </ScrollView>
    </ScreenWrapper>
  );
}