import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Image, Alert, ActivityIndicator, Platform } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import { ScreenWrapper } from '../../components/ui/ScreenWrapper';
import { Button } from '../../components/ui/Button';
import { supabase } from '../../lib/supabase';
import { useAuthStore } from '../../store/authStore';
import axios from 'axios';

export default function ProductDetails() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const user = useAuthStore(state => state.user);
  
  const [product, setProduct] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [checkingOut, setCheckingOut] = useState(false);
  const [balance, setBalance] = useState(0);

  useEffect(() => {
    const fetchProduct = async () => {
      const { data } = await supabase.from('products').select('*').eq('id', id).single();
      setProduct(data);
      setLoading(false);
    };
    if (id) fetchProduct();
  }, [id]);

  useEffect(() => {
    const fetchBalance = async () => {
      if (!user?.id) return;
      const { data } = await supabase
        .from('reward_transactions')
        .select('amount, transaction_type')
        .eq('user_id', user.id);
      if (data) {
        let calcBalance = 0;
        data.forEach(tx => {
          if (tx.transaction_type === 'earned') calcBalance += tx.amount;
          if (tx.transaction_type === 'spent') calcBalance -= tx.amount;
        });
        setBalance(calcBalance);
      }
    };
    fetchBalance();
  }, [user]);

  const handleCheckout = async () => {
    if (!user || !product) return;
    
    if (balance < product.price_in_mindcoins) {
      Alert.alert("Insufficient Balance", `You need ${product.price_in_mindcoins - balance} more MindCoins to redeem this.`);
      return;
    }

    setCheckingOut(true);

    try {
      const backendUrl = process.env.EXPO_PUBLIC_BACKEND_URL || 'http://localhost:5000';
      const response = await axios.post(`${backendUrl}/api/marketplace/checkout`, {
        userId: user.id,
        items: [{
          productId: product.id,
          sellerId: product.seller_id,
          quantity: 1,
          priceInMindCoins: product.price_in_mindcoins
        }]
      });

      if (response.data.success) {
        Alert.alert(
          "Redemption Successful! 🎉", 
          `Your order has been placed. New Balance: ${response.data.newBalance} MindCoins`,
          [{ text: "OK", onPress: () => router.back() }]
        );
      }
    } catch (error: any) {
      const msg = error.response?.data?.error || error.message;
      Alert.alert("Checkout Failed", msg);
    }
    setCheckingOut(false);
  };

  if (loading) return <ScreenWrapper className="bg-background-light dark:bg-background-dark"><ActivityIndicator className="mt-20" size="large" color="#10B981" /></ScreenWrapper>;
  if (!product) return <ScreenWrapper className="bg-background-light dark:bg-background-dark"><Text className="p-10 text-center text-text-light dark:text-text-dark font-extrabold">Product not found.</Text></ScreenWrapper>;

  return (
    <ScreenWrapper className="bg-background-light dark:bg-background-dark mesh-glow-1 dark:mesh-glow-dark">
      <ScrollView contentContainerStyle={{ paddingBottom: 130 }} showsVerticalScrollIndicator={false}>
        
        {/* Product Image Panel with Floating Back Button */}
        <View className="w-full aspect-square bg-gray-150/20 dark:bg-gray-800/20 relative items-center justify-center overflow-hidden border-b border-white/20 dark:border-white/5">
          {product.image_url ? (
            <Image source={{ uri: product.image_url }} className="w-full h-full" resizeMode="cover" />
          ) : (
            <Feather name="image" size={64} color="#CBD5E1" className="opacity-40" />
          )}
          
          <View className="absolute top-4 left-6 z-50">
            <TouchableOpacity 
              onPress={() => router.back()} 
              className="w-11 h-11 bg-white/95 dark:bg-surface-dark/95 border border-white/30 dark:border-white/5 rounded-2xl items-center justify-center shadow-premium hover:scale-105 active:scale-95 transition-all duration-300"
            >
              <Feather name="arrow-left" size={20} color="#10B981" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Details Panel */}
        <View className="px-6 pt-8 pb-10 bg-background-light dark:bg-background-dark -mt-8 rounded-t-[36px] border-t border-white/50 dark:border-white/5">
          
          {/* Header Row */}
          <View className="flex-row justify-between items-start mb-4">
            <View className="flex-1 mr-4">
              <View className="bg-secondary/10 border border-secondary/20 px-3 py-1 rounded-full self-start mb-3.5 shadow-glow-emerald">
                <Text className="text-[10px] font-black text-secondary uppercase tracking-widest">{product.category}</Text>
              </View>
              <Text className="text-3xl font-black text-text-light dark:text-text-dark leading-tight tracking-tight">{product.title}</Text>
            </View>
            
            <View className="bg-amber-500/10 border border-amber-500/25 px-4.5 py-2.5 rounded-2xl flex-row items-center shadow-glow-gold">
              <View className="w-4.5 h-4.5 rounded-full bg-amber-400 mr-2 items-center justify-center">
                <Text className="text-[9px] font-black text-white">M</Text>
              </View>
              <Text className="font-black text-amber-600 dark:text-amber-400 text-base">{product.price_in_mindcoins}</Text>
            </View>
          </View>

          {/* Divider */}
          <View className="h-[1px] bg-gray-150/40 dark:bg-gray-800/40 my-6" />

          {/* Stock & Info Indicator */}
          <View className="flex-row items-center mb-6 bg-white/70 dark:bg-surface-dark/70 glass-panel p-4 rounded-[28px] border border-white/50 dark:border-white/5 shadow-premium">
            <View className={`w-9 h-9 rounded-2xl items-center justify-center border ${product.stock > 0 ? 'bg-green-500/10 border-green-500/15' : 'bg-red-500/10 border-red-500/15'}`}>
              <Feather name={product.stock > 0 ? 'package' : 'slash'} size={18} color={product.stock > 0 ? '#10B981' : '#EF4444'} />
            </View>
            <View className="ml-3.5">
              <Text className="text-gray-400 dark:text-gray-500 text-[10px] font-black uppercase tracking-wider">Product Inventory</Text>
              <Text className="font-black text-text-light dark:text-text-dark text-sm mt-0.5">
                {product.stock > 0 ? `${product.stock} items remaining` : 'Temporarily Out of Stock'}
              </Text>
            </View>
          </View>

          <Text className="text-lg font-black text-text-light dark:text-text-dark mb-3 uppercase tracking-widest text-[10px] opacity-60">Description</Text>
          <Text className="text-gray-500 dark:text-gray-400 leading-relaxed text-base mb-6 font-semibold">
            {product.description || 'This premium sustainable product was crafted under eco-friendly guidelines to support your healthy lifestyle and promote positive carbon offsets.'}
          </Text>

        </View>
      </ScrollView>

      {/* Floating Checkout Button */}
      <View 
        className="absolute bottom-0 w-full p-6 bg-white/85 dark:bg-[#120E2B]/85 border-t border-white/40 dark:border-white/5 flex-col z-50"
        style={Platform.OS === 'web' ? {
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)'
        } as any : {}}
      >
        <Button 
          title={balance < product.price_in_mindcoins ? "Insufficient Coins" : "Redeem with MindCoins"} 
          onPress={handleCheckout} 
          isLoading={checkingOut}
          disabled={product.stock <= 0 || balance < product.price_in_mindcoins}
          className="shadow-glow-amethyst"
        />
      </View>
    </ScreenWrapper>
  );
}
