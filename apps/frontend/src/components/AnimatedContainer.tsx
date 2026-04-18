/**
 * AnimatedContainer Component
 * Container with staggered animations for children
 */

import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { containerVariants } from '../utils/animations';

interface AnimatedContainerProps {
  children: ReactNode;
  className?: string;
}

export function AnimatedContainer({
  children,
  className = '',
}: AnimatedContainerProps) {
  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={containerVariants}
      className={className}
    >
      {children}
    </motion.div>
  );
}
