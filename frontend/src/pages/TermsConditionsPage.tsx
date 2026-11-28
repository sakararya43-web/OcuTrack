import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldAlert, ArrowLeft, FileText } from 'lucide-react';
import { APP_NAME, PROTOCOL_VERSION, NON_DIAGNOSTIC_DISCLAIMER } from '../lib/constants';
import { useTranslation } from '../i18n';

export const TermsConditionsPage: React.FC = () => {
  const { t, dict } = useTranslation();

  return (
    <div className="max-w-4xl mx-auto space-y-10 text-[#18191B] py-4 sm:py-6">
      <div className="flex items-center gap-2 text-xs font-mono text-[#7A7E85]">
        <Link to="/" className="hover:text-[#18191B] transition-colors flex items-center gap-1">
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>{t('termsPage.home')}</span>
        </Link>
        <span>/</span>
        <span className="text-[#18191B] font-semibold">{t('termsPage.breadcrumb')}</span>
      </div>

      <div className="space-y-3 border-b border-[#E2E3E0] pb-6">
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.14em] font-semibold text-[#A6362F]">
            <FileText className="w-3 h-3 text-[#0F766E]" />
            {t('termsPage.badge')}
          </span>
          <span className="text-[#C8CAC4]">/</span>
          <span className="font-mono text-[11px] text-[#7A7E85]">
            {t('termsPage.protocolPrefix', { version: PROTOCOL_VERSION })}
          </span>
        </div>
        <h1 className="font-serif text-3xl sm:text-5xl font-normal text-[#18191B] tracking-[-0.02em]">
          {t('termsPage.title')}
        </h1>
        <p className="text-sm sm:text-base text-[#52555A] leading-relaxed max-w-2xl font-sans">
          {t('termsPage.subtitle', { appName: APP_NAME })}
        </p>
        <p className="text-xs font-mono text-[#7A7E85]">
          {t('termsPage.effectiveDate')}
        </p>
      </div>

      {/* Regulatory Notice */}
      <div className="panel-folio p-6 space-y-2.5 border-l-[4px] border-l-[#B45309]">
        <div className="flex items-center gap-2 text-[11px] font-mono font-semibold uppercase tracking-[0.12em] text-[#B45309]">
          <ShieldAlert className="w-4 h-4" />
          <span>{t('termsPage.noticeTitle')}</span>
        </div>
        <p className="text-sm text-[#52555A] leading-relaxed font-sans">
          {t('common.disclaimer', NON_DIAGNOSTIC_DISCLAIMER)}
        </p>
      </div>

      {/* Terms Monograph */}
      <div className="space-y-8 text-sm text-[#52555A] leading-[1.7] font-sans">
        <section className="space-y-3">
          <h2 className="font-serif text-2xl font-normal text-[#18191B] flex items-baseline gap-2.5">
            <span className="font-serif italic text-xl text-[#A6362F]">01.</span>
            <span>{t('termsPage.s1Title')}</span>
          </h2>
          <p>{t('termsPage.s1P1', { appName: APP_NAME })}</p>
          <p>{t('termsPage.s1P2')}</p>
        </section>

        <section className="space-y-3 border-t border-[#E2E3E0] pt-6">
          <h2 className="font-serif text-2xl font-normal text-[#18191B] flex items-baseline gap-2.5">
            <span className="font-serif italic text-xl text-[#A6362F]">02.</span>
            <span>{t('termsPage.s2Title')}</span>
          </h2>
          <p>{t('termsPage.s2Body', { appName: APP_NAME })}</p>
        </section>

        <section className="space-y-3 border-t border-[#E2E3E0] pt-6">
          <h2 className="font-serif text-2xl font-normal text-[#18191B] flex items-baseline gap-2.5">
            <span className="font-serif italic text-xl text-[#A6362F]">03.</span>
            <span>{t('termsPage.s3Title')}</span>
          </h2>
          <p>{t('termsPage.s3Intro')}</p>
          <ul className="list-disc pl-5 space-y-1.5 text-xs text-[#52555A]">
            {dict.termsPage.s3Items.map((item, idx) => (
              <li key={idx}>{item}</li>
            ))}
          </ul>
        </section>

        <section className="space-y-3 border-t border-[#E2E3E0] pt-6">
          <h2 className="font-serif text-2xl font-normal text-[#18191B] flex items-baseline gap-2.5">
            <span className="font-serif italic text-xl text-[#A6362F]">04.</span>
            <span>{t('termsPage.s4Title')}</span>
          </h2>
          <p>{t('termsPage.s4Body', { appName: APP_NAME })}</p>
        </section>

        <section className="space-y-3 border-t border-[#E2E3E0] pt-6">
          <h2 className="font-serif text-2xl font-normal text-[#18191B] flex items-baseline gap-2.5">
            <span className="font-serif italic text-xl text-[#A6362F]">05.</span>
            <span>{t('termsPage.s5Title')}</span>
          </h2>
          <p>{t('termsPage.s5Body')}</p>
        </section>
      </div>

      <div className="border-t border-[#E2E3E0] pt-6 flex flex-wrap items-center justify-between gap-4">
        <Link to="/privacy" className="btn-editorial-secondary rounded-[2px]">
          <span>{t('termsPage.viewPrivacy')}</span>
        </Link>
        <Link to="/about" className="btn-editorial-secondary rounded-[2px]">
          <span>{t('termsPage.systemLimitations')}</span>
        </Link>
      </div>
    </div>
  );
};

export default TermsConditionsPage;
