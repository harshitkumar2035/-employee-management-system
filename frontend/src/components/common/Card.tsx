import React, { ReactNode } from 'react';
import { motion } from 'framer-motion';

interface CardProps {
  children: ReactNode;
  className?: string;
  interactive?: boolean;
}

export const Card: React.FC<CardProps> = ({ children, className = '', interactive = false }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className={`glass-card p-6 backdrop-blur-xl bg-slate-900/60 border border-slate-800/80 rounded-2xl shadow-xl ${
        interactive ? 'glass-card-interactive hover:border-blue-500/30' : ''
      } ${className}`}
    >
      {children}
    </motion.div>
  );
};
