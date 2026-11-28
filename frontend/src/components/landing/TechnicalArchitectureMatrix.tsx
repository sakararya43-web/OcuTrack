import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Layers, Code2, CheckCircle2, Copy, Check } from 'lucide-react';
import { soundFx } from '../../lib/soundFx';
import { useTranslation } from '../../i18n';
import { EditorialSectionHeader, EditorialAccordion } from '../design-system';

const CODE_SNIPPETS: Record<string, string> = {
  frontend: `// Client-Side Rural-Clinic Adaptive Quality Gate
const validateRecording = (frames: VideoFrame[], width: number, height: number) => {
  const fps = frames.length / (durationMs / 1000);
  if (fps < 8.0) throw new QualityError("FPS_BELOW_RURAL_FLOOR");
  if (Math.min(width, height) < 240) throw new QualityError("RESOLUTION_BELOW_QVGA");
  return { status: "QUALIFIED_FOR_PIPELINE", fps, adaptiveUpscale: width < 640 };
};`,
  cv: `// 11.7 mm Anthropometric Ruler Normalization
const IRIS_DIAMETER_MM = 11.70;
const calculateScale = (irisPoints: Point3D[]) => {
  const pixelDiameter = euclideanDistance(irisPoints[468], irisPoints[473]);
  const mmPerPixel = IRIS_DIAMETER_MM / pixelDiameter;
  return { mmPerPixel, irisDiameterPx: pixelDiameter };
};`,
  backend: `// Longitudinal Intra-Patient Baseline Comparator
def compute_longitudinal_delta(current_session, baseline_session):
    delta_latency = current_session.latency_ms - baseline_session.latency_ms
    delta_gain = current_session.pursuit_gain - baseline_session.pursuit_gain
    is_deviated = (delta_latency > 15.0) or (delta_gain < -0.08)
    return LongitudinalResult(delta_latency=delta_latency, alert=is_deviated)`,
  privacy: `// Burn-After-Reading Video File Destruction
async def process_and_destroy_video(temp_video_path: Path):
    try:
        landmarks = extract_mediapipe_landmarks(temp_video_path)
        biometrics = calculate_kinematics(landmarks)
        return biometrics
    finally:
        if temp_video_path.exists():
            temp_video_path.unlink() # Permanent unrecoverable deletion`,
};

const CLINICAL_FAQ_ITEMS = [
  {
    id: 'faq-diagnostic',
    tag: 'GOVERNANCE',
    question: 'Is OcuTrack a cleared diagnostic medical device?',
    answer:
      'No. OcuTrack is an investigational screening and research telemetry platform. It produces standardized physical eye-movement measurements and within-subject baseline comparisons that support clinician review, never standalone clinical diagnosis.',
  },
  {
    id: 'faq-camera',
    tag: 'HARDWARE',
    question: 'Why does the system work with standard laptop and clinic webcams?',
    answer:
      'Every capture frame normalizes pupil pixel diameter against the human white-to-white corneal iris constant (11.70 mm average), compensating for camera distance variations, while the pre-capture gate validates minimum cadence and luminance.',
  },
  {
    id: 'faq-privacy',
    tag: 'PRIVACY',
    question: 'Are participant facial videos retained on the server?',
    answer:
      'No. Uploaded video buffers are processed ephemerally in isolated scratch memory to extract anonymized periocular kinematics and purged immediately once scalar and waveform telemetry are recorded.',
  },
  {
    id: 'faq-offline',
    tag: 'FIELD USE',
    question: 'What happens in low-bandwidth or rural community health centers?',
    answer:
      'When client-side hardware fails to reach high-definition thresholds, the capture gate downgrades cleanly to Low-Bandwidth Lite Mode (QVGA >= 8 fps floor) or local pre-recorded evaluator datasets.',
  },
];

