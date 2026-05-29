import React from 'react';
import { View, Animated, DimensionValue, ViewStyle, Platform } from 'react-native';
import { useEffect, useRef } from 'react';

export function Skeleton({ width = '100%', height = 20, borderRadius = 12, style = {} }: { width?: DimensionValue, height?: number, borderRadius?: number, style?: ViewStyle }) {
  const opacity = useRef(new Animated.Value(0.3)).current;

  useEffect(() => {
    if (Platform.OS !== 'web') {
      // Native fallback: opacity pulse
      Animated.loop(
        Animated.sequence([
          Animated.timing(opacity, {
            toValue: 0.7,
            duration: 800,
            useNativeDriver: true,
          }),
          Animated.timing(opacity, {
            toValue: 0.3,
            duration: 800,
            useNativeDriver: true,
          })
        ])
      ).start();
    }
  }, []);

  // Web: use CSS shimmer skeleton
  if (Platform.OS === 'web') {
    return (
      <View
        className="shimmer-skeleton"
        style={[{ width, height, borderRadius }, style]}
      />
    );
  }

  // Native: opacity pulse fallback
  return (
    <Animated.View
      style={[
        { backgroundColor: '#E5E7EB', opacity, width, height, borderRadius },
        style,
      ]}
    />
  );
}
