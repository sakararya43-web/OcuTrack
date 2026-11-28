import React, { useEffect } from 'react';
import { X } from 'lucide-react';

export interface MediaPreviewLightboxProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}

/**
 * Accessible GoShuin screen-dialog lightbox for inspecting clinical diagrams,
 * telemetry previews, and anatomical visualizations at full resolution.
 */
export const MediaPreviewLightbox: React.FC<MediaPreviewLightboxProps> = ({
  isOpen,
  onClose,
  title,
  subtitle,
  children,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 bg-[#0E1C1B]/75 backdrop-blur-[2px] flex items-center justify-center p-4 sm:p-8"
    >
      <div className="bg-[#F9F9F7] border border-[#C8CAC4] rounded-[2px] shadow-folio-dialog max-w-4xl w-full max-h-[90vh] flex flex-col overflow-hidden animate-fade-in">
        <div className="flex items-center justify-between gap-4 px-5 py-3.5 border-b border-[#E2E3E0] bg-white">
          <div className="min-w-0">
            <h3 className="font-serif text-lg font-normal text-[#18191B] truncate">{title}</h3>
            {subtitle && (
              <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-[#727780] truncate">
                {subtitle}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close preview"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#C8CAC4] bg-white hover:bg-[#F2F2EE] text-[#18191B] font-mono text-[11px] rounded-[2px] transition-colors shrink-0"
          >
            <span>Close</span>
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="flex-1 overflow-auto p-5 sm:p-8 flex items-center justify-center">
          {children}
        </div>
      </div>
    </div>
  );
};
