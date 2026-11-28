import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { soundFx } from '../../lib/soundFx';
import { useTranslation } from '../../i18n';
import { EditorialSectionHeader } from '../design-system';

const PROTOCOL_HREFS: Record<string, string> = {
  'pupil-reflex': '/assessments/new',
  'smooth-pursuit': '/assessments/new',
  'longitudinal-drift': '/console',
  'causal-tcn': '/about#tcn-model',
};

export const HelloMondayProtocols: React.FC = () => {
  const { t, dict } = useTranslation();
  const [activeCard, setActiveCard] = useState<string>('pupil-reflex');

  const protocols = dict.protocolsSection.items.map((item) => ({
    ...item,
    href: PROTOCOL_HREFS[item.id] || '/assessments/new',
  }));

  const current = protocols.find((p) => p.id === activeCard) || protocols[0];

  return (
    <section
      id="protocols-catalog"
      className="py-20 sm:py-28 px-5 sm:px-8 lg:px-12 border-b border-[#243D3B] bg-[#132826] text-[#F2F4EF]"
    >
      <div className="max-w-[1380px] mx-auto space-y-12">
        <EditorialSectionHeader
          dark
          chapterNumber="03"
          eyebrow={t('protocolsSection.eyebrow')}
          title={t('protocolsSection.headingMain')}
          italicTitle={t('protocolsSection.headingItalic')}
          subtitle={t('protocolsSection.subtitle')}
          rightSlot={
            <Link
              to="/assessments/new"
              onClick={() => soundFx.playClick()}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-[2px] bg-[#F2F4EF] text-[#132826] hover:bg-[#FFFFFF] font-mono text-[11px] font-semibold uppercase tracking-[0.12em] transition-colors"
            >
              <span>{t('protocolsSection.launchBtn')}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          }
        />

        {/* Hairline 4-Column Architectural Index Tabs */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border border-[#243D3B] divide-y sm:divide-y-0 sm:divide-x divide-[#243D3B]">
          {protocols.map((p) => {
            const isSelected = p.id === activeCard;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  setActiveCard(p.id);
                  soundFx.playClick();
                }}
                className={`p-5 text-left transition-colors font-mono relative ${
                  isSelected
                    ? 'bg-[#0E1C1B] text-[#FFFFFF]'
                    : 'bg-[#132826] text-[#9FB3AF] hover:bg-[#193331] hover:text-[#F2F4EF]'
                }`}
              >
                {isSelected && (
                  <span className="absolute top-0 left-0 right-0 h-[2px] bg-[#A6362F]" />
                )}
                <div className="flex items-center justify-between text-[11px] pb-3">
                  <span className={isSelected ? 'text-[#5EEAD4] font-semibold' : 'text-[#9FB3AF]'}>
                    {p.number}
                  </span>
                  <span className="text-[9px] uppercase tracking-wider px-2 py-0.5 rounded-[2px] border border-[#243D3B] bg-[#132826] text-[#F2F4EF]/85">
                    {p.badge}
                  </span>
                </div>
                <div className="font-serif text-xl font-normal text-[#F2F4EF] leading-snug">
                  {p.title}
                </div>
                <div className="text-[11px] text-[#9FB3AF] truncate pt-2">
                  {p.primaryBiomarker}
                </div>
              </button>
            );
          })}
        </div>

        {/* Selected Protocol Deep Dive Folio */}
        <AnimatePresence mode="wait">
          <motion.div
            key={current.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="border border-[#243D3B] bg-[#0E1C1B] rounded-[2px] p-6 sm:p-10 space-y-8"
          >
            {/* Header Row */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 border-b border-[#243D3B] pb-6">
              <div className="space-y-2">
                <span className="font-mono text-[11px] font-semibold text-[#5EEAD4] uppercase tracking-[0.14em] block">
                  {current.tag}
                </span>
                <h3 className="font-serif text-3xl sm:text-4xl text-[#FFFFFF] font-normal">
                  {current.title}
                </h3>
                <p className="font-sans text-sm sm:text-base text-[#C9D6D3] max-w-2xl">
                  {current.headline}
                </p>
              </div>

              <Link
                to={current.href}
                onClick={() => soundFx.playClick()}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-[2px] border border-[#243D3B] bg-[#132826] hover:border-[#5EEAD4] text-[#F2F4EF] font-mono text-[11px] uppercase tracking-[0.1em] transition-colors self-start md:self-end"
              >
                <span>{t('protocolsSection.specBtn')}</span>
                <ArrowUpRight className="w-3.5 h-3.5 text-[#5EEAD4]" />
              </Link>
            </div>

            {/* Two-Column Specification & Neuro-Anatomical Pathway */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-6 space-y-6">
                <p className="font-sans text-sm sm:text-[15px] text-[#C9D6D3] leading-[1.7]">
                  {current.description}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 border border-[#243D3B] divide-y sm:divide-y-0 sm:divide-x divide-[#243D3B] bg-[#132826] font-mono text-xs">
                  <div className="p-4 space-y-1.5">
                    <span className="text-[10px] text-[#9FB3AF] uppercase tracking-[0.12em] block">
                      {t('protocolsSection.primaryEndpoint')}
                    </span>
                    <span className="font-semibold text-[#FFFFFF] block text-sm">
                      {current.primaryBiomarker}
                    </span>
                  </div>

                  <div className="p-4 space-y-1.5">
                    <span className="text-[10px] text-[#9FB3AF] uppercase tracking-[0.12em] block">
                      {t('protocolsSection.referenceBand')}
                    </span>
                    <span className="font-semibold text-[#5EEAD4] block text-sm">
                      {current.healthyRange}
                    </span>
                  </div>
                </div>
              </div>

              {/* Right Column: Calibrated Signal Pathway Chain */}
              <div className="lg:col-span-6 space-y-3">
                <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#9FB3AF] block font-semibold">
                  {t('protocolsSection.pathwayHeader')}
                </span>

                <div className="border border-[#243D3B] bg-[#132826] rounded-[2px] divide-y divide-[#243D3B] font-mono text-xs">
                  {current.pathway.map((node, i) => (
                    <div key={i} className="px-4 py-3 flex items-center gap-3">
                      <span className="w-6 h-6 rounded-[2px] bg-[#0E1C1B] border border-[#243D3B] flex items-center justify-center text-[10px] text-[#5EEAD4] shrink-0 font-semibold">
                        0{i + 1}
                      </span>
                      <span className="flex-1 text-[#F2F4EF] text-xs">{node}</span>
                      <span className="text-[9px] uppercase tracking-wider text-[#9FB3AF]">
                        {i === 0
                          ? t('protocolsSection.stimulusIn')
                          : i === current.pathway.length - 1
                            ? t('protocolsSection.motorOut')
                            : t('protocolsSection.relay')}
                      </span>
                    </div>
                  ))}

                  <div className="px-4 py-2.5 bg-[#0E1C1B] flex items-center justify-between text-[10px] text-[#9FB3AF]">
                    <span className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-[1px] bg-[#5EEAD4]" />
                      {t('protocolsSection.synapticIntegrity')}
                    </span>
                    <span className="text-[#F2F4EF]/75">{t('protocolsSection.subMsTiming')}</span>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
};

export default HelloMondayProtocols;
