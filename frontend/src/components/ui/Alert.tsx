import React from 'react';
import { cn } from '../../lib/utils';

export type AlertVariant = 'clinical' | 'info' | 'teal' | 'destructive';

export interface AlertProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: AlertVariant;
  title?: string;
  icon?: React.ReactNode;
}

const variantClasses: Record<AlertVariant, string> = {
  clinical: 'bg-[#F2F2EE] border-[#C8CAC4] text-[#18191B]',
  info: 'bg-[#F4F8FB] border-[#C5D7E6] text-[#1F4B6E]',
  teal: 'bg-[#F0FDF9] border-[#B9E4DC] text-[#0F766E]',
  destructive: 'bg-[#FDF6F5] border-[#E8C5C2] text-[#A6362F]',
};

export const Alert: React.FC<AlertProps> = ({
  variant = 'clinical',
  title,
  icon,
  children,
  className,
  role,
  ...props
}) => {
  const computedRole = role ?? (variant === 'destructive' ? 'alert' : 'status');

  return (
    <div
      role={computedRole}
      className={cn('rounded-[2px] border p-4 text-xs', variantClasses[variant], className)}
      {...props}
    >
      <div className="flex items-start gap-3">
        {icon && <div className="flex-shrink-0 mt-0.5">{icon}</div>}
        <div className="flex-1 space-y-1">
          {title && <h4 className="text-sm font-semibold leading-snug font-sans">{title}</h4>}
          <div className="leading-relaxed">{children}</div>
        </div>
      </div>
    </div>
  );
};
