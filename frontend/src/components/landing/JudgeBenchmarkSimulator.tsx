import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { soundFx } from '../../lib/soundFx';
import { useTranslation } from '../../i18n';
import { EditorialSectionHeader, EditorialDataFolio } from '../design-system';

interface PatientProfile {
  id: string;
  name: string;
  condition: string;
  severity: 'normal' | 'moderate' | 'abnormal';
  latencyMs: number;
  velocityMms: number;
  gainRatio: number;
  saccadeCount: number;
  tcnResearchIndex: number;
  clinicalInterpretation: string;
  recommendation: string;
}

export const JudgeBenchmarkSimulator: React.FC = () => {
  const { t, dict } = useTranslation();
  const [selectedId, setSelectedId] = useState<string>('healthy');
  const [activeTab, setActiveTab] = useState<'pupil' | 'pursuit'>('pupil');
  const [hoverCoord, setHoverCoord] = useState<{ x: number; y: number; t: number; val: string } | null>(null);

  const profiles: Record<string, PatientProfile> = {
    healthy: {
      id: 'healthy',
      ...dict.simulator.profiles.healthy,
      severity: 'normal',
      latencyMs: 236,
      velocityMms: 4.9,
      gainRatio: 0.96,
      saccadeCount: 0,
      tcnResearchIndex: 0.95,
    },
    concussion: {
      id: 'concussion',
      ...dict.simulator.profiles.concussion,
      severity: 'moderate',
      latencyMs: 282,
      velocityMms: 3.4,
      gainRatio: 0.81,
      saccadeCount: 4,
      tcnResearchIndex: 0.68,
    },
    cerebellar: {
      id: 'cerebellar',
      ...dict.simulator.profiles.cerebellar,
      severity: 'abnormal',
      latencyMs: 242,
      velocityMms: 4.6,
      gainRatio: 0.67,
      saccadeCount: 9,
      tcnResearchIndex: 0.52,
    },
  };

  const current = profiles[selectedId];

  const getPupilCurve = (profile: PatientProfile) => {
    const points: string[] = [];
    const baselineD = 5.2;
    const latencySec = profile.latencyMs / 1000;
    const minD = profile.severity === 'abnormal' ? 3.6 : profile.severity === 'moderate' ? 3.2 : 2.5;

    for (let i = 0; i <= 60; i++) {
      const tSec = (i / 60) * 2.5;
      let d = baselineD;
      if (tSec > latencySec && tSec <= latencySec + 0.8) {
        const p = (tSec - latencySec) / 0.8;
        d = baselineD - (baselineD - minD) * Math.sin((p * Math.PI) / 2);
      } else if (tSec > latencySec + 0.8) {
        const p = (tSec - (latencySec + 0.8)) / 1.0;
        d = minD + (baselineD - minD) * 0.4 * (1 - Math.exp(-p * 2));
      }
      const x = 30 + (tSec / 2.5) * 540;
      const y = 160 - ((d - 2.0) / 3.6) * 120;
      points.push(`${x.toFixed(1)},${y.toFixed(1)}`);
    }
    return points.join(' ');
  };

  const getPursuitCurves = (profile: PatientProfile) => {
    const targetPoints: string[] = [];
    const eyePoints: string[] = [];
    for (let i = 0; i <= 80; i++) {
      const tSec = (i / 80) * 3.0;
      const targetPos = Math.sin(tSec * 2.2);
      let eyePos = targetPos * profile.gainRatio;

      if (profile.saccadeCount > 0 && i % 18 === 0 && i > 10) {
        eyePos += (targetPos - eyePos) * 0.8;
      }

      const x = 30 + (tSec / 3.0) * 540;
      const ty = 100 - targetPos * 60;
      const ey = 100 - eyePos * 60;

      targetPoints.push(`${x.toFixed(1)},${ty.toFixed(1)}`);
      eyePoints.push(`${x.toFixed(1)},${ey.toFixed(1)}`);
    }
    return { target: targetPoints.join(' '), eye: eyePoints.join(' ') };
  };

  const pursuitData = getPursuitCurves(current);

  const handleGraphMouseMove = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const relX = Math.max(0, Math.min(rect.width, e.clientX - rect.left));
    const pct = relX / rect.width;
    const tSec = pct * (activeTab === 'pupil' ? 2.5 : 3.0);
    const svgX = 30 + pct * 540;

    let val = '';
    if (activeTab === 'pupil') {
      const latencySec = current.latencyMs / 1000;
      const d = tSec < latencySec ? 5.2 : Math.max(2.5, 5.2 - (tSec - latencySec) * 3.2);
      val = `${d.toFixed(2)} mm`;
    } else {
      const err = ((1 - current.gainRatio) * 100).toFixed(1);
      val = `${t('simulator.labelPursuitGain')}: ${current.gainRatio} (${err}%)`;
    }

    setHoverCoord({ x: svgX, y: 100, t: tSec, val });
  };

  return (
    <section id="clinical-simulator" className="py-20 sm:py-24 px-5 sm:px-8 lg:px-12 bg-[#F9F9F7] border-b border-[#E2E3E0]">
      <div className="max-w-[1380px] mx-auto space-y-10">
        <EditorialSectionHeader
          chapterNumber="04"
          eyebrow={t('simulator.eyebrow')}
          title={t('simulator.headingMain')}
          italicTitle={t('simulator.headingItalic')}
          subtitle={t('simulator.subtitle')}
          rightSlot={
            <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-[2px] text-[10px] font-mono uppercase tracking-[0.12em] font-semibold bg-[#F0FDF4] text-[#0F766E] border border-[#BBF7D0]">
              {t('simulator.badgeLive')}
            </span>
          }
        />

        {/* Cohort Profile Selector Tabs (Architectural Ledger Row) */}
        <div className="grid grid-cols-1 md:grid-cols-3 border border-[#C8CAC4] divide-y md:divide-y-0 md:divide-x divide-[#C8CAC4] bg-[#FFFFFF] rounded-[2px]">
          {Object.values(profiles).map((p, idx) => {
            const isSelected = p.id === selectedId;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  setSelectedId(p.id);
                  soundFx.playClick();
                }}
                className={`text-left p-5 transition-colors relative ${
                  isSelected ? 'bg-[#F4F3EF]' : 'bg-[#FFFFFF] hover:bg-[#F9F9F7]'
                }`}
              >
                {isSelected && (
                  <span className="absolute top-0 left-0 right-0 h-[3px] bg-[#132826]" />
                )}
                <div className="flex items-center justify-between pb-3 border-b border-[#E2E3E0] mb-3">
                  <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#7A7E85]">
                    0{idx + 1} · {p.name}
                  </span>
                  <span
                    className={`font-mono text-[10px] px-2 py-0.5 rounded-[2px] font-semibold uppercase border ${
                      p.severity === 'normal'
                        ? 'bg-[#F0FDF4] text-[#0F766E] border-[#BBF7D0]'
                        : p.severity === 'moderate'
                          ? 'bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]'
                          : 'bg-[#FEF2F2] text-[#A6362F] border-[#FECACA]'
                    }`}
                  >
                    {dict.simulator.severityLabels[p.severity]}
                  </span>
                </div>

                <h4 className="font-serif text-xl font-normal text-[#18191B] mb-2">
                  {p.condition}
                </h4>

                <div className="grid grid-cols-2 gap-3 font-mono text-[11px] text-[#52555A]">
                  <div>
                    <span className="text-[#7A7E85] block text-[9px] uppercase tracking-wider">{t('simulator.labelLatency')}</span>
                    <span className="font-semibold text-[#18191B]">{p.latencyMs} ms</span>
                  </div>
                  <div>
                    <span className="text-[#7A7E85] block text-[9px] uppercase tracking-wider">{t('simulator.labelPursuitGain')}</span>
                    <span className="font-semibold text-[#18191B]">{p.gainRatio.toFixed(2)}</span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* GoShuin-Inspired Split Editorial Data Folio */}
        <EditorialDataFolio
          mastheadLeft={t('simulator.syntheticStream')}
          mastheadRight={`${t('simulator.labelSampling')} ${t('simulator.samplingVal')}`}
          title={`${current.condition} ${t('simulator.telemetrySuffix')}`}
          subtitle={current.clinicalInterpretation}
          controlsSlot={
            <div className="inline-flex border border-[#C8CAC4] rounded-[2px] divide-x divide-[#C8CAC4] bg-[#FFFFFF]">
              <button
                type="button"
                onClick={() => {
                  setActiveTab('pupil');
                  soundFx.playClick();
                }}
                className={`px-3.5 py-1.5 text-[11px] font-mono uppercase tracking-wider transition-colors ${
                  activeTab === 'pupil'
                    ? 'bg-[#18191B] text-[#FFFFFF] font-semibold'
                    : 'text-[#52555A] hover:bg-[#F4F3EF]'
                }`}
              >
                {t('simulator.tabPupil')}
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveTab('pursuit');
                  soundFx.playClick();
                }}
                className={`px-3.5 py-1.5 text-[11px] font-mono uppercase tracking-wider transition-colors ${
                  activeTab === 'pursuit'
                    ? 'bg-[#18191B] text-[#FFFFFF] font-semibold'
                    : 'text-[#52555A] hover:bg-[#F4F3EF]'
                }`}
              >
                {t('simulator.tabPursuit')}
              </button>
            </div>
          }
          selectedLabel={t('simulator.labelPatient')}
          selectedValue={current.name}
          sealText={dict.simulator.severityLabels[current.severity]}
          stats={[
            {
              label: t('simulator.labelLatency'),
              value: `${current.latencyMs}`,
              unit: 'ms',
              deltaTone: current.severity === 'normal' ? 'ok' : 'warn',
              footnote: 'Pupillary constriction onset after screen flash stimulus',
            },
            {
              label: t('simulator.labelPursuitGain'),
              value: current.gainRatio.toFixed(2),
              unit: '× gain',
              deltaText: `${current.saccadeCount} saccades`,
              deltaTone: current.severity === 'abnormal' ? 'crit' : 'ok',
              footnote: `Peak constriction ${current.velocityMms.toFixed(1)} mm/s · TCN index ${current.tcnResearchIndex.toFixed(2)}`,
            },
          ]}
          plotHeaderLeft={activeTab === 'pupil' ? t('simulator.tabPupil') : t('simulator.tabPursuit')}
          plotHeaderRight={
            hoverCoord
              ? `t = ${hoverCoord.t.toFixed(2)}s · ${hoverCoord.val}`
              : activeTab === 'pupil'
                ? t('simulator.labelLatencyUpper', { ms: current.latencyMs })
                : t('simulator.labelGainRatio', { gain: current.gainRatio.toFixed(2) })
          }
          plotFooterLeft={
            activeTab === 'pupil'
              ? t('simulator.pupilLegend')
              : `${t('simulator.targetTrajectory')} · ${t('simulator.gazeFollower', { count: current.saccadeCount })}`
          }
          plotFooterRight={activeTab === 'pupil' ? t('simulator.hoverHint') : t('simulator.sinusoidHz')}
          bottomIndexSlot={
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 font-sans text-xs">
              <div className="text-[#52555A]">
                <strong className="text-[#18191B] font-semibold">{t('simulator.nextStep')}</strong>{' '}
                {current.recommendation}
              </div>
              <Link
                to="/assessments/new"
                onClick={() => soundFx.playClick()}
                className="btn-editorial-primary shrink-0 rounded-[2px]"
              >
                <span>{t('simulator.runScreening')}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          }
        >
          <svg
            onMouseMove={handleGraphMouseMove}
            onMouseLeave={() => setHoverCoord(null)}
            className="w-full h-56 sm:h-64 cursor-crosshair"
            viewBox="0 0 600 200"
            preserveAspectRatio="none"
          >
            <line x1="30" y1="40" x2="570" y2="40" stroke="#243D3B" strokeWidth="1" strokeDasharray="3 3" />
            <line x1="30" y1="100" x2="570" y2="100" stroke="#243D3B" strokeWidth="1" strokeDasharray="3 3" />
            <line x1="30" y1="160" x2="570" y2="160" stroke="#243D3B" strokeWidth="1" strokeDasharray="3 3" />

            <line x1="120" y1="20" x2="120" y2="180" stroke="#5EEAD4" strokeWidth="1.5" strokeDasharray="4 4" />
            <text x="126" y="32" fill="#5EEAD4" fontSize="10" fontFamily="JetBrains Mono, monospace">
              {t('simulator.stimulusOnset')}
            </text>

            {activeTab === 'pupil' ? (
              <>
                <line
                  x1={120 + (current.latencyMs / 1000) * 180}
                  y1="20"
                  x2={120 + (current.latencyMs / 1000) * 180}
                  y2="180"
                  stroke="#FCA5A5"
                  strokeWidth="1.5"
                />
                <text
                  x={126 + (current.latencyMs / 1000) * 180}
                  y="50"
                  fill="#FCA5A5"
                  fontSize="10"
                  fontFamily="JetBrains Mono, monospace"
                >
                  {t('simulator.constrictionInitiates', { ms: current.latencyMs })}
                </text>
                <polyline
                  fill="none"
                  stroke="#F2F4EF"
                  strokeWidth="2.5"
                  strokeLinecap="square"
                  points={getPupilCurve(current)}
                />
              </>
            ) : (
              <>
                <polyline
                  fill="none"
                  stroke="#5EEAD4"
                  strokeWidth="1.75"
                  strokeDasharray="4 4"
                  points={pursuitData.target}
                />
                <polyline
                  fill="none"
                  stroke="#F2F4EF"
                  strokeWidth="2.5"
                  strokeLinecap="square"
                  points={pursuitData.eye}
                />
              </>
            )}

            {hoverCoord && (
              <line
                x1={hoverCoord.x}
                y1="10"
                x2={hoverCoord.x}
                y2="190"
                stroke="#F2F4EF"
                strokeWidth="1"
                strokeDasharray="2 2"
                opacity="0.75"
              />
            )}
          </svg>
        </EditorialDataFolio>
      </div>
    </section>
  );
};

export default JudgeBenchmarkSimulator;
