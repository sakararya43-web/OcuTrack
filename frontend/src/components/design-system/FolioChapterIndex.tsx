import React from 'react';
import { ArrowRight, ArrowUpRight, Maximize2 } from 'lucide-react';
import { cn } from '../../lib/utils';

export interface FolioChapterItem {
  id: string;
  number: string;
  title: string;
  description: string;
  caption?: string;
}

export interface FolioChapterIndexProps {
  heading: string;
  intro?: string;
  items: FolioChapterItem[];
  activeId: string;
  onSelect: (id: string) => void;
  stageContent: React.ReactNode;
  stageCaption?: string;
  onInspectStage?: () => void;
  inspectLabel?: string;
  className?: string;
}

/**
 * GoShuin #discover-en pattern: left numbered hairline-separated chapter list
 * synchronized with a right-hand optical preview stage and lightbox trigger.
 */
export const FolioChapterIndex: React.FC<FolioChapterIndexProps> = ({
  heading,
  intro,
  items,
  activeId,
  onSelect,
  stageContent,
  stageCaption,
  onInspectStage,
  inspectLabel = 'Inspect plate',
  className,
}) => {
  return (
    <div
      className={cn(
        'bg-[#F2F2EE] border border-[#E2E3E0] rounded-[2px] p-6 sm:p-10 lg:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center',
        className
      )}
    >
      {/* Left: Heading & Numbered Chapter Rows */}
      <div className="lg:col-span-6 space-y-6">
        <div className="space-y-2">
          <h3 className="font-serif text-3xl sm:text-[38px] font-normal tracking-[-0.025em] leading-[1.2] text-[#18191B]">
            {heading}
          </h3>
          {intro && (
            <p className="font-sans text-[13px] leading-[1.75] text-[#4F535A] max-w-sm">
              {intro}
            </p>
          )}
        </div>

        <div className="border-t border-[#D6D8D3]">
          {items.map((item) => {
            const isActive = item.id === activeId;
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={isActive}
                onClick={() => onSelect(item.id)}
                className={cn(
                  'w-full flex items-start gap-4 px-3.5 py-4 text-left border-b border-[#D6D8D3] transition-colors duration-200',
                  isActive
                    ? 'bg-white text-[#A6362F]'
                    : 'bg-transparent text-[#18191B] hover:bg-white/60'
                )}
              >
                <span
                  className={cn(
                    'font-serif italic text-sm pt-0.5 shrink-0',
                    isActive ? 'text-[#A6362F]' : 'text-[#727780]'
                  )}
                >
                  {item.number}
                </span>

                <div className="flex-1 min-w-0 space-y-1">
                  <span
                    className={cn(
                      'block font-sans text-[15px] font-medium leading-snug',
                      isActive ? 'text-[#A6362F]' : 'text-[#18191B]'
                    )}
                  >
                    {item.title}
                  </span>
                  <span className="block font-sans text-xs leading-[1.65] text-[#4F535A]">
                    {item.description}
                  </span>
                </div>

                <span className="shrink-0 pt-0.5" aria-hidden="true">
                  {isActive ? (
                    <ArrowRight className="w-4 h-4 text-[#A6362F] transition-transform duration-200" />
                  ) : (
                    <ArrowUpRight className="w-4 h-4 text-[#727780]" />
                  )}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Right: Framed Stage with Dotted Calibration Ring */}
      <div className="lg:col-span-6 flex flex-col items-center justify-center relative py-4">
        <div className="relative w-full max-w-[440px] flex flex-col items-center">
          {/* Subtle dotted calibration halo */}
          <div
            aria-hidden="true"
            className="absolute inset-0 m-auto w-[88%] aspect-square rounded-full border border-dotted border-[#B9BCB6] pointer-events-none"
          />

          <div className="relative z-10 w-full bg-white border border-[#C8CAC4] rounded-[2px] shadow-folio-plate overflow-hidden">
            {stageContent}
          </div>

          <div className="relative z-10 mt-5 flex flex-col items-center gap-2 text-center">
            {onInspectStage && (
              <button
                type="button"
                onClick={onInspectStage}
                className="btn-editorial-secondary py-1.5 px-3.5 text-xs font-mono"
              >
                <Maximize2 className="w-3.5 h-3.5 text-[#4F535A]" />
                <span>{inspectLabel}</span>
              </button>
            )}
            {stageCaption && (
              <p className="font-sans text-xs text-[#4F535A] max-w-xs leading-relaxed">
                {stageCaption}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
