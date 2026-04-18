/**
 * AnimatedPage Component
 * Provides page-level animations for all pages
 */

import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { pageVariants, containerVariants } from '../utils/animations';

interface AnimatedPageProps {
  children: ReactNode;
  className?: string;
  isContainer?: boolean;
}

export function AnimatedPage({
  children,
  className = '',
  isContainer = false,
}: AnimatedPageProps) {
  const variants = isContainer ? containerVariants : pageVariants;

  return (
    <motion.div
      initial="hidden"
      animate="visible"
      exit="exit"
      variants={variants}
      className={className}
    >
      {children}
    </motion.div>
  );
}
