import React, { useRef, useCallback } from 'react';
import { View, ViewProps, Platform } from 'react-native';

interface ParallaxContainerProps extends ViewProps {
  children: React.ReactNode;
  className?: string;
  /** Array of depth values for each child (0.0 = static, 1.0 = max movement) */
  depths?: number[];
  /** Max shift in px (default 30) */
  maxShift?: number;
}

export function ParallaxContainer({ 
  children, 
  className = '', 
  depths = [0.3, 0.6],
  maxShift = 30,
  style,
  ...props 
}: ParallaxContainerProps) {
  const containerRef = useRef<any>(null);
  const childRefs = useRef<any[]>([]);

  const handleMouseMove = useCallback((e: any) => {
    if (Platform.OS !== 'web' || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    const mouseX = e.clientX - rect.left - centerX;
    const mouseY = e.clientY - rect.top - centerY;

    childRefs.current.forEach((ref, i) => {
      if (ref) {
        const depth = depths[i] || 0.2;
        const translateX = (mouseX / centerX) * maxShift * depth;
        const translateY = (mouseY / centerY) * maxShift * depth;
        ref.style.transform = `translate(${translateX}px, ${translateY}px)`;
      }
    });
  }, [depths, maxShift]);

  const handleMouseLeave = useCallback(() => {
    childRefs.current.forEach((ref) => {
      if (ref) ref.style.transform = 'translate(0px, 0px)';
    });
  }, []);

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
      onMouseLeave={handleMouseLeave}
      {...props}
    >
      {React.Children.map(children, (child, index) => {
        if (!React.isValidElement(child)) return child;
        return React.cloneElement(child as React.ReactElement<any>, {
          ref: (el: any) => { childRefs.current[index] = el; },
          style: [
            (child.props as any).style,
            { transition: 'transform 0.3s ease-out', willChange: 'transform' } as any,
          ],
        });
      })}
    </View>
  );
}
