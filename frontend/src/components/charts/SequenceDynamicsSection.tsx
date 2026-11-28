import React, { useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
} from 'recharts';
import { ChevronDown, ChevronUp, Info } from 'lucide-react';
import { AssessmentDetail } from '../../types/api';
import {
  computeSequenceDynamics,
  computeSequencePhases,
  SequenceDynamicsMetric,
} from '../../lib/clinicalSummary';

interface SequenceDynamicsSectionProps {
  assessment: AssessmentDetail;
  isInsufficientQuality: boolean;
  modelPrefixLabel: string;
  experimentalBadgeLabel: string;
  defaultNotes: string;
}

export const SequenceDynamicsSection: React.FC<SequenceDynamicsSectionProps> = ({
  assessment,
  isInsufficientQuality,
  modelPrefixLabel,
  experimentalBadgeLabel,
  defaultNotes,
}) => {
  const dynamics = isInsufficientQuality ? [] : computeSequenceDynamics(assessment);
  const phases = isInsufficientQuality ? [] : computeSequencePhases(assessment);

  const [selectedMetricId, setSelectedMetricId] = useState<string>(dynamics[0]?.id || '');
  const [selectedPhaseIdx, setSelectedPhaseIdx] = useState<number>(0);
  const [showTechDetails, setShowTechDetails] = useState<boolean>(false);

  const activeMetric: SequenceDynamicsMetric | undefined =
    dynamics.find((d) => d.id === selectedMetricId) || dynamics[0];
  const activePhase = phases[selectedPhaseIdx] || phases[0];

  const overallAvg =
    dynamics.length > 0
      ? Math.round(dynamics.reduce((s, d) => s + d.scorePct, 0) / dynamics.length)
      : null;

  const overallBadge =
    overallAvg === null
      ? { text: 'Waiting for Valid Frames', cls: 'bg-[#F1F5F9] text-[#475569] border-[#E2E8F0]' }
      : overallAvg >= 75
      ? { text: `Steady Rhythm (${overallAvg}%)`, cls: 'bg-[#F0FDF4] text-[#0F766E] border-[#BBF7D0]' }
      : overallAvg >= 50
      ? { text: `Moderate Stability (${overallAvg}%)`, cls: 'bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]' }
      : { text: `Irregular Rhythm (${overallAvg}%)`, cls: 'bg-[#FEF2F2] text-[#B91C1C] border-[#FECACA]' };

  const barColor = (pct: number) =>
    pct >= 75 ? '#0F766E' : pct >= 50 ? '#D97706' : '#B91C1C';

  return (
    <div className="bg-[#F9F9F7] border border-[#E2E3E0] rounded-[2px] p-5 sm:p-6 text-xs space-y-5 font-mono">
      {/* Header with Plain-Language Rhythm Status */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#E2E3E0]">
        <div className="space-y-0.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-sans text-sm font-semibold text-[#18191B]">
              Eye Movement &amp; Recovery Rhythm
            </span>
            <span className={`px-2.5 py-0.5 rounded-[2px] text-[10px] font-semibold uppercase tracking-wider border ${overallBadge.cls}`}>
              {overallBadge.text}
            </span>
          </div>
          <p className="font-sans text-xs text-[#52555A]">
            Click any card or phase bar below to see how steadily the eyes reacted from start to finish.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowTechDetails((v) => !v)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[2px] bg-[#FFFFFF] border border-[#C8CAC4] text-[11px] text-[#52555A] hover:text-[#18191B] hover:border-[#18191B] transition-colors self-start sm:self-auto"
        >
          <Info className="w-3.5 h-3.5" />
          <span>AI Model Info</span>
          {showTechDetails ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
        </button>
      </div>

      {/* Interactive Metric Cards */}
      {dynamics.length > 0 ? (
        <div className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border border-[#C8CAC4] divide-y sm:divide-y-0 sm:divide-x divide-[#C8CAC4] bg-[#FFFFFF] rounded-[2px]">
            {dynamics.map((dyn) => {
              const isSelected = activeMetric?.id === dyn.id;
              return (
                <button
                  key={dyn.id}
                  type="button"
                  onClick={() => setSelectedMetricId(dyn.id)}
                  className={`text-left p-4 transition-colors space-y-2 relative ${
                    isSelected ? 'bg-[#F4F3EF]' : 'bg-[#FFFFFF] hover:bg-[#F9F9F7]'
                  }`}
                >
                  {isSelected && <span className="absolute top-0 left-0 right-0 h-[2px] bg-[#132826]" />}
                  <div className="flex items-center justify-between gap-1.5">
                    <span className="text-[10px] uppercase tracking-wider text-[#7A7E85] font-semibold">
                      {dyn.label}
                    </span>
                    <span
                      className={`w-1.5 h-1.5 rounded-[1px] shrink-0 ${
                        dyn.tone === 'good'
                          ? 'bg-[#0F766E]'
                          : dyn.tone === 'warn'
                          ? 'bg-[#B45309]'
                          : 'bg-[#A6362F]'
                      }`}
                    />
                  </div>
                  <span className="font-serif text-lg font-normal text-[#18191B] block">{dyn.value}</span>
                  <div className="w-full h-1 bg-[#E2E3E0] rounded-[1px] overflow-hidden">
                    <div
                      className="h-full transition-all"
                      style={{
                        width: `${Math.max(4, Math.min(100, dyn.scorePct))}%`,
                        backgroundColor: barColor(dyn.scorePct),
                      }}
                    />
                  </div>
                </button>
              );
            })}
          </div>

          {activeMetric && (
            <div className="bg-[#FFFFFF] border border-[#E2E3E0] rounded-[2px] p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 font-sans text-xs">
              <div className="space-y-0.5">
                <span className="font-semibold text-[#18191B] block">
                  {activeMetric.label}: {activeMetric.value}
                </span>
                <p className="text-[#52555A]">{activeMetric.meaning}</p>
              </div>
              <span className="px-2.5 py-1 rounded-[2px] bg-[#F4F3EF] border border-[#E2E3E0] text-[11px] text-[#18191B] shrink-0">
                {activeMetric.tip}
              </span>
            </div>
          )}
        </div>
      ) : (
        <div className="bg-[#FFFFFF] border border-[#E2E3E0] rounded-[2px] p-4 text-xs text-[#52555A] font-sans">
          Sequence rhythm metrics require an acceptable-quality recording with multiple valid frames.
        </div>
      )}

      {/* Interactive 3-Phase Stability Breakdown */}
      {phases.length > 0 && (
        <div className="bg-[#FFFFFF] border border-[#E2E3E0] rounded-[2px] p-4 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h4 className="font-sans text-xs font-semibold text-[#18191B]">
                Start &rarr; Middle &rarr; End Stability Breakdown
              </h4>
              <p className="font-sans text-[11px] text-[#7A7E85]">
                Click a phase button or bar to see how eye tracking held up across the test.
              </p>
            </div>
            <div className="inline-flex border border-[#C8CAC4] rounded-[2px] divide-x divide-[#C8CAC4] bg-[#FFFFFF]">
              {phases.map((p, idx) => (
                <button
                  key={p.shortLabel}
                  type="button"
                  onClick={() => setSelectedPhaseIdx(idx)}
                  className={`px-2.5 py-1 text-[10px] uppercase tracking-wider transition-colors ${
                    selectedPhaseIdx === idx
                      ? 'bg-[#18191B] text-[#FFFFFF] font-semibold'
                      : 'text-[#52555A] hover:text-[#18191B] hover:bg-[#F4F3EF]'
                  }`}
                >
                  {p.shortLabel}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
            <div className="md:col-span-7 h-36">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={phases}
                  margin={{ top: 6, right: 12, left: -18, bottom: 0 }}
                  onClick={(state) => {
                    const idx = typeof state?.activeTooltipIndex === 'number' ? state.activeTooltipIndex : -1;
                    if (idx >= 0 && idx < phases.length) setSelectedPhaseIdx(idx);
                  }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E3E0" vertical={false} />
                  <XAxis dataKey="shortLabel" stroke="#7A7E85" fontSize={10} tickLine={false} />
                  <YAxis domain={[0, 100]} unit="%" stroke="#7A7E85" fontSize={10} tickLine={false} />
                  <Tooltip
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        const pt = payload[0].payload;
                        return (
                          <div className="bg-[#FFFFFF] border border-[#C8CAC4] p-2 rounded-[2px] text-[11px] shadow-sm font-mono space-y-0.5">
                            <p className="font-semibold text-[#18191B]">{pt.phase}</p>
                            <p className="text-[#0F766E]">Stability: {pt.stabilityPct}%</p>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <Bar dataKey="stabilityPct" radius={[2, 2, 0, 0]} maxBarSize={48}>
                    {phases.map((entry, idx) => (
                      <Cell
                        key={entry.shortLabel}
                        fill={barColor(entry.stabilityPct)}
                        fillOpacity={selectedPhaseIdx === idx ? 1 : 0.45}
                        cursor="pointer"
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            {activePhase && (
              <div className="md:col-span-5 bg-[#F9F9F7] border border-[#E2E3E0] rounded-[2px] p-3.5 space-y-2 font-sans">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[11px] font-semibold text-[#18191B]">
                    {activePhase.phase}
                  </span>
                  <span className="font-mono text-xs font-semibold text-[#0F766E]">
                    {activePhase.stabilityPct}%
                  </span>
                </div>
                <p className="text-xs text-[#52555A] leading-relaxed">{activePhase.plainNote}</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Honest AI Status Bar */}
      <div className="pt-2 border-t border-[#E2E3E0] space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-[#52555A] font-medium text-[11px]">
            {modelPrefixLabel} <span className="text-[#18191B] font-semibold">{assessment.temporal_model?.model_name || 'TCN-Temporal-Evaluator-v0.1'}</span>
          </span>
          <span className="inline-flex px-2 py-0.5 rounded-[2px] text-[10px] font-mono font-medium bg-[#FFFFFF] text-[#52555A] border border-[#E2E3E0]">
            {experimentalBadgeLabel}
          </span>
        </div>

        {showTechDetails && (
          <div className="bg-[#FFFFFF] border border-[#E2E3E0] rounded-[2px] p-3.5 space-y-2 font-sans text-xs text-[#52555A]">
            <p>{assessment.temporal_model?.notes || defaultNotes}</p>
            {assessment.temporal_model?.output && typeof assessment.temporal_model.output === 'object' ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-1 font-mono">
                {Object.entries(assessment.temporal_model.output as Record<string, unknown>).map(([k, v]) => (
                  <div key={k} className="bg-[#F9F9F7] border border-[#E2E3E0] rounded-[2px] p-2">
                    <span className="text-[10px] text-[#7A7E85] block uppercase">{k.replace(/_/g, ' ')}</span>
                    <span className="text-xs font-semibold text-[#18191B]">{String(v)}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-[11px] text-[#7A7E85]">
                The neural-network classifier is kept off (`not_configured`) because no clinically labeled webcam dataset is loaded. Instead, the interactive cards and phase chart above show direct, transparent measurements from your eye recordings.
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
