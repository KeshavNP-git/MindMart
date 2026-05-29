import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Image, TextInput } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { ScreenWrapper } from '../../components/ui/ScreenWrapper';
import { supabase } from '../../lib/supabase';
import { useRouter } from 'expo-router';
import { EmptyState } from '../../components/ui/EmptyState';
import { useAuthStore } from '../../store/authStore';
import { Tilt3DCard } from '../../components/ui/Tilt3DCard';
import { CountUp } from '../../components/ui/CountUp';

export default function Marketplace() {
  const [products, setProducts] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [balance, setBalance] = useState(0);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [isFocused, setIsFocused] = useState(false);
  const router = useRouter();
  const user = useAuthStore(state => state.user);

  useEffect(() => {
    fetchProducts();
    fetchBalance();
  }, [selectedCategory, user]);

  const fetchProducts = async () => {
    let query = supabase
      .from('products')
      .select('id, title, price_in_mindcoins, image_url, category, seller_id')
      .eq('is_active', true);
    
    if (selectedCategory !== 'All') {
      query = query.eq('category', selectedCategory.toLowerCase());
    }
    
    const { data } = await query.limit(12);
    if (data) setProducts(data);
  };

  const fetchBalance = async () => {
    if (user?.id) {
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
    }
  };

  const filteredProducts = products.filter(p => p.title.toLowerCase().includes(search.toLowerCase()));

  return (
    <ScreenWrapper className="bg-background-light dark:bg-background-dark mesh-glow-1 dark:mesh-glow-dark">
      <ScrollView 
        contentContainerStyle={{ padding: 24, paddingBottom: 120 }}
        showsVerticalScrollIndicator={false}
      >
        
        {/* Header */}
        <View className="mb-6 flex-row justify-between items-center">
          <View className="flex-1 pr-4">
            <Text className="text-3xl font-black text-text-light dark:text-text-dark tracking-tight mb-1">Marketplace 🌿</Text>
            <Text className="text-gray-500 dark:text-gray-400 text-sm leading-relaxed font-semibold">Redeem earned MindCoins for premium sustainable items.</Text>
          </View>
          <View className="bg-amber-500/10 border border-amber-500/25 px-4 py-2.5 rounded-2xl flex-row items-center shadow-glow-gold">
            <View className="w-5 h-5 rounded-full bg-amber-400 mr-2 items-center justify-center shadow-sm">
              <Text className="text-[10px] font-black text-white">M</Text>
            </View>
            <CountUp target={balance} className="font-black text-amber-600 dark:text-amber-400 text-sm" />
          </View>
        </View>

        {/* Search */}
        <View className={`flex-row items-center bg-white/70 dark:bg-surface-dark/70 glass-panel border rounded-2xl px-4 h-14 mb-8 shadow-premium transition-all duration-300 ${isFocused ? 'border-primary shadow-glow-amethyst' : 'border-white/50 dark:border-white/5'}`}>
          <Feather name="search" size={18} color={isFocused ? '#10B981' : '#94A3B8'} />
          <TextInput 
            placeholder="Search eco-friendly products..."
            placeholderTextColor="#94A3B8"
            className="flex-1 ml-3 text-text-light dark:text-text-dark text-base outline-none"
            value={search}
            onChangeText={setSearch}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
          />
        </View>

        {/* Categories */}
        <View className="mb-8">
          <Text className="text-lg font-black text-text-light dark:text-text-dark mb-4 uppercase tracking-widest text-[10px] opacity-60">Categories</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingRight: 20 }}>
            {['All', 'Snacks', 'Books', 'Eco-friendly', 'Plants', 'Local'].map((cat) => {
              const isSelected = selectedCategory === cat;
              return (
                <TouchableOpacity 
                  key={cat} 
                  onPress={() => setSelectedCategory(cat)}
                  className={`px-6 py-2.5 rounded-full mr-3.5 border ripple-container ${isSelected ? 'bg-primary border-primary/20 shadow-glow-amethyst' : 'bg-white/70 dark:bg-surface-dark/70 border-white/50 dark:border-white/5 shadow-premium'}`}
                >
                  <Text className={`font-black text-sm ${isSelected ? 'text-white' : 'text-gray-500 dark:text-gray-400'}`}>{cat}</Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View> 

        {/* Products Grid */}
        <Text className="text-lg font-black text-text-light dark:text-text-dark mb-4 uppercase tracking-widest text-[10px] opacity-60">Trending Eco Goods</Text>
        <View className="flex-row flex-wrap justify-between">
          {filteredProducts.map(product => (
            <Tilt3DCard 
              key={product.id}
              className="w-[48%] mb-4"
              glowColor="rgba(132,204,22,0.3)"
            >
              <TouchableOpacity 
                className="bg-white/70 dark:bg-surface-dark/70 glass-panel rounded-[28px] p-4.5 shadow-premium border border-white/50 dark:border-white/5"
                onPress={() => router.push(`/marketplace/${product.id}`)}
              >
              <View className="aspect-square bg-gray-150/40 dark:bg-gray-800/40 rounded-2xl mb-3.5 overflow-hidden border border-white/30 dark:border-white/5 relative justify-center items-center">
                {product.image_url ? (
                  <Image source={{ uri: product.image_url }} className="w-full h-full" resizeMode="cover" />
                ) : (
                  <View className="flex-1 items-center justify-center opacity-40">
                    <Feather name="image" size={32} color="#CBD5E1" />
                  </View>
                )}
                <View className="absolute top-2 left-2 bg-secondary/20 dark:bg-secondary/30 border border-secondary/30 px-2.5 py-0.5 rounded-full">
                  <Text className="text-[8px] font-black text-secondary uppercase tracking-wider">{product.category}</Text>
                </View>
              </View>
              <Text className="font-extrabold text-text-light dark:text-text-dark text-sm mb-1" numberOfLines={1}>{product.title}</Text>
              
              <View className="flex-row items-center mt-2.5 bg-amber-500/10 border border-amber-500/20 px-2.5 py-1 rounded-xl self-start shadow-glow-gold">
                <View className="w-4 h-4 rounded-full bg-amber-400 mr-1.5 items-center justify-center">
                  <Text className="text-[8px] font-black text-white">M</Text>
                </View>
                <Text className="font-black text-amber-600 dark:text-amber-400 text-xs">{product.price_in_mindcoins}</Text>
              </View>
              </TouchableOpacity>
            </Tilt3DCard>
          ))}

          {filteredProducts.length === 0 && (
            <View className="w-full mt-10">
              <EmptyState 
                icon="shopping-bag"
                title="No Products Found"
                description={search ? `We couldn't find anything matching "${search}".` : "The marketplace is currently empty. Check back later for new eco-friendly items."}
              />
            </View>
          )}
        </View>

      </ScrollView>
    </ScreenWrapper>
  );
}