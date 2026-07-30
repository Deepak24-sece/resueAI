import type { ReactNode, CSSProperties } from 'react';
import { motion } from 'framer-motion';

export interface CardProps {
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
  onClick?: () => void;
}

export const Card = ({ children, className = '', style, onClick }: CardProps) => (
  <motion.div
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.3 }}
    onClick={onClick}
    style={{
      padding: '24px',
      borderRadius: '20px',
      background: 'rgba(255, 255, 255, 0.03)',
      border: '1px solid rgba(255, 255, 255, 0.06)',
      backdropFilter: 'blur(12px)',
      ...style,
    }}
    className={className}
  >
    {children}
  </motion.div>
);

export default Card;
