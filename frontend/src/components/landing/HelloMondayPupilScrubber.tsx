import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Play, Pause, RotateCcw } from 'lucide-react';
import { soundFx } from '../../lib/soundFx';
import { useTranslation } from '../../i18n';
import { EditorialSectionHeader } from '../design-system';

export const HelloMondayPupilScrubber: React.FC = () => {
  const { t } = useTranslation();
  const [time, setTime] = useState<number>(0.92);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const sectionRef = useRef<HTMLElement>(null);
  const isVisibleRef = useRef<boolean>(true);

  const calculatePupilDiameter = useCallback((sec: number): number => {
    if (sec < 0.4) return 4.85;
    if (sec < 0.62) return 4.85;
    if (sec <= 1.15) {
      const progress = (sec - 0.62) / (1.15 - 0.62);
      return 4.85 - 2.2 * Math.sin((progress * Math.PI) / 2);
    }
    const recoveryProgress = (sec - 1.15) / (3.0 - 1.15);
    return 2.65 + 1.85 * (1 - Math.exp(-recoveryProgress * 2.2));
  }, []);

  const calculateVelocity = (sec: number): number => {
    const dt = 0.02;
    const d1 = calculatePupilDiameter(Math.max(0, sec - dt));
    const d2 = calculatePupilDiameter(Math.min(3, sec + dt));
    return (d2 - d1) / (2 * dt);
  };

  const currentDiameter = calculatePupilDiameter(time);
  const currentVelocity = calculateVelocity(time);

  let phaseLabel = t('pupilScrubber.phaseBaseline');
  let phaseStatus = 'baseline';
  if (time >= 0.4 && time < 0.62) {
    phaseLabel = t('pupilScrubber.phaseLatency');
    phaseStatus = 'latency';
  } else if (time >= 0.62 && time < 1.15) {
    phaseLabel = t('pupilScrubber.phaseConstriction');
    phaseStatus = 'constriction';
  } else if (time >= 1.15) {
    phaseLabel = t('pupilScrubber.phaseRecovery');
    phaseStatus = 'recovery';
  }

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.IntersectionObserver !== 'function') return;
    const el = sectionRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        isVisibleRef.current = entry.isIntersecting;
        if (!entry.isIntersecting && isPlaying) {
          setIsPlaying(false);
        }
      },
      { threshold: 0.1 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [isPlaying]);

  useEffect(() => {
    if (!isPlaying) return;

    let animId: number;
    let lastStamp: number | null = null;

    const tick = (now: number) => {
      if (!lastStamp) lastStamp = now;
      const dt = (now - lastStamp) / 1000;
      lastStamp = now;

      if (isVisibleRef.current) {
        setTime((prev) => {
          const next = prev + dt;
          if (next >= 3.0) {
            setIsPlaying(false);
            return 3.0;
          }
          return next;
        });
      }

      animId = requestAnimationFrame(tick);
    };

    animId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(animId);
  }, [isPlaying]);

  const curvePoints: { x: number; y: number }[] = [];
  const svgW = 600;
  const svgH = 180;
  for (let s = 0; s <= 3.0; s += 0.05) {
    const d = calculatePupilDiameter(s);
    const px = 30 + (s / 3.0) * (svgW - 60);
    const py = 30 + ((5.2 - d) / (5.2 - 2.5)) * (svgH - 60);
    curvePoints.push({ x: px, y: py });
  }
  const pathD = curvePoints.map((pt, i) => `${i === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`).join(' ');

  const currentScrubberX = 30 + (time / 3.0) * (svgW - 60);
  const currentScrubberY = 30 + ((5.2 - currentDiameter) / (5.2 - 2.5)) * (svgH - 60);

  return (
    <section
      ref={sectionRef}
      id="pupil-chapter"
      className="py-20 sm:py-24 px-5 sm:px-8 lg:px-12 border-b border-[#E2E3E0] bg-[#F9F9F7] text-[#18191B]"
    >
      <div className="max-w-[1380px] mx-auto space-y-10">
        <EditorialSectionHeader
          eyebrow={t('pupilScrubber.eyebrow')}
          title={t('pupilScrubber.headingMain')}
          italicTitle={t('pupilScrubber.headingItalic')}
          subtitle={t('pupilScrubber.subtitle')}
          rightSlot={
            <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-[2px] text-[10px] font-mono uppercase tracking-[0.1em] bg-[#FFFFFF] text-[#18191B] border border-[#C8CAC4]">
              <span className="w-1.5 h-1.5 rounded-[1px] bg-[#0F766E]" />
              {t('pupilScrubber.resolutionBadge')}
            </span>
          }
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Precision Scrubber Oscilloscope */}
          <div className="lg:col-span-8 panel-folio p-6 sm:p-8 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E2E3E0] pb-4">
              <span
                className={`inline-flex items-center gap-2 px-2.5 py-1 rounded-[2px] text-[10px] font-mono uppercase tracking-[0.1em] font-semibold border ${
                  phaseStatus === 'latency'
                    ? 'bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]'
                    : phaseStatus === 'constriction'
                      ? 'bg-[#FEF2F2] text-[#A6362F] border-[#FECACA]'
                      : 'bg-[#F4F3EF] text-[#18191B] border-[#C8CAC4]'
                }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-[1px] ${
                    phaseStatus === 'latency'
                      ? 'bg-[#B45309]'
                      : phaseStatus === 'constriction'
                        ? 'bg-[#A6362F]'
                        : 'bg-[#0F766E]'
                  }`}
                />
                {phaseLabel}
              </span>

              <div className="flex items-center gap-2 font-mono text-xs">
                <button
                  type="button"
                  onClick={() => {
                    soundFx.playClick();
                    setIsPlaying(!isPlaying);
                  }}
                  className="btn-editorial-primary py-1.5 px-3.5 rounded-[2px]"
                >
                  {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                  <span>{isPlaying ? t('pupilScrubber.pause') : t('pupilScrubber.playSweep')}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundFx.playClick();
                    setTime(0);
                    setIsPlaying(false);
                  }}
                  className="p-2 rounded-[2px] border border-[#C8CAC4] hover:border-[#18191B] bg-[#FFFFFF] text-[#52555A] hover:text-[#18191B] transition-colors"
                  title={t('pupilScrubber.resetTitle')}
                  aria-label={t('pupilScrubber.resetTitle')}
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="relative bg-[#F9F9F7] border border-[#E2E3E0] rounded-[2px] p-4 overflow-hidden select-none">
              <svg viewBox={`0 0 ${svgW} ${svgH}`} className="w-full h-auto max-h-[220px]">
                <line x1="30" y1="30" x2={svgW - 30} y2="30" stroke="#E2E3E0" strokeDasharray="3 3" />
                <line x1="30" y1={svgH / 2} x2={svgW - 30} y2={svgH / 2} stroke="#E2E3E0" strokeDasharray="3 3" />
                <line x1="30" y1={svgH - 30} x2={svgW - 30} y2={svgH - 30} stroke="#E2E3E0" strokeDasharray="3 3" />

                <rect
                  x={30 + (0.4 / 3.0) * (svgW - 60)}
                  y="20"
                  width={(1.0 / 3.0) * (svgW - 60)}
                  height={svgH - 40}
                  fill="#FFFBEB"
                  opacity="0.9"
                />
                <text
                  x={30 + (0.4 / 3.0) * (svgW - 60) + 6}
                  y="35"
                  fill="#B45309"
                  fontSize="9"
                  fontFamily="JetBrains Mono, monospace"
                  fontWeight="600"
                >
                  {t('pupilScrubber.flashOnsetLabel')}
                </text>

                <path d={pathD} fill="none" stroke="#18191B" strokeWidth="2.5" strokeLinecap="square" />

                <line
                  x1={currentScrubberX}
                  y1="20"
                  x2={currentScrubberX}
                  y2={svgH - 20}
                  stroke="#0F766E"
                  strokeWidth="1.75"
                />
                <rect
                  x={currentScrubberX - 4}
                  y={currentScrubberY - 4}
                  width="8"
                  height="8"
                  fill="#0F766E"
                  stroke="#FFFFFF"
                  strokeWidth="1.5"
                />

                <text x="32" y={svgH - 10} fill="#7A7E85" fontSize="9" fontFamily="JetBrains Mono, monospace">0.0s</text>
                <text x={30 + (1.0 / 3.0) * (svgW - 60)} y={svgH - 10} fill="#7A7E85" fontSize="9" fontFamily="JetBrains Mono, monospace">1.0s</text>
                <text x={30 + (2.0 / 3.0) * (svgW - 60)} y={svgH - 10} fill="#7A7E85" fontSize="9" fontFamily="JetBrains Mono, monospace">2.0s</text>
                <text x={svgW - 55} y={svgH - 10} fill="#7A7E85" fontSize="9" fontFamily="JetBrains Mono, monospace">3.0s</text>
              </svg>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-[#52555A]">{t('pupilScrubber.scrubTime')}</span>
                <span className="text-[#18191B] font-semibold text-sm">
                  {time.toFixed(2)}s ({Math.round(time * 1000)} ms)
                </span>
              </div>

              <div className="inline-flex flex-wrap border border-[#C8CAC4] rounded-[2px] divide-x divide-[#C8CAC4] bg-[#FFFFFF] font-mono text-xs">
                {[
                  { target: 0.2, active: time < 0.35, label: t('pupilScrubber.presetBaseline') },
                  { target: 0.5, active: time >= 0.4 && time < 0.62, label: t('pupilScrubber.presetLatency') },
                  { target: 0.85, active: time >= 0.7 && time < 1.15, label: t('pupilScrubber.presetVelocity') },
                  { target: 1.8, active: time >= 1.4, label: t('pupilScrubber.presetRedilation') },
                ].map((ep) => (
                  <button
                    key={ep.label}
                    type="button"
                    onClick={() => {
                      setTime(ep.target);
                      setIsPlaying(false);
                      soundFx.playClick();
                    }}
                    className={`px-3 py-1 text-[10px] uppercase tracking-wider transition-colors ${
                      ep.active ? 'bg-[#18191B] text-[#FFFFFF] font-semibold' : 'text-[#52555A] hover:bg-[#F4F3EF]'
                    }`}
                  >
                    {ep.label}
                  </button>
                ))}
              </div>

              <input
                type="range"
                min="0"
                max="3"
                step="0.01"
                value={time}
                onChange={(e) => {
                  setTime(parseFloat(e.target.value));
                  if (isPlaying) setIsPlaying(false);
                }}
                aria-label={t('pupilScrubber.scrubTime')}
                className="w-full accent-[#132826] bg-[#E2E3E0] h-1.5 rounded-[1px] appearance-none cursor-pointer"
              />
            </div>
          </div>

          {/* Right: Quantitative Telemetry Readout */}
          <div className="lg:col-span-4 panel-folio p-6 sm:p-8 space-y-5">
            <h3 className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#7A7E85] font-semibold pb-3 border-b border-[#E2E3E0]">
              {t('pupilScrubber.telemetryHeader')}
            </h3>

            <div className="relative aspect-video w-full rounded-[2px] bg-[#0E1C1B] border border-[#243D3B] flex items-center justify-center overflow-hidden">
              <div className="relative w-32 h-32 rounded-full border border-[#243D3B] flex items-center justify-center">
                <div className="w-24 h-24 rounded-full bg-[#132826] border border-[#5EEAD4]/50 flex items-center justify-center">
                  <div
                    className="rounded-full bg-[#050908] transition-all duration-75 flex items-center justify-center"
                    style={{
                      width: `${(currentDiameter / 5.2) * 66}px`,
                      height: `${(currentDiameter / 5.2) * 66}px`,
                    }}
                  >
                    <div className="w-1.5 h-1.5 rounded-full bg-white/80 -translate-x-1 -translate-y-1" />
                  </div>
                </div>
                <div className="absolute inset-x-0 h-px bg-[#5EEAD4]/25" />
                <div className="absolute inset-y-0 w-px bg-[#5EEAD4]/25" />
              </div>

              <div className="absolute top-2 right-2 text-[9px] font-mono uppercase tracking-wider text-[#5EEAD4] bg-[#132826] px-2 py-0.5 rounded-[2px] border border-[#243D3B]">
                {t('pupilScrubber.calibratedBadge')}
              </div>
            </div>

            <div className="border border-[#E2E3E0] divide-y divide-[#E2E3E0] bg-[#F9F9F7] rounded-[2px] font-mono text-xs">
              <div className="flex items-center justify-between p-3.5">
                <span className="text-[#52555A]">{t('pupilScrubber.diameter')}</span>
                <span className="font-serif text-xl text-[#18191B]">{currentDiameter.toFixed(2)} mm</span>
              </div>
              <div className="flex items-center justify-between p-3.5">
                <span className="text-[#52555A]">{t('pupilScrubber.velocity')}</span>
                <span className={`font-serif text-xl ${currentVelocity < -0.5 ? 'text-[#A6362F]' : 'text-[#18191B]'}`}>
                  {currentVelocity.toFixed(2)} mm/s
                </span>
              </div>
              <div className="flex items-center justify-between p-3.5">
                <span className="text-[#52555A]">{t('pupilScrubber.latencyWindow')}</span>
                <span className="font-serif text-xl text-[#0F766E]">220 ms</span>
              </div>
            </div>

            <p className="text-xs text-[#52555A] leading-relaxed font-normal">
              {t('pupilScrubber.clinicalNote')}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HelloMondayPupilScrubber;
