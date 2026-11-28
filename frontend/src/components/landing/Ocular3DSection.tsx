import React, { Suspense } from 'react';
import { Eye, Loader2 } from 'lucide-react';
import { useTranslation } from '../../i18n';
import { EditorialSectionHeader } from '../design-system';

const Ocular3DExplorer = React.lazy(() =>
  import('./Ocular3DExplorer').then((module) => ({ default: module.Ocular3DExplorer }))
);

export const Ocular3DSection: React.FC = () => {
  const { t } = useTranslation();

  return (
    <section id="ocular-3d-lab" className="py-20 sm:py-24 px-5 sm:px-8 lg:px-12 bg-[#FFFFFF] border-b border-[#E2E3E0]">
      <div className="max-w-[1380px] mx-auto space-y-10">
        <EditorialSectionHeader
          eyebrow={t('ocular3d.badge')}
          title={t('ocular3d.headingMain')}
          italicTitle={t('ocular3d.headingItalic')}
          subtitle={t('ocular3d.subtitle')}
          rightSlot={
            <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-[2px] text-[11px] font-mono uppercase tracking-[0.1em] bg-[#132826] text-[#F2F4EF] border border-[#243D3B]">
              <Eye className="w-3.5 h-3.5 text-[#5EEAD4]" />
              {t('ocular3d.engineBadge')}
            </span>
          }
        />

        <div className="space-y-6">
          <Suspense
            fallback={
              <div className="w-full aspect-[16/9] bg-[#0E1C1B] rounded-[2px] border border-[#243D3B] flex flex-col items-center justify-center text-[#F2F4EF] space-y-3 font-mono text-xs">
                <Loader2 className="w-5 h-5 animate-spin text-[#5EEAD4]" />
                <span className="text-[#9FB3AF] uppercase tracking-wider text-[11px]">{t('ocular3d.loadingWebgl')}</span>
              </div>
            }
          >
            <Ocular3DExplorer />
          </Suspense>

          <div className="grid grid-cols-1 md:grid-cols-3 border border-[#E2E3E0] divide-y md:divide-y-0 md:divide-x divide-[#E2E3E0] bg-[#F9F9F7] rounded-[2px] font-mono text-xs text-[#52555A]">
            <div className="p-5 space-y-1.5">
              <span className="text-[#7A7E85] block text-[10px] uppercase tracking-[0.12em] font-semibold">
                01 / {t('ocular3d.spec1Title')}
              </span>
              <p className="font-sans text-xs text-[#18191B] leading-relaxed">
                {t('ocular3d.spec1Desc')}
              </p>
            </div>

            <div className="p-5 space-y-1.5">
              <span className="text-[#7A7E85] block text-[10px] uppercase tracking-[0.12em] font-semibold">
                02 / {t('ocular3d.spec2Title')}
              </span>
              <p className="font-sans text-xs text-[#18191B] leading-relaxed">
                {t('ocular3d.spec2Desc')}
              </p>
            </div>

            <div className="p-5 space-y-1.5">
              <span className="text-[#7A7E85] block text-[10px] uppercase tracking-[0.12em] font-semibold">
                03 / {t('ocular3d.spec3Title')}
              </span>
              <p className="font-sans text-xs text-[#18191B] leading-relaxed">
                {t('ocular3d.spec3Desc')}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
