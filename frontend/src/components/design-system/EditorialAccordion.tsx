import React, { useState } from 'react';
import { Plus, Minus } from 'lucide-react';
import { cn } from '../../lib/utils';

export interface AccordionEntry {
  id: string;
  question: string;
  answer: React.ReactNode;
  tag?: string;
}

export interface EditorialAccordionProps {
  items: AccordionEntry[];
  defaultOpenId?: string | null;
  className?: string;
}

/**
 * GoShuin #support-en hairline-separated accordion with vermilion active title
 * and minimal + / - toggles.
 */
export const EditorialAccordion: React.FC<EditorialAccordionProps> = ({
  items,
  defaultOpenId = null,
  className,
}) => {
  const [openId, setOpenId] = useState<string | null>(defaultOpenId);

  return (
    <div className={cn('border-t border-[#E2E3E0]', className)}>
      {items.map((item) => {
        const isOpen = openId === item.id;
        return (
          <div
            key={item.id}
            className={cn(
              'border-b border-[#E2E3E0] transition-colors duration-200',
              isOpen ? 'bg-[#F2F2EE]/75 px-4 sm:px-5' : 'bg-transparent'
            )}
          >
            <button
              type="button"
              aria-expanded={isOpen}
              onClick={() => setOpenId(isOpen ? null : item.id)}
              className="w-full py-4 sm:py-5 flex items-center justify-between gap-4 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A6362F]"
            >
              <div className="space-y-1">
                {item.tag && (
                  <span className="block font-mono text-[10px] uppercase tracking-[0.12em] text-[#727780]">
                    {item.tag}
                  </span>
                )}
                <span
                  className={cn(
                    'block font-sans text-[15px] font-medium leading-snug transition-colors',
                    isOpen ? 'text-[#A6362F]' : 'text-[#18191B]'
                  )}
                >
                  {item.question}
                </span>
              </div>
              <span className="shrink-0 text-[#4F535A]" aria-hidden="true">
                {isOpen ? <Minus className="w-4 h-4 text-[#A6362F]" /> : <Plus className="w-4 h-4" />}
              </span>
            </button>

            {isOpen && (
              <div className="pb-5 pr-6 text-[13px] leading-[1.85] text-[#4F535A] font-sans animate-fade-in">
                {item.answer}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};
