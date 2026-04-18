/**
 * AnimatedCard Component
 * Provides card-level animations with hover effects
 */

import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { cardVariants } from '../utils/animations';

interface AnimatedCardProps {
  children: ReactNode;
  className?: string;
  onClick?: () => void;
}

export function AnimatedCard({
  children,
  className = '',
  onClick,
}: AnimatedCardProps) {
  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      whileHover="hover"
      viewport={{ once: true, amount: 0.1 }}
      variants={cardVariants}
      onClick={onClick}
      className={className}
    >
      {children}
    </motion.div>
  );
}
