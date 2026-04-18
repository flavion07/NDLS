/**
 * Custom Hooks for Animations
 * Provides convenient hooks for common animation patterns
 */

import { useState, useEffect } from 'react';
import { detectDevicePerformance } from '../utils/performance';

/**
 * Hook to detect if animations should be enabled
 * @returns boolean indicating if animations are enabled
 */
export function useAnimationsEnabled(): boolean {
  const [enabled, setEnabled] = useState(true);

  useEffect(() => {
    const perf = detectDevicePerformance();
    setEnabled(!perf.prefersReducedMotion);
  }, []);

  return enabled;
}

/**
 * Hook to get animation duration based on device performance
 * @returns animation duration in seconds
 */
export function useAnimationDuration(): number {
  const [duration, setDuration] = useState(0.35);

  useEffect(() => {
    const perf = detectDevicePerformance();
    if (perf.isLowEnd) {
      setDuration(0.15);
    } else if (perf.isHighEnd) {
      setDuration(0.6);
    } else {
      setDuration(0.35);
    }
  }, []);

  return duration;
}

/**
 * Hook to detect if heavy animations should be used
 * @returns boolean indicating if heavy animations are supported
 */
export function useHeavyAnimations(): boolean {
  const [heavy, setHeavy] = useState(false);

  useEffect(() => {
    const perf = detectDevicePerformance();
    setHeavy(!perf.isLowEnd);
  }, []);

  return heavy;
}

/**
 * Hook to get device performance info
 * @returns device performance details
 */
export function useDevicePerformance() {
  const perf = detectDevicePerformance();
  return perf;
}

/**
 * Hook for scroll-triggered animations
 * @returns boolean indicating if element is in viewport
 */
export function useInView() {
  const [inView, setInView] = useState(false);

  return { inView, setInView };
}

/**
 * Hook for fade-in animation on mount
 * @param duration animation duration in seconds
 * @returns animation variants
 */
export function useFadeInAnimation(duration = 0.5) {
  return {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    transition: { duration },
  };
}

/**
 * Hook for slide animation
 * @param direction 'left', 'right', 'up', 'down'
 * @param distance distance to slide
 * @param duration animation duration
 * @returns animation variants
 */
export function useSlideAnimation(
  direction: 'left' | 'right' | 'up' | 'down' = 'up',
  distance = 20,
  duration = 0.5
) {
  const directions: Record<string, [number, number]> = {
    left: [-distance, 0],
    right: [distance, 0],
    up: [0, -distance],
    down: [0, distance],
  };

  const [x, y] = directions[direction];

  return {
    initial: { opacity: 0, x, y },
    animate: { opacity: 1, x: 0, y: 0 },
    transition: { duration },
  };
}

/**
 * Hook for scale animation
 * @param startScale initial scale value
 * @param duration animation duration
 * @returns animation variants
 */
export function useScaleAnimation(startScale = 0.95, duration = 0.5) {
  return {
    initial: { opacity: 0, scale: startScale },
    animate: { opacity: 1, scale: 1 },
    transition: { duration },
  };
}
