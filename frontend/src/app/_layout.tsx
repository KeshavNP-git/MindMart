import '../global.css';
import { Stack } from 'expo-router';
import { useEffect } from 'react';
import { useAuthStore } from '../store/authStore';
import { supabase } from '../lib/supabase';

import { Platform } from 'react-native';

export default function RootLayout() {
  const setSessionState = useAuthStore((state) => state.setSession);

  const ensureProfileExists = async (user: any) => {
    if (!user) return;
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('id')
        .eq('id', user.id)
        .maybeSingle();

      if (error) {
        console.error('Error checking profile:', error.message);
        return;
      }

      if (!data) {
        console.log('Profile missing for logged in user. Auto-creating...');
        const emailName = user.email ? user.email.split('@')[0] : 'user';
        const { error: insertError } = await supabase
          .from('profiles')
          .insert([{ id: user.id, username: `${emailName}_${Math.floor(1000 + Math.random() * 9000)}` }]);

        if (insertError) {
          console.error('Error auto-creating profile:', insertError.message);
        } else {
          console.log('Profile auto-created successfully!');
          // Insert welcome bonus transaction
          await supabase.from('reward_transactions').insert([
            {
              user_id: user.id,
              amount: 100,
              transaction_type: 'earned',
              description: 'Welcome Bonus 🌿'
            }
          ]);
        }
      } else {
        // Profile exists, but let's check if they have any transactions. If 0, seed welcome bonus.
        const { data: txs, error: txError } = await supabase
          .from('reward_transactions')
          .select('id')
          .eq('user_id', user.id)
          .limit(1);

        if (!txError && (!txs || txs.length === 0)) {
          console.log('User has profile but no transactions. Seeding welcome bonus...');
          await supabase.from('reward_transactions').insert([
            {
              user_id: user.id,
              amount: 100,
              transaction_type: 'earned',
              description: 'Welcome Bonus 🌿'
            }
          ]);
        }
      }
    } catch (err: any) {
      console.error('ensureProfileExists failed:', err.message);
    }
  };

  const setSession = (session: any) => {
    setSessionState(session);
    if (session?.user) {
      ensureProfileExists(session.user);
    }
  };

  useEffect(() => {
    // Dynamically load Google Font on Web at runtime without blocking bundler
    if (Platform.OS === 'web') {
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = 'https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700&family=Playfair+Display:wght@400;500;600;700&display=swap';
      document.head.appendChild(link);
    }

    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => subscription.unsubscribe();
  }, []);

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="(auth)" options={{ headerShown: false }} />
    </Stack>
  );
}
