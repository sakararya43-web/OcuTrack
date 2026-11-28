import React from 'react';
import { cn } from '../../lib/utils';

export interface FolioStatBlock {
  label: string;
  value: string;
  unit?: string;
  deltaText?: string;
  deltaTone?: 'ok' | 'warn' | 'crit' | 'neutral';
  footnote?: string;
  accentColor?: string;
}

export interface EditorialDataFolioProps {
  mastheadLeft: string;
  mastheadRight?: string;
  title: string;
  subtitle?: string;
  controlsSlot?: React.ReactNode;
  selectedLabel: string;
  selectedValue: string;
  sealText?: string;
  stats: FolioStatBlock[];
  plotHeaderLeft?: string;
  plotHeaderRight?: string;
  plotFooterLeft?: string;
  plotFooterRight?: string;
  children: React.ReactNode;
  bottomIndexSlot?: React.ReactNode;
  className?: string;
}

/**
 * GoShuin #chart-en split folio container:
 * - 3px top architectural border (#132826)
 * - Left 260px lined ledger column with large Newsreader figures & vermilion seal
 * - Right dark #132826 dot-matrix instrument canvas for Recharts / SVG plots
 */
export const EditorialDataFolio: React.FC<EditorialDataFolioProps> = ({
  mastheadLeft,
  mastheadRight,
  title,
  subtitle,
  controlsSlot,
  selectedLabel,
  selectedValue,
  sealText,
  stats,
  plotHeaderLeft,
  plotHeaderRight,
  plotFooterLeft,
  plotFooterRight,
  children,
  bottomIndexSlot,
  className,
}) => {
  return (
    <div
      className={cn(
        'bg-white border border-[#C8CAC4] border-t-[3px] border-t-[#132826] rounded-[2px]',
        className
      )}
    >
      {/* Masthead */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 sm:px-7 py-3.5 border-b border-[#E2E3E0] font-mono text-[10px] tracking-[0.12em] uppercase text-[#4F535A]">
        <span>{mastheadLeft}</span>
        {mastheadRight && <span>{mastheadRight}</span>}
      </div>

      {/* Heading + Segmented Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5 px-5 sm:px-7 py-6">
        <div className="space-y-1.5 max-w-xl">
          <h3 className="font-serif text-2xl sm:text-[30px] font-normal leading-[1.18] tracking-[-0.02em] text-[#18191B]">
            {title}
          </h3>
          {subtitle && (
            <p className="font-sans text-xs sm:text-[13px] leading-[1.7] text-[#4F535A]">
              {subtitle}
            </p>
          )}
        </div>
        {controlsSlot && <div className="shrink-0">{controlsSlot}</div>}
      </div>

      {/* Split Folio Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-[260px_minmax(0,1fr)] border-y border-[#C8CAC4]">
        {/* Left Ledger Reading Column */}
        <div className="folio-ledger p-5 sm:p-6 border-b lg:border-b-0 lg:border-r border-[#C8CAC4] flex flex-col justify-between gap-5">
          <div className="flex items-start justify-between gap-3 pb-4 border-b border-[#C8CAC4]">
            <div>
              <span className="block font-mono text-[10px] uppercase tracking-[0.08em] text-[#727780]">
                {selectedLabel}
              </span>
              <strong className="block font-serif text-3xl sm:text-[36px] font-normal leading-[1.1] tracking-[-0.03em] text-[#18191B] mt-1">
                {selectedValue}
              </strong>
            </div>
            {sealText && <span className="folio-seal shrink-0">{sealText}</span>}
          </div>

          <div className="divide-y divide-[#E2E3E0]">
            {stats.map((stat, idx) => (
              <div key={idx} className={cn('py-3.5', idx === 0 && 'pt-0', idx === stats.length - 1 && 'pb-0')}>
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="font-sans text-xs font-medium text-[#18191B]">{stat.label}</span>
                  {stat.accentColor && (
                    <span
                      className="w-5 h-0.5 inline-block shrink-0"
                      style={{ backgroundColor: stat.accentColor }}
                    />
                  )}
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="font-serif text-3xl font-normal leading-none tracking-tight text-[#18191B] tabular-nums">
                    {stat.value}
                  </span>
                  {stat.unit && (
                    <span className="font-mono text-[10px] text-[#727780]">{stat.unit}</span>
                  )}
                </div>
                {stat.deltaText && (
                  <p
                    className={cn(
                      'font-mono text-[10px] mt-1.5',
                      stat.deltaTone === 'ok' && 'text-[#0F766E]',
                      stat.deltaTone === 'warn' && 'text-[#9A5B13]',
                      stat.deltaTone === 'crit' && 'text-[#A6362F]',
                      (!stat.deltaTone || stat.deltaTone === 'neutral') && 'text-[#4F535A]'
                    )}
                  >
                    {stat.deltaText}
                  </p>
                )}
                {stat.footnote && (
                  <p className="font-mono text-[10px] text-[#727780] mt-1">{stat.footnote}</p>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Right Dark Instrument Plot Area */}
        <div className="instrument-grid-dark text-[#F2F4EF] p-5 sm:p-6 flex flex-col justify-between gap-4 min-w-0">
          {(plotHeaderLeft || plotHeaderRight) && (
            <div className="flex items-center justify-between gap-4 font-mono text-[10px] tracking-[0.06em] text-[#B8C7C4]">
              <span>{plotHeaderLeft}</span>
              <span>{plotHeaderRight}</span>
            </div>
          )}

          <div className="flex-1 min-w-0">{children}</div>

          {(plotFooterLeft || plotFooterRight) && (
            <div className="flex items-center justify-between gap-4 pt-3 border-t border-white/15 font-mono text-[9.5px] tracking-[0.08em] uppercase text-[#9AB2AE]">
              <span>{plotFooterLeft}</span>
              <span>{plotFooterRight}</span>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Interactive Index Bar */}
      {bottomIndexSlot && <div className="px-5 sm:px-7 py-5 bg-[#FAFAFA]">{bottomIndexSlot}</div>}
    </div>
  );
};
