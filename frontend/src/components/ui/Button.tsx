import React from 'react';
import { motion, MotionProps } from 'framer-motion';
import { cn } from '../../lib/utils';

export type ButtonVariant =
  | 'primary'
  | 'navy'
  | 'teal'
  | 'secondary'
  | 'outline'
  | 'ghost'
  | 'destructive';

export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps
  extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, keyof MotionProps>,
    MotionProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary: 'bg-[#132826] text-white hover:bg-[#18191B] border border-[#132826] hover:border-[#18191B]',
  navy: 'bg-[#132826] text-white hover:bg-[#18191B] border border-[#132826] hover:border-[#18191B]',
  teal: 'bg-[#0F766E] text-white hover:bg-[#115E59] border border-[#0F766E] hover:border-[#115E59]',
  secondary: 'bg-[#F2F2EE] text-[#18191B] hover:bg-[#E8E8E2] border border-[#C8CAC4] hover:border-[#18191B]',
  outline: 'bg-white text-[#18191B] hover:bg-[#F2F2EE] border border-[#C8CAC4] hover:border-[#18191B]',
  ghost: 'bg-transparent text-[#4F535A] hover:text-[#18191B] hover:bg-[#F2F2EE] border border-transparent',
  destructive: 'bg-[#A6362F] text-white hover:bg-[#8A2B25] border border-[#A6362F] hover:border-[#8A2B25]',
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: 'px-3 py-1.5 text-xs',
  md: 'px-4 py-2 text-[13px]',
  lg: 'px-5 py-2.5 text-[13px]',
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', size = 'md', type = 'button', ...props }, ref) => {
    return (
      <motion.button
        ref={ref}
        type={type}
        whileTap={{ scale: 0.985 }}
        transition={{ duration: 0.14, ease: [0.22, 0.68, 0.2, 1] }}
        className={cn(
          'group inline-flex items-center justify-center gap-2 rounded-[2px] font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A6362F] focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50',
          variantClasses[variant],
          sizeClasses[size],
          className
        )}
        {...props}
      />
    );
  }
);

Button.displayName = 'Button';
