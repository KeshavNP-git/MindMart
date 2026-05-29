import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Image } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useAuthStore } from '../store/authStore';
import { Tilt3DCard } from '../components/ui/Tilt3DCard';
import { MagneticButton } from '../components/ui/MagneticButton';
import { SpotlightCard } from '../components/ui/SpotlightCard';
import { CursorTrail } from '../components/ui/CursorTrail';
import { ParallaxContainer } from '../components/ui/ParallaxContainer';

export default function LandingPage() {
  const router = useRouter();
  const user = useAuthStore(state => state.user);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  return (
    <View className="flex-1 bg-background-light dark:bg-background-dark mesh-glow-1 dark:mesh-glow-dark">
      {/* Dynamic ambient blur blobs with parallax */}
      <ParallaxContainer 
        className="absolute inset-0" 
        depths={[0.3, 0.6]}
        maxShift={40}
        style={{ pointerEvents: 'none' } as any}
      >
        <View className="absolute top-[-10%] left-[-10%] w-[50%] aspect-square rounded-full bg-primary/10 dark:bg-primary/5 blur-[120px]" />
        <View className="absolute bottom-[-10%] right-[-10%] w-[50%] aspect-square rounded-full bg-secondary/15 dark:bg-secondary/5 blur-[120px]" />
      </ParallaxContainer>
      
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false}>
        {/* Navigation Bar */}
        <View className="px-8 py-6 flex-row justify-between items-center border-b border-gray-100/30 dark:border-gray-800/30 bg-white/40 dark:bg-surface-dark/40 backdrop-blur-md z-50">
          <View className="flex-row items-center">
            <View className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-primary to-secondary items-center justify-center shadow-glow-amethyst float-gentle">
              <Feather name="activity" size={22} color="white" />
            </View>
            <Text className="ml-3.5 text-2xl font-black text-text-light dark:text-text-dark tracking-tight">
              Mind<Text className="text-secondary font-black">Mart</Text> 🌿
            </Text>
          </View>
          
          <View className="flex-row items-center space-x-3">
            {user ? (
              <MagneticButton 
                onPress={() => router.push('/(tabs)')}
                className="bg-primary/10 border border-primary/20 px-5 py-2.5 rounded-2xl flex-row items-center hover:bg-primary/20 transition-all duration-300"
              >
                <Feather name="grid" size={16} color="#10B981" className="mr-2" />
                <Text className="text-primary font-extrabold text-sm">Dashboard</Text>
              </MagneticButton>
            ) : (
              <MagneticButton 
                onPress={() => router.push('/(auth)/login')}
                className="bg-primary px-6 py-2.5 rounded-2xl shadow-glow-amethyst hover:opacity-95 transition-all duration-300"
              >
                <Text className="text-white font-extrabold text-sm">Get Started</Text>
              </MagneticButton>
            )}
          </View>
        </View>

        {/* Hero Section with Cursor Trail */}
        <CursorTrail className="px-6 pt-20 pb-12 items-center justify-center">
          <View className="bg-white/80 dark:bg-surface-dark/80 px-5 py-2 rounded-full mb-8 border border-primary/20 shadow-premium flex-row items-center float-gentle">
            <Text className="text-primary dark:text-primary-muted font-black text-xs tracking-wider uppercase">✨ A Better Mind, A Greener Earth</Text>
          </View>

          <Text className="text-5xl md:text-7xl font-black text-text-light dark:text-text-dark text-center leading-tight mb-6 max-w-4xl tracking-tight">
            Rewarding Your {'\n'}
            <Text className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-secondary font-black">Mental Wellness</Text> Journey
          </Text>
          
          <Text className="text-lg md:text-xl text-gray-500 dark:text-gray-400 text-center mb-10 max-w-3xl leading-relaxed">
            A holistic eco-system built for mindful individuals. Build healthy daily habits, reflect on emotions, earn MindCoins, and redeem them for sustainable, eco-friendly goods.
          </Text>

          {/* 3D Premium Illustration Asset */}
          <Tilt3DCard className="w-full max-w-3xl aspect-[1.8] rounded-[36px] overflow-hidden border border-white/50 dark:border-white/10 shadow-premium mb-16 bg-white/20 dark:bg-surface-dark/20 p-2 glass-panel">
            <Image 
              source={require('../../assets/images/wellness_isometric.png')} 
              className="w-full h-full rounded-[28px]" 
              resizeMode="cover" 
            />
          </Tilt3DCard>
        </CursorTrail>

        {/* Dual Path Cards Section */}
        <View className="px-6 pb-28 flex-col md:flex-row space-y-8 md:space-y-0 md:space-x-8 justify-center items-stretch max-w-6xl self-center w-full perspective-container">
          
          {/* INDIVIDUAL PORTAL CARD */}
          <Tilt3DCard className="flex-1" glowColor="rgba(16,185,129,0.35)">
            <SpotlightCard className="bg-white/70 dark:bg-surface-dark/70 glass-panel rounded-[36px] p-8 border border-white/50 dark:border-white/5 shadow-premium justify-between h-full">
              <View className="translate-z-10">
                {/* Card Header */}
                <View className="flex-row items-center mb-8">
                  <View className="w-14 h-14 bg-primary/10 rounded-2xl items-center justify-center mr-5 shadow-sm border border-primary/20 float-gentle-slow">
                    <Feather name="heart" size={26} color="#10B981" />
                  </View>
                  <View>
                    <Text className="text-[10px] text-primary font-black uppercase tracking-widest">For Individuals</Text>
                    <Text className="text-2xl font-black text-text-light dark:text-text-dark mt-0.5">Wellness Companion</Text>
                  </View>
                </View>

                <Text className="text-gray-500 dark:text-gray-400 text-base mb-8 leading-relaxed font-semibold">
                  Log your moods, build custom AI-guided habits, and participate in a toxic-free community. Complete routines to earn MindCoins.
                </Text>

                {/* Features List */}
                <View className="space-y-4 mb-10">
                  <View className="flex-row items-center slide-in-item py-1 px-1 rounded-xl">
                    <View className="w-6 h-6 rounded-full bg-primary/10 items-center justify-center mr-3">
                      <Feather name="check" size={14} color="#10B981" />
                    </View>
                    <Text className="text-text-light dark:text-text-dark text-base font-semibold">Daily AI Mood Analysis & Insights</Text>
                  </View>
                  <View className="flex-row items-center slide-in-item py-1 px-1 rounded-xl">
                    <View className="w-6 h-6 rounded-full bg-primary/10 items-center justify-center mr-3">
                      <Feather name="check" size={14} color="#10B981" />
                    </View>
                    <Text className="text-text-light dark:text-text-dark text-base font-semibold">Gamified Levels & XP Progress</Text>
                  </View>
                  <View className="flex-row items-center slide-in-item py-1 px-1 rounded-xl">
                    <View className="w-6 h-6 rounded-full bg-primary/10 items-center justify-center mr-3">
                      <Feather name="check" size={14} color="#10B981" />
                    </View>
                    <Text className="text-text-light dark:text-text-dark text-base font-semibold">Earn & Redeem MindCoins</Text>
                  </View>
                  <View className="flex-row items-center slide-in-item py-1 px-1 rounded-xl">
                    <View className="w-6 h-6 rounded-full bg-primary/10 items-center justify-center mr-3">
                      <Feather name="check" size={14} color="#10B981" />
                    </View>
                    <Text className="text-text-light dark:text-text-dark text-base font-semibold">Supportive Social Reactions Feed</Text>
                  </View>
                </View>
              </View>

              <MagneticButton 
                onPress={() => {
                  if (user) router.push('/(tabs)');
                  else router.push('/(auth)/login');
                }}
                className="bg-gradient-to-r from-primary-dark to-primary py-4.5 rounded-2xl items-center justify-center shadow-glow-amethyst active:opacity-90 mt-4 transition-all duration-300"
              >
                <Text className="text-white font-black text-base tracking-wide">Enter Wellness Portal</Text>
              </MagneticButton>
            </SpotlightCard>
          </Tilt3DCard>

          {/* SELLER PORTAL CARD */}
          <Tilt3DCard className="flex-1" glowColor="rgba(132,204,22,0.35)">
            <SpotlightCard 
              className="bg-white/70 dark:bg-surface-dark/70 glass-panel rounded-[36px] p-8 border border-white/50 dark:border-white/5 shadow-premium justify-between h-full"
              spotlightColor="rgba(132, 204, 22, 0.12)"
            >
              <View className="translate-z-10">
                {/* Card Header */}
                <View className="flex-row items-center mb-8">
                  <View className="w-14 h-14 bg-secondary/10 rounded-2xl items-center justify-center mr-5 shadow-sm border border-secondary/20 float-gentle-slow">
                    <Feather name="shopping-bag" size={26} color="#84CC16" />
                  </View>
                  <View>
                    <Text className="text-[10px] text-secondary font-black uppercase tracking-widest">For Eco-Merchants</Text>
                    <Text className="text-2xl font-black text-text-light dark:text-text-dark mt-0.5">Sustainable Seller</Text>
                  </View>
                </View>

                <Text className="text-gray-500 dark:text-gray-400 text-base mb-8 leading-relaxed font-semibold">
                  Connect with conscious consumers. List your organic or sustainable products and fulfill orders using MindCoins.
                </Text>

                {/* Features List */}
                <View className="space-y-4 mb-10">
                  <View className="flex-row items-center slide-in-item py-1 px-1 rounded-xl">
                    <View className="w-6 h-6 rounded-full bg-secondary/10 items-center justify-center mr-3">
                      <Feather name="check" size={14} color="#84CC16" />
                    </View>
                    <Text className="text-text-light dark:text-text-dark text-base font-semibold">List Sustainable Products</Text>
                  </View>
                  <View className="flex-row items-center slide-in-item py-1 px-1 rounded-xl">
                    <View className="w-6 h-6 rounded-full bg-secondary/10 items-center justify-center mr-3">
                      <Feather name="check" size={14} color="#84CC16" />
                    </View>
                    <Text className="text-text-light dark:text-text-dark text-base font-semibold">Detailed Merchant Dashboard</Text>
                  </View>
                  <View className="flex-row items-center slide-in-item py-1 px-1 rounded-xl">
                    <View className="w-6 h-6 rounded-full bg-secondary/10 items-center justify-center mr-3">
                      <Feather name="check" size={14} color="#84CC16" />
                    </View>
                    <Text className="text-text-light dark:text-text-dark text-base font-semibold">Fast MindCoin Redeem Settlement</Text>
                  </View>
                  <View className="flex-row items-center slide-in-item py-1 px-1 rounded-xl">
                    <View className="w-6 h-6 rounded-full bg-secondary/10 items-center justify-center mr-3">
                      <Feather name="check" size={14} color="#84CC16" />
                    </View>
                    <Text className="text-text-light dark:text-text-dark text-base font-semibold">Conscious Seller Spotlights</Text>
                  </View>
                </View>
              </View>

              <MagneticButton 
                onPress={() => {
                  if (user) router.push('/seller-app/(tabs)/dashboard');
                  else router.push('/seller-app/(auth)/login');
                }}
                className="bg-gradient-to-r from-secondary-dark to-secondary py-4.5 rounded-2xl items-center justify-center shadow-glow-emerald active:opacity-90 mt-4 transition-all duration-300"
              >
                <Text className="text-white font-black text-base tracking-wide">Enter Seller Dashboard</Text>
              </MagneticButton>
            </SpotlightCard>
          </Tilt3DCard>

        </View>
      </ScrollView>
    </View>
  );
}
