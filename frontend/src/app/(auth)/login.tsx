import React, { useState } from 'react';
import { View, Text, KeyboardAvoidingView, Platform, ScrollView, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { ScreenWrapper } from '../../components/ui/ScreenWrapper';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { supabase } from '../../lib/supabase';
import { ParallaxContainer } from '../../components/ui/ParallaxContainer';
import { Feather } from '@expo/vector-icons';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const router = useRouter();

  async function signInWithEmail() {
    if (!email || !password) {
      setErrorMsg('Please enter your email and password.');
      return;
    }
    setLoading(true);
    setErrorMsg('');

    const { error } = await supabase.auth.signInWithPassword({ email, password });

    if (error) {
      if (error.message.toLowerCase().includes('email not confirmed')) {
        setErrorMsg('Please confirm your email first. Check your inbox for a verification link.');
      } else if (error.message.toLowerCase().includes('invalid login credentials')) {
        setErrorMsg('Incorrect email or password. Please try again.');
      } else {
        setErrorMsg(error.message);
      }
    } else {
      router.replace('/(tabs)');
    }
    setLoading(false);
  }

  return (
    <ScreenWrapper className="bg-background-light dark:bg-background-dark justify-center items-center relative overflow-hidden">
      {/* Dynamic ambient blur blobs with parallax */}
      <ParallaxContainer 
        className="absolute inset-0" 
        depths={[0.35, 0.7]}
        maxShift={50}
        style={{ pointerEvents: 'none' } as any}
      >
        <View className="absolute top-[10%] left-[-15%] w-[60%] aspect-square rounded-full bg-primary/10 dark:bg-primary/5 blur-[120px]" />
        <View className="absolute bottom-[10%] right-[-15%] w-[60%] aspect-square rounded-full bg-secondary/12 dark:bg-secondary/5 blur-[120px]" />
      </ParallaxContainer>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="w-full max-w-md p-4 justify-center"
      >
        <ScrollView 
          contentContainerStyle={{ flexGrow: 1, justifyContent: 'center' }} 
          showsVerticalScrollIndicator={false}
        >
          {/* Main Card Container */}
          <View className="bg-white/75 dark:bg-surface-dark/75 glass-panel p-8 rounded-[36px] border border-white/60 dark:border-white/5 shadow-premium w-full">
            {/* Logo and Header */}
            <View className="items-center mb-8">
              <View className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-primary to-secondary items-center justify-center shadow-glow-amethyst mb-4 float-gentle">
                <Feather name="activity" size={24} color="white" />
              </View>
              <Text className="text-3xl font-black text-text-light dark:text-text-dark tracking-tight text-center">
                Welcome Back
              </Text>
              <Text className="text-sm text-gray-500 dark:text-gray-400 font-semibold text-center mt-1.5 leading-relaxed">
                Sign in to your MindMart account
              </Text>
            </View>

            {/* Inline error banner */}
            {errorMsg !== '' && (
              <View className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-700 rounded-xl px-4 py-3 mb-6">
                <Text className="text-red-600 dark:text-red-400 text-xs font-semibold">
                  ⚠️ {errorMsg}
                </Text>
              </View>
            )}

            <Input
              label="Email"
              placeholder="you@example.com"
              value={email}
              onChangeText={(t) => { setEmail(t); setErrorMsg(''); }}
              autoCapitalize="none"
              keyboardType="email-address"
              className="bg-white/60 dark:bg-surface-dark/60"
            />

            <Input
              label="Password"
              placeholder="••••••••"
              value={password}
              onChangeText={(t) => { setPassword(t); setErrorMsg(''); }}
              secureTextEntry
              className="bg-white/60 dark:bg-surface-dark/60"
            />

            <View className="items-end mb-6">
              <Text
                className="text-primary font-black uppercase tracking-wider text-[10px]"
                onPress={() => router.push('/(auth)/forgot-password')}
              >
                Forgot Password?
              </Text>
            </View>

            <Button
              title="Sign In"
              onPress={signInWithEmail}
              isLoading={loading}
              className="mb-4 shadow-glow-amethyst"
            />

            <View className="flex-row justify-center mt-4">
              <Text className="text-gray-500 dark:text-gray-400 text-xs font-semibold">Don&apos;t have an account? </Text>
              <TouchableOpacity onPress={() => router.push('/(auth)/register')}>
                <Text className="text-primary font-black text-xs">Sign Up</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </ScreenWrapper>
  );
}