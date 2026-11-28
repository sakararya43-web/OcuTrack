import React, { useState, useMemo, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BookOpen,
  X,
  Search,
  CheckCircle2,
  AlertTriangle,
  Plus,
  Minus,
  ShieldCheck,
  Layers,
} from 'lucide-react';
import { useHelpDrawer } from '../../context/HelpDrawerContext';
import { useTranslation } from '../../i18n';
import { CLINICAL_PROTOCOLS, TROUBLESHOOTING_ITEMS } from './protocolRegistry';

export const ProtocolHelpDrawer: React.FC = () => {
  const { isOpen, closeDrawer, activeSectionId } = useHelpDrawer();
  const { t, dict } = useTranslation();
  const location = useLocation();

  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeTab, setActiveTab] = useState<'all' | 'protocols' | 'troubleshooting'>('all');
  const [expandedSectionIds, setExpandedSectionIds] = useState<Record<string, boolean>>({});
  const [expandedTroubleIds, setExpandedTroubleIds] = useState<Record<string, boolean>>({});

  const localizedProtocols = useMemo(() => {
    const map = dict.helpRegistry.protocols as Record<
      string,
      {
        category: string;
        title: string;
        description: string;
        parameters: { label: string; value: string }[];
        checklist: string[];
        referenceStandard: string;
      }
    >;
    return CLINICAL_PROTOCOLS.map((p) => {
      const loc = map[p.id];
      return loc ? { ...p, ...loc } : p;
    });
  }, [dict]);

  const localizedTroubleshooting = useMemo(() => {
    return dict.helpRegistry.troubleshooting || TROUBLESHOOTING_ITEMS;
  }, [dict]);

  const currentRouteProtocol = useMemo(() => {
    const matched = localizedProtocols.find((p) => p.routeMatch(location.pathname));
    return matched || localizedProtocols[1];
  }, [location.pathname, localizedProtocols]);

  useEffect(() => {
    if (isOpen) {
      const targetId = activeSectionId || currentRouteProtocol.id;
      setExpandedSectionIds((prev) => ({
        ...prev,
        [targetId]: true,
      }));
    }
  }, [isOpen, activeSectionId, currentRouteProtocol.id]);

  const toggleSection = (id: string) => {
    setExpandedSectionIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const toggleTroubleshooting = (id: string) => {
    setExpandedTroubleIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const filteredProtocols = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) {
      return [...localizedProtocols].sort((a, b) => {
        if (a.id === currentRouteProtocol.id) return -1;
        if (b.id === currentRouteProtocol.id) return 1;
        return 0;
      });
    }

    return localizedProtocols.filter((p) => {
      const inTitle = p.title.toLowerCase().includes(q);
      const inDesc = p.description.toLowerCase().includes(q);
      const inCategory = p.category.toLowerCase().includes(q);
      const inParams = p.parameters.some(
        (param) => param.label.toLowerCase().includes(q) || param.value.toLowerCase().includes(q)
      );
      const inChecklist = p.checklist.some((item) => item.toLowerCase().includes(q));
      return inTitle || inDesc || inCategory || inParams || inChecklist;
    });
  }, [searchQuery, currentRouteProtocol.id, localizedProtocols]);

  const filteredTroubleshooting = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return localizedTroubleshooting;

    return localizedTroubleshooting.filter((item) => {
      const inQ = item.question.toLowerCase().includes(q);
      const inCause = item.cause.toLowerCase().includes(q);
      const inRemedy = item.remedy.some((r) => r.toLowerCase().includes(q));
      const inTags = item.tags.some((tag) => tag.toLowerCase().includes(q));
      return inQ || inCause || inRemedy || inTags;
    });
  }, [searchQuery, localizedTroubleshooting]);

  const showProtocols = activeTab === 'all' || activeTab === 'protocols';
  const showTroubleshooting = activeTab === 'all' || activeTab === 'troubleshooting';

  const totalResults =
    (showProtocols ? filteredProtocols.length : 0) +
    (showTroubleshooting ? filteredTroubleshooting.length : 0);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            key="help-drawer-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={closeDrawer}
            className="fixed inset-0 bg-[#0E1C1B]/55 backdrop-blur-[2px] z-40 print:hidden"
            aria-hidden="true"
          />

          <motion.aside
            key="help-drawer-panel"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.28, ease: [0.22, 0.68, 0.2, 1] }}
            className="fixed right-0 top-0 bottom-0 w-full sm:max-w-xl md:max-w-2xl bg-[#F9F9F7] border-l border-[#C8CAC4] shadow-folio-dialog z-50 flex flex-col font-sans print:hidden"
            role="dialog"
            aria-modal="true"
            aria-label={t('help.guideTitle')}
          >
            {/* Instrument Header */}
            <div className="p-5 sm:p-6 border-b border-white/15 bg-[#132826] text-[#F2F4EF]">
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2.5">
                    <BookOpen className="w-4 h-4 text-[#76C7BD]" aria-hidden="true" />
                    <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#9ED1C9]">
                      v0.1-CLINICAL SOP
                    </span>
                  </div>
                  <h2 className="font-serif text-xl sm:text-2xl font-normal text-white">
                    {t('help.guideTitle')}
                  </h2>
                  <p className="text-xs text-[#C6D5D2] leading-relaxed pr-6">
                    {t('help.guideSubtitle')}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="hidden sm:inline-block text-[10px] font-mono px-1.5 py-0.5 border border-white/20 text-[#C6D5D2] rounded-[2px]">
                    ESC
                  </span>
                  <button
                    type="button"
                    onClick={closeDrawer}
                    aria-label={t('help.closeDrawer')}
                    className="p-1.5 rounded-[2px] border border-white/20 text-[#C6D5D2] hover:text-white hover:bg-white/10 transition-colors"
                  >
                    <X className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-white/15 flex items-center justify-between text-[11px] font-mono text-[#C6D5D2]">
                <div className="flex items-center gap-2">
                  <span className="px-1.5 py-0.5 bg-white/10 border border-white/20 text-[#9ED1C9] uppercase text-[9.5px] rounded-[2px]">
                    {t('help.activeScreen')}
                  </span>
                  <span className="text-white font-medium truncate max-w-[260px]">
                    {currentRouteProtocol.title}
                  </span>
                </div>
                <span className="text-[#9AB2AE] text-[10px] hidden sm:inline">
                  {location.pathname}
                </span>
              </div>
            </div>

            {/* Search & Rectangular Segmented Filter */}
            <div className="p-4 border-b border-[#E2E3E0] bg-white space-y-3">
              <div className="relative">
                <Search
                  className="w-4 h-4 text-[#727780] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t('help.searchPlaceholder')}
                  className="w-full pl-9 pr-8 py-2 text-xs border border-[#C8CAC4] rounded-[2px] bg-[#F9F9F7] focus:outline-none focus:border-[#132826] text-[#18191B] placeholder:text-[#727780]"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label={t('help.clearSearch')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#727780] hover:text-[#18191B] p-0.5"
                  >
                    <X className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                )}
              </div>

              <div className="inline-flex border border-[#C8CAC4] rounded-[2px] font-mono text-[11px] divide-x divide-[#C8CAC4]">
                {(
                  [
                    ['all', t('help.filterAll')],
                    ['protocols', `${t('help.filterProtocols')} (${filteredProtocols.length})`],
                    ['troubleshooting', `${t('help.filterTroubleshooting')} (${filteredTroubleshooting.length})`],
                  ] as const
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setActiveTab(key)}
                    className={`px-3 py-1.5 transition-colors ${
                      activeTab === key
                        ? 'bg-[#132826] text-white font-medium'
                        : 'bg-white text-[#4F535A] hover:text-[#18191B]'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-8">
              {totalResults === 0 ? (
                <div className="text-center py-12 px-4 rounded-[2px] border border-[#E2E3E0] bg-white space-y-2">
                  <AlertTriangle className="w-7 h-7 text-[#727780] mx-auto" aria-hidden="true" />
                  <h4 className="font-serif text-base text-[#18191B]">{t('help.noResultsTitle')}</h4>
                  <p className="text-xs text-[#4F535A] max-w-sm mx-auto">{t('help.noResultsDesc')}</p>
                </div>
              ) : (
                <>
                  {showProtocols && filteredProtocols.length > 0 && (
                    <div className="space-y-3">
                      <div className="flex items-center justify-between text-[11px] font-mono text-[#727780] border-b border-[#C8CAC4] pb-2">
                        <span className="uppercase tracking-[0.1em] text-[#18191B] flex items-center gap-1.5 font-medium">
                          <Layers className="w-3.5 h-3.5 text-[#0F766E]" aria-hidden="true" />
                          {t('help.clinicalOperatingProtocols')}
                        </span>
                        <span>{t('help.standardSpecifications', { count: filteredProtocols.length })}</span>
                      </div>

                      <div className="border-t border-[#E2E3E0]">
                        {filteredProtocols.map((protocol) => {
                          const isCurrentRoute = protocol.id === currentRouteProtocol.id;
                          const isExpanded = !!expandedSectionIds[protocol.id];

                          return (
                            <div
                              key={protocol.id}
                              id={protocol.id}
                              className={`border-b border-[#E2E3E0] transition-colors ${
                                isExpanded ? 'bg-white px-4' : isCurrentRoute ? 'bg-[#F0FDF9]/40 px-2' : ''
                              }`}
                            >
                              <button
                                type="button"
                                onClick={() => toggleSection(protocol.id)}
                                aria-expanded={isExpanded}
                                className="w-full text-left py-4 flex items-start justify-between gap-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A6362F]"
                              >
                                <div className="space-y-1 pr-2">
                                  <div className="flex flex-wrap items-center gap-1.5">
                                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded-[2px] border border-[#E2E3E0] bg-[#F2F2EE] text-[#4F535A] uppercase">
                                      {protocol.category}
                                    </span>
                                    {isCurrentRoute && (
                                      <span className="text-[10px] font-mono px-1.5 py-0.5 rounded-[2px] bg-[#F0FDF9] border border-[#B9E4DC] text-[#0F766E] font-semibold">
                                        {t('help.activeContextBadge')}
                                      </span>
                                    )}
                                  </div>
                                  <h4
                                    className={`text-sm font-medium leading-snug ${
                                      isExpanded ? 'text-[#A6362F]' : 'text-[#18191B]'
                                    }`}
                                  >
                                    {protocol.title}
                                  </h4>
                                  <p className="text-[11px] text-[#4F535A] leading-relaxed line-clamp-2">
                                    {protocol.description}
                                  </p>
                                </div>
                                <div className="p-1 text-[#4F535A] mt-1 shrink-0">
                                  {isExpanded ? (
                                    <Minus className="w-4 h-4 text-[#A6362F]" aria-hidden="true" />
                                  ) : (
                                    <Plus className="w-4 h-4" aria-hidden="true" />
                                  )}
                                </div>
                              </button>

                              {isExpanded && (
                                <div className="border-t border-[#E2E3E0] pb-5 pt-4 space-y-4">
                                  <div className="space-y-2">
                                    <span className="text-[10px] font-mono text-[#727780] uppercase tracking-[0.1em] block">
                                      {t('help.parametersHeader')}
                                    </span>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                                      {protocol.parameters.map((param, idx) => (
                                        <div
                                          key={idx}
                                          className="p-2.5 rounded-[2px] border border-[#E2E3E0] bg-[#F9F9F7]"
                                        >
                                          <span className="text-[10px] font-mono text-[#727780] block">
                                            {param.label}
                                          </span>
                                          <span className="font-mono font-medium text-[#18191B] text-[11px]">
                                            {param.value}
                                          </span>
                                        </div>
                                      ))}
                                    </div>
                                  </div>

                                  <div className="space-y-2">
                                    <span className="text-[10px] font-mono text-[#727780] uppercase tracking-[0.1em] block">
                                      {t('help.checklistHeader')}
                                    </span>
                                    <ul className="space-y-1.5 text-xs text-[#4F535A]">
                                      {protocol.checklist.map((item, idx) => (
                                        <li key={idx} className="flex items-start gap-2 leading-relaxed">
                                          <CheckCircle2
                                            className="w-3.5 h-3.5 text-[#0F766E] mt-0.5 shrink-0"
                                            aria-hidden="true"
                                          />
                                          <span>{item}</span>
                                        </li>
                                      ))}
                                    </ul>
                                  </div>

                                  <div className="pt-2 border-t border-[#E2E3E0] text-[10px] font-mono text-[#727780]">
                                    {t('help.standardLabel')} {protocol.referenceStandard}
                                  </div>
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {showTroubleshooting && filteredTroubleshooting.length > 0 && (
                    <div className="space-y-3">
                      <div className="flex items-center justify-between text-[11px] font-mono text-[#727780] border-b border-[#C8CAC4] pb-2">
                        <span className="uppercase tracking-[0.1em] text-[#18191B] flex items-center gap-1.5 font-medium">
                          <AlertTriangle className="w-3.5 h-3.5 text-[#A6362F]" aria-hidden="true" />
                          {t('help.troubleshootingHeader')}
                        </span>
                        <span>{t('help.diagnosticTopics', { count: filteredTroubleshooting.length })}</span>
                      </div>

                      <div className="border-t border-[#E2E3E0]">
                        {filteredTroubleshooting.map((item) => {
                          const isExpanded = !!expandedTroubleIds[item.id];
                          return (
                            <div
                              key={item.id}
                              className={`border-b border-[#E2E3E0] transition-colors ${
                                isExpanded ? 'bg-white px-4' : ''
                              }`}
                            >
                              <button
                                type="button"
                                onClick={() => toggleTroubleshooting(item.id)}
                                aria-expanded={isExpanded}
                                className="w-full text-left py-4 flex items-start justify-between gap-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A6362F]"
                              >
                                <div className="space-y-1 pr-2">
                                  <div className="flex flex-wrap items-center gap-1">
                                    {item.tags.map((tag, tIdx) => (
                                      <span
                                        key={tIdx}
                                        className="text-[9px] font-mono px-1.5 py-0.5 rounded-[2px] bg-[#F2F2EE] text-[#4F535A] border border-[#E2E3E0]"
                                      >
                                        {tag}
                                      </span>
                                    ))}
                                  </div>
                                  <h4
                                    className={`text-sm font-medium leading-snug ${
                                      isExpanded ? 'text-[#A6362F]' : 'text-[#18191B]'
                                    }`}
                                  >
                                    {item.question}
                                  </h4>
                                </div>
                                <div className="p-1 text-[#4F535A] mt-1 shrink-0">
                                  {isExpanded ? (
                                    <Minus className="w-4 h-4 text-[#A6362F]" aria-hidden="true" />
                                  ) : (
                                    <Plus className="w-4 h-4" aria-hidden="true" />
                                  )}
                                </div>
                              </button>

                              {isExpanded && (
                                <div className="border-t border-[#E2E3E0] pb-5 pt-4 space-y-3">
                                  <div className="space-y-1">
                                    <span className="text-[10px] font-mono text-[#727780] uppercase tracking-[0.1em] block">
                                      {t('help.underlyingCause')}
                                    </span>
                                    <p className="text-xs text-[#4F535A] leading-relaxed bg-[#F9F9F7] p-3 rounded-[2px] border border-[#E2E3E0]">
                                      {item.cause}
                                    </p>
                                  </div>

                                  <div className="space-y-1.5">
                                    <span className="text-[10px] font-mono text-[#727780] uppercase tracking-[0.1em] block">
                                      {t('help.remediationSteps')}
                                    </span>
                                    <ul className="space-y-1.5 text-xs text-[#18191B]">
                                      {item.remedy.map((step, sIdx) => (
                                        <li key={sIdx} className="flex items-start gap-2 leading-relaxed">
                                          <span className="font-serif italic text-xs text-[#A6362F] shrink-0">
                                            0{sIdx + 1}
                                          </span>
                                          <span>{step}</span>
                                        </li>
                                      ))}
                                    </ul>
                                  </div>
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>

            {/* Footer */}
            <div className="p-4 border-t border-[#E2E3E0] bg-white text-[#4F535A] text-xs space-y-2">
              <div className="flex items-start gap-2">
                <ShieldCheck className="w-4 h-4 text-[#0F766E] mt-0.5 shrink-0" aria-hidden="true" />
                <p className="text-[11px] leading-relaxed">{t('help.nonDiagnosticNote')}</p>
              </div>
              <div className="flex items-center justify-between text-[10px] font-mono text-[#727780] pt-1.5 border-t border-[#E2E3E0]">
                <span>{t('help.keyboardShortcut')}</span>
                <span>{t('help.instrumentationFooter')}</span>
              </div>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
};
