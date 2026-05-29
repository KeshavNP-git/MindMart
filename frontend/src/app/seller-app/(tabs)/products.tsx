import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { ScreenWrapper } from '../../../components/ui/ScreenWrapper';
import { Input } from '../../../components/ui/Input';
import { Button } from '../../../components/ui/Button';
import { supabase } from '../../../lib/supabase';
import { useAuthStore } from '../../../store/authStore';

export default function SellerProducts() {
  const { user } = useAuthStore();
  
  const [productTitle, setProductTitle] = useState('');
  const [productPrice, setProductPrice] = useState('50');
  const [productStock, setProductStock] = useState('10');
  const [loading, setLoading] = useState(false);

  const addProduct = async () => {
    if (!productTitle) return Alert.alert('Error', 'Please enter a product title');
    setLoading(true);

    const { error } = await supabase.from('products').insert([{
      seller_id: user?.id,
      title: productTitle,
      price: 0,
      price_in_mindcoins: parseInt(productPrice) || 0,
      stock: parseInt(productStock) || 0,
      category: 'eco-friendly',
      is_active: true
    }]);

    if (error) {
      Alert.alert('Error', error.message);
    } else {
      Alert.alert('Success', 'Product listed successfully!');
      setProductTitle('');
      setProductPrice('50');
      setProductStock('10');
    }
    setLoading(false);
  };

  return (
    <ScreenWrapper>
      <ScrollView contentContainerStyle={{ padding: 24, paddingBottom: 110, flexGrow: 1 }} showsVerticalScrollIndicator={false}>
        
        <Text className="text-3xl font-black text-text-light dark:text-text-dark tracking-tight mb-6">My Products 🌿</Text>

        <Text className="text-lg font-black text-text-light dark:text-text-dark mb-4 uppercase tracking-wider text-[11px] opacity-80">List New Product</Text>
        <View className="bg-white dark:bg-surface-dark p-6 rounded-[32px] mb-8 border border-gray-150 dark:border-gray-800 shadow-sm shadow-gray-100 dark:shadow-none">
          <Input placeholder="Product Title (e.g. Bamboo Toothbrush)" value={productTitle} onChangeText={setProductTitle} />
          
          <View className="flex-row justify-between">
            <View className="w-[48%]">
              <Text className="text-xs text-gray-400 dark:text-gray-500 font-bold uppercase tracking-wider mb-2 ml-1">Price (MindCoins)</Text>
              <Input placeholder="50" value={productPrice} onChangeText={setProductPrice} keyboardType="numeric" />
            </View>
            <View className="w-[48%]">
              <Text className="text-xs text-gray-400 dark:text-gray-500 font-bold uppercase tracking-wider mb-2 ml-1">Stock Amount</Text>
              <Input placeholder="10" value={productStock} onChangeText={setProductStock} keyboardType="numeric" />
            </View>
          </View>
          
          <Text className="text-xs text-gray-400 dark:text-gray-500 font-bold uppercase tracking-wider mb-2 ml-1">Product Media</Text>
          <TouchableOpacity className="border-2 border-dashed border-gray-250 dark:border-gray-800 rounded-3xl p-6 items-center justify-center mb-6 h-32 bg-gray-50/50 dark:bg-gray-850/50 active:bg-gray-100">
            <Feather name="upload-cloud" size={26} color="#0D9488" />
            <Text className="text-text-light dark:text-text-dark text-sm font-bold mt-2">Tap to upload product image</Text>
            <Text className="text-[10px] text-gray-450 dark:text-gray-500 mt-1 font-semibold">Supports PNG, JPG (Max 5MB)</Text>
          </TouchableOpacity>

          <Button title="List Product" onPress={addProduct} isLoading={loading} className="shadow-md shadow-teal-500/20" />
        </View>

      </ScrollView>
    </ScreenWrapper>
  );
}
