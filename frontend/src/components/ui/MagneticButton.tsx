import React, { useRef, useCallback } from 'react';
import { TouchableOpacity, TouchableOpacityProps, Platform } from 'react-native';

interface MagneticButtonProps extends TouchableOpacityProps {
  children: React.ReactNode;
  className?: string;
  magnetStrength?: number; // max px displacement (default 12)
}

export function MagneticButton({ 
  children, 
  className = '', 
  magnetStrength = 12,
  style,
  ...props 
}: MagneticButtonProps) {
  const btnRef = useRef<any>(null);

  const handleMouseMove = useCallback((e: any) => {
    if (Platform.OS !== 'web' || !btnRef.current) return;
    const rect = btnRef.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const deltaX = (e.clientX - centerX) / (rect.width / 2) * magnetStrength;
    const deltaY = (e.clientY - centerY) / (rect.height / 2) * magnetStrength;
    
    btnRef.current.style.transform = `translate(${deltaX}px, ${deltaY}px) scale(1.03)`;
  }, [magnetStrength]);

  const handleMouseLeave = useCallback(() => {
    if (Platform.OS !== 'web' || !btnRef.current) return;
    btnRef.current.style.transform = 'translate(0px, 0px) scale(1)';
  }, []);

  if (Platform.OS !== 'web') {
    return (
      <TouchableOpacity className={className} style={style} activeOpacity={0.85} {...props}>
        {children}
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity
      ref={btnRef}
      className={`liquid-fill-btn ${className}`}
      style={[
        { transition: 'transform 0.25s cubic-bezier(0.23, 1, 0.32, 1)' } as any,
        style,
      ]}
      activeOpacity={0.9}
      // @ts-ignore web events
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      {...props}
    >
      {children}
    </TouchableOpacity>
  );
}