export const TechnicalArchitectureMatrix: React.FC = () => {
  const { t, dict } = useTranslation();
  const [activeLayerId, setActiveLayerId] = useState<string>('frontend');
  const [copied, setCopied] = useState<boolean>(false);

  const layers = dict.techArch.layers.map((layer) => ({
    ...layer,
    codeSnippet: CODE_SNIPPETS[layer.id] || '',
  }));

  const current = layers.find((l) => l.id === activeLayerId) || layers[0];

  const handleCopyCode = () => {
    navigator.clipboard.writeText(current.codeSnippet);
    soundFx.playClick();
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <section id="technical-architecture" className="py-20 sm:py-24 px-5 sm:px-8 lg:px-12 bg-[#F9F9F7] border-b border-[#E2E3E0]">
      <div className="max-w-[1380px] mx-auto space-y-16">
        <EditorialSectionHeader
          chapterNumber="05"
          eyebrow={t('techArch.eyebrow')}
          title={t('techArch.headingMain')}
          italicTitle={t('techArch.headingItalic')}
          subtitle={t('techArch.subtitle')}
          rightSlot={
            <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-[2px] text-[10px] font-mono uppercase tracking-[0.1em] bg-[#FFFFFF] text-[#18191B] border border-[#C8CAC4]">
              <Layers className="w-3.5 h-3.5 text-[#0F766E]" />
              {t('techArch.tiersBadge')}
            </span>
          }
        />

        {/* Architecture Layer Tabs (4-Col Hairline Ledger) */}
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border border-[#C8CAC4] divide-y sm:divide-y-0 sm:divide-x divide-[#C8CAC4] bg-[#FFFFFF] rounded-[2px]">
            {layers.map((l) => {
              const isActive = l.id === activeLayerId;
              return (
                <button
                  key={l.id}
                  type="button"
                  onClick={() => {
                    setActiveLayerId(l.id);
                    soundFx.playClick();
                  }}
                  className={`text-left p-5 transition-colors relative ${
                    isActive ? 'bg-[#F4F3EF]' : 'bg-[#FFFFFF] hover:bg-[#F9F9F7]'
                  }`}
                >
                  {isActive && <span className="absolute top-0 left-0 right-0 h-[3px] bg-[#132826]" />}
                  <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#7A7E85] block mb-1.5">
                    {t('techArch.tierPrefix', { num: l.number })}
                  </span>
                  <span className="font-serif text-lg font-normal text-[#18191B] block leading-snug">
                    {l.name.split('&')[0]}
                  </span>
                  <span className="font-mono text-[10px] text-[#0F766E] block mt-2">
                    {l.tech.split('·')[0]}
                  </span>
                </button>
              );
            })}
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={current.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.18 }}
              className="panel-folio p-6 sm:p-8"
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
                <div className="lg:col-span-7 space-y-5">
                  <div className="space-y-2">
                    <span className="folio-eyebrow">{current.lead}</span>
                    <h3 className="font-serif text-2xl sm:text-3xl text-[#18191B] font-normal">
                      {current.name}
                    </h3>
                    <span className="inline-block px-2.5 py-1 rounded-[2px] bg-[#F4F3EF] border border-[#E2E3E0] font-mono text-[11px] text-[#0F766E]">
                      {current.tech}
                    </span>
                  </div>

                  <p className="font-sans text-sm text-[#52555A] leading-relaxed">
                    {current.summary}
                  </p>

                  <div className="space-y-2.5 pt-2 border-t border-[#E2E3E0]">
                    <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#18191B] font-semibold block">
                      {t('techArch.coreCapabilities')}
                    </span>
                    <div className="space-y-2">
                      {current.keyInnovations.map((item, idx) => (
                        <div key={idx} className="flex items-start gap-2.5 font-sans text-xs text-[#52555A]">
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#0F766E] shrink-0 mt-0.5" />
                          <span>{item}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-5 space-y-2.5">
                  <div className="flex items-center justify-between font-mono text-xs text-[#7A7E85]">
                    <span className="flex items-center gap-1.5 text-[11px] uppercase tracking-wider">
                      <Code2 className="w-3.5 h-3.5 text-[#0F766E]" />
                      {t('techArch.prodLogic')}
                    </span>
                    <button
                      type="button"
                      onClick={handleCopyCode}
                      className="flex items-center gap-1 text-[11px] text-[#52555A] hover:text-[#18191B] transition-colors px-2 py-1 border border-[#E2E3E0] bg-[#F9F9F7] rounded-[2px]"
                      title={t('techArch.copyTitle')}
                    >
                      {copied ? (
                        <>
                          <Check className="w-3 h-3 text-[#0F766E]" />
                          <span className="text-[#0F766E]">{t('techArch.copied')}</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3" />
                          <span>{t('techArch.copy')}</span>
                        </>
                      )}
                    </button>
                  </div>

                  <div className="p-4 rounded-[2px] bg-[#0E1C1B] border border-[#243D3B] overflow-x-auto">
                    <pre className="font-mono text-xs text-[#5EEAD4] leading-relaxed">
                      <code>{current.codeSnippet}</code>
                    </pre>
                  </div>

                  <p className="font-mono text-[10px] uppercase tracking-wider text-[#7A7E85] text-right">
                    {t('techArch.synthesizedNote')}
                  </p>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* GoShuin-Inspired Protocol FAQ Accordion Spread */}
        <div className="pt-8 border-t border-[#E2E3E0] grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-start">
          <div className="lg:col-span-4 space-y-3">
            <span className="folio-eyebrow">PROTOCOL QUESTIONS</span>
            <h3 className="font-serif text-3xl text-[#18191B] font-normal leading-tight">
              Governance, calibration &amp; <span className="italic text-[#52555A]">field constraints.</span>
            </h3>
            <p className="font-sans text-xs sm:text-sm text-[#52555A] leading-relaxed">
              Essential clarifications regarding investigational scope, hardware compatibility, and ephemeral video retention.
            </p>
          </div>
          <div className="lg:col-span-8">
            <EditorialAccordion items={CLINICAL_FAQ_ITEMS} defaultOpenId="faq-diagnostic" />
          </div>
        </div>
      </div>
    </section>
  );
};

export default TechnicalArchitectureMatrix;
