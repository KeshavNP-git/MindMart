import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { ScreenWrapper } from '../../../components/ui/ScreenWrapper';
import { supabase } from '../../../lib/supabase';
import { useAuthStore } from '../../../store/authStore';

export default function SellerDashboard() {
  const router = useRouter();
  const { user, signOut } = useAuthStore();
  
  const [sellerProfile, setSellerProfile] = useState<any>(null);

  useEffect(() => {
    if (user) fetchSeller();
  }, [user]);

  const fetchSeller = async () => {
    const { data } = await supabase.from('sellers').select('*').eq('id', user?.id).single();
    if (data) setSellerProfile(data);
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    signOut();
    router.replace('/');
  };

  return (
    <ScreenWrapper>
      <ScrollView contentContainerStyle={{ padding: 24, paddingBottom: 110, flexGrow: 1 }} showsVerticalScrollIndicator={false}>
        
        {/* Header */}
        <View className="mb-6 flex-row items-center justify-between">
          <Text className="text-3xl font-black text-text-light dark:text-text-dark tracking-tight">Seller Hub 🌿</Text>
          <TouchableOpacity 
            onPress={handleSignOut} 
            className="w-10 h-10 bg-red-500/10 border border-red-500/20 rounded-xl items-center justify-center"
          >
            <Feather name="log-out" size={18} color="#EF4444" />
          </TouchableOpacity>
        </View>

        {sellerProfile && (
          <View className="bg-gradient-to-tr from-teal-400 via-teal-500 to-teal-600 p-6 rounded-3xl mb-8 shadow-sm relative overflow-hidden">
            <View className="absolute right-[-15] bottom-[-20] opacity-10">
              <Feather name="shopping-bag" size={110} color="white" />
            </View>
            <Text className="text-white/80 text-xs font-bold uppercase tracking-wider mb-1">Eco-Merchant Store</Text>
            <Text className="text-2xl font-black text-white leading-tight">{sellerProfile.shop_name}</Text>
          </View>
        )}

        <Text className="text-lg font-black text-text-light dark:text-text-dark mb-4 uppercase tracking-wider text-[11px] opacity-80">Recent Orders</Text>
        <View className="bg-white dark:bg-surface-dark p-6 rounded-3xl border border-gray-100 dark:border-gray-800 shadow-sm shadow-gray-100 dark:shadow-none items-center justify-center h-48 mb-8">
           <Feather name="inbox" size={32} color="#CBD5E1" className="mb-3 opacity-60" />
           <Text className="text-gray-500 dark:text-gray-400 font-semibold text-sm">No recent orders yet.</Text>
           <Text className="text-gray-400 dark:text-gray-550 text-xs mt-1">Orders will appear here as users redeem coins.</Text>
        </View>

      </ScrollView>
    </ScreenWrapper>
  );
}
