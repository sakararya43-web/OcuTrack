import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Sliders, Zap, Sun, Moon, Eye } from 'lucide-react';
import { PROTOCOL_VERSION } from '../../lib/constants';
import { useTranslation } from '../../i18n';

export const HelloMondayHero: React.FC = () => {
  const { t } = useTranslation();
  const [ambientLux, setAmbientLux] = useState<number>(0.35); // 0 (dark) to 1 (bright)
  const [isFlashing, setIsFlashing] = useState<boolean>(false);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [isHoveringCanvas, setIsHoveringCanvas] = useState<boolean>(false);

  const heroSectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animFrameRef = useRef<number | null>(null);
  const isVisibleRef = useRef<boolean>(true);

  // Pupil millimeter diameter calculation: ~5.6mm in darkness down to ~2.6mm under flash
  const effectiveLux = isFlashing ? 1.0 : ambientLux;
  const pupilDiameterMm = (5.6 - effectiveLux * 3.0).toFixed(2);
  const latencyMs = isFlashing ? 238 : 245;

  const handleSimulateFlash = () => {
    setIsFlashing(true);
    setTimeout(() => {
      setIsFlashing(false);
    }, 1200);
  };

  // Pause RAF when hero exits viewport
  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.IntersectionObserver !== 'function') return;
    const section = heroSectionRef.current;
    if (!section) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisibleRef.current = entry.isIntersecting;
      },
      { threshold: 0.05 }
    );

    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  // Precision Living Iris Canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const updateCanvasSize = () => {
      if (!canvas) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = canvas.offsetWidth * dpr;
      canvas.height = canvas.offsetHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    updateCanvasSize();
    window.addEventListener('resize', updateCanvasSize);

    let angle = 0;
    let currentRadius = 45;
    const targetRadius = isFlashing ? 22 : 55 - ambientLux * 28;

    const render = () => {
      if (isVisibleRef.current && canvas.offsetWidth > 0) {
        const displayW = canvas.offsetWidth;
        const displayH = canvas.offsetHeight;
        ctx.clearRect(0, 0, displayW, displayH);

        // Subtle calibrated grid background inside optical chamber
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.03)';
        ctx.lineWidth = 1;
        const step = 32;
        for (let gx = step; gx < displayW; gx += step) {
          ctx.beginPath();
          ctx.moveTo(gx, 0);
          ctx.lineTo(gx, displayH);
          ctx.stroke();
        }
        for (let gy = step; gy < displayH; gy += step) {
          ctx.beginPath();
          ctx.moveTo(0, gy);
          ctx.lineTo(displayW, gy);
          ctx.stroke();
        }

        currentRadius += (targetRadius - currentRadius) * 0.12;
        angle += 0.012;

        const centerX = displayW / 2 + mousePos.x * 12;
        const centerY = displayH / 2 + mousePos.y * 10;

        // Outer Iris Ring (11.7mm Anthropometric Calibration Reference)
        const irisRadius = Math.min(displayW, displayH) * 0.31;
        const irisGrad = ctx.createRadialGradient(centerX, centerY, currentRadius, centerX, centerY, irisRadius);
        irisGrad.addColorStop(0, '#091413');
        irisGrad.addColorStop(0.55, '#162C2A');
        irisGrad.addColorStop(0.9, '#244542');
        irisGrad.addColorStop(1, '#37615D');

        ctx.fillStyle = irisGrad;
        ctx.beginPath();
        ctx.arc(centerX, centerY, irisRadius, 0, Math.PI * 2);
        ctx.fill();

        // Radial iris fibers
        const fibers = 36;
        for (let i = 0; i < fibers; i++) {
          const rad = (i / fibers) * Math.PI * 2 + angle * (i % 2 === 0 ? 0.16 : -0.12);
          const x1 = centerX + Math.cos(rad) * (currentRadius + 3);
          const y1 = centerY + Math.sin(rad) * (currentRadius + 3);
          const x2 = centerX + Math.cos(rad) * (irisRadius - 3);
          const y2 = centerY + Math.sin(rad) * (irisRadius - 3);

          ctx.strokeStyle = i % 4 === 0 ? 'rgba(13, 148, 136, 0.55)' : 'rgba(242, 244, 239, 0.14)';
          ctx.lineWidth = i % 2 === 0 ? 1.1 : 0.6;
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);
          ctx.stroke();
        }

        // Pupil aperture
        ctx.fillStyle = '#050908';
        ctx.beginPath();
        ctx.arc(centerX, centerY, currentRadius, 0, Math.PI * 2);
        ctx.fill();

        // Specular corneal highlight
        ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
        ctx.beginPath();
        ctx.arc(centerX - currentRadius * 0.35, centerY - currentRadius * 0.35, currentRadius * 0.18, 0, Math.PI * 2);
        ctx.fill();

        // Precision caliper reticle
        ctx.strokeStyle = isHoveringCanvas ? 'rgba(13, 148, 136, 0.95)' : 'rgba(13, 148, 136, 0.55)';
        ctx.lineWidth = 1;
        ctx.setLineDash([3, 3]);
        ctx.beginPath();
        ctx.arc(centerX, centerY, irisRadius + 10, 0, Math.PI * 2);
        ctx.stroke();

        // Cardinal caliper ticks
        ctx.setLineDash([]);
        ctx.beginPath();
        ctx.moveTo(centerX - irisRadius - 18, centerY);
        ctx.lineTo(centerX - irisRadius - 4, centerY);
        ctx.moveTo(centerX + irisRadius + 4, centerY);
        ctx.lineTo(centerX + irisRadius + 18, centerY);
        ctx.moveTo(centerX, centerY - irisRadius - 18);
        ctx.lineTo(centerX, centerY - irisRadius - 4);
        ctx.moveTo(centerX, centerY + irisRadius + 4);
        ctx.lineTo(centerX, centerY + irisRadius + 18);
        ctx.stroke();
      }

      animFrameRef.current = requestAnimationFrame(render);
    };

    animFrameRef.current = requestAnimationFrame(render);

    return () => {
      window.removeEventListener('resize', updateCanvasSize);
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [ambientLux, isFlashing, mousePos, isHoveringCanvas]);

  const handleCanvasMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const y = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    setMousePos({ x, y });
  };

  const handleCanvasMouseLeave = () => {
    setMousePos({ x: 0, y: 0 });
    setIsHoveringCanvas(false);
  };

  return (
    <section
      ref={heroSectionRef}
      className="relative bg-[#F9F9F7] text-[#18191B] border-b border-[#E2E3E0] py-10 sm:py-14 lg:py-16 overflow-hidden"
    >
      <div className="max-w-[1380px] w-full mx-auto px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-start lg:items-center">

          {/* Left Column: GoShuin-Inspired Editorial Title Spread */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7 space-y-7"
          >
            {/* Architectural Protocol Eyebrow Strip */}
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pb-4 border-b border-[#E2E3E0]">
              <span className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] font-semibold text-[#A6362F]">
                <span className="w-1.5 h-1.5 bg-[#A6362F] rounded-[1px]" />
                {t('hero.badgeProtocol', { version: PROTOCOL_VERSION })}
              </span>
              <span className="hidden sm:inline text-[#C8CAC4]">/</span>
              <span className="font-mono text-[11px] uppercase tracking-[0.1em] text-[#0F766E] font-medium">
                {t('hero.badgeIris')}
              </span>
            </div>

            {/* Expressive Serif Display Title */}
            <div className="space-y-4">
              <h1 className="font-serif text-[38px] sm:text-[50px] lg:text-[58px] font-normal leading-[1.06] tracking-[-0.02em] text-[#18191B]">
                {t('hero.title', 'Quantitative Ocular Telemetry and Involuntary Reflex Screening')}
              </h1>

              <p className="font-sans text-[15px] sm:text-[17px] leading-[1.7] text-[#52555A] font-normal max-w-[60ch]">
                {t('hero.subtitle', 'A hardware-agnostic clinical screening platform measuring autonomic pupillary constriction latency and cerebellar smooth pursuit gain through standard consumer optical sensors.')}
              </p>
            </div>

            {/* Crisp Rectangular Actions (No Pill Buttons) */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                to="/console"
                className="btn-editorial-primary group rounded-[2px]"
              >
                <span>{t('hero.enterConsole', 'ENTER RESEARCH CONSOLE')}</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
              </Link>

              <Link
                to="/assessments/new"
                className="btn-editorial-secondary rounded-[2px]"
              >
                <Eye className="w-3.5 h-3.5 text-[#52555A]" />
                <span>{t('hero.startScreening', 'Start Clinical Screening')}</span>
              </Link>
            </div>

            {/* Technical Specifications Folio Ledger */}
            <div className="pt-7 border-t border-[#E2E3E0] grid grid-cols-1 sm:grid-cols-3 gap-0 sm:divide-x divide-y sm:divide-y-0 divide-[#E2E3E0]">
              <div className="py-3 sm:py-0 sm:pr-6 space-y-1">
                <span className="block font-mono text-[10px] uppercase tracking-[0.12em] text-[#7A7E85]">
                  {t('hero.specScaleLabel')}
                </span>
                <span className="block font-serif text-lg sm:text-xl text-[#18191B]">
                  {t('hero.specScaleVal')}
                </span>
              </div>
              <div className="py-3 sm:py-0 sm:px-6 space-y-1">
                <span className="block font-mono text-[10px] uppercase tracking-[0.12em] text-[#7A7E85]">
                  {t('hero.specSamplingLabel')}
                </span>
                <span className="block font-serif text-lg sm:text-xl text-[#18191B]">
                  {t('hero.specSamplingVal')}
                </span>
              </div>
              <div className="py-3 sm:py-0 sm:pl-6 space-y-1">
                <span className="block font-mono text-[10px] uppercase tracking-[0.12em] text-[#7A7E85]">
                  {t('hero.specPrivacyLabel')}
                </span>
                <span className="block font-serif text-lg sm:text-xl text-[#18191B]">
                  {t('hero.specPrivacyVal')}
                </span>
              </div>
            </div>
          </motion.div>

          {/* Right Column: Precision Optical Folio Plate */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5"
          >
            <div className="bg-[#FFFFFF] border border-[#C8CAC4] border-t-[3px] border-t-[#132826] rounded-[2px] p-5 sm:p-6 space-y-5 shadow-[0_8px_28px_rgba(24,25,27,0.06)]">

              {/* Folio Masthead */}
              <div className="flex items-center justify-between pb-3 border-b border-[#E2E3E0]">
                <div className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 bg-[#0F766E] rounded-[1px]" />
                  <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#18191B] font-semibold">
                    {t('hero.simTitle')}
                  </span>
                </div>
                <span className="font-mono text-[10px] uppercase tracking-wider text-[#52555A] bg-[#F4F3EF] px-2 py-0.5 rounded-[2px] border border-[#E2E3E0]">
                  {t('hero.simFps')}
                </span>
              </div>

              {/* Optical Aperture Viewfinder */}
              <div
                onMouseMove={handleCanvasMouseMove}
                onMouseEnter={() => setIsHoveringCanvas(true)}
                onMouseLeave={handleCanvasMouseLeave}
                className="relative aspect-square w-full rounded-[2px] overflow-hidden bg-[#0E1C1B] border border-[#243D3B] flex items-center justify-center cursor-crosshair"
              >
                {/* Calibration Frame Corner Ticks */}
                <span className="pointer-events-none absolute top-2.5 left-2.5 font-mono text-[9px] uppercase tracking-widest text-[#F2F4EF]/45">
                  FIG. 00 / RETICLE
                </span>
                <span className="pointer-events-none absolute top-2.5 right-2.5 font-mono text-[9px] uppercase tracking-widest text-[#0D9488]">
                  {effectiveLux <= 0.2 ? 'SCOTOPIC' : effectiveLux >= 0.7 ? 'PHOTOPIC' : 'MESOPIC'}
                </span>

                <canvas ref={canvasRef} className="w-full h-full block" />

                {/* Stimulus Flash Effect */}
                {isFlashing && (
                  <div className="absolute inset-0 bg-[#FFFFFF] flex items-center justify-center pointer-events-none transition-opacity duration-150 z-20">
                    <span className="px-3 py-1.5 rounded-[2px] bg-[#132826] text-[#F2F4EF] font-mono text-[11px] font-semibold tracking-[0.16em] uppercase border border-[#243D3B]">
                      {t('hero.flashBanner')}
                    </span>
                  </div>
                )}

                {/* Bottom Instrument Telemetry Ledger */}
                <div className="absolute bottom-3 left-3 right-3 grid grid-cols-3 px-3 py-2.5 rounded-[2px] bg-[#132826]/95 border border-[#243D3B] text-xs font-mono text-[#F2F4EF]">
                  <div className="space-y-0.5">
                    <span className="text-[9px] text-[#9FB3AF] uppercase tracking-[0.1em] block">
                      {t('hero.pupilDia')}
                    </span>
                    <span className="font-semibold text-sm text-[#5EEAD4]">
                      {pupilDiameterMm} mm
                    </span>
                  </div>
                  <div className="space-y-0.5 text-center border-x border-[#243D3B]">
                    <span className="text-[9px] text-[#9FB3AF] uppercase tracking-[0.1em] block">
                      {t('hero.latency')}
                    </span>
                    <span className="font-semibold text-sm text-[#FFFFFF]">
                      {latencyMs} ms
                    </span>
                  </div>
                  <div className="space-y-0.5 text-right">
                    <span className="text-[9px] text-[#9FB3AF] uppercase tracking-[0.1em] block">
                      {t('hero.state')}
                    </span>
                    <span
                      className={`text-[10px] font-semibold uppercase tracking-wider ${
                        isFlashing ? 'text-[#F59E0B]' : 'text-[#5EEAD4]'
                      }`}
                    >
                      {isFlashing ? t('hero.constricting') : t('hero.steady')}
                    </span>
                  </div>
                </div>
              </div>

              {/* Calibrated Interactive Controls */}
              <div className="space-y-3.5 pt-1 font-mono text-xs">
                {/* Lighting Presets */}
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] text-[#7A7E85] uppercase tracking-[0.12em]">
                    {t('hero.presets')}
                  </span>
                  <div className="inline-flex border border-[#C8CAC4] rounded-[2px] divide-x divide-[#C8CAC4] overflow-hidden">
                    <button
                      type="button"
                      onClick={() => setAmbientLux(0.1)}
                      className={`px-2.5 py-1 text-[10px] uppercase tracking-wider transition-colors flex items-center gap-1 ${
                        ambientLux <= 0.15
                          ? 'bg-[#18191B] text-[#FFFFFF] font-semibold'
                          : 'bg-[#FFFFFF] text-[#52555A] hover:bg-[#F4F3EF]'
                      }`}
                    >
                      <Moon className="w-2.5 h-2.5" />
                      <span>{t('hero.scotopic')}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setAmbientLux(0.35)}
                      className={`px-2.5 py-1 text-[10px] uppercase tracking-wider transition-colors ${
                        ambientLux > 0.25 && ambientLux < 0.55
                          ? 'bg-[#18191B] text-[#FFFFFF] font-semibold'
                          : 'bg-[#FFFFFF] text-[#52555A] hover:bg-[#F4F3EF]'
                      }`}
                    >
                      <span>{t('hero.clinic')}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setAmbientLux(0.85)}
                      className={`px-2.5 py-1 text-[10px] uppercase tracking-wider transition-colors flex items-center gap-1 ${
                        ambientLux >= 0.75
                          ? 'bg-[#18191B] text-[#FFFFFF] font-semibold'
                          : 'bg-[#FFFFFF] text-[#52555A] hover:bg-[#F4F3EF]'
                      }`}
                    >
                      <Sun className="w-2.5 h-2.5" />
                      <span>{t('hero.photopic')}</span>
                    </button>
                  </div>
                </div>

                {/* Ambient Lux Slider */}
                <div className="space-y-1.5 pt-1">
                  <div className="flex items-center justify-between text-[#52555A]">
                    <span className="flex items-center gap-1.5 text-[11px] uppercase tracking-wider">
                      <Sliders className="w-3.5 h-3.5 text-[#18191B]" />
                      {t('hero.ambientLux')}
                    </span>
                    <span className="text-[#18191B] font-semibold">
                      {t('hero.luxUnit', { lux: (ambientLux * 500).toFixed(0) })}
                    </span>
                  </div>
                  <input
                    type="range"
                    min="0.05"
                    max="1.0"
                    step="0.05"
                    value={ambientLux}
                    onChange={(e) => setAmbientLux(parseFloat(e.target.value))}
                    aria-label={t('hero.ambientLux')}
                    className="w-full accent-[#132826] bg-[#E2E3E0] h-1.5 rounded-[1px] appearance-none cursor-pointer"
                  />
                </div>

                {/* Stimulus Flash Trigger */}
                <button
                  type="button"
                  onClick={handleSimulateFlash}
                  disabled={isFlashing}
                  className="btn-editorial-accent w-full justify-center rounded-[2px] py-2.5 text-[11px]"
                >
                  <Zap className="w-3.5 h-3.5" />
                  <span>{isFlashing ? t('hero.pulseActive') : t('hero.triggerPulse')}</span>
                </button>
              </div>
            </div>
          </motion.div>

        </div>
      </div>
    </section>
  );
};

export default HelloMondayHero;
