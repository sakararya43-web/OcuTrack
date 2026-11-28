import React, { useEffect, useState, useRef } from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import {
  Search,
  ChevronDown,
  Menu,
  X,
  ArrowRight,
  RefreshCw,
  Command,
  BookOpen,
  User,
} from 'lucide-react';
import { checkBackendHealth } from '../../services/healthService';
import { getApiBaseUrl } from '../../services/apiClient';
import { APP_NAME, PROTOCOL_VERSION } from '../../lib/constants';
import { soundFx } from '../../lib/soundFx';
import { LanguageSwitcher } from './LanguageSwitcher';
import { useHelpDrawer } from '../../context/HelpDrawerContext';
import { useAuth } from '../../context/AuthContext';
import { useTranslation } from '../../i18n';

interface MegaMenuSection {
  title: string;
  items: { label: string; href: string; desc?: string; badge?: string }[];
}

export const Header: React.FC = () => {
  const [backendStatus, setBackendStatus] = useState<'checking' | 'connected' | 'disconnected'>('checking');
  const [activeMenu, setActiveMenu] = useState<'protocols' | 'biomarkers' | 'science' | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
  const [searchOpen, setSearchOpen] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const menuTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const navigate = useNavigate();
  const { openDrawer } = useHelpDrawer();
  const { user, isAuthenticated } = useAuth();
  const { t, dict } = useTranslation();

  useEffect(() => {
    let isMounted = true;
    const check = async () => {
      try {
        await checkBackendHealth();
        if (isMounted) setBackendStatus('connected');
      } catch {
        if (isMounted) setBackendStatus('disconnected');
      }
    };
    check();
    const interval = setInterval(check, 35000);
    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
        soundFx.playClick();
      } else if (e.key === '/' && !(e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement)) {
        e.preventDefault();
        setSearchOpen(true);
        soundFx.playClick();
      } else if (e.key === 'Escape' && searchOpen) {
        setSearchOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [searchOpen]);

  const handleMouseEnter = (menuKey: 'protocols' | 'biomarkers' | 'science') => {
    if (menuTimeoutRef.current) clearTimeout(menuTimeoutRef.current);
    setActiveMenu(menuKey);
  };

  const handleMouseLeave = () => {
    menuTimeoutRef.current = setTimeout(() => {
      setActiveMenu(null);
    }, 180);
  };

  const megaMenuData: Record<
    string,
    {
      title: string;
      subtitle: string;
      columns: MegaMenuSection[];
      featured: { title: string; desc: string; link: string; linkText: string; tag: string };
    }
  > = {
    protocols: {
      title: dict.header.megaMenu.protocols.title,
      subtitle: dict.header.megaMenu.protocols.subtitle,
      columns: [
        { title: dict.header.megaMenu.protocols.col1Title, items: dict.header.megaMenu.protocols.col1Items },
        { title: dict.header.megaMenu.protocols.col2Title, items: dict.header.megaMenu.protocols.col2Items },
      ],
      featured: dict.header.megaMenu.protocols.featured,
    },
    biomarkers: {
      title: dict.header.megaMenu.biomarkers.title,
      subtitle: dict.header.megaMenu.biomarkers.subtitle,
      columns: [
        { title: dict.header.megaMenu.biomarkers.col1Title, items: dict.header.megaMenu.biomarkers.col1Items },
        { title: dict.header.megaMenu.biomarkers.col2Title, items: dict.header.megaMenu.biomarkers.col2Items },
      ],
      featured: dict.header.megaMenu.biomarkers.featured,
    },
    science: {
      title: dict.header.megaMenu.science.title,
      subtitle: dict.header.megaMenu.science.subtitle,
      columns: [
        { title: dict.header.megaMenu.science.col1Title, items: dict.header.megaMenu.science.col1Items },
        { title: dict.header.megaMenu.science.col2Title, items: dict.header.megaMenu.science.col2Items },
      ],
      featured: dict.header.megaMenu.science.featured,
    },
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      soundFx.playClick();
      setSearchOpen(false);
      navigate(`/patients?search=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm text-[#18191B] border-b border-[#E2E3E0]">
      {/* Subtle architectural top rule matching folio craft */}
      <div className="h-[2px] w-full bg-[#132826]" aria-hidden="true" />

      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-10">
        <div className="flex items-center justify-between h-14 gap-3 flex-nowrap">
          {/* Left: Editorial Wordmark + Primary Navigation */}
          <div className="flex items-center gap-4 xl:gap-6 shrink-0">
            <Link
              to="/"
              onClick={() => soundFx.playClick()}
              className="flex items-center gap-2.5 group shrink-0"
            >
              {/* Minimal Ocular Reticle SVG Emblem */}
              <svg
                width="22"
                height="22"
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
                className="text-[#132826] shrink-0"
              >
                <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.25" />
                <circle cx="12" cy="12" r="4" stroke="#A6362F" strokeWidth="1.25" />
                <circle cx="12" cy="12" r="1.4" fill="currentColor" />
                <path d="M12 1v3M12 20v3M1 12h3M20 12h3" stroke="currentColor" strokeWidth="1.1" />
              </svg>

              <div className="flex items-baseline gap-2.5">
                <span className="font-serif text-[21px] font-normal tracking-[-0.02em] text-[#18191B] leading-none">
                  {APP_NAME}
                </span>
                <span className="hidden 2xl:inline-block border-l border-[#E2E3E0] pl-2.5 font-mono text-[9.5px] uppercase tracking-[0.12em] text-[#727780]">
                  {PROTOCOL_VERSION}
                </span>
              </div>
            </Link>

            {/* Desktop Editorial Navigation */}
            <nav
              aria-label="Primary navigation"
              className="hidden lg:flex items-center gap-3 xl:gap-4 text-[11px] font-sans uppercase tracking-[0.07em] font-medium text-[#4F535A] shrink-0 whitespace-nowrap"
            >
              <div
                className="relative py-4 cursor-pointer shrink-0"
                onMouseEnter={() => handleMouseEnter('protocols')}
                onMouseLeave={handleMouseLeave}
              >
                <span
                  className={`inline-flex items-center gap-1 transition-colors ${
                    activeMenu === 'protocols' ? 'text-[#A6362F]' : 'hover:text-[#18191B]'
                  }`}
                >
                  {t('nav.protocol', 'PROTOCOL')}
                  <ChevronDown
                    className={`w-3 h-3 transition-transform duration-150 ${
                      activeMenu === 'protocols' ? 'rotate-180 text-[#A6362F]' : 'text-[#727780]'
                    }`}
                  />
                </span>
              </div>

              <div
                className="relative py-4 cursor-pointer shrink-0"
                onMouseEnter={() => handleMouseEnter('biomarkers')}
                onMouseLeave={handleMouseLeave}
              >
                <span
                  className={`inline-flex items-center gap-1 transition-colors ${
                    activeMenu === 'biomarkers' ? 'text-[#A6362F]' : 'hover:text-[#18191B]'
                  }`}
                >
                  {t('nav.biomarkers', 'Biomarkers')}
                  <ChevronDown
                    className={`w-3 h-3 transition-transform duration-150 ${
                      activeMenu === 'biomarkers' ? 'rotate-180 text-[#A6362F]' : 'text-[#727780]'
                    }`}
                  />
                </span>
              </div>

              <div
                className="relative py-4 cursor-pointer shrink-0"
                onMouseEnter={() => handleMouseEnter('science')}
                onMouseLeave={handleMouseLeave}
              >
                <span
                  className={`inline-flex items-center gap-1 transition-colors ${
                    activeMenu === 'science' ? 'text-[#A6362F]' : 'hover:text-[#18191B]'
                  }`}
                >
                  {t('nav.theScience', 'The Science')}
                  <ChevronDown
                    className={`w-3 h-3 transition-transform duration-150 ${
                      activeMenu === 'science' ? 'rotate-180 text-[#A6362F]' : 'text-[#727780]'
                    }`}
                  />
                </span>
              </div>

              <span className="h-3.5 w-px bg-[#E2E3E0]" aria-hidden="true" />

              <NavLink
                to="/console"
                onClick={() => soundFx.playClick()}
                className={({ isActive }) =>
                  `py-4 transition-colors shrink-0 border-b-2 ${
                    isActive
                      ? 'text-[#A6362F] font-semibold border-[#A6362F]'
                      : 'border-transparent hover:text-[#18191B]'
                  }`
                }
              >
                {t('nav.console', 'CONSOLE')}
              </NavLink>

              <NavLink
                to="/patients"
                onClick={() => soundFx.playClick()}
                className={({ isActive }) =>
                  `py-4 transition-colors shrink-0 border-b-2 ${
                    isActive
                      ? 'text-[#A6362F] font-semibold border-[#A6362F]'
                      : 'border-transparent hover:text-[#18191B]'
                  }`
                }
              >
                {t('nav.cohorts', 'COHORTS')}
              </NavLink>

              <NavLink
                to="/reports"
                onClick={() => soundFx.playClick()}
                className={({ isActive }) =>
                  `py-4 transition-colors shrink-0 border-b-2 ${
                    isActive
                      ? 'text-[#A6362F] font-semibold border-[#A6362F]'
                      : 'border-transparent hover:text-[#18191B]'
                  }`
                }
              >
                {t('nav.reports', 'REPORTS')}
              </NavLink>

              <NavLink
                to="/clinic-overview"
                onClick={() => soundFx.playClick()}
                className={({ isActive }) =>
                  `py-4 transition-colors shrink-0 border-b-2 ${
                    isActive
                      ? 'text-[#A6362F] font-semibold border-[#A6362F]'
                      : 'border-transparent hover:text-[#18191B]'
                  }`
                }
              >
                {t('nav.overview', 'OVERVIEW')}
              </NavLink>
            </nav>
          </div>

          {/* Right: Language, Protocol Guide, Auth, Search, Telemetry Status, Primary CTA */}
          <div className="flex items-center gap-2 shrink-0">
            <LanguageSwitcher className="hidden xl:inline-flex mr-1" />

            <button
              type="button"
              onClick={() => {
                soundFx.playClick();
                openDrawer();
              }}
              title={t('nav.openProtocolGuide')}
              aria-label={t('nav.openProtocolGuideAria')}
              className="inline-flex items-center gap-1.5 px-2 py-1.5 rounded-[2px] border border-[#E2E3E0] hover:border-[#18191B] text-[11px] text-[#4F535A] hover:text-[#18191B] transition-colors bg-white font-mono shrink-0"
            >
              <BookOpen className="w-3.5 h-3.5 text-[#0F766E]" />
              <span className="hidden min-[1400px]:inline text-[11px] font-medium">
                {t('nav.guide', 'Guide')}
              </span>
              <kbd className="hidden sm:inline-flex items-center px-1 text-[9px] bg-[#F2F2EE] border border-[#E2E3E0] rounded-[1px] text-[#727780]">
                ?
              </kbd>
            </button>

            <Link
              to="/login"
              onClick={() => soundFx.playClick()}
              title={isAuthenticated && user ? t('nav.loggedInAs', { name: user.name }) : t('nav.staffPortalLogin')}
              className="inline-flex items-center gap-1.5 px-2 py-1.5 rounded-[2px] border border-[#E2E3E0] hover:border-[#18191B] text-[11px] font-mono text-[#4F535A] hover:text-[#18191B] transition-colors bg-white shrink-0"
            >
              <User className="w-3.5 h-3.5 text-[#727780]" />
              <span className="hidden min-[1400px]:inline">
                {isAuthenticated && user
                  ? user.name.startsWith('Dr.')
                    ? user.name.split(' ')[1] || 'Doctor'
                    : user.name.split(' ')[0]
                  : t('nav.staff', 'Staff')}
              </span>
            </Link>

            <button
              type="button"
              onClick={() => {
                soundFx.playClick();
                setSearchOpen(true);
              }}
              title={t('nav.searchPatientRecords')}
              aria-label={t('nav.searchPatientRecordsAria')}
              className="hidden lg:flex items-center gap-1 px-2 py-1.5 rounded-[2px] border border-[#E2E3E0] hover:border-[#18191B] text-[11px] text-[#4F535A] hover:text-[#18191B] transition-colors bg-white shrink-0"
            >
              <Search className="w-3.5 h-3.5 text-[#727780]" />
              <kbd className="hidden 2xl:inline-flex items-center gap-0.5 px-1 text-[9.5px] font-mono text-[#727780] bg-[#F2F2EE] border border-[#E2E3E0] rounded-[1px]">
                <Command className="w-2.5 h-2.5" />K
              </kbd>
            </button>

            {/* Minimal API Health Beacon */}
            <button
              type="button"
              onClick={() => {
                const current = getApiBaseUrl();
                const input = window.prompt(
                  `OcuTrack API Configuration\n\nCurrent Backend URL:\n${current}\n\nEnter your Render backend URL (e.g. https://ocutrack-backend.onrender.com):`,
                  current.startsWith('http://localhost') ? '' : current
                );
                if (input !== null && input.trim() !== '') {
                  localStorage.setItem('ocutrack_api_base_url', input.trim().replace(/\/+$/, ''));
                  window.location.reload();
                }
              }}
              title={`${t('nav.backendTelemetryHealth')} — Click to check or update API URL`}
              className="hidden xl:flex items-center gap-1.5 font-mono text-[10px] px-2 py-1.5 rounded-[2px] bg-[#F9F9F7] border border-[#E2E3E0] shrink-0 cursor-pointer hover:border-[#18191B] transition-colors"
            >
              <span className="uppercase text-[#727780]">{t('nav.api')}</span>
              {backendStatus === 'connected' && (
                <span className="text-[#0F766E] font-medium flex items-center gap-1">
                  <span className="w-1.5 h-1.5 bg-[#0F766E]" />
                  <span className="hidden 2xl:inline">{t('nav.apiConnected', 'ONLINE')}</span>
                </span>
              )}
              {backendStatus === 'checking' && (
                <span className="text-[#9A5B13] font-medium flex items-center gap-1">
                  <RefreshCw className="w-2.5 h-2.5 animate-spin" />
                </span>
              )}
              {backendStatus === 'disconnected' && (
                <span className="text-[#A6362F] font-medium flex items-center gap-1">
                  <span className="w-1.5 h-1.5 bg-[#A6362F]" />
                  <span className="hidden 2xl:inline">{t('nav.apiOffline', 'OFFLINE')}</span>
                </span>
              )}
            </button>

            {/* Primary Rectangular CTA */}
            <div className="hidden sm:inline-flex shrink-0">
              <Link
                to="/assessments/new"
                onClick={() => soundFx.playClick()}
                className="btn-editorial-primary text-[11px] py-1.5 px-3 whitespace-nowrap"
              >
                <span>{t('nav.initiateTrial', 'Initiate Trial')}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {/* Mobile Menu Toggle */}
            <button
              type="button"
              onClick={() => {
                soundFx.playClick();
                setMobileMenuOpen(!mobileMenuOpen);
              }}
              aria-label={t('nav.toggleMobileMenu')}
              className="lg:hidden inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-mono text-[#18191B] border border-[#E2E3E0] hover:border-[#18191B] rounded-[2px] bg-white transition-colors"
            >
              <span className="hidden sm:inline text-[11px]">Contents</span>
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </div>

      {/* Editorial Mega Menu Spread */}
      {activeMenu && megaMenuData[activeMenu] && (
        <div
          className="hidden lg:block absolute left-0 right-0 top-full bg-[#F9F9F7] border-b border-[#C8CAC4] shadow-folio-plate z-50 animate-fade-in"
          onMouseEnter={() => {
            if (menuTimeoutRef.current) clearTimeout(menuTimeoutRef.current);
          }}
          onMouseLeave={handleMouseLeave}
        >
          <div className="max-w-[1440px] mx-auto px-8 lg:px-10 py-8">
            <div className="grid grid-cols-12 gap-8">
              {/* Left Monograph Summary */}
              <div className="col-span-3 border-r border-[#E2E3E0] pr-6 space-y-3">
                <span className="folio-eyebrow block">{megaMenuData[activeMenu].title}</span>
                <h3 className="font-serif text-2xl font-normal leading-snug text-[#18191B]">
                  {t('header.clinicalObservation')}{' '}
                  <span className="italic text-[#4F535A]">{t('header.reflex')}</span>
                </h3>
                <p className="text-xs leading-relaxed text-[#4F535A]">
                  {megaMenuData[activeMenu].subtitle}
                </p>
                <div className="pt-2">
                  <Link
                    to="/about"
                    onClick={() => {
                      soundFx.playClick();
                      setActiveMenu(null);
                    }}
                    className="link-editorial text-xs font-medium"
                  >
                    <span>{t('header.readFullMethodology')}</span>
                    <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>
              </div>

              {/* Center Links */}
              <div className="col-span-6 grid grid-cols-2 gap-8 px-2">
                {megaMenuData[activeMenu].columns.map((column, colIdx) => (
                  <div key={colIdx} className="space-y-2.5">
                    <h4 className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#727780] border-b border-[#E2E3E0] pb-1.5">
                      {column.title}
                    </h4>
                    <div className="divide-y divide-[#E2E3E0]/70">
                      {column.items.map((item, itemIdx) => (
                        <Link
                          key={itemIdx}
                          to={item.href}
                          onClick={() => {
                            soundFx.playClick();
                            setActiveMenu(null);
                          }}
                          className="group block py-2.5 hover:bg-white/70 px-2 -mx-2 transition-colors"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-medium text-[#18191B] group-hover:text-[#A6362F] transition-colors">
                              {item.label}
                            </span>
                            {item.badge && (
                              <span className="px-1.5 py-0.5 text-[9px] font-mono rounded-[2px] bg-white text-[#4F535A] border border-[#E2E3E0]">
                                {item.badge}
                              </span>
                            )}
                          </div>
                          {item.desc && (
                            <p className="text-[11px] text-[#4F535A] leading-relaxed line-clamp-2 mt-0.5">
                              {item.desc}
                            </p>
                          )}
                        </Link>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              {/* Featured Editorial Plate */}
              <div className="col-span-3 bg-white p-5 border border-[#C8CAC4] border-t-[3px] border-t-[#132826] rounded-[2px] space-y-2.5 flex flex-col justify-between">
                <div className="space-y-2">
                  <span className="folio-eyebrow block">
                    {megaMenuData[activeMenu].featured.tag}
                  </span>
                  <h4 className="font-serif text-lg font-normal text-[#18191B] leading-snug">
                    {megaMenuData[activeMenu].featured.title}
                  </h4>
                  <p className="text-xs text-[#4F535A] leading-relaxed">
                    {megaMenuData[activeMenu].featured.desc}
                  </p>
                </div>
                <div className="pt-2">
                  <Link
                    to={megaMenuData[activeMenu].featured.link}
                    onClick={() => {
                      soundFx.playClick();
                      setActiveMenu(null);
                    }}
                    className="link-editorial text-xs font-medium"
                  >
                    <span>{megaMenuData[activeMenu].featured.linkText}</span>
                    <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Search Command Dialog */}
      {searchOpen && (
        <div
          className="fixed inset-0 bg-[#0E1C1B]/60 backdrop-blur-[2px] z-50 flex items-start justify-center pt-20 px-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSearchOpen(false);
          }}
        >
          <div className="bg-white border border-[#C8CAC4] border-t-[3px] border-t-[#132826] rounded-[2px] max-w-xl w-full p-6 shadow-folio-dialog space-y-4 animate-fade-in">
            <div className="flex items-center justify-between border-b border-[#E2E3E0] pb-3">
              <div className="flex items-center gap-2">
                <Search className="w-4 h-4 text-[#4F535A]" />
                <h3 className="font-serif text-lg font-normal text-[#18191B]">
                  {t('header.searchModalTitle')}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="p-1 rounded-[2px] text-[#727780] hover:text-[#18191B] hover:bg-[#F2F2EE] transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSearchSubmit} className="flex gap-2">
              <input
                type="text"
                autoFocus
                placeholder={t('header.searchPlaceholder')}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="flex-1 bg-[#F9F9F7] border border-[#C8CAC4] rounded-[2px] px-3.5 py-2 text-xs text-[#18191B] placeholder-[#727780] focus:outline-none focus:border-[#132826] font-mono"
              />
              <button type="submit" className="btn-editorial-primary text-xs py-2 px-4 shrink-0">
                {t('header.searchButton')}
              </button>
            </form>

            <div className="flex items-center justify-between text-xs text-[#727780] font-mono pt-1">
              <span>{t('header.searchQuick')}</span>
              <button
                type="button"
                onClick={() => {
                  setSearchOpen(false);
                  navigate('/patients');
                }}
                className="text-[#18191B] hover:text-[#A6362F] underline underline-offset-2 font-medium"
              >
                {t('header.browseAllCohorts')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Contents Index Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-[#F9F9F7] border-b border-[#C8CAC4] px-6 py-5 space-y-4 shadow-folio-plate">
          <div className="divide-y divide-[#E2E3E0] font-sans text-sm">
            {[
              { to: '/', label: t('nav.overviewExperience') },
              { to: '/console', label: t('nav.clinicalConsole') },
              { to: '/patients', label: t('nav.cohortRegistry') },
              { to: '/reports', label: t('nav.reportsDirectory') },
              { to: '/clinic-overview', label: t('nav.clinicOverviewTracker') },
              { to: '/login', label: t('nav.staffPortal') },
              { to: '/assessments/new', label: t('nav.initiateNewTrial') },
              { to: '/about', label: t('nav.methodologyScope') },
            ].map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-between py-2.5 text-[#18191B] hover:text-[#A6362F]"
              >
                <span>{item.label}</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#727780]" />
              </Link>
            ))}
          </div>

          <div className="pt-3 border-t border-[#E2E3E0] space-y-3">
            <div className="flex items-center justify-between gap-2">
              <LanguageSwitcher />
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  openDrawer();
                }}
                className="btn-editorial-secondary py-1.5 px-3 text-xs font-mono"
              >
                <BookOpen className="w-3.5 h-3.5 text-[#0F766E]" />
                <span>{t('nav.protocolGuide')}</span>
              </button>
            </div>
            <Link
              to="/assessments/new"
              onClick={() => setMobileMenuOpen(false)}
              className="btn-editorial-primary w-full justify-center text-xs py-2.5"
            >
              {t('nav.startClinicalTrial')}
            </Link>
            <div className="text-center font-mono text-[10px] text-[#727780]">
              {t('nav.investigationalDevice')}
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
