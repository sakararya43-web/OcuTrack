import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import { cn } from '../../lib/utils';

export interface DialogProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  titleId?: string;
  icon?: React.ReactNode;
  children: React.ReactNode;
  maxWidthClassName?: string;
}

export const Dialog: React.FC<DialogProps> = ({
  isOpen,
  onClose,
  title,
  titleId = 'dialog-title',
  icon,
  children,
  maxWidthClassName = 'max-w-lg',
}) => {
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto bg-[#0E1C1B]/65 backdrop-blur-[2px] flex items-center justify-center p-4"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className={cn(
          'bg-white rounded-[2px] shadow-folio-dialog w-full border border-[#C8CAC4] border-t-[3px] border-t-[#132826] overflow-hidden',
          maxWidthClassName
        )}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#E2E3E0] bg-[#F9F9F7]">
          <div className="flex items-center gap-2.5 text-[#18191B]">
            {icon}
            <h2 id={titleId} className="font-serif text-lg font-normal">
              {title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="text-[#4F535A] hover:text-[#18191B] p-1.5 border border-transparent hover:border-[#C8CAC4] rounded-[2px] transition-colors duration-150"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
};
