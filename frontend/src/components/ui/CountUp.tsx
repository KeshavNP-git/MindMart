import React, { useEffect, useState, useRef, useCallback } from 'react';
import { Text, TextProps, Platform } from 'react-native';

interface CountUpProps extends TextProps {
  target: number;
  duration?: number; // ms (default 1200)
  prefix?: string;
  suffix?: string;
  className?: string;
  decimals?: number;
}

export function CountUp({ 
  target, 
  duration = 1200, 
  prefix = '', 
  suffix = '', 
  className = '',
  decimals = 0,
  ...props 
}: CountUpProps) {
  const [display, setDisplay] = useState(0);
  const frameRef = useRef<number | null>(null);
  const startTimeRef = useRef<number>(0);
  const prevTargetRef = useRef<number>(0);

  const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);

  const animate = useCallback((timestamp: number) => {
    if (!startTimeRef.current) startTimeRef.current = timestamp;
    const elapsed = timestamp - startTimeRef.current;
    const progress = Math.min(elapsed / duration, 1);
    const easedProgress = easeOutCubic(progress);
    
    const current = prevTargetRef.current + (target - prevTargetRef.current) * easedProgress;
    setDisplay(decimals > 0 ? parseFloat(current.toFixed(decimals)) : Math.round(current));

    if (progress < 1) {
      frameRef.current = requestAnimationFrame(animate);
    }
  }, [target, duration, decimals]);

  useEffect(() => {
    if (Platform.OS === 'web' && typeof requestAnimationFrame !== 'undefined') {
      startTimeRef.current = 0;
      prevTargetRef.current = display;
      frameRef.current = requestAnimationFrame(animate);
      return () => {
        if (frameRef.current) cancelAnimationFrame(frameRef.current);
      };
    } else {
      // Fallback for native: just set value directly
      setDisplay(target);
    }
  }, [target]);

  return (
    <Text className={className} {...props}>
      {prefix}{display}{suffix}
    </Text>
  );
}
