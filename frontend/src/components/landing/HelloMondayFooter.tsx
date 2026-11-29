import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, ShieldCheck, Lock } from 'lucide-react';
import { APP_NAME, PROTOCOL_VERSION } from '../../lib/constants';
import { useTranslation } from '../../i18n';

export const HelloMondayFooter: React.FC = () => {
  const { t, dict } = useTranslation();

  return (
    <footer className="bg-[#F9F9F7] text-[#18191B] border-t border-[#E2E3E0]">
      {/* 1. Compact Closing Invitation Bar */}
      <section className="py-10 sm:py-12 px-5 sm:px-8 lg:px-12 border-b border-[#E2E3E0] bg-[#FFFFFF]">
        <div className="max-w-[1380px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
          <div className="lg:col-span-8 space-y-3">
            <span className="folio-eyebrow">{t('landingFooter.eyebrow')}</span>
            <h2 className="font-serif text-2xl sm:text-3xl font-normal tracking-[-0.02em] text-[#18191B] leading-[1.12]">
              {t('landingFooter.heading')}
            </h2>
            <p className="font-sans text-sm sm:text-base text-[#52555A] leading-relaxed max-w-2xl">
              {t('landingFooter.subtitle')}
            </p>
          </div>

          <div className="lg:col-span-4 flex flex-wrap lg:justify-end gap-3">
            <Link
              to="/assessments/new"
              className="btn-editorial-primary rounded-[2px]"
            >
              <span>{t('landingFooter.ctaInitiate')}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <Link
              to="/patients"
              className="btn-editorial-secondary rounded-[2px]"
            >
              <span>{t('landingFooter.ctaRegistry')}</span>
            </Link>
            <Link
              to="/console"
              className="btn-editorial-secondary rounded-[2px]"
            >
              <span>{t('landingFooter.ctaConsole')}</span>
            </Link>
          </div>
        </div>
      </section>

      {/* 2. Institutional 4-Column Directory */}
      <div className="py-10 px-5 sm:px-8 lg:px-12 max-w-[1380px] mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 pb-8 border-b border-[#E2E3E0] text-xs">
          {/* Brand & Protocol Identity */}
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              <span className="font-serif font-medium text-xl text-[#18191B]">
                {APP_NAME}
              </span>
              <span className="font-mono text-[10px] uppercase tracking-wider px-1.5 py-0.5 rounded-[2px] bg-[#FFFFFF] text-[#52555A] border border-[#C8CAC4]">
                {PROTOCOL_VERSION}
              </span>
            </div>
            <p className="text-[#52555A] leading-relaxed font-normal">
              {t('landingFooter.brandDesc')}
            </p>
            <div className="pt-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[2px] text-[10px] font-mono uppercase tracking-[0.1em] font-semibold bg-[#F0FDF4] text-[#0F766E] border border-[#BBF7D0]">
                <span className="w-1.5 h-1.5 rounded-[1px] bg-[#0F766E]" />
                {t('landingFooter.protocolActive')}
              </span>
            </div>
          </div>

          {/* Protocols */}
          <div className="space-y-3">
            <span className="font-mono uppercase tracking-[0.12em] font-semibold text-[10px] text-[#7A7E85] block">
              {t('landingFooter.colProtocols')}
            </span>
            <ul className="space-y-2.5 text-[#52555A]">
              <li>
                <Link to="/assessments/new" className="hover:text-[#18191B] transition-colors flex items-center gap-1">
                  <span>{dict.landingFooter.protocolLinks[0]}</span>
                  <ArrowUpRight className="w-3 h-3 opacity-50" />
                </Link>
              </li>
              <li>
                <Link to="/assessments/new" className="hover:text-[#18191B] transition-colors flex items-center gap-1">
                  <span>{dict.landingFooter.protocolLinks[1]}</span>
                  <ArrowUpRight className="w-3 h-3 opacity-50" />
                </Link>
              </li>
              <li>
                <Link to="/console" className="hover:text-[#18191B] transition-colors flex items-center gap-1">
                  <span>{dict.landingFooter.protocolLinks[2]}</span>
                  <ArrowUpRight className="w-3 h-3 opacity-50" />
                </Link>
              </li>
              <li>
                <Link to="/about#tcn-model" className="hover:text-[#18191B] transition-colors flex items-center gap-1">
                  <span>{dict.landingFooter.protocolLinks[3]}</span>
                  <ArrowUpRight className="w-3 h-3 opacity-50" />
                </Link>
              </li>
            </ul>
          </div>

          {/* Standards & Metrology */}
          <div className="space-y-3">
            <span className="font-mono uppercase tracking-[0.12em] font-semibold text-[10px] text-[#7A7E85] block">
              {t('landingFooter.colStandards')}
            </span>
            <ul className="space-y-2.5 text-[#52555A]">
              <li>
                <Link to="/about#iris-standard" className="hover:text-[#18191B] transition-colors flex items-center gap-1">
                  <span>{dict.landingFooter.standardLinks[0]}</span>
                  <ArrowUpRight className="w-3 h-3 opacity-50" />
                </Link>
              </li>
              <li>
                <Link to="/about#privacy" className="hover:text-[#18191B] transition-colors flex items-center gap-1">
                  <span>{dict.landingFooter.standardLinks[1]}</span>
                  <ArrowUpRight className="w-3 h-3 opacity-50" />
                </Link>
              </li>
              <li>
                <Link to="/about#quality" className="hover:text-[#18191B] transition-colors flex items-center gap-1">
                  <span>{dict.landingFooter.standardLinks[2]}</span>
                  <ArrowUpRight className="w-3 h-3 opacity-50" />
                </Link>
              </li>
              <li>
                <Link to="/about#limitations" className="hover:text-[#18191B] transition-colors flex items-center gap-1">
                  <span>{dict.landingFooter.standardLinks[3]}</span>
                  <ArrowUpRight className="w-3 h-3 opacity-50" />
                </Link>
              </li>
            </ul>
          </div>

          {/* Governance & Legal */}
          <div className="space-y-3">
            <span className="font-mono uppercase tracking-[0.12em] font-semibold text-[10px] text-[#7A7E85] block">
              {t('landingFooter.colGovernance')}
            </span>
            <p className="text-[11px] text-[#52555A] leading-relaxed">
              {t('landingFooter.governanceDesc')}
            </p>
            <ul className="space-y-2.5 text-[#52555A] pt-1">
              <li>
                <Link to="/privacy" className="hover:text-[#18191B] transition-colors flex items-center gap-1.5 font-medium text-[#18191B]">
                  <Lock className="w-3 h-3 text-[#0F766E]" />
                  <span>{t('landingFooter.privacyPolicy')}</span>
                  <ArrowUpRight className="w-3 h-3 opacity-50" />
                </Link>
              </li>
              <li>
                <Link to="/terms" className="hover:text-[#18191B] transition-colors flex items-center gap-1.5 font-medium text-[#18191B]">
                  <ShieldCheck className="w-3 h-3 text-[#0F766E]" />
                  <span>{t('landingFooter.termsConditions')}</span>
                  <ArrowUpRight className="w-3 h-3 opacity-50" />
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-[#18191B] transition-colors flex items-center gap-1">
                  <span>{t('landingFooter.regulatoryNotice')}</span>
                  <ArrowUpRight className="w-3 h-3 opacity-50" />
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Copyright & Protocol Status */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-[11px] font-mono text-[#7A7E85] gap-4">
          <div className="flex flex-wrap items-center gap-4">
            <p>{t('landingFooter.copyright', { year: new Date().getFullYear() })}</p>
            <div className="flex items-center gap-3">
              <Link to="/privacy" className="hover:text-[#18191B] transition-colors underline underline-offset-4">
                {t('landingFooter.privacyPolicy')}
              </Link>
              <span>·</span>
              <Link to="/terms" className="hover:text-[#18191B] transition-colors underline underline-offset-4">
                {t('landingFooter.termsShort')}
              </Link>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span>{t('landingFooter.protocolLabel', { version: PROTOCOL_VERSION })}</span>
            <span>·</span>
            <span>{t('landingFooter.investigationalOnly')}</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default HelloMondayFooter;
