import React, { useState } from 'react';
import { Eye, Activity, ShieldCheck, Layers } from 'lucide-react';
import {
  EditorialSectionHeader,
  FolioChapterIndex,
  MediaPreviewLightbox,
  type FolioChapterItem,
} from '../design-system';

const TOUR_FIGURES: (FolioChapterItem & {
  tag: string;
  specLabel: string;
  specValue: string;
})[] = [
  {
    id: 'plr-capture',
    number: '01',
    title: 'Pupillary Light Reflex Capture',
    description:
      'Dark-adaptation guidance followed by a synchronized millisecond screen flash and sub-pixel bilateral constriction tracking at 30–60 Hz.',
    caption: 'Fig 01 — Bilateral PLR constriction waveform (onset latency 240 ms, constriction velocity 4.2 mm/s).',
    tag: 'AUTONOMIC PLR',
    specLabel: 'STIMULUS SYNC',
    specValue: '240 ms onset / ±1 frame',
  },
  {
    id: 'smooth-pursuit',
    number: '02',
    title: 'Smooth Pursuit Eye Trajectory',
    description:
      'Sinusoidal horizontal visual target synchronized against iris centroid velocity to separate smooth tracking from compensatory catch-up saccades.',
    caption: 'Fig 02 — Gaze vs. target phase alignment (0.89× velocity gain, 2 micro-saccadic events).',
    tag: 'OCULAR MOTOR',
    specLabel: 'PURSUIT GAIN',
    specValue: '0.89× target / eye velocity',
  },
  {
    id: 'personal-delta',
    number: '03',
    title: 'Within-Subject Longitudinal Delta',
    description:
      'Compares every follow-up session against the participant’s own Day-0 personal calibration baseline rather than heterogeneous population norms.',
    caption: 'Fig 03 — Multi-visit latency & amplitude drift envelope anchored to personal Day-0 baseline.',
    tag: 'LONGITUDINAL',
    specLabel: 'BASELINE ANCHOR',
    specValue: 'Personal Day-0 z-deviation',
  },
  {
    id: 'quality-gate',
    number: '04',
    title: 'Real-Time Optical Quality Gate',
    description:
      'Validates ambient luminance, inter-frame timing jitter, and head pose alignment before signal extraction; downgrades cleanly to low-bandwidth Lite Mode.',
    caption: 'Fig 04 — Pre-capture environmental audit verifying iris pixel density, lux floor, and head stability.',
    tag: 'SIGNAL INTEGRITY',
    specLabel: 'CAPTURE FLOOR',
    specValue: '≥120 px iris / ≥24 fps',
  },
];

