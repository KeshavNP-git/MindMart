import React, { useRef, useState, useCallback } from 'react';
import { View, ViewProps, Platform } from 'react-native';

interface SpotlightCardProps extends ViewProps {
  children: React.ReactNode;
  className?: string;
  spotlightColor?: string; // rgba color for the glow
  spotlightSize?: number; // radius in px (default 200)
}

export function SpotlightCard({ 
  children, 
  className = '', 
  spotlightColor = 'rgba(16, 185, 129, 0.12)',
  spotlightSize = 200,
  style,
  ...props 
}: SpotlightCardProps) {
  const cardRef = useRef<any>(null);
  const [spotPos, setSpotPos] = useState({ x: -999, y: -999 });
  const [isHovered, setIsHovered] = useState(false);

  const handleMouseMove = useCallback((e: any) => {
    if (Platform.OS !== 'web' || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    setSpotPos({ 
      x: e.clientX - rect.left, 
      y: e.clientY - rect.top 
    });
  }, []);

  const handleMouseEnter = useCallback(() => setIsHovered(true), []);
  const handleMouseLeave = useCallback(() => setIsHovered(false), []);

  if (Platform.OS !== 'web') {
    return <View className={className} style={style} {...props}>{children}</View>;
  }

  return (
    <View
      ref={cardRef}
      className={className}
      style={[
        { position: 'relative', overflow: 'hidden' } as any,
        style,
      ]}
      // @ts-ignore web events
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      {...props}
    >
      {/* Spotlight overlay */}
      {isHovered && (
        <View
          style={{
            position: 'absolute',
            top: 0, left: 0, right: 0, bottom: 0,
            pointerEvents: 'none',
            zIndex: 1,
            background: `radial-gradient(circle ${spotlightSize}px at ${spotPos.x}px ${spotPos.y}px, ${spotlightColor}, transparent)`,
            transition: 'opacity 0.3s ease',
          } as any}
        />
      )}
      {/* Content (above spotlight) */}
      <View style={{ position: 'relative', zIndex: 2 } as any}>
        {children}
      </View>
    </View>
  );
}
