/**
 * AnimatedButton Component
 * Button with premium animations
 */

import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { buttonVariants } from '../utils/animations';

interface AnimatedButtonProps {
  children: ReactNode;
  onClick?: (e: React.MouseEvent) => void;
  className?: string;
  disabled?: boolean;
  type?: 'button' | 'submit' | 'reset';
}

export function AnimatedButton({
  children,
  onClick,
  className = '',
  disabled = false,
  type = 'button',
}: AnimatedButtonProps) {
  return (
    <motion.button
      initial="hidden"
      animate="visible"
      whileHover={disabled ? undefined : 'hover'}
      whileTap={disabled ? undefined : 'tap'}
      variants={buttonVariants}
      onClick={onClick}
      className={className}
      disabled={disabled}
      type={type}
    >
      {children}
    </motion.button>
  );
}