const StageVisual: React.FC<{ activeId: string; expanded?: boolean }> = ({ activeId, expanded = false }) => {
  const active = TOUR_FIGURES.find((f) => f.id === activeId) || TOUR_FIGURES[0];

  return (
    <div className={`w-full bg-[#0E1C1B] text-[#F2F4EF] font-mono ${expanded ? 'p-8' : 'p-5 sm:p-6'} space-y-5`}>
      {/* Instrument Plate Header */}
      <div className="flex items-center justify-between pb-3 border-b border-[#243D3B] text-[10px] uppercase tracking-[0.14em]">
        <span className="text-[#5EEAD4] flex items-center gap-2">
          <span className="w-1.5 h-1.5 bg-[#5EEAD4] rounded-[1px]" />
          PLATE {active.number} / {active.tag}
        </span>
        <span className="text-[#9FB3AF]">{active.specValue}</span>
      </div>

      {/* Bespoke Clinical Figure SVG per Chapter */}
      <div className={`relative w-full ${expanded ? 'h-72' : 'h-56 sm:h-64'} bg-[#132826] border border-[#243D3B] rounded-[2px] overflow-hidden flex items-center justify-center p-4`}>
        {active.id === 'plr-capture' && (
          <svg viewBox="0 0 420 180" className="w-full h-full" aria-label="Pupillary light reflex constriction waveform diagram">
            <line x1="28" y1="20" x2="28" y2="150" stroke="#243D3B" strokeWidth="1" />
            <line x1="28" y1="150" x2="395" y2="150" stroke="#243D3B" strokeWidth="1" />
            <rect x="92" y="20" width="18" height="130" fill="rgba(245,158,11,0.16)" />
            <line x1="92" y1="20" x2="92" y2="150" stroke="#F59E0B" strokeDasharray="3 3" strokeWidth="1" />
            <path
              d="M 28 48 L 112 48 C 126 48, 134 124, 152 126 C 176 128, 224 72, 290 54 L 395 50"
              fill="none"
              stroke="#5EEAD4"
              strokeWidth="2.5"
            />
            <path
              d="M 28 52 L 112 52 C 128 52, 138 128, 155 129 C 180 130, 228 76, 290 58 L 395 53"
              fill="none"
              stroke="#9FB3AF"
              strokeWidth="1.2"
              strokeDasharray="4 3"
            />
            <text x="95" y="34" fill="#F59E0B" fontSize="9" fontFamily="JetBrains Mono, monospace">FLASH STIMULUS</text>
            <text x="158" y="138" fill="#5EEAD4" fontSize="9" fontFamily="JetBrains Mono, monospace">MIN APERTURE 2.7 MM</text>
            <text x="32" y="40" fill="#9FB3AF" fontSize="9" fontFamily="JetBrains Mono, monospace">BASELINE 4.9 MM</text>
          </svg>
        )}

        {active.id === 'smooth-pursuit' && (
          <svg viewBox="0 0 420 180" className="w-full h-full" aria-label="Smooth pursuit sinusoidal trajectory comparison">
            <line x1="28" y1="90" x2="395" y2="90" stroke="#243D3B" strokeDasharray="3 3" strokeWidth="1" />
            <line x1="28" y1="20" x2="28" y2="155" stroke="#243D3B" strokeWidth="1" />
            <path
              d="M 28 90 C 75 28, 115 28, 162 90 C 209 152, 249 152, 296 90 C 335 38, 368 42, 395 78"
              fill="none"
              stroke="rgba(242,244,239,0.45)"
              strokeWidth="1.5"
              strokeDasharray="4 3"
            />
            <path
              d="M 28 90 C 78 36, 118 36, 165 92 L 172 84 C 214 142, 254 146, 298 92 L 306 83 C 340 46, 370 50, 395 82"
              fill="none"
              stroke="#5EEAD4"
              strokeWidth="2.4"
            />
            <circle cx="168" cy="88" r="4" fill="#A6362F" />
            <circle cx="302" cy="87" r="4" fill="#A6362F" />
            <text x="148" y="72" fill="#FCA5A5" fontSize="9" fontFamily="JetBrains Mono, monospace">SACCADE STEP</text>
            <text x="275" y="162" fill="#9FB3AF" fontSize="9" fontFamily="JetBrains Mono, monospace">GAIN 0.89x · PHASE -28 ms</text>
          </svg>
        )}

        {active.id === 'personal-delta' && (
          <svg viewBox="0 0 420 180" className="w-full h-full" aria-label="Within-subject longitudinal delta corridor">
            <rect x="35" y="58" width="355" height="44" fill="rgba(94,234,212,0.08)" stroke="#243D3B" />
            <line x1="35" y1="80" x2="390" y2="80" stroke="#5EEAD4" strokeDasharray="3 3" strokeWidth="1" />
            <polyline
              points="45,82 115,79 185,84 255,77 325,74 380,68"
              fill="none"
              stroke="#5EEAD4"
              strokeWidth="2.5"
            />
            {[
              [45, 82, 'D0'],
              [115, 79, 'D14'],
              [185, 84, 'D30'],
              [255, 77, 'D45'],
              [325, 74, 'D60'],
              [380, 68, 'D90'],
            ].map(([cx, cy, label]) => (
              <g key={String(label)}>
                <rect x={Number(cx) - 3} y={Number(cy) - 3} width="6" height="6" fill="#F2F4EF" />
                <text x={Number(cx) - 8} y="135" fill="#9FB3AF" fontSize="9" fontFamily="JetBrains Mono, monospace">{label}</text>
              </g>
            ))}
            <text x="42" y="46" fill="#5EEAD4" fontSize="9" fontFamily="JetBrains Mono, monospace">PERSONAL ±1.0 SD CORRIDOR</text>
          </svg>
        )}

        {active.id === 'quality-gate' && (
          <div className="w-full grid grid-cols-2 gap-3 text-[11px]">
            <div className="p-3 bg-[#0E1C1B] border border-[#243D3B] rounded-[2px] space-y-1">
              <div className="flex items-center justify-between text-[#9FB3AF]">
                <span>ILLUMINATION</span>
                <Eye className="w-3.5 h-3.5 text-[#5EEAD4]" />
              </div>
              <div className="text-base font-semibold text-[#F2F4EF]">182 lux</div>
              <div className="text-[10px] text-[#5EEAD4]">PASS · MESOPIC BAND</div>
            </div>
            <div className="p-3 bg-[#0E1C1B] border border-[#243D3B] rounded-[2px] space-y-1">
              <div className="flex items-center justify-between text-[#9FB3AF]">
                <span>IRIS DIAMETER</span>
                <Layers className="w-3.5 h-3.5 text-[#5EEAD4]" />
              </div>
              <div className="text-base font-semibold text-[#F2F4EF]">148 px</div>
              <div className="text-[10px] text-[#5EEAD4]">PASS · 0.079 mm/px</div>
            </div>
            <div className="p-3 bg-[#0E1C1B] border border-[#243D3B] rounded-[2px] space-y-1">
              <div className="flex items-center justify-between text-[#9FB3AF]">
                <span>CADENCE</span>
                <Activity className="w-3.5 h-3.5 text-[#5EEAD4]" />
              </div>
              <div className="text-base font-semibold text-[#F2F4EF]">30.2 fps</div>
              <div className="text-[10px] text-[#5EEAD4]">PASS · LOW JITTER</div>
            </div>
            <div className="p-3 bg-[#0E1C1B] border border-[#243D3B] rounded-[2px] space-y-1">
              <div className="flex items-center justify-between text-[#9FB3AF]">
                <span>RAW VIDEO</span>
                <ShieldCheck className="w-3.5 h-3.5 text-[#5EEAD4]" />
              </div>
              <div className="text-base font-semibold text-[#F2F4EF]">0 Bytes</div>
              <div className="text-[10px] text-[#5EEAD4]">EPHEMERAL PURGE</div>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Metric Strip */}
      <div className="flex items-center justify-between text-[10px] text-[#9FB3AF] uppercase tracking-[0.12em]">
        <span>{active.specLabel}</span>
        <span className="text-[#F2F4EF]">SYNTHETIC REFERENCE TRACE</span>
      </div>
    </div>
  );
};

export const OcuTrackTourSection: React.FC = () => {
  const [activeId, setActiveId] = useState<string>(TOUR_FIGURES[0].id);
  const [inspectOpen, setInspectOpen] = useState<boolean>(false);

  const activeItem = TOUR_FIGURES.find((item) => item.id === activeId) || TOUR_FIGURES[0];

  return (
    <section
      id="tour-folios"
      className="py-16 sm:py-24 px-5 sm:px-8 lg:px-12 bg-[#FFFFFF] border-b border-[#E2E3E0] text-[#18191B]"
    >
      <div className="max-w-[1380px] mx-auto space-y-12">
        <EditorialSectionHeader
          chapterNumber="01"
          eyebrow="SYSTEM WALKTHROUGH / FOUR FOLIOS"
          title="Inside the screening"
          italicTitle="instrument."
          subtitle="Select any chapter below to inspect how consumer optical frames become calibrated autonomic and ocular motor telemetry."
        />

        <FolioChapterIndex
          heading="Protocol Modules"
          intro="Four sequential clinical stages transform uncalibrated webcam video into de-identified, reproducible timeseries."
          items={TOUR_FIGURES}
          activeId={activeId}
          onSelect={setActiveId}
          stageContent={<StageVisual activeId={activeId} />}
          stageCaption={activeItem.caption}
          onInspectStage={() => setInspectOpen(true)}
          inspectLabel="Inspect Plate"
        />
      </div>

      <MediaPreviewLightbox
        isOpen={inspectOpen}
        onClose={() => setInspectOpen(false)}
        title={`${activeItem.number} / ${activeItem.title}`}
        subtitle={activeItem.caption}
      >
        <StageVisual activeId={activeId} expanded />
      </MediaPreviewLightbox>
    </section>
  );
};

export default OcuTrackTourSection;
