import React from 'react';
import { Outlet, Link } from 'react-router-dom';
import { Header } from './Header';
import { APP_NAME, PROTOCOL_VERSION } from '../../lib/constants';
import { ArrowUpRight, Lock, ShieldCheck } from 'lucide-react';
import { useTranslation } from '../../i18n';

export const AppLayout: React.FC = () => {
  const { t } = useTranslation();

  return (
    <div className="min-h-screen flex flex-col bg-[#F9F9F7] text-[#18191B] selection:bg-[#132826] selection:text-[#F2F4EF] relative">
      <Header />

      <main className="flex-1 max-w-[1360px] w-full mx-auto px-5 sm:px-8 lg:px-10 py-10 sm:py-12">
        <Outlet />
      </main>

      <footer className="border-t border-[#E2E3E0] bg-white py-12 mt-auto">
        <div className="max-w-[1360px] mx-auto px-5 sm:px-8 lg:px-10">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-10 pb-10 border-b border-[#E2E3E0] text-xs">
            {/* Column 1: Brand & Identity */}
            <div className="space-y-3">
              <div className="flex items-center gap-2.5">
                <span className="font-serif text-xl font-normal text-[#18191B]">{APP_NAME}</span>
                <span className="font-mono text-[10px] uppercase tracking-wider px-1.5 py-0.5 rounded-[2px] bg-[#F2F2EE] text-[#4F535A] border border-[#E2E3E0]">
                  {PROTOCOL_VERSION}
                </span>
              </div>
              <p className="text-[#4F535A] leading-relaxed font-normal">{t('appFooter.tagline')}</p>
              <div className="flex items-center gap-2 text-[11px] font-mono text-[#0F766E] font-medium pt-1">
                <span className="w-1.5 h-1.5 bg-[#0F766E]" />
                <span>{t('appFooter.activeTelemetryEngine')}</span>
              </div>
            </div>

            {/* Column 2: Clinical Navigation */}
            <div className="space-y-3">
              <span className="font-mono uppercase tracking-[0.12em] font-medium text-[10px] text-[#727780] block">
                {t('appFooter.clinicalNavigation')}
              </span>
              <ul className="space-y-2 text-[#4F535A]">
                <li>
                  <Link to="/clinic-overview" className="hover:text-[#A6362F] transition-colors inline-flex items-center gap-1">
                    {t('appFooter.linkClinicOverview')} <ArrowUpRight className="w-3 h-3 opacity-60" />
                  </Link>
                </li>
                <li>
                  <Link to="/console" className="hover:text-[#A6362F] transition-colors inline-flex items-center gap-1">
                    {t('appFooter.linkClinicalConsole')} <ArrowUpRight className="w-3 h-3 opacity-60" />
                  </Link>
                </li>
                <li>
                  <Link to="/patients" className="hover:text-[#A6362F] transition-colors inline-flex items-center gap-1">
                    {t('appFooter.linkCohortRegistry')} <ArrowUpRight className="w-3 h-3 opacity-60" />
                  </Link>
                </li>
                <li>
                  <Link to="/login" className="hover:text-[#A6362F] transition-colors inline-flex items-center gap-1">
                    {t('appFooter.linkStaffPortal')} <ArrowUpRight className="w-3 h-3 opacity-60" />
                  </Link>
                </li>
                <li>
                  <Link to="/assessments/new" className="hover:text-[#A6362F] transition-colors inline-flex items-center gap-1">
                    {t('appFooter.linkInitiateScreening')} <ArrowUpRight className="w-3 h-3 opacity-60" />
                  </Link>
                </li>
                <li>
                  <Link to="/about" className="hover:text-[#A6362F] transition-colors inline-flex items-center gap-1">
                    {t('appFooter.linkProtocolMethodology')} <ArrowUpRight className="w-3 h-3 opacity-60" />
                  </Link>
                </li>
              </ul>
            </div>

            {/* Column 3: Quality & Calibration */}
            <div className="space-y-3">
              <span className="font-mono uppercase tracking-[0.12em] font-medium text-[10px] text-[#727780] block">
                {t('appFooter.qualityStandards')}
              </span>
              <ul className="space-y-2 text-[#4F535A]">
                <li>
                  <span className="text-[#18191B] font-medium">{t('appFooter.ephemeralVideoLabel')}</span>{' '}
                  {t('appFooter.ephemeralVideoVal')}
                </li>
                <li>
                  <span className="text-[#18191B] font-medium">{t('appFooter.calibrationLabel')}</span>{' '}
                  {t('appFooter.calibrationVal')}
                </li>
                <li>
                  <span className="text-[#18191B] font-medium">{t('appFooter.frameFloorLabel')}</span>{' '}
                  {t('appFooter.frameFloorVal')}
                </li>
                <li>
                  <Link to="/about#disclaimer" className="link-editorial text-xs font-medium">
                    {t('appFooter.regulatoryScopeNotice')}
                  </Link>
                </li>
              </ul>
            </div>

            {/* Column 4: Governance & Legal */}
            <div className="space-y-3">
              <span className="font-mono uppercase tracking-[0.12em] font-medium text-[10px] text-[#727780] block">
                {t('appFooter.governanceLegal')}
              </span>
              <p className="text-[11px] text-[#4F535A] leading-relaxed">{t('appFooter.governanceDesc')}</p>
              <ul className="space-y-2 pt-1">
                <li>
                  <Link to="/privacy" className="hover:text-[#A6362F] transition-colors inline-flex items-center gap-1.5 font-medium text-[#18191B]">
                    <Lock className="w-3 h-3 text-[#0F766E]" />
                    <span>{t('appFooter.privacyPolicy')}</span>
                    <ArrowUpRight className="w-3 h-3 opacity-60" />
                  </Link>
                </li>
                <li>
                  <Link to="/terms" className="hover:text-[#A6362F] transition-colors inline-flex items-center gap-1.5 font-medium text-[#18191B]">
                    <ShieldCheck className="w-3 h-3 text-[#0F766E]" />
                    <span>{t('appFooter.termsConditions')}</span>
                    <ArrowUpRight className="w-3 h-3 opacity-60" />
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between text-[11px] font-mono text-[#727780] gap-4">
            <div className="flex flex-wrap items-center gap-4">
              <span>{t('appFooter.copyright', { year: new Date().getFullYear() })}</span>
              <div className="flex items-center gap-3">
                <Link to="/privacy" className="hover:text-[#18191B] transition-colors underline underline-offset-2">
                  {t('appFooter.privacyPolicy')}
                </Link>
                <span>&bull;</span>
                <Link to="/terms" className="hover:text-[#18191B] transition-colors underline underline-offset-2">
                  {t('appFooter.termsShort')}
                </Link>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-[#18191B] font-medium">{t('appFooter.protocolLabel', { version: PROTOCOL_VERSION })}</span>
              <span>&bull;</span>
              <span>{t('appFooter.webcamReflexDiagnostics')}</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default AppLayout;
