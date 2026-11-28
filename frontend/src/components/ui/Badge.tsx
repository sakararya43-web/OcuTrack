import React from 'react';
import { cn } from '../../lib/utils';

export type BadgeVariant =
  | 'default'
  | 'navy'
  | 'medical'
  | 'teal'
  | 'destructive'
  | 'outline';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
}

const variantClasses: Record<BadgeVariant, string> = {
  default: 'bg-[#F2F2EE] text-[#4F535A] border border-[#C8CAC4]',
  navy: 'bg-[#132826] text-[#F2F4EF] border border-[#132826]',
  medical: 'bg-[#F4F8FB] text-[#1F4B6E] border border-[#C5D7E6]',
  teal: 'bg-[#F0FDF9] text-[#0F766E] border border-[#B9E4DC]',
  destructive: 'bg-[#FDF6F5] text-[#A6362F] border border-[#E8C5C2]',
  outline: 'bg-white text-[#18191B] border border-[#C8CAC4]',
};

export const Badge: React.FC<BadgeProps> = ({
  className,
  variant = 'default',
  ...props
}) => {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 px-2 py-0.5 rounded-[2px] font-mono text-[10px] tracking-[0.04em] uppercase font-medium whitespace-nowrap',
        variantClasses[variant],
        className
      )}
      {...props}
    />
  );
};
