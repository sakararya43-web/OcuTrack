import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  CheckCircle2,
  AlertTriangle,
  Flame,
  WifiOff,
  Zap,
  DollarSign,
  ShieldCheck,
} from 'lucide-react';
import { soundFx } from '../../lib/soundFx';
import { useTranslation } from '../../i18n';
import { EditorialSectionHeader, ProcessStepsBand } from '../design-system';

interface StoryChapter {
  id: string;
  number: string;
  eyebrow: string;
  tabTitle: string;
  title: string;
  subtitle: string;
}

export const JudgeStoryScroll: React.FC = () => {
  const { t, dict } = useTranslation();
  const [activeChapter, setActiveChapter] = useState<number>(0);
  const chapterRefs = useRef<(HTMLDivElement | null)[]>([]);

  // Act 1 State (Cost & Access)
  const [costScenario, setCostScenario] = useState<'traditional' | 'ocutrack'>('ocutrack');
  const [clinicsCount, setClinicsCount] = useState<number>(10);

  // Act 2 State (Active Protocol Demo)
  const [demoProtocol, setDemoProtocol] = useState<'pupil' | 'pursuit'>('pupil');
  const [isSimulating, setIsSimulating] = useState<boolean>(false);
  const [flashPhase, setFlashPhase] = useState<'idle' | 'flashing' | 'constricting' | 'recovered'>('idle');
  const [pursuitPos, setPursuitPos] = useState({ target: 50, eye: 50, saccade: false });

  // Act 3 State (11.7mm Distance Invariance)
  const [patientDistanceCm, setPatientDistanceCm] = useState<number>(45);

  // Act 4 State (Population vs Longitudinal)
  const [comparatorMode, setComparatorMode] = useState<'population' | 'longitudinal'>('longitudinal');

  // Act 5 State (Burn After Reading Simulation)
  const [purgeStatus, setPurgeStatus] = useState<'retained' | 'purging' | 'destroyed'>('destroyed');

  const chapterIds = ['chapter-cost', 'chapter-protocol', 'chapter-math', 'chapter-delta', 'chapter-ethics'];
  const chapters: StoryChapter[] = dict.story.chapters.map((ch, idx) => ({
    ...ch,
    id: chapterIds[idx] || `chapter-${idx}`,
  }));

  useEffect(() => {
    let animId: number;
    let timeVal = 0;
    const loop = () => {
      timeVal += 0.035;
      const target = 50 + 35 * Math.sin(timeVal);
      const lagT = timeVal - 0.22;
      let eye = 50 + 35 * Math.sin(lagT);
      const isSaccade = Math.abs(target - eye) > 12;
      if (isSaccade) {
        eye += (target - eye) * 0.45;
      }

      setPursuitPos({ target, eye, saccade: isSaccade });
      animId = requestAnimationFrame(loop);
    };

    if (demoProtocol === 'pursuit') {
      animId = requestAnimationFrame(loop);
    }
    return () => cancelAnimationFrame(animId);
  }, [demoProtocol]);

  useEffect(() => {
    const handleScroll = () => {
      const scrollPos = window.scrollY + window.innerHeight * 0.35;
      chapterRefs.current.forEach((el, index) => {
        if (!el) return;
        const top = el.offsetTop;
        const height = el.offsetHeight;
        if (scrollPos >= top && scrollPos < top + height) {
          setActiveChapter(index);
        }
      });
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToChapter = (index: number) => {
    soundFx.playClick();
    const el = chapterRefs.current[index];
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const irisPixelCount = Math.round(180 * (45 / patientDistanceCm));
  const calculatedMillimeters = ((11.7 / irisPixelCount) * irisPixelCount).toFixed(2);
  const mmPerPixel = (11.7 / irisPixelCount).toFixed(3);

  const handleTriggerFlashSim = () => {
    soundFx.playFlash();
    setIsSimulating(true);
    setFlashPhase('flashing');

    setTimeout(() => {
      setFlashPhase('constricting');
    }, 240);

    setTimeout(() => {
      setFlashPhase('recovered');
      setIsSimulating(false);
      soundFx.playSuccess();
    }, 1200);
  };

  const handlePurgeSimulation = () => {
    soundFx.playFlash();
    setPurgeStatus('purging');
    setTimeout(() => {
      setPurgeStatus('destroyed');
      soundFx.playSuccess();
    }, 1100);
  };

  return (
    <section id="story-chronicle" className="relative bg-[#F9F9F7] text-[#18191B] border-b border-[#E2E3E0] py-20 lg:py-28">
      <div className="max-w-[1380px] mx-auto px-5 sm:px-8 lg:px-12 space-y-14">

        {/* Section Master Header */}
        <EditorialSectionHeader
          chapterNumber="02"
          eyebrow={t('story.badge')}
          title={t('story.headingMain')}
          italicTitle={t('story.headingItalic')}
          subtitle={t('story.subtitle')}
        />

        {/* GoShuin-Inspired 3-Step Horizontal Timeline Band */}
        <ProcessStepsBand
          steps={[
            {
              number: '01',
              title: 'Prepare & Calibrate',
              description: 'Verify mesopic room lighting, camera cadence, and 11.7 mm corneal reference scale before recording.',
            },
            {
              number: '02',
              title: 'Capture Involuntary Reflex',
              description: 'Record 15–30 seconds of binocular PLR flash response and horizontal smooth pursuit trajectories.',
            },
            {
              number: '03',
              title: 'Compare Longitudinal Delta',
              description: 'Track within-subject latency and pursuit gain deviations against Day-0 personal baselines.',
            },
          ]}
        />

        {/* Sticky Chapter Spine Index */}
        <div className="sticky top-[68px] z-30 bg-[#F9F9F7]/95 backdrop-blur-sm py-3 border-y border-[#E2E3E0] -mx-5 px-5 sm:-mx-8 sm:px-8 lg:-mx-12 lg:px-12">
          <div className="max-w-[1380px] mx-auto flex items-center justify-between gap-4 overflow-x-auto no-scrollbar">
            <div className="flex items-center border border-[#C8CAC4] rounded-[2px] divide-x divide-[#C8CAC4] bg-[#FFFFFF]">
              {chapters.map((ch, idx) => {
                const isActive = activeChapter === idx;
                return (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => scrollToChapter(idx)}
                    className={`relative px-3.5 py-1.5 text-[11px] font-mono uppercase tracking-[0.08em] transition-colors flex items-center gap-2 whitespace-nowrap ${
                      isActive
                        ? 'bg-[#18191B] text-[#FFFFFF] font-semibold'
                        : 'text-[#52555A] hover:text-[#18191B] hover:bg-[#F4F3EF]'
                    }`}
                  >
                    <span className={isActive ? 'text-[#5EEAD4]' : 'text-[#A6362F]'}>{ch.number}</span>
                    <span className="hidden sm:inline">{ch.tabTitle}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <span className="font-mono text-[11px] uppercase tracking-[0.1em] text-[#7A7E85] hidden md:inline">
                {t('story.actOf', { current: activeChapter + 1, total: chapters.length })}
              </span>
              <div className="w-20 h-1 bg-[#E2E3E0] rounded-[1px] overflow-hidden hidden sm:block">
                <div
                  className="h-full bg-[#A6362F] transition-all duration-300"
                  style={{ width: `${((activeChapter + 1) / chapters.length) * 100}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Five Editorial Chapters */}
        <div className="space-y-24 lg:space-y-28 pt-2">

          {/* ACT 01: Hardware Access Wall */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.45 }}
            ref={(el) => (chapterRefs.current[0] = el)}
            className="scroll-mt-36 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start"
          >
            <div className="lg:col-span-6 space-y-5">
              <span className="folio-eyebrow">
                {t('story.act1.eyebrowPrefix')} {chapters[0]?.eyebrow}
              </span>
              <h3 className="font-serif text-3xl sm:text-4xl text-[#18191B] font-normal leading-[1.12]">
                {t('story.act1.heading')}
              </h3>
              <p className="font-sans text-sm sm:text-base text-[#52555A] leading-[1.7]">
                {t('story.act1.bodyPrefix')}{' '}
                <strong className="text-[#18191B] font-semibold">{t('story.act1.bodyStrong')}</strong>{' '}
                {t('story.act1.bodySuffix')}
              </p>
              <div className="p-4 rounded-[2px] bg-[#FFFFFF] border border-[#E2E3E0] border-l-[3px] border-l-[#B45309] space-y-1.5">
                <span className="font-mono text-[11px] uppercase tracking-wider font-semibold text-[#B45309] flex items-center gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  {t('story.act1.gapTitle')}
                </span>
                <p className="font-sans text-xs text-[#52555A] leading-relaxed">
                  {t('story.act1.gapDesc')}
                </p>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="panel-folio p-5 sm:p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E2E3E0]">
                  <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#18191B] font-semibold flex items-center gap-1.5">
                    <DollarSign className="w-3.5 h-3.5 text-[#0F766E]" />
                    {t('story.act1.modelTitle')}
                  </span>
                  <div className="inline-flex border border-[#C8CAC4] rounded-[2px] divide-x divide-[#C8CAC4]">
                    <button
                      type="button"
                      onClick={() => {
                        setCostScenario('traditional');
                        soundFx.playClick();
                      }}
                      className={`px-3 py-1 text-[10px] font-mono uppercase tracking-wider transition-colors ${
                        costScenario === 'traditional'
                          ? 'bg-[#18191B] text-[#FFFFFF] font-semibold'
                          : 'bg-[#FFFFFF] text-[#52555A] hover:bg-[#F4F3EF]'
                      }`}
                    >
                      {t('story.act1.btnHospital')}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setCostScenario('ocutrack');
                        soundFx.playClick();
                      }}
                      className={`px-3 py-1 text-[10px] font-mono uppercase tracking-wider transition-colors ${
                        costScenario === 'ocutrack'
                          ? 'bg-[#132826] text-[#F2F4EF] font-semibold'
                          : 'bg-[#FFFFFF] text-[#52555A] hover:bg-[#F4F3EF]'
                      }`}
                    >
                      {t('story.act1.btnOcutrack')}
                    </button>
                  </div>
                </div>

                <AnimatePresence mode="wait">
                  {costScenario === 'traditional' ? (
                    <motion.div
                      key="traditional"
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.18 }}
                      className="space-y-4"
                    >
                      <div className="p-5 rounded-[2px] bg-[#FEF2F2] border border-[#FECACA] space-y-2">
                        <div className="flex justify-between items-baseline text-sm font-mono text-[#A6362F]">
                          <span className="font-semibold uppercase tracking-wider text-xs">{t('story.act1.hwCost')}</span>
                          <span className="text-3xl font-normal font-serif text-[#18191B]">{t('story.act1.rigCost')}</span>
                        </div>
                        <p className="font-sans text-xs text-[#7F1D1D]">
                          {t('story.act1.rigDesc')}
                        </p>
                      </div>

                      <div className="grid grid-cols-2 border border-[#E2E3E0] divide-x divide-[#E2E3E0] font-mono text-xs bg-[#F9F9F7]">
                        <div className="p-3.5 space-y-1">
                          <span className="block text-[10px] text-[#7A7E85] uppercase tracking-wider">{t('story.act1.accessibility')}</span>
                          <span className="font-semibold text-[#18191B]">{t('story.act1.rigAccess')}</span>
                        </div>
                        <div className="p-3.5 space-y-1">
                          <span className="block text-[10px] text-[#7A7E85] uppercase tracking-wider">{t('story.act1.trainingTime')}</span>
                          <span className="font-semibold text-[#18191B]">{t('story.act1.rigTraining')}</span>
                        </div>
                      </div>
                    </motion.div>
                  ) : (
                    <motion.div
                      key="ocutrack"
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.18 }}
                      className="space-y-4"
                    >
                      <div className="p-5 rounded-[2px] bg-[#F0FDF4] border border-[#BBF7D0] space-y-2">
                        <div className="flex justify-between items-baseline text-sm font-mono text-[#0F766E]">
                          <span className="font-semibold uppercase tracking-wider text-xs">{t('story.act1.hwCost')}</span>
                          <span className="text-3xl font-normal font-serif text-[#18191B]">{t('story.act1.ocutrackCost')}</span>
                        </div>
                        <p className="font-sans text-xs text-[#065F46]">
                          {t('story.act1.ocutrackDesc')}
                        </p>
                      </div>

                      <div className="grid grid-cols-2 border border-[#E2E3E0] divide-x divide-[#E2E3E0] font-mono text-xs bg-[#F9F9F7]">
                        <div className="p-3.5 space-y-1">
                          <span className="block text-[10px] text-[#7A7E85] uppercase tracking-wider">{t('story.act1.accessibility')}</span>
                          <span className="font-semibold text-[#0F766E]">{t('story.act1.ocutrackAccess')}</span>
                        </div>
                        <div className="p-3.5 space-y-1">
                          <span className="block text-[10px] text-[#7A7E85] uppercase tracking-wider">{t('story.act1.trainingTime')}</span>
                          <span className="font-semibold text-[#0F766E]">{t('story.act1.ocutrackTraining')}</span>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                <div className="p-3.5 rounded-[2px] bg-[#F4F3EF] border border-[#E2E3E0] space-y-2 font-mono text-xs">
                  <div className="flex items-center justify-between text-[#52555A]">
                    <span>
                      {t('story.act1.deployAcross')}{' '}
                      <strong className="text-[#18191B]">{clinicsCount} {t('story.act1.clinicsSuffix')}</strong>
                    </span>
                    <span className="font-semibold text-[#0F766E]">
                      {t('story.act1.savePrefix')}{(clinicsCount * 25000).toLocaleString()}
                    </span>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="50"
                    value={clinicsCount}
                    onChange={(e) => setClinicsCount(parseInt(e.target.value, 10))}
                    aria-label={t('story.act1.deployAcross')}
                    className="w-full h-1.5 bg-[#C8CAC4] rounded-[1px] appearance-none cursor-pointer accent-[#132826]"
                  />
                </div>

                <div className="text-right text-[10px] font-mono uppercase tracking-wider text-[#7A7E85]">
                  {t('story.act1.toggleHint')}
                </div>
              </div>
            </div>
          </motion.div>

          {/* ACT 02: Dual Optical Protocols */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.45 }}
            ref={(el) => (chapterRefs.current[1] = el)}
            className="scroll-mt-36 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start pt-10 border-t border-[#E2E3E0]"
          >
            <div className="lg:col-span-6 order-2 lg:order-1">
              <div className="panel-folio p-5 sm:p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E2E3E0]">
                  <div className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-[1px] bg-[#0F766E]" />
                    <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#18191B] font-semibold">
                      {t('story.act2.sandboxTitle')}
                    </span>
                  </div>
                  <div className="inline-flex border border-[#C8CAC4] rounded-[2px] divide-x divide-[#C8CAC4]">
                    <button
                      type="button"
                      onClick={() => {
                        setDemoProtocol('pupil');
                        soundFx.playClick();
                      }}
                      className={`px-3 py-1 text-[10px] font-mono uppercase tracking-wider transition-colors ${
                        demoProtocol === 'pupil'
                          ? 'bg-[#18191B] text-[#FFFFFF] font-semibold'
                          : 'bg-[#FFFFFF] text-[#52555A] hover:bg-[#F4F3EF]'
                      }`}
                    >
                      {t('story.act2.tabFlash')}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setDemoProtocol('pursuit');
                        soundFx.playClick();
                      }}
                      className={`px-3 py-1 text-[10px] font-mono uppercase tracking-wider transition-colors ${
                        demoProtocol === 'pursuit'
                          ? 'bg-[#18191B] text-[#FFFFFF] font-semibold'
                          : 'bg-[#FFFFFF] text-[#52555A] hover:bg-[#F4F3EF]'
                      }`}
                    >
                      {t('story.act2.tabPursuit')}
                    </button>
                  </div>
                </div>

                {demoProtocol === 'pupil' ? (
                  <div className="space-y-4">
                    <div className="relative aspect-[16/9] bg-[#0E1C1B] rounded-[2px] border border-[#243D3B] flex items-center justify-center overflow-hidden">
                      {flashPhase === 'flashing' && (
                        <div className="absolute inset-0 bg-[#FFFFFF] flex items-center justify-center z-20">
                          <span className="font-mono text-xs text-[#18191B] font-semibold uppercase tracking-[0.16em] px-3 py-1.5 border border-[#18191B] rounded-[2px]">
                            {t('story.act2.flashBanner')}
                          </span>
                        </div>
                      )}
                      <div className="text-center space-y-3 relative z-10 text-[#F2F4EF]">
                        <div className="relative w-24 h-24 rounded-full mx-auto border border-[#0D9488] flex items-center justify-center bg-[#132826]">
                          <motion.div
                            animate={{
                              width: flashPhase === 'constricting' ? '24px' : '56px',
                              height: flashPhase === 'constricting' ? '24px' : '56px',
                            }}
                            transition={{ duration: 0.35, ease: 'easeOut' }}
                            className="rounded-full bg-[#050908]"
                          />
                          <span className="absolute -top-2 -right-3 px-2 py-0.5 rounded-[2px] text-[10px] font-mono bg-[#18191B] text-[#5EEAD4] border border-[#243D3B]">
                            {flashPhase === 'constricting' ? '2.40 mm' : '5.20 mm'}
                          </span>
                        </div>
                        <div className="font-mono text-xs text-[#9FB3AF]">
                          {flashPhase === 'constricting' ? (
                            <span className="text-[#5EEAD4] font-semibold">{t('story.act2.latencyReadout')}</span>
                          ) : (
                            <span>{t('story.act2.baselineReadout')}</span>
                          )}
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={handleTriggerFlashSim}
                      disabled={isSimulating}
                      className="btn-editorial-primary w-full justify-center rounded-[2px]"
                    >
                      <Zap className="w-3.5 h-3.5 text-[#5EEAD4]" />
                      <span>{isSimulating ? t('story.act2.simulating') : t('story.act2.simulateBtn')}</span>
                    </button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="relative aspect-[16/9] bg-[#0E1C1B] rounded-[2px] border border-[#243D3B] flex items-center justify-center overflow-hidden p-6">
                      <div className="w-full relative h-0.5 bg-[#243D3B]">
                        <div
                          className="absolute top-1/2 -translate-y-1/2 w-3.5 h-3.5 rounded-[2px] bg-[#5EEAD4] -ml-1.5"
                          style={{ left: `${pursuitPos.target}%` }}
                        />
                        <div
                          className={`absolute top-1/2 -translate-y-1/2 w-3.5 h-3.5 rounded-[2px] border-2 -ml-1.5 transition-colors duration-100 ${
                            pursuitPos.saccade ? 'border-[#A6362F] bg-[#A6362F]/30' : 'border-[#FFFFFF]'
                          }`}
                          style={{ left: `${pursuitPos.eye}%` }}
                        />
                      </div>

                      <div className="absolute bottom-3 left-4 right-4 flex justify-between font-mono text-[10px] text-[#9FB3AF]">
                        <span>{t('story.act2.gainUnity')}</span>
                        <span className={pursuitPos.saccade ? 'text-[#FCA5A5] font-semibold' : 'text-[#5EEAD4]'}>
                          {pursuitPos.saccade ? t('story.act2.catchUpSaccade') : t('story.act2.smoothTrack')}
                        </span>
                        <span>{t('story.act2.sweepHz')}</span>
                      </div>
                    </div>

                    <div className="p-3 bg-[#F4F3EF] rounded-[2px] border border-[#E2E3E0] text-xs font-mono text-[#52555A] flex items-center justify-between">
                      <span>{t('story.act2.legend')}</span>
                      <span className="text-[#0F766E] font-semibold">{t('story.act2.continuousKinematics')}</span>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="lg:col-span-6 space-y-5 order-1 lg:order-2">
              <span className="folio-eyebrow">
                {t('story.act2.eyebrowPrefix')} {chapters[1]?.eyebrow}
              </span>
              <h3 className="font-serif text-3xl sm:text-4xl text-[#18191B] font-normal leading-[1.12]">
                {t('story.act2.heading')}
              </h3>
              <p className="font-sans text-sm sm:text-base text-[#52555A] leading-[1.7]">
                {t('story.act2.body')}
              </p>

              <div className="border border-[#E2E3E0] divide-y divide-[#E2E3E0] bg-[#FFFFFF] rounded-[2px]">
                <div className="p-4 space-y-1.5">
                  <div className="flex items-center justify-between font-mono text-xs text-[#18191B]">
                    <span className="font-semibold flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-[1px] bg-[#0F766E]" />
                      {t('story.act2.test1Title')}
                    </span>
                    <span className="text-[#0F766E] font-semibold uppercase text-[10px] tracking-wider">{t('story.act2.test1Tag')}</span>
                  </div>
                  <p className="font-sans text-xs text-[#52555A]">
                    {t('story.act2.test1Desc')}
                  </p>
                </div>

                <div className="p-4 space-y-1.5">
                  <div className="flex items-center justify-between font-mono text-xs text-[#18191B]">
                    <span className="font-semibold flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-[1px] bg-[#A6362F]" />
                      {t('story.act2.test2Title')}
                    </span>
                    <span className="text-[#0F766E] font-semibold uppercase text-[10px] tracking-wider">{t('story.act2.test2Tag')}</span>
                  </div>
                  <p className="font-sans text-xs text-[#52555A]">
                    {t('story.act2.test2Desc')}
                  </p>
                </div>
              </div>
            </div>
          </motion.div>

          {/* ACT 03: The 11.7 mm Universal Iris Caliper */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.45 }}
            ref={(el) => (chapterRefs.current[2] = el)}
            className="scroll-mt-36 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start pt-10 border-t border-[#E2E3E0]"
          >
            <div className="lg:col-span-6 space-y-5">
              <span className="folio-eyebrow">
                {t('story.act3.eyebrowPrefix')} {chapters[2]?.eyebrow}
              </span>
              <h3 className="font-serif text-3xl sm:text-4xl text-[#18191B] font-normal leading-[1.12]">
                {t('story.act3.heading')}
              </h3>
              <p className="font-sans text-sm sm:text-base text-[#52555A] leading-[1.7]">
                {t('story.act3.body')}
              </p>
              <div className="p-4 rounded-[2px] bg-[#FFFFFF] border border-[#E2E3E0] border-l-[3px] border-l-[#0F766E] space-y-2">
                <span className="font-mono text-[11px] uppercase tracking-wider font-semibold text-[#0F766E] flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {t('story.act3.constantTitle')}
                </span>
                <p className="font-sans text-xs text-[#52555A] leading-relaxed">
                  {t('story.act3.constantDescPrefix')}{' '}
                  <strong className="font-semibold text-[#18191B]">{t('story.act3.constantDescStrong')}</strong>{' '}
                  {t('story.act3.constantDescSuffix')}
                </p>
                <div className="p-2.5 bg-[#F4F3EF] rounded-[2px] border border-[#E2E3E0] text-[#18191B] font-mono text-[11px]">
                  {t('story.act3.scaleFormula')}
                </div>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="panel-folio p-5 sm:p-6 space-y-5">
                <div className="flex items-center justify-between pb-3 border-b border-[#E2E3E0]">
                  <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#18191B] font-semibold">
                    {t('story.act3.normalizerTitle')}
                  </span>
                  <span className="font-mono text-[10px] uppercase tracking-wider text-[#0F766E] font-semibold bg-[#F0FDF4] px-2 py-0.5 rounded-[2px] border border-[#BBF7D0]">
                    {t('story.act3.badgeAbsolute')}
                  </span>
                </div>

                <div className="relative aspect-[4/3] bg-[#0E1C1B] rounded-[2px] border border-[#243D3B] flex items-center justify-center overflow-hidden">
                  <svg className="w-full h-full max-w-xs transition-all duration-75" viewBox="0 0 280 200">
                    <line x1={140 - irisPixelCount / 2} y1="30" x2={140 - irisPixelCount / 2} y2="170" stroke="#5EEAD4" strokeWidth="1" strokeDasharray="3 3" />
                    <line x1={140 + irisPixelCount / 2} y1="30" x2={140 + irisPixelCount / 2} y2="170" stroke="#5EEAD4" strokeWidth="1" strokeDasharray="3 3" />
                    <line x1={140 - irisPixelCount / 2} y1="100" x2={140 + irisPixelCount / 2} y2="100" stroke="#5EEAD4" strokeWidth="1.5" />
                    <circle cx="140" cy="100" r={irisPixelCount / 2} fill="#132826" stroke="#5EEAD4" strokeWidth="1.5" />
                    <circle cx="140" cy="100" r={irisPixelCount * 0.22} fill="#050908" />
                    <circle cx="140" cy="100" r="2" fill="#5EEAD4" />
                  </svg>

                  <div className="absolute bottom-3 left-3 right-3 grid grid-cols-3 font-mono text-xs bg-[#132826]/95 p-2.5 rounded-[2px] border border-[#243D3B] text-[#F2F4EF]">
                    <div>
                      <span className="text-[9px] text-[#9FB3AF] block uppercase">{t('story.act3.rawPixels')}</span>
                      <span className="font-semibold text-[#5EEAD4]">{irisPixelCount} px</span>
                    </div>
                    <div className="text-center border-x border-[#243D3B]">
                      <span className="text-[9px] text-[#9FB3AF] block uppercase">{t('story.act3.scaleRatio')}</span>
                      <span className="font-semibold text-[#FFFFFF]">{mmPerPixel} mm/px</span>
                    </div>
                    <div className="text-right">
                      <span className="text-[9px] text-[#9FB3AF] block uppercase">{t('story.act3.normalizedIris')}</span>
                      <span className="font-semibold text-[#5EEAD4]">{calculatedMillimeters} mm</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-3 font-mono text-xs">
                  <div className="flex justify-between items-center text-[#52555A]">
                    <span>{t('story.act3.distanceLabel')}</span>
                    <span className="font-semibold text-[#18191B] text-sm">{patientDistanceCm} cm</span>
                  </div>

                  <div className="inline-flex border border-[#C8CAC4] rounded-[2px] divide-x divide-[#C8CAC4]">
                    {[
                      { val: 35, label: t('story.act3.presetClose') },
                      { val: 45, label: t('story.act3.presetDesk') },
                      { val: 65, label: t('story.act3.presetArms') },
                    ].map((preset) => (
                      <button
                        key={preset.val}
                        type="button"
                        onClick={() => setPatientDistanceCm(preset.val)}
                        className={`px-2.5 py-1 text-[10px] uppercase tracking-wider transition-colors ${
                          patientDistanceCm === preset.val
                            ? 'bg-[#18191B] text-[#FFFFFF] font-semibold'
                            : 'bg-[#FFFFFF] text-[#52555A] hover:bg-[#F4F3EF]'
                        }`}
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>

                  <input
                    type="range"
                    min="30"
                    max="75"
                    step="1"
                    value={patientDistanceCm}
                    onChange={(e) => setPatientDistanceCm(parseInt(e.target.value, 10))}
                    aria-label={t('story.act3.distanceLabel')}
                    className="w-full h-1.5 bg-[#C8CAC4] rounded-[1px] appearance-none cursor-pointer accent-[#132826]"
                  />
                  <p className="text-[10px] uppercase tracking-wider text-[#7A7E85] text-right">
                    {t('story.act3.sliderHint')}
                  </p>
                </div>
              </div>
            </div>
          </motion.div>

          {/* ACT 04: Personal Longitudinal Delta */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.45 }}
            ref={(el) => (chapterRefs.current[3] = el)}
            className="scroll-mt-36 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start pt-10 border-t border-[#E2E3E0]"
          >
            <div className="lg:col-span-6 order-2 lg:order-1">
              <div className="panel-folio p-5 sm:p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E2E3E0]">
                  <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#18191B] font-semibold">
                    {t('story.act4.fallacyTitle')}
                  </span>
                  <div className="inline-flex border border-[#C8CAC4] rounded-[2px] divide-x divide-[#C8CAC4]">
                    <button
                      type="button"
                      onClick={() => {
                        setComparatorMode('population');
                        soundFx.playClick();
                      }}
                      className={`px-3 py-1 text-[10px] font-mono uppercase tracking-wider transition-colors ${
                        comparatorMode === 'population'
                          ? 'bg-[#18191B] text-[#FFFFFF] font-semibold'
                          : 'bg-[#FFFFFF] text-[#52555A] hover:bg-[#F4F3EF]'
                      }`}
                    >
                      {t('story.act4.btnPopulation')}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setComparatorMode('longitudinal');
                        soundFx.playClick();
                      }}
                      className={`px-3 py-1 text-[10px] font-mono uppercase tracking-wider transition-colors ${
                        comparatorMode === 'longitudinal'
                          ? 'bg-[#132826] text-[#F2F4EF] font-semibold'
                          : 'bg-[#FFFFFF] text-[#52555A] hover:bg-[#F4F3EF]'
                      }`}
                    >
                      {t('story.act4.btnDelta')}
                    </button>
                  </div>
                </div>

                <AnimatePresence mode="wait">
                  {comparatorMode === 'population' ? (
                    <motion.div
                      key="pop"
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.18 }}
                      className="space-y-4"
                    >
                      <div className="p-4 bg-[#FEF2F2] rounded-[2px] border border-[#FECACA] space-y-2 font-mono text-xs text-[#A6362F]">
                        <span className="font-semibold uppercase tracking-wider flex items-center gap-1.5">
                          <AlertTriangle className="w-3.5 h-3.5" />
                          {t('story.act4.missedTitle')}
                        </span>
                        <p className="font-sans text-xs text-[#7F1D1D] leading-relaxed">
                          {t('story.act4.missedDesc1')} <strong>222 ms</strong>{t('story.act4.missedDesc2')} <strong>258 ms</strong> {t('story.act4.missedDesc3')}
                        </p>
                      </div>

                      <div className="border border-[#E2E3E0] divide-y divide-[#E2E3E0] bg-[#F9F9F7] font-mono text-xs">
                        <div className="p-3.5 flex justify-between text-[#52555A]">
                          <span>{t('story.act4.popBandLabel')}</span>
                          <span className="font-semibold text-[#18191B]">{t('story.act4.popBandVal')}</span>
                        </div>
                        <div className="p-3.5 flex justify-between text-[#52555A]">
                          <span>{t('story.act4.aliceVisitLabel')}</span>
                          <span className="font-semibold text-[#A6362F]">{t('story.act4.aliceVisitVal')}</span>
                        </div>
                      </div>
                    </motion.div>
                  ) : (
                    <motion.div
                      key="long"
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.18 }}
                      className="space-y-4"
                    >
                      <div className="p-4 bg-[#F0FDF4] rounded-[2px] border border-[#BBF7D0] space-y-2 font-mono text-xs text-[#0F766E]">
                        <span className="font-semibold uppercase tracking-wider flex items-center gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          {t('story.act4.detectedTitle')}
                        </span>
                        <p className="font-sans text-xs text-[#065F46] leading-relaxed">
                          {t('story.act4.detectedDesc1')}{' '}
                          <strong>{t('story.act4.detectedDescStrong')}</strong>{' '}
                          {t('story.act4.detectedDesc2')}
                        </p>
                      </div>

                      <div className="grid grid-cols-2 border border-[#E2E3E0] divide-x divide-[#E2E3E0] font-mono text-xs bg-[#F9F9F7]">
                        <div className="p-3.5">
                          <span className="text-[10px] text-[#7A7E85] block uppercase">{t('story.act4.visit1Label')}</span>
                          <span className="font-semibold text-[#18191B] text-base font-serif">222 ms</span>
                        </div>
                        <div className="p-3.5 bg-[#FFFBEB]">
                          <span className="text-[10px] text-[#B45309] block uppercase">{t('story.act4.visit2Label')}</span>
                          <span className="font-semibold text-[#B45309] text-base font-serif">{t('story.act4.visit2Val')}</span>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                <div className="text-right text-[10px] font-mono uppercase tracking-wider text-[#7A7E85]">
                  {t('story.act4.clickHint')}
                </div>
              </div>
            </div>

            <div className="lg:col-span-6 space-y-5 order-1 lg:order-2">
              <span className="folio-eyebrow">
                {t('story.act4.eyebrowPrefix')} {chapters[3]?.eyebrow}
              </span>
              <h3 className="font-serif text-3xl sm:text-4xl text-[#18191B] font-normal leading-[1.12]">
                {t('story.act4.heading')}
              </h3>
              <p className="font-sans text-sm sm:text-base text-[#52555A] leading-[1.7]">
                {t('story.act4.body')}
              </p>
              <div className="border-t border-[#E2E3E0] divide-y divide-[#E2E3E0] font-sans text-xs text-[#52555A]">
                <div className="py-3 flex items-start gap-3">
                  <span className="font-serif italic text-base text-[#A6362F] shrink-0 leading-none mt-0.5">01.</span>
                  <p>
                    <strong className="text-[#18191B]">{t('story.act4.step1Title')}</strong> {t('story.act4.step1Desc')}
                  </p>
                </div>
                <div className="py-3 flex items-start gap-3">
                  <span className="font-serif italic text-base text-[#A6362F] shrink-0 leading-none mt-0.5">02.</span>
                  <p>
                    <strong className="text-[#18191B]">{t('story.act4.step2Title')}</strong> {t('story.act4.step2Desc')}
                  </p>
                </div>
              </div>
            </div>
          </motion.div>

          {/* ACT 05: Burn After Reading & Edge Privacy */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.45 }}
            ref={(el) => (chapterRefs.current[4] = el)}
            className="scroll-mt-36 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start pt-10 border-t border-[#E2E3E0]"
          >
            <div className="lg:col-span-6 space-y-5">
              <span className="folio-eyebrow">
                {t('story.act5.eyebrowPrefix')} {chapters[4]?.eyebrow}
              </span>
              <h3 className="font-serif text-3xl sm:text-4xl text-[#18191B] font-normal leading-[1.12]">
                {t('story.act5.heading')}
              </h3>
              <p className="font-sans text-sm sm:text-base text-[#52555A] leading-[1.7]">
                {t('story.act5.body')}
              </p>

              <div className="border border-[#E2E3E0] divide-y divide-[#E2E3E0] bg-[#FFFFFF] rounded-[2px]">
                <div className="p-4 space-y-1">
                  <div className="flex items-center gap-2 text-[#18191B] font-mono text-xs font-semibold">
                    <Flame className="w-3.5 h-3.5 text-[#A6362F]" />
                    <span>{t('story.act5.burnTitle')}</span>
                  </div>
                  <p className="font-sans text-xs text-[#52555A]">
                    {t('story.act5.burnDesc')}
                  </p>
                </div>

                <div className="p-4 space-y-1">
                  <div className="flex items-center gap-2 text-[#18191B] font-mono text-xs font-semibold">
                    <WifiOff className="w-3.5 h-3.5 text-[#0F766E]" />
                    <span>{t('story.act5.offlineTitle')}</span>
                  </div>
                  <p className="font-sans text-xs text-[#52555A]">
                    {t('story.act5.offlineDesc')}
                  </p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="panel-folio p-5 sm:p-6 space-y-5">
                <div className="flex items-center justify-between pb-3 border-b border-[#E2E3E0]">
                  <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#18191B] font-semibold flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#0F766E]" />
                    {t('story.act5.lifecycleTitle')}
                  </span>
                  <span
                    className={`font-mono text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-[2px] border ${
                      purgeStatus === 'destroyed'
                        ? 'bg-[#F0FDF4] text-[#0F766E] border-[#BBF7D0]'
                        : 'bg-[#FEF2F2] text-[#A6362F] border-[#FECACA]'
                    }`}
                  >
                    {purgeStatus === 'destroyed' ? t('story.act5.disk0B') : t('story.act5.processingScratch')}
                  </span>
                </div>

                <div className="p-5 bg-[#0E1C1B] rounded-[2px] border border-[#243D3B] text-[#F2F4EF] font-mono text-xs space-y-4">
                  <div className="flex items-center justify-between text-[#9FB3AF] text-[10px] uppercase tracking-wider pb-2 border-b border-[#243D3B]">
                    <span>{t('story.act5.colStep')}</span>
                    <span>{t('story.act5.colState')}</span>
                  </div>

                  <div className="divide-y divide-[#243D3B]">
                    <div className="flex items-center justify-between py-2.5">
                      <span>{t('story.act5.step1')}</span>
                      <span className="text-[#5EEAD4]">{t('story.act5.state1')}</span>
                    </div>
                    <div className="flex items-center justify-between py-2.5">
                      <span>{t('story.act5.step2')}</span>
                      <span className="text-[#5EEAD4]">{t('story.act5.state2')}</span>
                    </div>
                    <div className="flex items-center justify-between py-2.5">
                      <span>{t('story.act5.step3')}</span>
                      <span className={purgeStatus === 'destroyed' ? 'text-[#5EEAD4] font-semibold' : 'text-[#FCA5A5]'}>
                        {purgeStatus === 'destroyed' ? t('story.act5.state3Destroyed') : t('story.act5.state3Scratch')}
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handlePurgeSimulation}
                    disabled={purgeStatus === 'purging'}
                    className="w-full py-2.5 rounded-[2px] bg-[#132826] hover:bg-[#1A3533] text-[#F2F4EF] font-semibold flex items-center justify-center gap-2 transition-colors border border-[#243D3B] uppercase tracking-wider text-[11px]"
                  >
                    <Flame className="w-3.5 h-3.5 text-[#FCA5A5]" />
                    <span>{purgeStatus === 'purging' ? t('story.act5.purgingBtn') : t('story.act5.triggerPurgeBtn')}</span>
                  </button>
                </div>

                <p className="font-mono text-[10px] uppercase tracking-wider text-[#7A7E85] text-right">
                  {t('story.act5.footerNote')}
                </p>
              </div>
            </div>
          </motion.div>

        </div>
      </div>
    </section>
  );
};

export default JudgeStoryScroll;
