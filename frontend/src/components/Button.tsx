import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { motion } from 'framer-motion';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  className?: string;
  variant?: 'primary' | 'ghost' | 'danger' | 'success';
}

const variants = {
  primary: 'bg-[#F5C542] text-[#0A0A0A] hover:bg-[#FFD54F] shadow-[0_0_20px_rgba(245,197,66,0.4)] hover:shadow-[0_0_30px_rgba(255,213,79,0.6)] border border-[#F5C542]/50 font-bold',
  ghost:   'bg-[#181818] text-[#FFFFFF] border border-[#2A2A2A] hover:border-[#F5C542] hover:text-[#F5C542]',
  danger:  'bg-[#E53935] text-white shadow-[0_0_20px_rgba(229,57,53,0.4)] hover:bg-[#FF4D4D] border border-red-500/40',
  success: 'bg-[#F5C542] text-[#0A0A0A] shadow-[0_0_20px_rgba(245,197,66,0.3)] hover:bg-[#FFD54F] border border-yellow-500/40',
};

export const Button = ({ children, className = '', type = 'button', onClick, disabled, variant = 'primary' }: ButtonProps) => (
  <motion.button
    whileHover={{ scale: disabled ? 1 : 1.03, y: disabled ? 0 : -1 }}
    whileTap={{ scale: disabled ? 1 : 0.97 }}
    type={type}
    onClick={onClick}
    disabled={disabled}
    className={`px-6 py-2.5 rounded-full font-semibold text-sm transition-all duration-250
      ${variants[variant]}
      ${disabled ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer'}
      ${className}`}
  >
    {children}
  </motion.button>
);

export default Button;
