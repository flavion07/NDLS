/**
 * AnimatedList Component
 * List with staggered item animations
 */

import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { containerVariants, listItemVariants } from '../utils/animations';

interface AnimatedListProps {
  items: Array<{
    id: string | number;
    content: ReactNode;
  }>;
  className?: string;
  itemClassName?: string;
}

export function AnimatedList({
  items,
  className = '',
  itemClassName = '',
}: AnimatedListProps) {
  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={containerVariants}
      className={className}
    >
      {items.map((item) => (
        <motion.div
          key={item.id}
          variants={listItemVariants}
          className={itemClassName}
        >
          {item.content}
        </motion.div>
      ))}
    </motion.div>
  );
}
