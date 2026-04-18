/**
 * Animation Presets and Configurations
 * Centralized animation definitions for consistency across the app
 */

import type { Variants } from 'framer-motion';
import {
  getAnimationDuration,
  getAnimationDurationMs,
  shouldAnimateHeavy,
  shouldAnimateLight,
} from './performance';

export const ANIMATION_CONFIG = {
  standard: {
    duration: getAnimationDuration() / 1000,
    ease: 'easeOut',
  },
  fast: {
    duration: getAnimationDurationMs(200) / 1000,
    ease: 'easeOut',
  },
  slow: {
    duration: getAnimationDurationMs(600) / 1000,
    ease: 'easeOut',
  },
};

// Page transition animations
export const pageVariants: Variants = {
  hidden: {
    opacity: 0,
    y: 20,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: ANIMATION_CONFIG.standard.duration,
      ease: 'easeOut',
    },
  },
  exit: {
    opacity: 0,
    y: -20,
    transition: {
      duration: ANIMATION_CONFIG.fast.duration,
      ease: 'easeOut',
    },
  },
};

// Container animations (stagger children)
export const containerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: shouldAnimateLight() ? 0.1 : 0.05,
      delayChildren: 0.1,
    },
  },
};

// Card animations
export const cardVariants: Variants = {
  hidden: {
    opacity: 0,
    scale: 0.95,
    y: 10,
  },
  visible: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: {
      duration: ANIMATION_CONFIG.standard.duration,
      ease: 'easeOut',
    },
  },
  hover: shouldAnimateHeavy()
    ? {
        scale: 1.02,
        y: -5,
        boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)',
        transition: {
          duration: 0.2,
          ease: 'easeOut',
        },
      }
    : {},
};

// Button animations
export const buttonVariants: Variants = {
  hidden: {
    opacity: 0,
    scale: 0.8,
  },
  visible: {
    opacity: 1,
    scale: 1,
    transition: {
      duration: ANIMATION_CONFIG.fast.duration,
      ease: 'easeOut',
    },
  },
  hover: shouldAnimateLight()
    ? {
        scale: 1.05,
        transition: {
          duration: 0.15,
        },
      }
    : {},
  tap: shouldAnimateLight()
    ? {
        scale: 0.98,
      }
    : {},
};

// Modal/Dialog animations
export const modalVariants: Variants = {
  hidden: {
    opacity: 0,
    scale: 0.9,
  },
  visible: {
    opacity: 1,
    scale: 1,
    transition: {
      duration: ANIMATION_CONFIG.standard.duration,
      ease: 'easeOut',
    },
  },
  exit: {
    opacity: 0,
    scale: 0.9,
    transition: {
      duration: ANIMATION_CONFIG.fast.duration,
    },
  },
};

// Backdrop animations
export const backdropVariants: Variants = {
  hidden: {
    opacity: 0,
  },
  visible: {
    opacity: 1,
    transition: {
      duration: ANIMATION_CONFIG.fast.duration,
    },
  },
  exit: {
    opacity: 0,
    transition: {
      duration: ANIMATION_CONFIG.fast.duration,
    },
  },
};

// Slide animations
export const slideInLeftVariants: Variants = {
  hidden: {
    opacity: 0,
    x: -50,
  },
  visible: {
    opacity: 1,
    x: 0,
    transition: {
      duration: ANIMATION_CONFIG.standard.duration,
      ease: 'easeOut',
    },
  },
};

export const slideInRightVariants: Variants = {
  hidden: {
    opacity: 0,
    x: 50,
  },
  visible: {
    opacity: 1,
    x: 0,
    transition: {
      duration: ANIMATION_CONFIG.standard.duration,
      ease: 'easeOut',
    },
  },
};

// Fade animations
export const fadeInVariants: Variants = {
  hidden: {
    opacity: 0,
  },
  visible: {
    opacity: 1,
    transition: {
      duration: ANIMATION_CONFIG.standard.duration,
    },
  },
};

// Rotate animations
export const rotateVariants: Variants = {
  hidden: {
    opacity: 0,
    rotate: -10,
  },
  visible: {
    opacity: 1,
    rotate: 0,
    transition: {
      duration: ANIMATION_CONFIG.standard.duration,
      ease: 'easeOut',
    },
  },
};

// Pulse animation
export const pulseVariants: Variants = {
  pulse: {
    scale: [1, 1.05, 1],
    transition: {
      duration: shouldAnimateLight() ? 2 : 1,
      repeat: Infinity,
      ease: 'easeInOut',
    },
  },
};

// Shimmer/Skeleton loading animation
export const shimmerVariants: Variants = {
  loading: {
    backgroundPosition: ['200% 0%', '-200% 0%'],
    transition: {
      duration: shouldAnimateLight() ? 2 : 1,
      repeat: Infinity,
      ease: 'linear',
    },
  },
};

// List item animations
export const listItemVariants: Variants = {
  hidden: {
    opacity: 0,
    x: -20,
  },
  visible: {
    opacity: 1,
    x: 0,
    transition: {
      duration: ANIMATION_CONFIG.standard.duration,
      ease: 'easeOut',
    },
  },
};

// Flip card animation
export const flipVariants: Variants = {
  front: {
    rotateY: 0,
    transition: { duration: 0.6 },
  },
  back: {
    rotateY: 180,
    transition: { duration: 0.6 },
  },
};

// Success/Confirmation animation
export const successVariants: Variants = {
  hidden: {
    opacity: 0,
    scale: 0.3,
    rotate: -180,
  },
  visible: {
    opacity: 1,
    scale: 1,
    rotate: 0,
    transition: {
      duration: ANIMATION_CONFIG.standard.duration,
      ease: 'easeOut',
    },
  },
};
