import React, { useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, TrendingUp, SlidersHorizontal } from 'lucide-react';
import { soundFx } from '../../lib/soundFx';
import { useTranslation } from '../../i18n';
import { EditorialSectionHeader } from '../design-system';

export const HelloMondayLongitudinalSlider: React.FC = () => {
  const { t } = useTranslation();
  const [sliderPos, setSliderPos] = useState<number>(50);
  const containerRef = useRef<HTMLDivElement>(null);
  const isDraggingRef = useRef<boolean>(false);

  const handlePointerDown = (e: React.PointerEvent) => {
    isDraggingRef.current = true;
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
    soundFx.playClick();
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDraggingRef.current || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const pct = Math.max(10, Math.min(90, (x / rect.width) * 100));
    setSliderPos(pct);
  };

  const handlePointerUp = () => {
    isDraggingRef.current = false;
  };

  const setPreset = (pos: number) => {
    soundFx.playClick();
    setSliderPos(pos);
  };

  return (
    <section id="longitudinal-chapter" className="py-20 sm:py-24 px-5 sm:px-8 lg:px-12 border-b border-[#E2E3E0] bg-[#FFFFFF] text-[#18191B]">
      <div className="max-w-[1380px] mx-auto space-y-10">
        <EditorialSectionHeader
          eyebrow={t('longitudinalSlider.eyebrow')}
          title={t('longitudinalSlider.headingMain')}
          italicTitle={t('longitudinalSlider.headingItalic')}
          subtitle={t('longitudinalSlider.subtitle')}
          rightSlot={
            <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-[2px] text-[10px] font-mono uppercase tracking-[0.12em] font-semibold bg-[#F0FDF4] text-[#0F766E] border border-[#BBF7D0]">
              <span className="w-1.5 h-1.5 rounded-[1px] bg-[#0F766E]" />
              {t('longitudinalSlider.protocolBadge')}
            </span>
          }
        />

        {/* Quick Split Presets Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 font-mono text-xs">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1.5 text-[#7A7E85] uppercase tracking-wider text-[10px]">
              <SlidersHorizontal className="w-3.5 h-3.5 text-[#18191B]" />
              {t('longitudinalSlider.splitPresets')}
            </span>
            <div className="inline-flex border border-[#C8CAC4] rounded-[2px] divide-x divide-[#C8CAC4] bg-[#FFFFFF]">
              <button
                type="button"
                onClick={() => setPreset(15)}
                className={`px-3 py-1 text-[10px] uppercase tracking-wider transition-colors ${
                  sliderPos < 25 ? 'bg-[#18191B] text-[#FFFFFF] font-semibold' : 'text-[#52555A] hover:bg-[#F4F3EF]'
                }`}
              >
                {t('longitudinalSlider.presetSession2')}
              </button>
              <button
                type="button"
                onClick={() => setPreset(50)}
                className={`px-3 py-1 text-[10px] uppercase tracking-wider transition-colors ${
                  sliderPos >= 45 && sliderPos <= 55 ? 'bg-[#18191B] text-[#FFFFFF] font-semibold' : 'text-[#52555A] hover:bg-[#F4F3EF]'
                }`}
              >
                {t('longitudinalSlider.presetSplit')}
              </button>
              <button
                type="button"
                onClick={() => setPreset(85)}
                className={`px-3 py-1 text-[10px] uppercase tracking-wider transition-colors ${
                  sliderPos > 75 ? 'bg-[#18191B] text-[#FFFFFF] font-semibold' : 'text-[#52555A] hover:bg-[#F4F3EF]'
                }`}
              >
                {t('longitudinalSlider.presetSession1')}
              </button>
            </div>
          </div>

          <span className="text-[#7A7E85] text-[10px] uppercase tracking-wider hidden sm:inline">
            {t('longitudinalSlider.dragHint')}
          </span>
        </div>

        {/* Dual Split Comparator Folio */}
        <div
          ref={containerRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          className="relative w-full border border-[#C8CAC4] rounded-[2px] overflow-hidden select-none min-h-[380px] sm:min-h-[400px] cursor-ew-resize bg-[#FFFFFF]"
        >
          {/* Base Layer: Session 02 (Day 60 Follow-up) */}
          <div className="absolute inset-0 p-6 sm:p-10 flex flex-col justify-between bg-[#F4F3EF]">
            <div className="flex items-center justify-end">
              <span className="inline-flex items-center px-2.5 py-1 rounded-[2px] text-[10px] font-mono uppercase tracking-[0.1em] font-semibold bg-[#FFFBEB] text-[#B45309] border border-[#FDE68A]">
                {t('longitudinalSlider.session2Badge')}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 border border-[#E2E3E0] divide-y sm:divide-y-0 sm:divide-x divide-[#E2E3E0] max-w-xl ml-auto text-right font-mono bg-[#FFFFFF] rounded-[2px]">
              <div className="p-4 space-y-1">
                <span className="text-[10px] text-[#7A7E85] uppercase block">{t('longitudinalSlider.latency')}</span>
                <span className="font-serif text-2xl text-[#B45309] block">263 ms</span>
                <span className="text-[10px] text-[#B45309] block font-semibold">{t('longitudinalSlider.latencyDelta')}</span>
              </div>
              <div className="p-4 space-y-1">
                <span className="text-[10px] text-[#7A7E85] uppercase block">{t('longitudinalSlider.velocity')}</span>
                <span className="font-serif text-2xl text-[#18191B] block">3.90 mm/s</span>
                <span className="text-[10px] text-[#7A7E85] block">-0.40 mm/s</span>
              </div>
              <div className="p-4 space-y-1">
                <span className="text-[10px] text-[#7A7E85] uppercase block">{t('longitudinalSlider.gain')}</span>
                <span className="font-serif text-2xl text-[#B45309] block">0.86</span>
                <span className="text-[10px] text-[#B45309] block font-semibold">{t('longitudinalSlider.gainDelta')}</span>
              </div>
            </div>

            <div className="flex items-center justify-end text-[11px] text-[#52555A] font-mono">
              <span>{t('longitudinalSlider.patientRef')}</span>
            </div>
          </div>

          {/* Overlaid Clipped Layer: Session 01 (Baseline) */}
          <div
            className="absolute inset-0 p-6 sm:p-10 flex flex-col justify-between bg-[#FFFFFF] border-r-2 border-[#18191B] overflow-hidden"
            style={{ width: `${sliderPos}%` }}
          >
            <div className="flex items-center justify-start min-w-[480px]">
              <span className="inline-flex items-center px-2.5 py-1 rounded-[2px] text-[10px] font-mono uppercase tracking-[0.1em] font-semibold bg-[#F0FDF4] text-[#0F766E] border border-[#BBF7D0]">
                {t('longitudinalSlider.session1Badge')}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 border border-[#E2E3E0] divide-y sm:divide-y-0 sm:divide-x divide-[#E2E3E0] max-w-xl text-left font-mono min-w-[480px] bg-[#F9F9F7] rounded-[2px]">
              <div className="p-4 space-y-1">
                <span className="text-[10px] text-[#7A7E85] uppercase block">{t('longitudinalSlider.latency')}</span>
                <span className="font-serif text-2xl text-[#0F766E] block">238 ms</span>
                <span className="text-[10px] text-[#0F766E] block font-semibold">{t('longitudinalSlider.normativeRange')}</span>
              </div>
              <div className="p-4 space-y-1">
                <span className="text-[10px] text-[#7A7E85] uppercase block">{t('longitudinalSlider.velocity')}</span>
                <span className="font-serif text-2xl text-[#18191B] block">4.30 mm/s</span>
                <span className="text-[10px] text-[#7A7E85] block">{t('longitudinalSlider.healthyPeak')}</span>
              </div>
              <div className="p-4 space-y-1">
                <span className="text-[10px] text-[#7A7E85] uppercase block">{t('longitudinalSlider.gain')}</span>
                <span className="font-serif text-2xl text-[#0F766E] block">0.94</span>
                <span className="text-[10px] text-[#0F766E] block font-semibold">{t('longitudinalSlider.unityPursuit')}</span>
              </div>
            </div>

            <div className="flex items-center justify-start text-[11px] text-[#52555A] font-mono min-w-[480px]">
              <span>{t('longitudinalSlider.protocolCalibrated')}</span>
            </div>
          </div>

          {/* Square Reticle Divider Handle (Zero pill) */}
          <div
            className="absolute top-0 bottom-0 w-0.5 bg-[#18191B] pointer-events-none"
            style={{ left: `${sliderPos}%` }}
          >
            <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-8 h-8 rounded-[2px] bg-[#18191B] text-[#F2F4EF] flex items-center justify-center font-mono text-xs font-semibold border border-[#C8CAC4]">
              ↔
            </div>
          </div>
        </div>

        {/* Principle Footer Note */}
        <div className="p-5 bg-[#F9F9F7] border border-[#E2E3E0] rounded-[2px] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <TrendingUp className="w-4 h-4 text-[#0F766E] shrink-0 mt-0.5" />
            <div className="space-y-0.5">
              <span className="text-xs font-semibold text-[#18191B] block font-sans">
                {t('longitudinalSlider.principleTitle')}
              </span>
              <p className="text-xs text-[#52555A] font-normal leading-relaxed">
                {t('longitudinalSlider.principleDesc')}
              </p>
            </div>
          </div>
          <Link
            to="/console"
            onClick={() => soundFx.playClick()}
            className="btn-editorial-primary shrink-0 rounded-[2px]"
          >
            <span>{t('longitudinalSlider.inspectEngine')}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </section>
  );
};

export default HelloMondayLongitudinalSlider;
