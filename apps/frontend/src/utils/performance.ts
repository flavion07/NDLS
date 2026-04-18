/**
 * Performance Detection Utility
 * Detects device capabilities and determines if animations should be enabled
 */

interface DevicePerformance {
  isLowEnd: boolean;
  isHighEnd: boolean;
  cores: number;
  memory: number;
  connection: string;
  prefersReducedMotion: boolean;
}

let cachedPerformance: DevicePerformance | null = null;

export function detectDevicePerformance(): DevicePerformance {
  if (cachedPerformance) return cachedPerformance;

  // Check for reduced motion preference
  const prefersReducedMotion =
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Get device cores (Navigator.hardwareConcurrency)
  const cores = navigator.hardwareConcurrency || 4;

  // Get device memory (Navigator.deviceMemory)
  const memory = (navigator as any).deviceMemory || 4;

  // Get connection type
  const connection = (navigator as any).connection?.effectiveType || '4g';

  // Determine performance tier
  const isLowEnd =
    prefersReducedMotion ||
    cores <= 2 ||
    memory <= 2 ||
    connection === 'slow-2g' ||
    connection === '2g' ||
    connection === '3g';

  const isHighEnd = cores >= 8 && memory >= 8 && connection === '4g';

  cachedPerformance = {
    isLowEnd,
    isHighEnd,
    cores,
    memory,
    connection,
    prefersReducedMotion,
  };

  return cachedPerformance;
}

export function shouldAnimateHeavy(): boolean {
  const perf = detectDevicePerformance();
  return !perf.isLowEnd;
}

export function shouldAnimateLight(): boolean {
  const perf = detectDevicePerformance();
  return !perf.prefersReducedMotion;
}

export function getAnimationDuration(): number {
  const perf = detectDevicePerformance();
  if (perf.isLowEnd) return 150; // Faster on low-end devices
  if (perf.isHighEnd) return 600; // Longer on high-end devices
  return 350; // Standard duration
}

export function getAnimationDurationMs(baseMs: number): number {
  const perf = detectDevicePerformance();
  if (perf.isLowEnd) return Math.max(100, baseMs * 0.5);
  return baseMs;
}
