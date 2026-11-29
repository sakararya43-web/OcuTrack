import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Compass, X, ChevronLeft, ChevronRight, ArrowRight } from 'lucide-react';

interface GuideStep {
  id: string;
  targetId?: string;
  label: string;
  title: string;
  description: string;
}

const GUIDE_STEPS: GuideStep[] = [
  {
    id: 'welcome',
    label: '01 / OVERVIEW',
    title: 'Welcome to OcuTrack',
    description:
      'OcuTrack turns a standard webcam into a millisecond-precision ocular reflex console. Follow this quick guide or skip anytime.',
  },
  {
    id: 'tour',
    targetId: 'tour-folios',
    label: '02 / WALKTHROUGH',
    title: '4-Plate Clinical Tour',
    description:
      'Explore how pupillary light reflex, smooth pursuit, personal delta tracking, and optical quality gates work together.',
  },
  {
    id: 'plr',
    targetId: 'pupil-chapter',
    label: '03 / AUTONOMIC PLR',
    title: 'PLR Waveform Scrubber',
    description:
      'Scrub across the flash-response timeline to inspect constriction onset latency, minimum aperture, and recovery.',
  },
  {
    id: 'pursuit',
    targetId: 'pursuit-chapter',
    label: '04 / OCULAR MOTOR',
    title: 'Smooth Pursuit Sandbox',
    description:
      'Watch how eye velocity tracks a moving target and how compensatory catch-up saccades are isolated.',
  },
  {
    id: 'delta',
    targetId: 'longitudinal-chapter',
    label: '05 / BASELINE Δ',
    title: 'Personal Baseline Comparator',
    description:
      'Compare follow-up sessions against your own Day-0 calibration rather than generic population averages.',
  },
];

export const LandingGuideBox: React.FC = () => {
  // Always open on page load so every visitor sees the guide automatically
  const [isOpen, setIsOpen] = useState<boolean>(true);
  const [stepIndex, setStepIndex] = useState<number>(0);

  const currentStep = GUIDE_STEPS[stepIndex];
  const progressPct = ((stepIndex + 1) / GUIDE_STEPS.length) * 100;

  const scrollToSection = (targetId?: string) => {
    if (!targetId) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const el = document.getElementById(targetId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleNext = () => {
    if (stepIndex < GUIDE_STEPS.length - 1) {
      const nextIdx = stepIndex + 1;
      setStepIndex(nextIdx);
      scrollToSection(GUIDE_STEPS[nextIdx].targetId);
    } else {
      setIsOpen(false);
    }
  };

  const handlePrev = () => {
    if (stepIndex > 0) {
      const prevIdx = stepIndex - 1;
      setStepIndex(prevIdx);
      scrollToSection(GUIDE_STEPS[prevIdx].targetId);
    }
  };

  const handleSkip = () => {
    setIsOpen(false);
  };

  if (!isOpen) {
    return (
      <button
        type="button"
        onClick={() => {
          setStepIndex(0);
          setIsOpen(true);
        }}
        className="fixed bottom-5 left-5 z-40 bg-[#FFFFFF] hover:bg-[#F2F4EF] border border-[#C8CAC4] border-t-[2px] border-t-[#132826] text-[#18191B] px-3 py-1.5 rounded-[2px] shadow-[0_8px_24px_rgba(24,25,27,0.14)] font-mono text-[11px] font-semibold flex items-center gap-1.5 transition-colors"
      >
        <Compass className="w-3.5 h-3.5 text-[#0F766E]" />
        <span>Guide</span>
      </button>
    );
  }

  return (
    <aside
      role="dialog"
      aria-label="OcuTrack Quick Guide"
      className="fixed bottom-5 left-5 z-50 w-[calc(100vw-2.5rem)] max-w-sm bg-[#FFFFFF] border border-[#C8CAC4] border-t-[3px] border-t-[#132826] rounded-[2px] shadow-[0_16px_40px_rgba(24,25,27,0.22)] p-4 space-y-3 text-[#18191B]"
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.12em]">
          <Compass className="w-3.5 h-3.5 text-[#0F766E]" />
          <span className="font-bold text-[#132826]">Quick Guide</span>
          <span className="px-1.5 py-0.5 bg-[#F2F4EF] border border-[#E2E3E0] text-[#52555A] rounded-[2px]">
            {stepIndex + 1} / {GUIDE_STEPS.length}
          </span>
        </div>

        <button
          type="button"
          onClick={handleSkip}
          className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-mono text-[#52555A] hover:text-[#18191B] hover:bg-[#F2F4EF] rounded-[2px] transition-colors"
          aria-label="Skip guide"
        >
          <span>Skip</span>
          <X className="w-3 h-3" />
        </button>
      </div>

      {/* Progress Bar */}
      <div className="w-full h-1 bg-[#E2E3E0] overflow-hidden rounded-[1px]">
        <div
          className="h-full bg-[#0F766E] transition-all duration-200"
          style={{ width: `${progressPct}%` }}
        />
      </div>

      {/* Step Body */}
      <div className="space-y-1">
        <div className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#0F766E] font-semibold">
          {currentStep.label}
        </div>
        <h3 className="text-sm font-bold text-[#18191B] leading-snug">
          {currentStep.title}
        </h3>
        <p className="text-xs text-[#52555A] leading-relaxed">
          {currentStep.description}
        </p>
      </div>

      {/* Footer Controls */}
      <div className="flex items-center justify-between pt-2 border-t border-[#E2E3E0]">
        <button
          type="button"
          onClick={handleSkip}
          className="text-[11px] font-mono text-[#52555A] hover:text-[#18191B] underline underline-offset-2 transition-colors"
        >
          Skip tour
        </button>

        <div className="flex items-center gap-2">
          {stepIndex > 0 && (
            <button
              type="button"
              onClick={handlePrev}
              className="px-2.5 py-1 border border-[#C8CAC4] bg-[#F9F9F7] hover:bg-[#F2F4EF] text-[#18191B] rounded-[2px] font-mono text-[11px] font-medium flex items-center gap-1 transition-colors"
            >
              <ChevronLeft className="w-3 h-3" />
              <span>Back</span>
            </button>
          )}

          {stepIndex < GUIDE_STEPS.length - 1 ? (
            <button
              type="button"
              onClick={handleNext}
              className="px-3 py-1 bg-[#132826] hover:bg-[#18191B] text-[#FFFFFF] rounded-[2px] font-mono text-[11px] font-semibold flex items-center gap-1 transition-colors"
            >
              <span>Next</span>
              <ChevronRight className="w-3 h-3" />
            </button>
          ) : (
            <div className="flex items-center gap-1.5">
              <Link
                to="/assessments/new"
                className="px-2.5 py-1 bg-[#0F766E] hover:bg-[#132826] text-[#FFFFFF] rounded-[2px] font-mono text-[11px] font-semibold flex items-center gap-1 transition-colors"
              >
                <span>Try Test</span>
                <ArrowRight className="w-3 h-3" />
              </Link>
              <button
                type="button"
                onClick={handleSkip}
                className="px-2.5 py-1 bg-[#18191B] hover:bg-[#132826] text-[#FFFFFF] rounded-[2px] font-mono text-[11px] font-semibold transition-colors"
              >
                Done
              </button>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
};
