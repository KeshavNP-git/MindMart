import React, { useState } from 'react';
import { View, Text, KeyboardAvoidingView, Platform, ScrollView, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { ScreenWrapper } from '../../components/ui/ScreenWrapper';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { supabase } from '../../lib/supabase';
import { ParallaxContainer } from '../../components/ui/ParallaxContainer';
import { Feather } from '@expo/vector-icons';

export default function Register() {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const router = useRouter();

  async function signUpWithEmail() {
    if (!username || !email || !password) {
      setErrorMsg('Please fill in all fields.');
      return;
    }
    if (password.length < 6) {
      setErrorMsg('Password must be at least 6 characters.');
      return;
    }

    setLoading(true);
    setErrorMsg('');
    setSuccessMsg('');

    const { data, error } = await supabase.auth.signUp({ email, password });

    if (error) {
      setErrorMsg(error.message);
      setLoading(false);
      return;
    }

    if (data.user) {
      // Create profile row
      const { error: profileError } = await supabase.from('profiles').insert([
        { id: data.user.id, username }
      ]);
      if (profileError) {
        console.error('Profile creation error:', profileError.message);
      }

      // Welcome bonus
      const { error: welcomeTxError } = await supabase.from('reward_transactions').insert([
        {
          user_id: data.user.id,
          amount: 100,
          transaction_type: 'earned',
          description: 'Welcome Bonus 🌿'
        }
      ]);
      if (welcomeTxError) {
        console.error('Welcome bonus error:', welcomeTxError.message);
      }

      // Check if email confirmation is required
      if (data.session) {
        // Confirmed immediately (email confirmation disabled in Supabase)
        router.replace('/(auth)/onboarding');
      } else {
        // Email confirmation required
        setSuccessMsg('Account created! Please check your email and click the confirmation link, then come back to sign in.');
      }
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
                Join MindMart
              </Text>
              <Text className="text-sm text-gray-500 dark:text-gray-400 font-semibold text-center mt-1.5 leading-relaxed">
                Start your mental wellness journey
              </Text>
            </View>

            {/* Error banner */}
            {errorMsg !== '' && (
              <View className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-700 rounded-xl px-4 py-3 mb-6">
                <Text className="text-red-600 dark:text-red-400 text-xs font-semibold">
                  ⚠️ {errorMsg}
                </Text>
              </View>
            )}

            {/* Success banner */}
            {successMsg !== '' && (
              <View className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-700 rounded-xl px-4 py-3 mb-6">
                <Text className="text-green-700 dark:text-green-400 text-xs font-semibold">
                  ✅ {successMsg}
                </Text>
                <TouchableOpacity
                  className="mt-3"
                  onPress={() => router.push('/(auth)/login')}
                >
                  <Text className="text-primary font-black text-xs">Go to Sign In →</Text>
                </TouchableOpacity>
              </View>
            )}

            <Input
              label="Username"
              placeholder="wellness_guru"
              value={username}
              onChangeText={(t) => { setUsername(t); setErrorMsg(''); }}
              autoCapitalize="none"
              className="bg-white/60 dark:bg-surface-dark/60"
            />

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
              placeholder="Min. 6 characters"
              value={password}
              onChangeText={(t) => { setPassword(t); setErrorMsg(''); }}
              secureTextEntry
              className="bg-white/60 dark:bg-surface-dark/60"
            />

            <Button
              title="Create Account"
              onPress={signUpWithEmail}
              isLoading={loading}
              className="mt-4 mb-4 shadow-glow-amethyst"
            />

            <View className="flex-row justify-center mt-4">
              <Text className="text-gray-500 dark:text-gray-400 text-xs font-semibold">Already have an account? </Text>
              <TouchableOpacity onPress={() => router.push('/(auth)/login')}>
                <Text className="text-primary font-black text-xs">Sign In</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </ScreenWrapper>
  );
}