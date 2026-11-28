import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen,
  Eye,
  Activity,
  Layers,
  ArrowRight,
  ChevronUp,
  ChevronDown,
  ArrowUp,
} from 'lucide-react';
import { useTranslation } from '../../i18n';

export const JudgeFloatingHUD: React.FC = () => {
  const { t } = useTranslation();
  const [scrollProgress, setScrollProgress] = useState<number>(0);
  const [isVisible, setIsVisible] = useState<boolean>(false);
  const [isCollapsed, setIsCollapsed] = useState<boolean>(false);

  useEffect(() => {
    const handleScroll = () => {
      const totalScroll = document.documentElement.scrollHeight - window.innerHeight;
      const currentScroll = window.scrollY;
      if (totalScroll > 0) {
        setScrollProgress(Math.min(100, Math.round((currentScroll / totalScroll) * 100)));
      }
      setIsVisible(currentScroll > 320);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (!isVisible) return null;

  return (
    <aside
      aria-label={t('hud.ariaLabel')}
      className="fixed bottom-5 right-5 z-40 max-w-[92vw] shadow-[0_12px_32px_rgba(24,25,27,0.16)]"
    >
      <div className="bg-[#FFFFFF] border border-[#C8CAC4] border-t-[2px] border-t-[#132826] rounded-[2px] px-2.5 py-2 text-[#18191B] flex items-center gap-2 font-mono text-[11px]">
        {/* Top / Progress Indicator */}
        <button
          type="button"
          onClick={scrollToTop}
          title={t('hud.backToTop')}
          className="px-2 py-1 border border-[#E2E3E0] bg-[#F9F9F7] hover:bg-[#18191B] hover:text-[#FFFFFF] rounded-[2px] transition-colors flex items-center gap-1.5 group"
        >
          <ArrowUp className="w-3 h-3 text-[#A6362F] group-hover:text-[#5EEAD4]" />
          <span className="tabular-nums font-semibold">{scrollProgress}%</span>
        </button>

        {/* Quick Folio Section Jumps */}
        {!isCollapsed && (
          <div className="hidden sm:flex items-center divide-x divide-[#E2E3E0] border border-[#E2E3E0] rounded-[2px] bg-[#F9F9F7]">
            <button
              type="button"
              onClick={() => scrollTo('story-chronicle')}
              className="px-2.5 py-1 hover:bg-[#FFFFFF] text-[#52555A] hover:text-[#18191B] transition-colors flex items-center gap-1.5 whitespace-nowrap"
            >
              <BookOpen className="w-3 h-3 text-[#0F766E]" />
              <span>{t('hud.story')}</span>
            </button>

            <button
              type="button"
              onClick={() => scrollTo('ocular-3d-lab')}
              className="px-2.5 py-1 hover:bg-[#FFFFFF] text-[#52555A] hover:text-[#18191B] transition-colors flex items-center gap-1.5 whitespace-nowrap"
            >
              <Eye className="w-3 h-3 text-[#18191B]" />
              <span>{t('hud.globe3d')}</span>
            </button>

            <button
              type="button"
              onClick={() => scrollTo('clinical-simulator')}
              className="px-2.5 py-1 hover:bg-[#FFFFFF] text-[#52555A] hover:text-[#18191B] transition-colors flex items-center gap-1.5 whitespace-nowrap"
            >
              <Activity className="w-3 h-3 text-[#0F766E]" />
              <span>{t('hud.simulator')}</span>
            </button>

            <button
              type="button"
              onClick={() => scrollTo('technical-architecture')}
              className="px-2.5 py-1 hover:bg-[#FFFFFF] text-[#52555A] hover:text-[#18191B] transition-colors flex items-center gap-1.5 whitespace-nowrap hidden md:flex"
            >
              <Layers className="w-3 h-3 text-[#B45309]" />
              <span>{t('hud.architecture')}</span>
            </button>
          </div>
        )}

        <button
          type="button"
          onClick={() => setIsCollapsed(!isCollapsed)}
          aria-label={isCollapsed ? t('hud.expandAria') : t('hud.collapseAria')}
          title={isCollapsed ? t('hud.expand') : t('hud.collapse')}
          className="hidden sm:inline-flex p-1.5 border border-[#E2E3E0] bg-[#F9F9F7] text-[#52555A] hover:text-[#18191B] rounded-[2px] transition-colors"
        >
          {isCollapsed ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
        </button>

        <Link
          to="/assessments/new"
          className="bg-[#18191B] hover:bg-[#132826] text-[#FFFFFF] font-semibold px-3 py-1.5 rounded-[2px] uppercase tracking-wider text-[10px] flex items-center gap-1.5 transition-colors whitespace-nowrap"
        >
          <span>{t('hud.liveTest')}</span>
          <ArrowRight className="w-3 h-3" />
        </Link>
      </div>
    </aside>
  );
};

export default JudgeFloatingHUD;
