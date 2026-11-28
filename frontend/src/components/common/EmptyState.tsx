import React from 'react';
import { FolderOpen } from 'lucide-react';

interface EmptyStateProps {
  title: string;
  description: string;
  icon?: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title,
  description,
  icon,
  action,
  className = '',
}) => {
  return (
    <div className={`flex flex-col items-center justify-center p-12 text-center bg-white rounded-[2px] border border-dashed border-[#C8CAC4] ${className}`}>
      <div className="w-11 h-11 rounded-[2px] bg-[#F2F2EE] border border-[#E2E3E0] flex items-center justify-center text-[#4F535A] mb-4">
        {icon || <FolderOpen className="w-5 h-5" />}
      </div>
      <h3 className="font-serif text-lg font-normal text-[#18191B] tracking-tight mb-1.5">{title}</h3>
      <p className="text-xs text-[#4F535A] max-w-sm mb-5 leading-relaxed font-sans">{description}</p>
      {action && <div>{action}</div>}
    </div>
  );
};
