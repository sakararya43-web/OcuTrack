import React, { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import {
  Eye,
  ShieldAlert,
  UserCheck,
  Stethoscope,
  Lock,
  ArrowRight,
  ShieldCheck,
  Building2,
  Mail,
  KeyRound,
  CheckCircle2,
  LogOut,
} from 'lucide-react';
import { useAuth, StaffRole } from '../context/AuthContext';
import { useTranslation } from '../i18n';
import { Button } from '../components/ui/Button';
import { AnimatedPLRPath } from '../components/motion';
import { PROTOCOL_VERSION, NON_DIAGNOSTIC_DISCLAIMER } from '../lib/constants';

export const LoginPage: React.FC = () => {
  const { user, isAuthenticated, login, loginDemo, logout } = useAuth();
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();

  const fromLocation = (location.state as { from?: { pathname: string; search?: string } })?.from;
  const from =
    fromLocation?.pathname && fromLocation.pathname !== '/login' && fromLocation.pathname !== '/'
      ? `${fromLocation.pathname}${fromLocation.search || ''}`
      : '/console';
  const wasRedirected = Boolean(fromLocation?.pathname && fromLocation.pathname !== '/login');

  const [role, setRole] = useState<StaffRole>('supervising_clinician');
  const [email, setEmail] = useState<string>('elena.vance@neuro-clinic.org');
  const [password, setPassword] = useState<string>('••••••••••••');
  const [ward, setWard] = useState<string>('NEURO-TRIAGE-04');
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSubmitting(true);
    try {
      await login({
        email,
        password: password === '••••••••••••' ? 'demo-secure-password' : password,
        role,
        ward,
      });
      navigate(from, { replace: true });
    } catch {
      setErrorMessage(t('auth.authFailed'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoLogin = (targetRole: StaffRole) => {
    loginDemo(targetRole);
    navigate(from, { replace: true });
  };

  return (
    <div className="max-w-6xl mx-auto py-4 sm:py-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 rounded-[2px] border border-[#C8CAC4] bg-[#FFFFFF] overflow-hidden shadow-[0_8px_28px_rgba(24,25,27,0.06)]">
        {/* Left Panel: Architectural Optical Specimen Folio */}
        <div className="lg:col-span-5 bg-[#132826] text-[#F2F4EF] p-7 sm:p-9 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-[#243D3B]">
          <div className="space-y-6">
            <div className="flex items-center justify-between gap-3 pb-4 border-b border-[#243D3B]">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-[2px] bg-[#0E1C1B] border border-[#243D3B] flex items-center justify-center text-[#5EEAD4]">
                  <Eye className="w-4 h-4" aria-hidden="true" />
                </div>
                <div>
                  <span className="font-serif text-lg tracking-tight text-[#FFFFFF] block leading-none">
                    {t('auth.telemetryBrand')}
                  </span>
                  <span className="text-[10px] font-mono uppercase tracking-[0.1em] text-[#9FB3AF]">
                    {t('auth.suiteLabel')}
                  </span>
                </div>
              </div>
              <span className="font-mono text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-[2px] border border-[#243D3B] bg-[#0E1C1B] text-[#5EEAD4]">
                {PROTOCOL_VERSION}
              </span>
            </div>

            <div className="space-y-2.5">
              <span className="font-mono text-[10px] text-[#5EEAD4] uppercase tracking-[0.14em] block">
                {t('auth.instrumentationProtocol')}
              </span>
              <h2 className="font-serif text-2xl sm:text-3xl font-normal text-[#FFFFFF] tracking-tight leading-[1.15]">
                {t('auth.showcaseTitle')}
              </h2>
              <p className="text-xs text-[#C9D6D3] leading-relaxed font-sans">
                {t('auth.showcaseDesc')}
              </p>
            </div>

            {/* Calibrated Reference Trace Specimen */}
            <div className="rounded-[2px] border border-[#243D3B] bg-[#0E1C1B] p-4 space-y-3">
              <div className="flex items-center justify-between text-[11px] font-mono">
                <span className="text-[#F2F4EF] uppercase tracking-wider font-semibold">{t('auth.plrProfile')}</span>
                <span className="text-[#5EEAD4] text-[10px]">{t('auth.fpsCalibrated')}</span>
              </div>

              <div className="w-full bg-[#132826] rounded-[2px] border border-[#243D3B] p-2 overflow-hidden">
                <AnimatedPLRPath variant="reflex" height={72} className="w-full" />
              </div>

              <div className="grid grid-cols-2 border border-[#243D3B] divide-x divide-[#243D3B] text-[11px] font-mono bg-[#132826]">
                <div className="p-2.5">
                  <span className="text-[#9FB3AF] block text-[9px] uppercase tracking-wider">{t('auth.latencyLabel')}</span>
                  <span className="text-[#FFFFFF] font-semibold tabular-nums">245 ms</span>
                </div>
                <div className="p-2.5">
                  <span className="text-[#9FB3AF] block text-[9px] uppercase tracking-wider">{t('auth.velocityLabel')}</span>
                  <span className="text-[#5EEAD4] font-semibold tabular-nums">4.3 mm/s</span>
                </div>
              </div>
            </div>
          </div>

          {/* Non-Diagnostic Scope Notice */}
          <div className="pt-6 mt-6 border-t border-[#243D3B] flex items-start gap-2.5 text-[#C9D6D3] text-[11px] leading-relaxed">
            <ShieldAlert className="w-4 h-4 text-[#5EEAD4] shrink-0 mt-0.5" aria-hidden="true" />
            <span>
              <strong className="text-[#FFFFFF]">{t('auth.regulatoryNotice')}</strong>{' '}
              {t('common.disclaimer', NON_DIAGNOSTIC_DISCLAIMER)}
            </span>
          </div>
        </div>

        {/* Right Panel: Staff Access & Evaluator Fast-Track */}
        <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-center bg-[#FFFFFF] space-y-6">
          {isAuthenticated && user && (
            <div className="p-4 rounded-[2px] border border-[#BBF7D0] bg-[#F0FDF4] flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-[#065F46] font-mono text-xs">
                <CheckCircle2 className="w-4 h-4 text-[#0F766E] shrink-0" aria-hidden="true" />
                <span>
                  <strong>{t('auth.alreadyAuthenticated')}</strong> {user.name} ({user.ward})
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Button size="sm" variant="navy" onClick={() => navigate(from, { replace: true })}>
                  <span>{t('auth.goToWorkspace')}</span>
                  <ArrowRight className="w-3.5 h-3.5 ml-1" aria-hidden="true" />
                </Button>
                <Button size="sm" variant="outline" onClick={() => logout()}>
                  <LogOut className="w-3.5 h-3.5 mr-1 text-[#52555A]" aria-hidden="true" />
                  <span>{t('auth.signOut')}</span>
                </Button>
              </div>
            </div>
          )}

          {/* Editorial Title */}
          <div className="space-y-2 border-b border-[#E2E3E0] pb-4">
            <div className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.14em] font-semibold text-[#A6362F]">
              <Lock className="w-3 h-3" aria-hidden="true" />
              <span>{t('auth.hospitalStaffAccess')}</span>
            </div>
            <h1 className="font-serif text-3xl font-normal text-[#18191B] tracking-tight">
              {t('auth.loginTitle')}
            </h1>
            <p className="text-xs text-[#52555A] font-sans">
              {t('auth.loginSubtitle')}
            </p>
          </div>

          {!isAuthenticated && wasRedirected && (
            <div className="p-3 text-xs bg-[#FFFBEB] border border-[#FDE68A] border-l-[3px] border-l-[#B45309] text-[#92400E] rounded-[2px] flex items-center gap-2 font-mono">
              <Lock className="w-3.5 h-3.5 text-[#B45309] shrink-0" aria-hidden="true" />
              <span>{t('auth.loginRequiredNotice')}</span>
            </div>
          )}

          {errorMessage && (
            <div className="p-3 text-xs bg-[#FEF2F2] border border-[#FECACA] text-[#A6362F] rounded-[2px]">
              {errorMessage}
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-[11px] font-semibold text-[#52555A] uppercase tracking-[0.1em] font-mono block">
                {t('auth.role')}
              </label>
              <div className="grid grid-cols-2 border border-[#C8CAC4] rounded-[2px] divide-x divide-[#C8CAC4] overflow-hidden">
                <button
                  type="button"
                  onClick={() => setRole('supervising_clinician')}
                  className={`flex items-center justify-center gap-2 px-3 py-2.5 text-xs font-mono uppercase tracking-wider transition-colors ${
                    role === 'supervising_clinician'
                      ? 'bg-[#18191B] text-[#FFFFFF] font-semibold'
                      : 'bg-[#F9F9F7] text-[#52555A] hover:bg-[#F4F3EF]'
                  }`}
                >
                  <Stethoscope className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{t('auth.clinician')}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setRole('community_health_worker')}
                  className={`flex items-center justify-center gap-2 px-3 py-2.5 text-xs font-mono uppercase tracking-wider transition-colors ${
                    role === 'community_health_worker'
                      ? 'bg-[#18191B] text-[#FFFFFF] font-semibold'
                      : 'bg-[#F9F9F7] text-[#52555A] hover:bg-[#F4F3EF]'
                  }`}
                >
                  <UserCheck className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{t('auth.communityWorker')}</span>
                </button>
              </div>
            </div>

            <div className="space-y-1">
              <label htmlFor="staff-email" className="text-[11px] font-semibold text-[#52555A] uppercase tracking-[0.1em] font-mono block">
                {t('auth.staffId')}
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 absolute left-3 top-2.5 text-[#7A7E85] pointer-events-none" aria-hidden="true" />
                <input
                  id="staff-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={t('auth.staffIdPlaceholder')}
                  className="w-full pl-9 pr-3 py-2 text-xs font-mono border border-[#C8CAC4] rounded-[2px] bg-[#F9F9F7] focus:bg-[#FFFFFF] focus:border-[#18191B] focus:outline-none text-[#18191B]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label htmlFor="staff-password" className="text-[11px] font-semibold text-[#52555A] uppercase tracking-[0.1em] font-mono block">
                  {t('auth.password')}
                </label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 absolute left-3 top-2.5 text-[#7A7E85] pointer-events-none" aria-hidden="true" />
                  <input
                    id="staff-password"
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 text-xs font-mono border border-[#C8CAC4] rounded-[2px] bg-[#F9F9F7] focus:bg-[#FFFFFF] focus:border-[#18191B] focus:outline-none text-[#18191B]"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label htmlFor="staff-ward" className="text-[11px] font-semibold text-[#52555A] uppercase tracking-[0.1em] font-mono block">
                  {t('auth.ward')}
                </label>
                <div className="relative">
                  <Building2 className="w-4 h-4 absolute left-3 top-2.5 text-[#7A7E85] pointer-events-none" aria-hidden="true" />
                  <input
                    id="staff-ward"
                    type="text"
                    value={ward}
                    onChange={(e) => setWard(e.target.value)}
                    placeholder={t('auth.facilityPlaceholder')}
                    className="w-full pl-9 pr-3 py-2 text-xs font-mono border border-[#C8CAC4] rounded-[2px] bg-[#F9F9F7] focus:bg-[#FFFFFF] focus:border-[#18191B] focus:outline-none text-[#18191B] uppercase"
                  />
                </div>
              </div>
            </div>

            <Button
              type="submit"
              variant="navy"
              disabled={submitting}
              className="w-full py-2.5 font-semibold text-xs tracking-[0.1em] uppercase font-mono"
            >
              {submitting ? t('auth.authenticating') : t('auth.signIn')}
            </Button>
          </form>

          {/* Framed Evaluator Fast-Track Folio Box */}
          <div className="rounded-[2px] border border-[#0F766E] bg-[#F0FDF4]/60 p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-[#132826] font-semibold text-[11px] uppercase font-mono tracking-[0.1em]">
                <ShieldCheck className="w-4 h-4 text-[#0F766E]" aria-hidden="true" />
                <span>{t('auth.judgeFastTrack')}</span>
              </div>
              <span className="text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded-[2px] bg-[#FFFFFF] border border-[#BBF7D0] text-[#0F766E] font-semibold">
                {t('auth.evaluatorBypass')}
              </span>
            </div>

            <p className="text-[11px] text-[#52555A] leading-relaxed font-sans">
              {t('auth.demoNotice')}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-0.5">
              <button
                type="button"
                onClick={() => handleDemoLogin('supervising_clinician')}
                className="flex items-center justify-start gap-2.5 p-3 rounded-[2px] border border-[#132826] bg-[#132826] hover:bg-[#0E1C1B] text-[#FFFFFF] transition-colors text-left"
              >
                <Stethoscope className="w-4 h-4 text-[#5EEAD4] shrink-0" aria-hidden="true" />
                <div className="leading-tight">
                  <div className="text-[11px] font-semibold">{t('auth.clinicianTitle')}</div>
                  <div className="text-[10px] text-[#9FB3AF] font-mono">{t('auth.clinicianSub')}</div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => handleDemoLogin('community_health_worker')}
                className="flex items-center justify-start gap-2.5 p-3 rounded-[2px] border border-[#C8CAC4] bg-[#FFFFFF] hover:border-[#18191B] text-[#18191B] transition-colors text-left"
              >
                <UserCheck className="w-4 h-4 text-[#0F766E] shrink-0" aria-hidden="true" />
                <div className="leading-tight">
                  <div className="text-[11px] font-semibold">{t('auth.chwTitle')}</div>
                  <div className="text-[10px] text-[#52555A] font-mono">{t('auth.chwSub')}</div>
                </div>
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between text-[11px] text-[#7A7E85] pt-2 border-t border-[#E2E3E0] font-mono">
            <span>{t('auth.protocolBadge')}</span>
            <Link to="/about" className="hover:text-[#18191B] underline underline-offset-4">
              {t('nav.about')} OcuTrack &rarr;
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
