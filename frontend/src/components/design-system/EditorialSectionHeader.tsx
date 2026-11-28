import React from 'react';
import { cn } from '../../lib/utils';

export interface EditorialSectionHeaderProps {
  chapterNumber?: string;
  eyebrow: string;
  title: React.ReactNode;
  italicTitle?: React.ReactNode;
  subtitle?: React.ReactNode;
  rightSlot?: React.ReactNode;
  dark?: boolean;
  as?: 'h1' | 'h2';
  className?: string;
}

/**
 * GoShuin-inspired editorial chapter header with micro-eyebrow,
 * Newsreader serif headline, and crisp 1px bottom rule.
 */
export const EditorialSectionHeader: React.FC<EditorialSectionHeaderProps> = ({
  chapterNumber,
  eyebrow,
  title,
  italicTitle,
  subtitle,
  rightSlot,
  dark = false,
  as = 'h2',
  className,
}) => {
  const HeadingTag = as;
  return (
    <div
      className={cn(
        'flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b',
        dark ? 'border-white/15 text-[#F2F4EF]' : 'border-[#E2E3E0] text-[#18191B]',
        className
      )}
    >
      <div className="space-y-2.5 max-w-2xl">
        <div className="flex items-center gap-2.5">
          {chapterNumber && (
            <span
              className={cn(
                'font-serif italic text-sm',
                dark ? 'text-[#E08C79]' : 'text-[#A6362F]'
              )}
            >
              {chapterNumber}
            </span>
          )}
          <span
            className={cn(
              'font-mono text-[10px] uppercase tracking-[0.16em] font-medium',
              dark ? 'text-[#9ED1C9]' : 'text-[#A6362F]'
            )}
          >
            {eyebrow}
          </span>
        </div>

        <HeadingTag
          className={cn(
            'font-serif text-3xl sm:text-4xl lg:text-[42px] font-normal tracking-[-0.03em] leading-[1.14]',
            dark ? 'text-[#F2F4EF]' : 'text-[#18191B]'
          )}
        >
          {title}
          {italicTitle && (
            <>
              {' '}
              <span className={cn('italic', dark ? 'text-[#B9CECA]' : 'text-[#4F535A]')}>
                {italicTitle}
              </span>
            </>
          )}
        </HeadingTag>

        {subtitle && (
          <p
            className={cn(
              'font-sans text-sm sm:text-[15px] leading-[1.75] max-w-xl',
              dark ? 'text-[#C6D5D2]' : 'text-[#4F535A]'
            )}
          >
            {subtitle}
          </p>
        )}
      </div>

      {rightSlot && <div className="shrink-0 self-start md:self-end">{rightSlot}</div>}
    </div>
  );
};
