import React from 'react';
import { useTranslation, SupportedLanguage } from '../../i18n';

/**
 * GoShuin-inspired minimal underline language switcher (`EN / HI / ES / FR`).
 */
export const LanguageSwitcher: React.FC<{ className?: string }> = ({ className }) => {
  const { language, setLanguage, supportedLanguages } = useTranslation();

  return (
    <div
      role="group"
      aria-label="Language selector"
      className={`inline-flex items-center font-mono text-[11px] select-none shrink-0 ${className || ''}`}
    >
      {supportedLanguages.map((lang, idx) => {
        const isActive = language === lang.code;
        return (
          <React.Fragment key={lang.code}>
            {idx > 0 && (
              <span aria-hidden="true" className="text-[#C8CAC4] mx-1 text-[10px]">
                /
              </span>
            )}
            <button
              type="button"
              onClick={() => setLanguage(lang.code as SupportedLanguage)}
              aria-pressed={isActive}
              title={lang.nativeName}
              className={`relative py-1 px-0.5 text-[11px] tracking-[0.04em] transition-colors duration-150 ${
                isActive
                  ? 'text-[#18191B] font-semibold border-b-[1.5px] border-[#A6362F]'
                  : 'text-[#727780] hover:text-[#18191B] border-b-[1.5px] border-transparent'
              }`}
            >
              {lang.label}
            </button>
          </React.Fragment>
        );
      })}
    </div>
  );
};
