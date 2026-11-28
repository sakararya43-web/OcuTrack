import React from 'react';
import { cn } from '../../lib/utils';

export interface ProcessStepItem {
  number: string;
  title: string;
  description: string;
}

export interface ProcessStepsBandProps {
  steps: ProcessStepItem[];
  className?: string;
}

/**
 * GoShuin #scan-en 3-step horizontal progression with hairline rule connecting
 * numbered step indices, collapsing cleanly on mobile.
 */
export const ProcessStepsBand: React.FC<ProcessStepsBandProps> = ({ steps, className }) => {
  return (
    <ol
      className={cn(
        'grid grid-cols-1 md:grid-cols-3 gap-8 list-none p-0 m-0',
        className
      )}
    >
      {steps.map((step, idx) => (
        <li key={step.number} className="relative pt-1">
          {/* Connecting hairline rule through the index badge */}
          <div
            aria-hidden="true"
            className={cn(
              'hidden md:block absolute top-[23px] left-0 h-px bg-[#C8CAC4]',
              idx === steps.length - 1 ? 'w-1/2' : 'w-full'
            )}
          />

          <div className="relative z-10 inline-grid place-items-center min-w-[44px] h-[44px] bg-[#F9F9F7] border border-[#C8CAC4] rounded-[2px] font-serif italic text-base text-[#A6362F] mb-4">
            {step.number}
          </div>

          <h3 className="font-serif text-xl font-normal text-[#18191B] tracking-tight mb-2">
            {step.title}
          </h3>
          <p className="font-sans text-[13px] leading-[1.75] text-[#4F535A]">
            {step.description}
          </p>
        </li>
      ))}
    </ol>
  );
};
