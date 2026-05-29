import React, { useRef, useCallback } from 'react';
import { View, ViewProps, Platform } from 'react-native';

interface Tilt3DCardProps extends ViewProps {
  children: React.ReactNode;
  className?: string;
  intensity?: number; // degrees of max tilt (default 8)
  glowColor?: string; // shadow color on tilt
}

export function Tilt3DCard({ 
  children, 
  className = '', 
  intensity = 8, 
  glowColor = 'rgba(16,185,129,0.3)',
  style,
  ...props 
}: Tilt3DCardProps) {
  const cardRef = useRef<any>(null);

  const handleMouseMove = useCallback((e: any) => {
    if (Platform.OS !== 'web' || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    const rotateY = ((x - centerX) / centerX) * intensity;
    const rotateX = ((centerY - y) / centerY) * intensity;
    
    cardRef.current.style.transform = `perspective(800px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateZ(10px) scale(1.02)`;
    cardRef.current.style.boxShadow = `${-rotateY * 1.5}px ${rotateX * 1.5}px 35px -10px ${glowColor}`;
  }, [intensity, glowColor]);

  const handleMouseLeave = useCallback(() => {
    if (Platform.OS !== 'web' || !cardRef.current) return;
    cardRef.current.style.transform = 'perspective(800px) rotateX(0deg) rotateY(0deg) translateZ(0px) scale(1)';
    cardRef.current.style.boxShadow = '';
  }, []);

  if (Platform.OS !== 'web') {
    return <View className={className} style={style} {...props}>{children}</View>;
  }

  return (
    <View
      ref={cardRef}
      className={className}
      style={[
        { 
          transformStyle: 'preserve-3d' as any,
          transition: 'transform 0.15s ease-out, box-shadow 0.15s ease-out',
          willChange: 'transform',
        } as any,
        style,
      ]}
      // @ts-ignore web events
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      {...props}
    >
      {children}
    </View>
  );
}
