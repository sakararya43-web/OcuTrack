import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, ArrowLeft, Lock } from 'lucide-react';
import { APP_NAME, PROTOCOL_VERSION } from '../lib/constants';
import { useTranslation } from '../i18n';

export const PrivacyPolicyPage: React.FC = () => {
  const { t, dict } = useTranslation();

  return (
    <div className="max-w-4xl mx-auto space-y-10 text-[#18191B] py-4 sm:py-6">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-xs font-mono text-[#7A7E85]">
        <Link to="/" className="hover:text-[#18191B] transition-colors flex items-center gap-1">
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>{t('privacyPage.home')}</span>
        </Link>
        <span>/</span>
        <span className="text-[#18191B] font-semibold">{t('privacyPage.breadcrumb')}</span>
      </div>

      {/* Editorial Title */}
      <div className="space-y-3 border-b border-[#E2E3E0] pb-6">
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.14em] font-semibold text-[#A6362F]">
            <Lock className="w-3 h-3 text-[#0F766E]" />
            {t('privacyPage.badge')}
          </span>
          <span className="text-[#C8CAC4]">/</span>
          <span className="font-mono text-[11px] text-[#7A7E85]">
            {t('privacyPage.protocolPrefix', { version: PROTOCOL_VERSION })}
          </span>
        </div>
        <h1 className="font-serif text-3xl sm:text-5xl font-normal text-[#18191B] tracking-[-0.02em]">
          {t('privacyPage.title')}
        </h1>
        <p className="text-sm sm:text-base text-[#52555A] leading-relaxed max-w-2xl font-sans">
          {t('privacyPage.subtitle', { appName: APP_NAME })}
        </p>
        <p className="text-xs font-mono text-[#7A7E85]">
          {t('privacyPage.effectiveDate')}
        </p>
      </div>

      {/* Burn-After-Reading Highlight */}
      <div className="panel-folio p-6 space-y-2.5 border-l-[4px] border-l-[#0F766E]">
        <div className="flex items-center gap-2 text-[11px] font-mono font-semibold uppercase tracking-[0.12em] text-[#0F766E]">
          <ShieldCheck className="w-4 h-4" />
          <span>{t('privacyPage.highlightTitle')}</span>
        </div>
        <p className="text-sm text-[#52555A] leading-relaxed font-sans">
          {t('privacyPage.highlightDesc')}
        </p>
      </div>

      {/* Monograph Policy Sections */}
      <div className="space-y-8 text-sm text-[#52555A] leading-[1.7] font-sans">
        <section className="space-y-3">
          <h2 className="font-serif text-2xl font-normal text-[#18191B] flex items-baseline gap-2.5">
            <span className="font-serif italic text-xl text-[#A6362F]">01.</span>
            <span>{t('privacyPage.s1Title')}</span>
          </h2>
          <p>{t('privacyPage.s1Intro', { appName: APP_NAME })}</p>
          <ul className="list-disc pl-5 space-y-1.5 text-xs text-[#52555A]">
            {dict.privacyPage.s1Items.map((item, idx) => (
              <li key={idx}>
                <strong className="text-[#18191B]">{item.strong}</strong> {item.text}
              </li>
            ))}
          </ul>
        </section>

        <section className="space-y-3 border-t border-[#E2E3E0] pt-6">
          <h2 className="font-serif text-2xl font-normal text-[#18191B] flex items-baseline gap-2.5">
            <span className="font-serif italic text-xl text-[#A6362F]">02.</span>
            <span>{t('privacyPage.s2Title')}</span>
          </h2>
          <p>{t('privacyPage.s2Intro')}</p>
          <ul className="list-disc pl-5 space-y-1.5 text-xs text-[#52555A]">
            {dict.privacyPage.s2Items.map((item, idx) => (
              <li key={idx}>{item}</li>
            ))}
          </ul>
        </section>

        <section className="space-y-3 border-t border-[#E2E3E0] pt-6">
          <h2 className="font-serif text-2xl font-normal text-[#18191B] flex items-baseline gap-2.5">
            <span className="font-serif italic text-xl text-[#A6362F]">03.</span>
            <span>{t('privacyPage.s3Title')}</span>
          </h2>
          <p>{t('privacyPage.s3Body')}</p>
        </section>

        <section className="space-y-3 border-t border-[#E2E3E0] pt-6">
          <h2 className="font-serif text-2xl font-normal text-[#18191B] flex items-baseline gap-2.5">
            <span className="font-serif italic text-xl text-[#A6362F]">04.</span>
            <span>{t('privacyPage.s4Title')}</span>
          </h2>
          <p>{t('privacyPage.s4Body', { appName: APP_NAME })}</p>
          <div className="panel-folio p-4 mt-2 text-xs font-mono text-[#7A7E85]">
            {t('privacyPage.contact')}
          </div>
        </section>
      </div>

      <div className="border-t border-[#E2E3E0] pt-6 flex flex-wrap items-center justify-between gap-4">
        <Link to="/terms" className="btn-editorial-secondary rounded-[2px]">
          <span>{t('privacyPage.viewTerms')}</span>
        </Link>
        <Link to="/about" className="btn-editorial-secondary rounded-[2px]">
          <span>{t('privacyPage.systemLimitations')}</span>
        </Link>
      </div>
    </div>
  );
};

export default PrivacyPolicyPage;
