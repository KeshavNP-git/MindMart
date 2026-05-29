import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { ScreenWrapper } from '../../components/ui/ScreenWrapper';
import { supabase } from '../../lib/supabase';
import { useAuthStore } from '../../store/authStore';

export default function WalletDashboard() {
  const router = useRouter();
  const user = useAuthStore(state => state.user);
  
  const [transactions, setTransactions] = useState<any[]>([]);
  const [balance, setBalance] = useState(0);

  useEffect(() => {
    if (user) {
      fetchWalletData();
    }
  }, [user]);

  const fetchWalletData = async () => {
    const { data } = await supabase
      .from('reward_transactions')
      .select('*')
      .eq('user_id', user?.id)
      .order('created_at', { ascending: false });

    if (data) {
      setTransactions(data);
      let calcBalance = 0;
      data.forEach(tx => {
        if (tx.transaction_type === 'earned') calcBalance += tx.amount;
        if (tx.transaction_type === 'spent') calcBalance -= tx.amount;
      });
      setBalance(calcBalance);
    }
  };

  return (
    <ScreenWrapper className="bg-background-light dark:bg-background-dark mesh-glow-1 dark:mesh-glow-dark">
      <ScrollView 
        contentContainerStyle={{ padding: 24, paddingBottom: 110 }}
        showsVerticalScrollIndicator={false}
      >
        
        {/* Header */}
        <View className="mb-6 flex-row items-center">
          <TouchableOpacity 
            onPress={() => router.back()} 
            className="w-11 h-11 bg-white/70 dark:bg-surface-dark/70 border border-white/50 dark:border-white/5 rounded-2xl items-center justify-center shadow-premium hover:scale-105 transition-all-custom"
          >
            <Feather name="arrow-left" size={18} color="#10B981" />
          </TouchableOpacity>
          <Text className="text-2xl font-black text-text-light dark:text-text-dark tracking-tight ml-4">My Wallet 🪙</Text>
        </View>

        {/* Balance Card */}
        <View className="bg-gradient-to-tr from-primary to-secondary p-8 rounded-[36px] mb-8 shadow-glow-amethyst relative overflow-hidden h-52 justify-between border border-white/20">
          <View className="absolute right-[-20] top-[-20] w-36 h-36 rounded-full bg-white/10" />
          <View className="absolute left-[-20] bottom-[-20] w-24 h-24 rounded-full bg-white/5" />
          
          <View className="flex-row justify-between items-start">
            <View>
              <Text className="text-white/85 text-[9px] font-black uppercase tracking-widest">MindMart Ecosystem</Text>
              <Text className="text-white font-black text-base mt-0.5">Wellness Balance Card</Text>
            </View>
            <View className="w-12 h-6 bg-white/20 rounded-md border border-white/10 items-center justify-center">
              <Text className="text-white font-black text-[9px] tracking-widest uppercase">MEMBER</Text>
            </View>
          </View>

          <View className="flex-row items-baseline mt-4">
            <View className="w-9 h-9 rounded-full bg-amber-400 mr-3.5 items-center justify-center shadow-premium border border-white/25">
              <Text className="text-base font-black text-white">M</Text>
            </View>
            <Text className="text-5xl font-black text-white tracking-tight">{balance}</Text>
            <Text className="text-white/90 text-sm font-black ml-2">Coins</Text>
          </View>
        </View>

        <Text className="text-lg font-black text-text-light dark:text-text-dark mb-4 uppercase tracking-widest text-[10px] opacity-60">Transaction History</Text>
        
        {transactions.map((tx, idx) => {
          const isEarned = tx.transaction_type === 'earned';
          return (
            <View key={tx.id || idx} className="bg-white/70 dark:bg-surface-dark/70 glass-panel p-4.5 rounded-[28px] mb-3 flex-row items-center justify-between border border-white/50 dark:border-white/5 shadow-premium hover:scale-[1.01] transition-all-custom">
              <View className="flex-row items-center flex-1 pr-4">
                <View className={`w-10 h-10 rounded-2xl items-center justify-center mr-3.5 border ${isEarned ? 'bg-secondary/10 border-secondary/15' : 'bg-red-500/10 border-red-500/15'}`}>
                  <Feather name={isEarned ? 'arrow-down-left' : 'arrow-up-right'} size={18} color={isEarned ? '#84CC16' : '#EF4444'} />
                </View>
                <View className="flex-1">
                  <Text className="font-extrabold text-text-light dark:text-text-dark text-sm leading-relaxed" numberOfLines={1}>
                    {tx.description || (isEarned ? 'Reward Transaction' : 'Store Redemption')}
                  </Text>
                  <Text className="text-xs text-gray-400 dark:text-gray-500 font-bold mt-1">
                    {new Date(tx.created_at).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                  </Text>
                </View>
              </View>
              <Text className={`font-black text-base ${isEarned ? 'text-secondary' : 'text-red-500'}`}>
                {isEarned ? '+' : '-'}{tx.amount} M
              </Text>
            </View>
          );
        })}

        {transactions.length === 0 && (
          <View className="bg-white/70 dark:bg-surface-dark/70 glass-panel p-8 rounded-[32px] border border-white/50 dark:border-white/5 items-center justify-center shadow-premium mt-4">
            <Feather name="credit-card" size={32} color="#CBD5E1" className="mb-3 opacity-40" />
            <Text className="text-gray-400 dark:text-gray-500 text-center text-sm font-semibold leading-relaxed">No transactions yet. Complete wellness routines to accumulate MindCoins!</Text>
          </View>
        )}

      </ScrollView>
    </ScreenWrapper>
  );
}
