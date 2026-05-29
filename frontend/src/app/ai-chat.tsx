import React, { useState, useRef, useEffect } from 'react';
import { View, Text, ScrollView, TextInput, TouchableOpacity, KeyboardAvoidingView, Platform, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import { ScreenWrapper } from '../components/ui/ScreenWrapper';
import { useAuthStore } from '../store/authStore';
import axios from 'axios';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

export default function AiChat() {
  const router = useRouter();
  const user = useAuthStore(state => state.user);
  
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content: "Hello! I'm Mindy, your AI wellness companion. I'm here to support you, listen when you need an ear, or help you find quiet moments. How are you feeling today?",
      timestamp: new Date()
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [sending, setSending] = useState(false);
  
  const scrollViewRef = useRef<ScrollView>(null);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    setTimeout(() => {
      scrollViewRef.current?.scrollToEnd({ animated: true });
    }, 100);
  };

  const handleSend = async () => {
    if (!inputText.trim() || sending || !user) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: inputText.trim(),
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputText('');
    setSending(true);

    try {
      const backendUrl = process.env.EXPO_PUBLIC_BACKEND_URL || 'http://localhost:5000';
      
      const chatHistory = messages
        .concat(userMessage)
        .map(msg => ({
          role: msg.role,
          content: msg.content
        }));

      const response = await axios.post(`${backendUrl}/api/ai/chat`, {
        userId: user.id,
        messages: chatHistory
      });

      if (response.data?.success) {
        const botMessage: Message = {
          id: (Date.now() + 1).toString(),
          role: 'assistant',
          content: response.data.message,
          timestamp: new Date()
        };
        setMessages(prev => [...prev, botMessage]);
      } else {
        throw new Error("Invalid backend response");
      }
    } catch (error: any) {
      console.error('Chat error:', error);
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: "Oops! I encountered an error connecting to my wellness server. Please try again in a moment.",
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMessage]);
    }
    setSending(false);
  };

  return (
    <ScreenWrapper className="bg-background-light dark:bg-background-dark mesh-glow-1 dark:mesh-glow-dark">
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1"
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
      >
        {/* Header */}
        <View className="px-6 py-5 flex-row items-center border-b border-white/20 dark:border-white/5 bg-white/70 dark:bg-surface-dark/70 glass-panel z-50">
          <TouchableOpacity onPress={() => router.back()} className="mr-4">
            <Feather name="arrow-left" size={22} color="#0D9488" />
          </TouchableOpacity>
          
          <View className="w-10 h-10 bg-primary/10 rounded-2xl items-center justify-center mr-3.5 border border-primary/20 shadow-sm">
            <Feather name="smile" size={20} color="#0D9488" />
          </View>
          
          <View className="flex-1">
            <Text className="text-lg font-black text-text-light dark:text-text-dark tracking-tight">Mindy 🌿</Text>
            <View className="flex-row items-center mt-0.5">
              <View className="w-2 h-2 rounded-full bg-green-500 mr-1.5 border border-white dark:border-surface-dark shadow-sm animate-pulse" />
              <Text className="text-gray-400 dark:text-gray-500 text-[10px] font-black uppercase tracking-wider">Companion AI</Text>
            </View>
          </View>
        </View>

        {/* Message List */}
        <ScrollView
          ref={scrollViewRef}
          className="flex-1 bg-gray-50/10 dark:bg-slate-950/10 px-6 py-5"
          contentContainerStyle={{ paddingBottom: 30 }}
          showsVerticalScrollIndicator={false}
        >
          {messages.map((msg) => {
            const isUser = msg.role === 'user';
            return (
              <View
                key={msg.id}
                className={`flex-row mb-4 ${isUser ? 'justify-end' : 'justify-start'}`}
              >
                {!isUser && (
                  <View className="w-8 h-8 bg-primary/10 rounded-xl items-center justify-center mr-2.5 self-end border border-primary/25 shadow-sm">
                    <Feather name="smile" size={14} color="#10B981" />
                  </View>
                )}
                
                <View
                  className={`max-w-[78%] p-4.5 rounded-[24px] ${
                    isUser
                      ? 'bg-gradient-to-tr from-primary-dark to-primary rounded-tr-none shadow-glow-amethyst'
                      : 'bg-white/70 dark:bg-surface-dark/70 glass-panel rounded-tl-none border border-white/50 dark:border-white/5 shadow-premium'
                  }`}
                >
                  <Text
                    className={`text-[15px] font-semibold leading-relaxed ${
                      isUser ? 'text-white' : 'text-text-light dark:text-text-dark'
                    }`}
                  >
                    {msg.content}
                  </Text>
                  
                  <Text
                    className={`text-[9px] font-black mt-1.5 text-right ${
                      isUser ? 'text-white/60' : 'text-gray-400 dark:text-gray-500'
                    }`}
                  >
                    {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </Text>
                </View>
              </View>
            );
          })}
          
          {sending && (
            <View className="flex-row mb-4 justify-start">
              <View className="w-8 h-8 bg-primary/10 rounded-xl items-center justify-center mr-2.5 self-end border border-primary/25 shadow-sm">
                <Feather name="smile" size={14} color="#10B981" />
              </View>
              <View className="bg-white/70 dark:bg-surface-dark/70 glass-panel p-4 rounded-[24px] rounded-tl-none border border-white/50 dark:border-white/5 flex-row items-center justify-center shadow-premium">
                <ActivityIndicator size="small" color="#10B981" className="mr-2" />
                <Text className="text-gray-400 dark:text-gray-500 text-xs font-black">Mindy is thinking...</Text>
              </View>
            </View>
          )}
        </ScrollView>

        {/* Input Bar */}
        <View 
          className="px-6 py-4 bg-white/70 dark:bg-[#120E2B]/70 glass-panel border-t border-white/30 dark:border-white/5 flex-row items-center z-50"
          style={Platform.OS === 'web' ? {
            backdropFilter: 'blur(20px)',
            WebkitBackdropFilter: 'blur(20px)'
          } as any : {}}
        >
          <TextInput
            placeholder="Type a supportive chat..."
            placeholderTextColor="#94A3B8"
            value={inputText}
            onChangeText={setInputText}
            onSubmitEditing={handleSend}
            multiline
            style={{ maxHeight: 100 }}
            className="flex-1 bg-white/80 dark:bg-surface-dark/80 border border-white/40 dark:border-white/5 rounded-2xl px-4 py-3.5 text-text-light dark:text-text-dark text-base mr-3 shadow-sm font-semibold"
          />
          
          <TouchableOpacity
            onPress={handleSend}
            disabled={!inputText.trim() || sending}
            className={`w-12 h-12 rounded-2xl items-center justify-center ${
              inputText.trim() && !sending ? 'bg-primary shadow-glow-teal' : 'bg-gray-150 dark:bg-surface-dark opacity-60'
            }`}
          >
            <Feather
              name="send"
              size={18}
              color={inputText.trim() && !sending ? 'white' : '#94A3B8'}
            />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </ScreenWrapper>
  );
}
