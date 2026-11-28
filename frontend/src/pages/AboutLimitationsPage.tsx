import React from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldAlert,
  Lock,
  Cpu,
  Video,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  ArrowRight,
  ArrowLeft,
} from 'lucide-react';
import { APP_NAME, NON_DIAGNOSTIC_DISCLAIMER } from '../lib/constants';
import { soundFx } from '../lib/soundFx';
import { useTranslation } from '../i18n';
import { EditorialSectionHeader } from '../components/design-system';

export const AboutLimitationsPage: React.FC = () => {
  const { t, dict } = useTranslation();

  return (
    <div className="max-w-4xl mx-auto space-y-10 text-[#18191B]">
      <EditorialSectionHeader
        as="h1"
        eyebrow={t('aboutPage.badge')}
        title={`${t('aboutPage.headingPrefix')} ${APP_NAME} ${t('aboutPage.headingSuffix')}`}
        subtitle={t('aboutPage.subtitle')}
      />

      {/* Mandatory Non-Diagnostic Notice */}
      <div className="panel-folio p-6 sm:p-8 space-y-4 border-l-[4px] border-l-[#B45309]">
        <div className="flex items-start gap-3.5">
          <div className="p-2 rounded-[2px] bg-[#FFFBEB] text-[#B45309] border border-[#FDE68A] shrink-0">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <div className="space-y-1">
            <h2 className="font-mono text-xs font-semibold text-[#18191B] uppercase tracking-[0.12em]">
              {t('aboutPage.notDiagnosticTitle')}
            </h2>
            <p className="text-xs sm:text-sm text-[#52555A] leading-relaxed font-sans">
              {t('common.disclaimer', NON_DIAGNOSTIC_DISCLAIMER)}
            </p>
          </div>
        </div>
        <div className="pt-3 text-xs text-[#52555A] border-t border-[#E2E3E0] font-sans">
          <strong className="text-[#18191B] font-mono uppercase text-[10px] tracking-wider block mb-0.5">
            {t('aboutPage.intendedScopeLabel')}
          </strong>
          {t('aboutPage.intendedScopeDesc')}
        </div>
      </div>

      {/* 01. Scope Comparison Folio: Measures vs Does NOT Conclude */}
      <div className="panel-folio p-6 sm:p-8 space-y-6">
        <div className="border-b border-[#E2E3E0] pb-4 flex items-baseline gap-2.5">
          <span className="font-serif italic text-xl text-[#A6362F]">01.</span>
          <div>
            <h2 className="font-mono text-xs uppercase tracking-[0.12em] text-[#18191B] font-semibold">
              {t('aboutPage.scopeTitle')}
            </h2>
            <p className="text-xs text-[#52555A] mt-0.5 font-sans">
              {t('aboutPage.scopeSubtitle')}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 border border-[#E2E3E0] divide-y md:divide-y-0 md:divide-x divide-[#E2E3E0] rounded-[2px] font-mono text-xs bg-[#F9F9F7]">
          <div className="p-5 sm:p-6 space-y-3.5">
            <div className="flex items-center gap-2 text-[#0F766E] uppercase tracking-[0.1em] text-[11px] font-semibold">
              <CheckCircle2 className="w-4 h-4" />
              <span>{t('aboutPage.whatMeasuresTitle')}</span>
            </div>
            <ul className="text-[#52555A] space-y-2.5 leading-relaxed font-sans text-xs">
              {dict.aboutPage.whatMeasures.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="text-[#0F766E] font-bold">·</span>
                  <span>
                    <strong className="text-[#18191B] font-semibold font-mono">{item.strong}</strong> {item.text}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="p-5 sm:p-6 space-y-3.5">
            <div className="flex items-center gap-2 text-[#A6362F] uppercase tracking-[0.1em] text-[11px] font-semibold">
              <XCircle className="w-4 h-4" />
              <span>{t('aboutPage.whatNotTitle')}</span>
            </div>
            <ul className="text-[#52555A] space-y-2.5 leading-relaxed font-sans text-xs">
              {dict.aboutPage.whatNot.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="text-[#A6362F] font-bold">·</span>
                  <span>
                    <strong className="text-[#18191B] font-semibold font-mono">{item.strong}</strong> {item.text}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* 02. Hardware & Constraints */}
      <div className="panel-folio p-6 sm:p-8 space-y-5">
        <div className="flex items-center gap-3 border-b border-[#E2E3E0] pb-4">
          <span className="font-serif italic text-xl text-[#A6362F]">02.</span>
          <div className="w-8 h-8 rounded-[2px] bg-[#F4F3EF] border border-[#E2E3E0] text-[#18191B] flex items-center justify-center shrink-0">
            <Video className="w-4 h-4 text-[#52555A]" />
          </div>
          <div>
            <h2 className="font-mono text-xs uppercase tracking-[0.12em] text-[#18191B] font-semibold">
              {t('aboutPage.hardwareTitle')}
            </h2>
            <p className="text-xs text-[#52555A] font-sans">
              {t('aboutPage.hardwareSubtitle')}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 border border-[#E2E3E0] divide-y sm:divide-y-0 sm:divide-x divide-[#E2E3E0] bg-[#F9F9F7] rounded-[2px] text-xs font-mono">
          <div className="p-5 space-y-1.5">
            <h3 className="text-[#18191B] flex items-center gap-1.5 font-semibold uppercase text-[11px]">
              <AlertTriangle className="w-3.5 h-3.5 text-[#B45309]" />
              {t('aboutPage.fpsTitle')}
            </h3>
            <p className="text-[#52555A] leading-relaxed font-sans">
              {t('aboutPage.fpsDesc')}
            </p>
          </div>

          <div className="p-5 space-y-1.5">
            <h3 className="text-[#18191B] flex items-center gap-1.5 font-semibold uppercase text-[11px]">
              <AlertTriangle className="w-3.5 h-3.5 text-[#B45309]" />
              {t('aboutPage.exposureTitle')}
            </h3>
            <p className="text-[#52555A] leading-relaxed font-sans">
              {t('aboutPage.exposureDesc')}
            </p>
          </div>
        </div>
      </div>

      {/* 03. Machine Learning Status */}
      <div id="tcn-model" className="panel-folio p-6 sm:p-8 space-y-4">
        <div className="flex items-center gap-3 border-b border-[#E2E3E0] pb-4">
          <span className="font-serif italic text-xl text-[#A6362F]">03.</span>
          <div className="w-8 h-8 rounded-[2px] bg-[#F4F3EF] border border-[#E2E3E0] text-[#18191B] flex items-center justify-center shrink-0">
            <Cpu className="w-4 h-4 text-[#52555A]" />
          </div>
          <div>
            <h2 className="font-mono text-xs uppercase tracking-[0.12em] text-[#18191B] font-semibold">
              {t('aboutPage.mlTitle')}
            </h2>
            <p className="text-xs text-[#52555A] font-sans">
              {t('aboutPage.mlSubtitle')}
            </p>
          </div>
        </div>

        <div className="p-4 bg-[#F9F9F7] border border-[#E2E3E0] rounded-[2px] text-xs space-y-2 font-mono">
          <div className="flex items-center justify-between">
            <span className="inline-flex px-2 py-0.5 rounded-[2px] text-[10px] font-mono font-semibold bg-[#FFFFFF] text-[#18191B] border border-[#C8CAC4] uppercase">
              {t('aboutPage.mlBadge')}
            </span>
            <span className="text-[10px] text-[#7A7E85]">TCN-v0.1</span>
          </div>
          <p className="leading-relaxed text-[#52555A] font-sans">
            {t('aboutPage.mlDesc')}
          </p>
        </div>
      </div>

      {/* 04. Privacy & Ephemeral Retention */}
      <div id="privacy" className="panel-folio p-6 sm:p-8 space-y-4">
        <div className="flex items-center gap-3 border-b border-[#E2E3E0] pb-4">
          <span className="font-serif italic text-xl text-[#A6362F]">04.</span>
          <div className="w-8 h-8 rounded-[2px] bg-[#F4F3EF] border border-[#E2E3E0] text-[#18191B] flex items-center justify-center shrink-0">
            <Lock className="w-4 h-4 text-[#52555A]" />
          </div>
          <div>
            <h2 className="font-mono text-xs uppercase tracking-[0.12em] text-[#18191B] font-semibold">
              {t('aboutPage.privacyTitle')}
            </h2>
            <p className="text-xs text-[#52555A] font-sans">
              {t('aboutPage.privacySubtitle')}
            </p>
          </div>
        </div>

        <div className="space-y-3 text-xs text-[#52555A] leading-relaxed font-sans">
          <p>{t('aboutPage.privacyIntro')}</p>
          <ul className="list-disc list-inside space-y-2 pl-1 font-mono text-[11px] text-[#52555A]">
            {dict.aboutPage.privacyItems.map((item, idx) => (
              <li key={idx}>
                <strong className="text-[#18191B]">{item.strong}</strong> {item.text}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Footer Navigation */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-6 border-t border-[#E2E3E0] text-xs font-mono">
        <Link
          to="/console"
          onClick={() => soundFx.playClick()}
          className="link-editorial font-semibold"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>{t('aboutPage.returnConsole')}</span>
        </Link>
        <Link
          to="/"
          onClick={() => soundFx.playClick()}
          className="btn-editorial-primary rounded-[2px]"
        >
          <span>{t('aboutPage.exploreLanding')}</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </div>
  );
};

export default AboutLimitationsPage;
