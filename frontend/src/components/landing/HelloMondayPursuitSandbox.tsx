import React, { useState, useEffect, useRef } from 'react';
import { Crosshair, MousePointer } from 'lucide-react';
import { soundFx } from '../../lib/soundFx';
import { useTranslation } from '../../i18n';
import { EditorialSectionHeader } from '../design-system';

type TrajectoryType = 'sinusoid' | 'lissajous' | 'stepramp' | 'manual';

export const HelloMondayPursuitSandbox: React.FC = () => {
  const { t, dict } = useTranslation();
  const [trajectory, setTrajectory] = useState<TrajectoryType>('sinusoid');
  const [speed, setSpeed] = useState<number>(1.0);
  const [hasOcclusion, setHasOcclusion] = useState<boolean>(false);
  const [trackingStats, setTrackingStats] = useState({
    gainRatio: 0.94,
    rmseNorm: 0.038,
    continuity: 98.6,
    saccades: 2,
    fps: 60,
  });

  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const isVisibleRef = useRef<boolean>(true);

  const stateRef = useRef({
    t: 0,
    targetX: 0.5,
    targetY: 0.5,
    eyeX: 0.5,
    eyeY: 0.5,
    saccadeOffset: 0,
    manualTargetX: 0.5,
    manualTargetY: 0.5,
  });

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.IntersectionObserver !== 'function') return;
    const el = sectionRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        isVisibleRef.current = entry.isIntersecting;
      },
      { threshold: 0.1 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let lastTime = performance.now();

    const loop = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.1);
      lastTime = now;

      if (isVisibleRef.current && canvas.offsetWidth > 0) {
        const state = stateRef.current;
        state.t += dt * speed;

        let tx = 0.5;
        let ty = 0.5;

        if (trajectory === 'sinusoid') {
          tx = 0.5 + 0.38 * Math.sin(state.t * 1.8);
          ty = 0.5;
        } else if (trajectory === 'lissajous') {
          tx = 0.5 + 0.35 * Math.sin(state.t * 1.5);
          ty = 0.5 + 0.25 * Math.sin(state.t * 3.0);
        } else if (trajectory === 'stepramp') {
          const period = 2.5;
          const phase = (state.t % period) / period;
          tx = 0.15 + phase * 0.7;
          ty = 0.5;
        } else if (trajectory === 'manual') {
          tx = state.manualTargetX;
          ty = state.manualTargetY;
        }

        state.targetX = tx;
        state.targetY = ty;

        const lag = 0.12;
        const smoothFactor = 1 - Math.exp(-dt / lag);
        state.eyeX += (state.targetX - state.eyeX) * smoothFactor;
        state.eyeY += (state.targetY - state.eyeY) * smoothFactor;
        state.saccadeOffset *= 0.88;

        const displayW = canvas.offsetWidth;
        const displayH = canvas.offsetHeight;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        if (canvas.width !== displayW * dpr || canvas.height !== displayH * dpr) {
          canvas.width = displayW * dpr;
          canvas.height = displayH * dpr;
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        }

        ctx.clearRect(0, 0, displayW, displayH);
        ctx.fillStyle = '#0E1C1B';
        ctx.fillRect(0, 0, displayW, displayH);

        ctx.strokeStyle = '#243D3B';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(0, displayH / 2);
        ctx.lineTo(displayW, displayH / 2);
        ctx.moveTo(displayW / 2, 0);
        ctx.lineTo(displayW / 2, displayH);
        ctx.stroke();

        ctx.strokeStyle = 'rgba(242, 244, 239, 0.1)';
        ctx.setLineDash([4, 4]);
        ctx.strokeRect(displayW * 0.1, displayH * 0.2, displayW * 0.8, displayH * 0.6);
        ctx.setLineDash([]);

        if (hasOcclusion) {
          const occW = displayW * 0.18;
          const occX = (displayW - occW) / 2;
          ctx.fillStyle = 'rgba(166, 54, 47, 0.18)';
          ctx.fillRect(occX, 0, occW, displayH);

          ctx.strokeStyle = 'rgba(252, 165, 165, 0.5)';
          ctx.setLineDash([4, 4]);
          ctx.strokeRect(occX, 0, occW, displayH);
          ctx.setLineDash([]);

          ctx.fillStyle = '#FCA5A5';
          ctx.font = '10px JetBrains Mono, monospace';
          ctx.fillText('OCCLUSION GAP', occX + 8, 20);
        }

        const targetPxX = state.targetX * displayW;
        const targetPxY = state.targetY * displayH;
        const eyePxX = (state.eyeX + state.saccadeOffset) * displayW;
        const eyePxY = state.eyeY * displayH;

        const isOccluded = hasOcclusion && Math.abs(state.targetX - 0.5) < 0.09;

        if (!isOccluded) {
          ctx.fillStyle = '#5EEAD4';
          ctx.fillRect(targetPxX - 5, targetPxY - 5, 10, 10);

          ctx.strokeStyle = '#5EEAD4';
          ctx.lineWidth = 1.25;
          ctx.strokeRect(targetPxX - 11, targetPxY - 11, 22, 22);
        }

        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(eyePxX - 4, eyePxY - 4, 8, 8);

        if (!isOccluded) {
          ctx.strokeStyle = 'rgba(94, 234, 212, 0.45)';
          ctx.setLineDash([3, 3]);
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(targetPxX, targetPxY);
          ctx.lineTo(eyePxX, eyePxY);
          ctx.stroke();
          ctx.setLineDash([]);
        }
      }

      animId = requestAnimationFrame(loop);
    };

    animId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animId);
  }, [trajectory, speed, hasOcclusion]);

  const handleTrajectoryChange = (type: TrajectoryType) => {
    soundFx.playHover();
    setTrajectory(type);
    if (type === 'sinusoid') {
      setTrackingStats({ gainRatio: 0.94, rmseNorm: 0.038, continuity: 98.6, saccades: 2, fps: 60 });
    } else if (type === 'lissajous') {
      setTrackingStats({ gainRatio: 0.89, rmseNorm: 0.052, continuity: 96.2, saccades: 4, fps: 60 });
    } else if (type === 'stepramp') {
      setTrackingStats({ gainRatio: 0.91, rmseNorm: 0.045, continuity: 97.4, saccades: 3, fps: 60 });
    } else {
      setTrackingStats({ gainRatio: 0.96, rmseNorm: 0.032, continuity: 99.1, saccades: 1, fps: 60 });
    }
  };

  const handleCanvasMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (trajectory !== 'manual') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = Math.max(0.1, Math.min(0.9, (e.clientX - rect.left) / rect.width));
    const y = Math.max(0.15, Math.min(0.85, (e.clientY - rect.top) / rect.height));
    stateRef.current.manualTargetX = x;
    stateRef.current.manualTargetY = y;
  };

  const handleTriggerSaccade = () => {
    soundFx.playClick();
    stateRef.current.saccadeOffset = (Math.random() > 0.5 ? 1 : -1) * 0.12;
    setTrackingStats((prev) => ({ ...prev, saccades: prev.saccades + 1 }));
  };

  return (
    <section
      ref={sectionRef}
      id="pursuit-chapter"
      className="py-20 sm:py-24 px-5 sm:px-8 lg:px-12 border-b border-[#E2E3E0] bg-[#FFFFFF] text-[#18191B]"
    >
      <div className="max-w-[1380px] mx-auto space-y-10">
        <EditorialSectionHeader
          eyebrow={t('pursuitSandbox.eyebrow')}
          title={t('pursuitSandbox.headingMain')}
          italicTitle={t('pursuitSandbox.headingItalic')}
          subtitle={t('pursuitSandbox.subtitle')}
          rightSlot={
            <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-[2px] text-[10px] font-mono uppercase tracking-[0.1em] bg-[#F9F9F7] text-[#18191B] border border-[#C8CAC4]">
              <span className="w-1.5 h-1.5 rounded-[1px] bg-[#0F766E]" />
              {t('pursuitSandbox.continuousBadge')}
            </span>
          }
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Sweep Arena */}
          <div className="lg:col-span-8 panel-folio p-6 sm:p-8 space-y-5 bg-[#F9F9F7]">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E2E3E0] pb-4">
              <div className="inline-flex flex-wrap border border-[#C8CAC4] rounded-[2px] divide-x divide-[#C8CAC4] bg-[#FFFFFF] text-[11px] font-mono">
                {(['sinusoid', 'lissajous', 'stepramp', 'manual'] as const).map((traj) => (
                  <button
                    key={traj}
                    type="button"
                    onClick={() => handleTrajectoryChange(traj)}
                    className={`px-3 py-1.5 uppercase tracking-wider transition-colors ${
                      trajectory === traj
                        ? 'bg-[#18191B] text-[#FFFFFF] font-semibold'
                        : 'text-[#52555A] hover:bg-[#F4F3EF]'
                    }`}
                  >
                    {dict.pursuitSandbox.trajectories[traj]}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-4 text-[11px] font-mono">
                <span className="flex items-center gap-1.5 text-[#18191B] font-semibold">
                  <span className="w-2.5 h-2.5 rounded-[1px] bg-[#0F766E] border border-[#18191B]" />
                  {t('pursuitSandbox.stimulus')}
                </span>
                <span className="flex items-center gap-1.5 text-[#52555A]">
                  <span className="w-2.5 h-2.5 rounded-[1px] bg-[#FFFFFF] border border-[#18191B]" />
                  {t('pursuitSandbox.trackedGaze')}
                </span>
              </div>
            </div>

            <div className="relative aspect-[16/9] w-full rounded-[2px] overflow-hidden bg-[#0E1C1B] border border-[#243D3B] cursor-crosshair">
              <canvas
                ref={canvasRef}
                onMouseMove={handleCanvasMouseMove}
                className="w-full h-full block"
              />

              {trajectory === 'manual' && (
                <div className="absolute top-3 left-3 bg-[#132826]/90 px-2.5 py-1 rounded-[2px] text-[11px] font-mono text-[#5EEAD4] border border-[#243D3B] flex items-center gap-1.5">
                  <MousePointer className="w-3 h-3" />
                  <span>{t('pursuitSandbox.manualHint')}</span>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-1 font-mono text-xs">
              <div className="flex items-center gap-3">
                <span className="text-[#52555A]">{t('pursuitSandbox.sweepFreq')}</span>
                <input
                  type="range"
                  min="0.5"
                  max="2.0"
                  step="0.1"
                  value={speed}
                  onChange={(e) => setSpeed(parseFloat(e.target.value))}
                  aria-label={t('pursuitSandbox.sweepFreq')}
                  className="w-28 accent-[#132826] bg-[#E2E3E0] h-1.5 rounded-[1px] appearance-none cursor-pointer"
                />
                <span className="font-semibold text-[#18191B]">
                  {speed.toFixed(1)}x ({(speed * 0.4).toFixed(2)} Hz)
                </span>
              </div>

              <div className="flex items-center gap-3">
                <label className="flex items-center gap-1.5 cursor-pointer text-[#52555A] hover:text-[#18191B]">
                  <input
                    type="checkbox"
                    checked={hasOcclusion}
                    onChange={(e) => setHasOcclusion(e.target.checked)}
                    className="accent-[#132826] rounded-[2px] cursor-pointer"
                  />
                  <span>{t('pursuitSandbox.testOcclusion')}</span>
                </label>

                <button
                  type="button"
                  onClick={handleTriggerSaccade}
                  className="btn-editorial-secondary py-1.5 px-3 rounded-[2px]"
                >
                  <Crosshair className="w-3.5 h-3.5 text-[#A6362F]" />
                  <span>{t('pursuitSandbox.induceSaccade')}</span>
                </button>
              </div>
            </div>
          </div>

          {/* Right: Telemetry Metrics Folio */}
          <div className="lg:col-span-4 panel-folio p-6 sm:p-8 space-y-5">
            <h3 className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#7A7E85] font-semibold pb-3 border-b border-[#E2E3E0]">
              {t('pursuitSandbox.telemetryHeader')}
            </h3>

            <div className="border border-[#E2E3E0] divide-y divide-[#E2E3E0] bg-[#F9F9F7] rounded-[2px] font-mono text-xs">
              <div className="flex items-center justify-between p-3.5">
                <span className="text-[#52555A]">{t('pursuitSandbox.velocityGain')}</span>
                <span className="font-serif text-xl text-[#0F766E]">{trackingStats.gainRatio.toFixed(2)}</span>
              </div>
              <div className="flex items-center justify-between p-3.5">
                <span className="text-[#52555A]">{t('pursuitSandbox.rmseError')}</span>
                <span className="font-serif text-xl text-[#18191B]">{trackingStats.rmseNorm.toFixed(3)}</span>
              </div>
              <div className="flex items-center justify-between p-3.5">
                <span className="text-[#52555A]">{t('pursuitSandbox.catchUpSaccades')}</span>
                <span className="font-serif text-xl text-[#B45309]">
                  {t('pursuitSandbox.jumpsSuffix', { count: trackingStats.saccades })}
                </span>
              </div>
              <div className="flex items-center justify-between p-3.5">
                <span className="text-[#52555A]">{t('pursuitSandbox.samplingFloor')}</span>
                <span className="font-serif text-xl text-[#18191B]">{trackingStats.fps} FPS</span>
              </div>
            </div>

            <p className="text-xs text-[#52555A] leading-relaxed font-normal">
              {t('pursuitSandbox.clinicalNote')}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HelloMondayPursuitSandbox;
