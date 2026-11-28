import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Shield, Trash2, Sliders, Scale } from 'lucide-react';
import { soundFx } from '../../lib/soundFx';
import { useTranslation } from '../../i18n';

export const HelloMondayScience: React.FC = () => {
  const { t } = useTranslation();
  const [caliperWidth, setCaliperWidth] = useState<number>(180);
  const [isPurging, setIsPurging] = useState<boolean>(false);
  const [purgeCompleted, setPurgeCompleted] = useState<boolean>(false);

  const mmRatio = (11.7 / caliperWidth).toFixed(3);

  const handleTriggerPurge = () => {
    soundFx.playFlash();
    setIsPurging(true);
    setPurgeCompleted(false);
    setTimeout(() => {
      setIsPurging(false);
      setPurgeCompleted(true);
      soundFx.playSuccess();
    }, 1200);
  };

  return (
    <div className="text-[#18191B] bg-[#F9F9F7]">
      {/* 1. Editorial Pull-Quote Statement (GoShuin Purpose Pattern) */}
      <section className="py-20 sm:py-24 bg-[#FFFFFF] border-b border-[#E2E3E0] px-5 sm:px-8">
        <div className="max-w-4xl mx-auto border-y border-[#E2E3E0] py-12 text-center space-y-5">
          <span className="folio-eyebrow justify-center">
            {t('science.quoteBadge')}
          </span>
          <blockquote className="font-serif text-2xl sm:text-4xl lg:text-[42px] font-normal italic leading-[1.22] text-[#18191B] tracking-[-0.015em]">
            {t('science.quote')}
          </blockquote>
          <cite className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#7A7E85] block not-italic">
            {t('science.quoteCite')}
          </cite>
        </div>
      </section>

      {/* 2. Interactive Metrology: 11.7 mm Iris Caliper */}
      <section className="py-20 sm:py-24 px-5 sm:px-8 lg:px-12 border-b border-[#E2E3E0] bg-[#F9F9F7]">
        <div className="max-w-[1380px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          {/* Interactive Iris Caliper Plate */}
          <div className="lg:col-span-6 panel-folio p-6 sm:p-8 space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-[#E2E3E0] font-mono text-xs">
              <span className="text-[#7A7E85] uppercase tracking-[0.12em] text-[10px] font-semibold flex items-center gap-1.5">
                <Scale className="w-3.5 h-3.5 text-[#0F766E]" />
                {t('science.constantLabel')}
              </span>
              <span className="text-[#18191B] font-semibold">Ø = 11.70 mm</span>
            </div>

            <div className="relative aspect-[4/3] bg-[#0E1C1B] rounded-[2px] border border-[#243D3B] flex items-center justify-center p-6 overflow-hidden">
              <svg className="w-full h-full max-w-sm" viewBox="0 0 280 200">
                <line
                  x1={140 - caliperWidth / 2}
                  y1="20"
                  x2={140 - caliperWidth / 2}
                  y2="180"
                  stroke="#5EEAD4"
                  strokeWidth="1.25"
                  strokeDasharray="4 4"
                />
                <line
                  x1={140 + caliperWidth / 2}
                  y1="20"
                  x2={140 + caliperWidth / 2}
                  y2="180"
                  stroke="#5EEAD4"
                  strokeWidth="1.25"
                  strokeDasharray="4 4"
                />
                <line
                  x1={140 - caliperWidth / 2}
                  y1="100"
                  x2={140 + caliperWidth / 2}
                  y2="100"
                  stroke="#5EEAD4"
                  strokeWidth="1.5"
                />
                <polygon points={`${140 - caliperWidth / 2},100 ${140 - caliperWidth / 2 + 8},96 ${140 - caliperWidth / 2 + 8},104`} fill="#5EEAD4" />
                <polygon points={`${140 + caliperWidth / 2},100 ${140 + caliperWidth / 2 - 8},96 ${140 + caliperWidth / 2 - 8},104`} fill="#5EEAD4" />

                <ellipse cx="140" cy="100" rx={caliperWidth / 2} ry={caliperWidth / 2} fill="#132826" stroke="#F2F4EF" strokeWidth="1" />
                <ellipse cx="140" cy="100" rx={caliperWidth * 0.22} ry={caliperWidth * 0.22} fill="#050908" />
                <circle cx={140 - caliperWidth / 2} cy="100" r="3" fill="#5EEAD4" />
                <circle cx={140 + caliperWidth / 2} cy="100" r="3" fill="#5EEAD4" />

                <rect x="98" y="86" width="84" height="26" rx="2" fill="#0E1C1B" stroke="#243D3B" />
                <text x="140" y="103" fill="#F2F4EF" fontSize="11" fontFamily="JetBrains Mono, monospace" fontWeight="600" textAnchor="middle">
                  11.70 mm
                </text>
              </svg>
            </div>

            <div className="space-y-3 font-mono text-xs">
              <div className="flex items-center justify-between text-[#52555A]">
                <span className="flex items-center gap-1.5 text-[11px] uppercase tracking-wider">
                  <Sliders className="w-3.5 h-3.5 text-[#18191B]" />
                  {t('science.pixelPitch')}
                </span>
                <span className="text-[#18191B] font-semibold">
                  {caliperWidth} px (1 px = {mmRatio} mm)
                </span>
              </div>

              <div className="inline-flex border border-[#C8CAC4] rounded-[2px] divide-x divide-[#C8CAC4] bg-[#FFFFFF]">
                {[
                  { w: 140, label: t('science.presetFar') },
                  { w: 180, label: t('science.presetNominal') },
                  { w: 220, label: t('science.presetMacro') },
                ].map((preset) => (
                  <button
                    key={preset.w}
                    type="button"
                    onClick={() => setCaliperWidth(preset.w)}
                    className={`px-2.5 py-1 text-[10px] uppercase tracking-wider transition-colors ${
                      caliperWidth === preset.w
                        ? 'bg-[#18191B] text-[#FFFFFF] font-semibold'
                        : 'text-[#52555A] hover:bg-[#F4F3EF]'
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>

              <input
                type="range"
                min="120"
                max="240"
                value={caliperWidth}
                onChange={(e) => setCaliperWidth(parseInt(e.target.value, 10))}
                aria-label={t('science.pixelPitch')}
                className="w-full accent-[#132826] bg-[#E2E3E0] h-1.5 rounded-[1px] appearance-none cursor-pointer"
              />
            </div>

            <div className="p-3 bg-[#F4F3EF] rounded-[2px] border border-[#E2E3E0] text-[11px] font-mono text-[#52555A] flex items-center justify-between">
              <span>{t('science.scalingFactor')}</span>
              <span className="font-semibold text-[#18191B]">{mmRatio} mm / pixel</span>
            </div>
          </div>

          {/* Editorial Monograph */}
          <div className="lg:col-span-6 space-y-6">
            <span className="folio-eyebrow">{t('science.eyebrow')}</span>
            <h2 className="font-serif text-3xl sm:text-4xl font-normal tracking-[-0.02em] text-[#18191B] leading-[1.12]">
              {t('science.headingMain')}{' '}
              <span className="italic text-[#52555A]">{t('science.headingItalic')}</span>
            </h2>
            <div className="space-y-4 text-sm sm:text-[15px] text-[#52555A] font-normal leading-[1.7]">
              <p>{t('science.p1')}</p>
              <p>
                {t('science.p2Prefix')} <strong className="text-[#18191B] font-semibold">{t('science.p2Strong')}</strong>.
              </p>
              <p>{t('science.p3')}</p>
            </div>
            <div className="pt-2">
              <Link to="/about#iris-standard" className="btn-editorial-secondary rounded-[2px]">
                <span>{t('science.readProof')}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Ephemeral Video Architecture */}
      <section className="py-20 sm:py-24 px-5 sm:px-8 lg:px-12 border-b border-[#E2E3E0] bg-[#FFFFFF]">
        <div className="max-w-[1380px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          <div className="lg:col-span-6 space-y-6">
            <span className="folio-eyebrow">{t('science.privacyEyebrow')}</span>
            <h2 className="font-serif text-3xl sm:text-4xl font-normal tracking-[-0.02em] text-[#18191B] leading-[1.12]">
              {t('science.privacyHeadingMain')}{' '}
              <span className="italic text-[#52555A]">{t('science.privacyHeadingItalic')}</span>
            </h2>
            <div className="space-y-4 text-sm sm:text-[15px] text-[#52555A] font-normal leading-[1.7]">
              <p>{t('science.privacyP1')}</p>
              <p>
                {t('science.privacyP2Prefix')}{' '}
                <strong className="text-[#18191B] font-semibold">{t('science.privacyP2Strong')}</strong>
                {t('science.privacyP2Suffix')}
              </p>
              <p>{t('science.privacyP3')}</p>
            </div>
            <div className="pt-2">
              <Link to="/about#privacy" className="btn-editorial-secondary rounded-[2px]">
                <span>{t('science.inspectPolicy')}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6 panel-folio p-6 sm:p-8 space-y-5 bg-[#F9F9F7]">
            <div className="flex items-center justify-between pb-3 border-b border-[#E2E3E0]">
              <div className="flex items-center gap-2">
                <Shield className="w-4 h-4 text-[#0F766E]" />
                <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#18191B] font-semibold">
                  {t('science.destructionTitle')}
                </span>
              </div>
              <span className="font-mono text-[10px] uppercase tracking-wider text-[#0F766E] bg-[#F0FDF4] px-2 py-0.5 rounded-[2px] border border-[#BBF7D0]">
                {t('science.activeZeroRetention')}
              </span>
            </div>

            <div className="border border-[#E2E3E0] divide-y divide-[#E2E3E0] bg-[#FFFFFF] rounded-[2px] font-mono text-xs">
              <div className="p-3.5 flex items-center justify-between">
                <span className="text-[#52555A]">{t('science.step1Label')}</span>
                <span className="text-[#18191B] font-medium">{t('science.step1Val')}</span>
              </div>
              <div className="p-3.5 flex items-center justify-between">
                <span className="text-[#52555A]">{t('science.step2Label')}</span>
                <span className="text-[#18191B] font-medium">{t('science.step2Val')}</span>
              </div>
              <div className="p-3.5 flex items-center justify-between">
                <span className="text-[#52555A]">{t('science.step3Label')}</span>
                <span className={purgeCompleted ? 'text-[#0F766E] font-semibold' : 'text-[#B45309]'}>
                  {isPurging
                    ? t('science.step3Purging')
                    : purgeCompleted
                      ? t('science.step3Destroyed')
                      : t('science.step3Pending')}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleTriggerPurge}
              disabled={isPurging}
              className="btn-editorial-primary w-full justify-center rounded-[2px]"
            >
              <Trash2 className="w-3.5 h-3.5 text-[#5EEAD4]" />
              <span>{isPurging ? t('science.zeroingBuffers') : t('science.triggerPurge')}</span>
            </button>

            {purgeCompleted && (
              <div className="p-3 bg-[#F0FDF4] border border-[#BBF7D0] rounded-[2px] text-xs font-mono text-[#0F766E] flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{t('science.verifiedBanner')}</span>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};

export default HelloMondayScience;
