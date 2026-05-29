import React, { useRef, useCallback, useState, useEffect } from 'react';
import { View, ViewProps, Platform } from 'react-native';

interface CursorTrailProps extends ViewProps {
  children: React.ReactNode;
  className?: string;
  maxDots?: number; // max dots in pool (default 15)
}

interface TrailDot {
  id: number;
  x: number;
  y: number;
}

export function CursorTrail({ 
  children, 
  className = '', 
  maxDots = 15,
  style,
  ...props 
}: CursorTrailProps) {
  const containerRef = useRef<any>(null);
  const [dots, setDots] = useState<TrailDot[]>([]);
  const idCounter = useRef(0);
  const lastTime = useRef(0);

  const handleMouseMove = useCallback((e: any) => {
    if (Platform.OS !== 'web' || !containerRef.current) return;
    
    const now = Date.now();
    if (now - lastTime.current < 30) return; // throttle at ~33fps
    lastTime.current = now;

    const rect = containerRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const newDot: TrailDot = { id: idCounter.current++, x, y };

    setDots(prev => {
      const updated = [...prev, newDot];
      return updated.length > maxDots ? updated.slice(-maxDots) : updated;
    });
  }, [maxDots]);

  // Clean up old dots
  useEffect(() => {
    if (dots.length === 0) return;
    const timer = setTimeout(() => {
      setDots(prev => prev.slice(1));
    }, 700);
    return () => clearTimeout(timer);
  }, [dots]);

  if (Platform.OS !== 'web') {
    return <View className={className} style={style} {...props}>{children}</View>;
  }

  return (
    <View
      ref={containerRef}
      className={className}
      style={[{ position: 'relative' } as any, style]}
      // @ts-ignore web events
      onMouseMove={handleMouseMove}
      {...props}
    >
      {children}
      {/* Trail dots */}
      {dots.map((dot) => (
        <View
          key={dot.id}
          className="cursor-trail-dot"
          style={{
            left: dot.x - 4,
            top: dot.y - 4,
          } as any}
        />
      ))}
    </View>
  );
}
