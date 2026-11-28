import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Line,
  ComposedChart,
  Legend,
} from 'recharts';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Users,
  ShieldCheck,
  RefreshCw,
  ExternalLink,
  Info,
} from 'lucide-react';
import { useTranslation } from '../i18n';
import {
  fetchClinicAnalytics,
  ClinicAnalyticsPayload,
  SAMPLE_CLINIC_DATASET,
} from '../services/clinicAnalyticsService';
import { EditorialSectionHeader } from '../components/design-system';

export const ClinicOverviewPage: React.FC = () => {
  const { t } = useTranslation();

  const [analytics, setAnalytics] = useState<ClinicAnalyticsPayload>(SAMPLE_CLINIC_DATASET);
  const [loading, setLoading] = useState<boolean>(true);
  const [useSampleData, setUseSampleData] = useState<boolean>(true);
  const [timeframe, setTimeframe] = useState<'7D' | '30D' | 'ALL'>('7D');
  const [queueFilter, setQueueFilter] = useState<'all' | 'changes' | 'quality'>('all');

  const loadData = async (forceSample: boolean) => {
    setLoading(true);
    try {
      const data = await fetchClinicAnalytics(forceSample);
      setAnalytics(data);
    } catch {
      setAnalytics(SAMPLE_CLINIC_DATASET);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData(useSampleData);
  }, [useSampleData]);

  const filteredQueue = useMemo(() => {
    if (queueFilter === 'changes') {
      return analytics.priorityQueue.filter((item) => item.triageStatus === 'change_detected');
    }
    if (queueFilter === 'quality') {
      return analytics.priorityQueue.filter((item) => item.qualityStatus === 'insufficient');
    }
    return analytics.priorityQueue;
  }, [analytics.priorityQueue, queueFilter]);

  const kpis = analytics.kpis;

  return (
    <div className="space-y-8 text-[#18191B]">
      {/* Editorial Folio Header + Dataset Switcher */}
      <EditorialSectionHeader
        as="h1"
        eyebrow={`${t('clinicOverview.collectiveTelemetry')} · ${t('clinicOverview.noCrossPatientAveraging')}`}
        title={t('clinicOverview.pageTitle')}
        subtitle={t('clinicOverview.pageSubtitle')}
        rightSlot={
          <div className="flex flex-wrap items-center gap-2">
            {analytics.isSampleData && (
              <span className="text-[10px] font-mono uppercase tracking-[0.1em] px-2.5 py-1.5 rounded-[2px] border border-[#BBF7D0] bg-[#F0FDF4] text-[#0F766E] font-semibold">
                {t('clinicOverview.demoDatasetActive')}
              </span>
            )}
            <div className="inline-flex border border-[#C8CAC4] rounded-[2px] divide-x divide-[#C8CAC4] bg-[#FFFFFF] text-xs font-mono">
              <button
                type="button"
                onClick={() => setUseSampleData(false)}
                className={`px-3 py-1.5 transition-colors ${
                  !useSampleData
                    ? 'bg-[#18191B] text-[#FFFFFF] font-semibold'
                    : 'text-[#52555A] hover:text-[#18191B] hover:bg-[#F4F3EF]'
                }`}
              >
                {t('clinicOverview.toggleLive')}
              </button>
              <button
                type="button"
                onClick={() => setUseSampleData(true)}
                className={`px-3 py-1.5 transition-colors ${
                  useSampleData
                    ? 'bg-[#132826] text-[#FFFFFF] font-semibold'
                    : 'text-[#52555A] hover:text-[#18191B] hover:bg-[#F4F3EF]'
                }`}
              >
                {t('clinicOverview.toggleDemo')}
              </button>
            </div>

            <button
              type="button"
              onClick={() => loadData(useSampleData)}
              disabled={loading}
              aria-label={t('clinicOverview.refreshAria')}
              className="p-2 rounded-[2px] border border-[#C8CAC4] bg-[#FFFFFF] text-[#52555A] hover:text-[#18191B] hover:border-[#18191B] transition-colors"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
            </button>
          </div>
        }
      />

      {analytics.isSampleData && (
        <div className="p-3.5 rounded-[2px] border border-[#E2E3E0] border-l-[3px] border-l-[#0F766E] bg-[#FFFFFF] text-xs text-[#52555A] flex items-start gap-2.5">
          <Info className="w-4 h-4 text-[#0F766E] mt-0.5 shrink-0" aria-hidden="true" />
          <p className="leading-relaxed">
            <strong className="font-semibold text-[#18191B]">{t('clinicOverview.evaluatorNote')}</strong>{' '}
            {t('clinicOverview.demoDatasetNotice')}
          </p>
        </div>
      )}

      {/* 4-Column Lined Telemetry Ledger Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border border-[#C8CAC4] border-t-[3px] border-t-[#132826] divide-y sm:divide-y-0 sm:divide-x divide-[#E2E3E0] bg-[#FFFFFF] rounded-[2px]">
        <div className="p-5 sm:p-6 space-y-2">
          <div className="flex items-center justify-between text-[#7A7E85]">
            <span className="text-[10px] font-mono uppercase tracking-[0.12em] font-semibold">
              {t('clinicOverview.kpiTotalAssessments')}
            </span>
            <Activity className="w-4 h-4 text-[#52555A]" aria-hidden="true" />
          </div>
          <div className="font-serif text-4xl font-normal text-[#18191B] tabular-nums leading-none">
            {kpis.totalAssessments}
          </div>
          <div className="pt-2 border-t border-[#E2E3E0] flex items-center justify-between text-[11px] font-mono text-[#7A7E85]">
            <span className="text-[#0F766E] font-semibold">{t('clinicOverview.kpiDeltaWeekly')}</span>
            <span>{t('clinicOverview.allWards')}</span>
          </div>
        </div>

        <div className="p-5 sm:p-6 space-y-2">
          <div className="flex items-center justify-between text-[#7A7E85]">
            <span className="text-[10px] font-mono uppercase tracking-[0.12em] font-semibold">
              {t('clinicOverview.kpiAttentionQueue')}
            </span>
            <AlertTriangle className="w-4 h-4 text-[#B45309]" aria-hidden="true" />
          </div>
          <div className="font-serif text-4xl font-normal text-[#A6362F] tabular-nums leading-none flex items-baseline gap-2">
            <span>{kpis.attentionQueueCount}</span>
            <span className="text-xs font-mono text-[#7A7E85]">{t('clinicOverview.requiringReview')}</span>
          </div>
          <div className="pt-2 border-t border-[#E2E3E0] flex items-center justify-between text-[11px] font-mono text-[#7A7E85]">
            <span>{t('clinicOverview.deltasQualityFlags')}</span>
            <span className="text-[#A6362F] font-semibold">{t('clinicOverview.priority1')}</span>
          </div>
        </div>

        <div className="p-5 sm:p-6 space-y-2">
          <div className="flex items-center justify-between text-[#7A7E85]">
            <span className="text-[10px] font-mono uppercase tracking-[0.12em] font-semibold">
              {t('clinicOverview.kpiPassRate')}
            </span>
            <CheckCircle2 className="w-4 h-4 text-[#0F766E]" aria-hidden="true" />
          </div>
          <div className="font-serif text-4xl font-normal text-[#0F766E] tabular-nums leading-none">
            {kpis.qualityPassRate.toFixed(1)}%
          </div>
          <div className="pt-2 border-t border-[#E2E3E0] flex items-center justify-between text-[11px] font-mono text-[#7A7E85]">
            <span className="text-[#0F766E] font-semibold">{t('clinicOverview.kpiPassRateTarget')}</span>
            <span>{t('clinicOverview.frames80')}</span>
          </div>
        </div>

        <div className="p-5 sm:p-6 space-y-2">
          <div className="flex items-center justify-between text-[#7A7E85]">
            <span className="text-[10px] font-mono uppercase tracking-[0.12em] font-semibold">
              {t('clinicOverview.kpiLongitudinalPatients')}
            </span>
            <Users className="w-4 h-4 text-[#52555A]" aria-hidden="true" />
          </div>
          <div className="font-serif text-4xl font-normal text-[#18191B] tabular-nums leading-none">
            {kpis.longitudinalPatientCount}
          </div>
          <div className="pt-2 border-t border-[#E2E3E0] flex items-center justify-between text-[11px] font-mono text-[#7A7E85]">
            <span>{t('clinicOverview.intraIndividualTrack')}</span>
            <span className="text-[#18191B] font-semibold">{t('clinicOverview.visits2Plus')}</span>
          </div>
        </div>
      </div>

      {/* Dual Chart Folios */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Triage Distribution Chart */}
        <div className="panel-folio p-5 sm:p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[#E2E3E0]">
            <div className="space-y-0.5">
              <h3 className="font-serif text-xl font-normal text-[#18191B]">
                {t('clinicOverview.chartTriageTitle')}
              </h3>
              <p className="text-[11px] text-[#52555A] leading-relaxed">
                {t('clinicOverview.chartTriageSubtitle')}
              </p>
            </div>
            <div className="inline-flex border border-[#C8CAC4] rounded-[2px] divide-x divide-[#C8CAC4] self-start sm:self-center text-[10px] font-mono bg-[#FFFFFF]">
              {(['7D', '30D', 'ALL'] as const).map((tf) => (
                <button
                  key={tf}
                  type="button"
                  onClick={() => setTimeframe(tf)}
                  className={`px-2.5 py-1 whitespace-nowrap transition-colors ${
                    timeframe === tf
                      ? 'bg-[#18191B] text-[#FFFFFF] font-semibold'
                      : 'text-[#52555A] hover:text-[#18191B] hover:bg-[#F4F3EF]'
                  }`}
                >
                  {tf === '7D'
                    ? t('clinicOverview.timeframe7D')
                    : tf === '30D'
                      ? t('clinicOverview.timeframe30D')
                      : t('clinicOverview.timeframeAll')}
                </button>
              ))}
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={analytics.triageSeries}
                margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E3E0" vertical={false} />
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#7A7E85' }} stroke="#C8CAC4" />
                <YAxis tick={{ fontSize: 11, fill: '#7A7E85' }} stroke="#C8CAC4" allowDecimals={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#132826',
                    borderColor: '#243D3B',
                    color: '#F2F4EF',
                    borderRadius: '2px',
                    fontSize: '11px',
                    fontFamily: 'JetBrains Mono, monospace',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }} iconSize={10} />
                <Bar
                  dataKey="noChange"
                  name={t('clinicOverview.statusNoChange')}
                  stackId="a"
                  fill="#0F766E"
                />
                <Bar
                  dataKey="changeDetected"
                  name={t('clinicOverview.statusChangeDetected')}
                  stackId="a"
                  fill="#B45309"
                />
                <Bar
                  dataKey="insufficientQuality"
                  name={t('clinicOverview.statusInsufficientQuality')}
                  stackId="a"
                  fill="#A6362F"
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Capture Quality Diagnostics Chart */}
        <div className="panel-folio p-5 sm:p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[#E2E3E0]">
            <div className="space-y-0.5">
              <h3 className="font-serif text-xl font-normal text-[#18191B]">
                {t('clinicOverview.chartQualityTitle')}
              </h3>
              <p className="text-[11px] text-[#52555A] leading-relaxed">
                {t('clinicOverview.chartQualitySubtitle')}
              </p>
            </div>
            <span className="text-[10px] font-mono uppercase tracking-wider text-[#0F766E] bg-[#F0FDF4] px-2 py-0.5 rounded-[2px] border border-[#BBF7D0] font-semibold self-start sm:self-center">
              {t('clinicOverview.fieldDiagnostics')}
            </span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart
                data={analytics.qualitySeries}
                margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E3E0" vertical={false} />
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#7A7E85' }} stroke="#C8CAC4" />
                <YAxis
                  yAxisId="left"
                  tick={{ fontSize: 11, fill: '#7A7E85' }}
                  stroke="#C8CAC4"
                  domain={[80, 100]}
                  unit="%"
                />
                <YAxis
                  yAxisId="right"
                  orientation="right"
                  tick={{ fontSize: 11, fill: '#7A7E85' }}
                  stroke="#C8CAC4"
                  allowDecimals={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#132826',
                    borderColor: '#243D3B',
                    color: '#F2F4EF',
                    borderRadius: '2px',
                    fontSize: '11px',
                    fontFamily: 'JetBrains Mono, monospace',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }} iconSize={10} />
                <Line
                  yAxisId="left"
                  type="monotone"
                  dataKey="usableFrameRatio"
                  name={t('clinicOverview.usableFramesPct')}
                  stroke="#18191B"
                  strokeWidth={2}
                  dot={{ r: 3, fill: '#18191B' }}
                />
                <Bar yAxisId="right" dataKey="lightingIssue" name={t('clinicOverview.causeLighting')} fill="#0F766E" />
                <Bar yAxisId="right" dataKey="visibilityIssue" name={t('clinicOverview.causeVisibility')} fill="#52555A" />
                <Bar yAxisId="right" dataKey="motionIssue" name={t('clinicOverview.causeMotion')} fill="#A6362F" />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Attention Priority Queue Table */}
      <div className="panel-folio p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#E2E3E0]">
          <div className="space-y-0.5">
            <div className="flex items-center gap-2.5">
              <h2 className="font-serif text-xl sm:text-2xl font-normal text-[#18191B]">
                {t('clinicOverview.queueTableTitle')}
              </h2>
              <span className="text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded-[2px] border border-[#C8CAC4] bg-[#F4F3EF] text-[#18191B] font-semibold">
                {t('clinicOverview.flaggedCount', { count: filteredQueue.length })}
              </span>
            </div>
            <p className="text-xs text-[#52555A] leading-relaxed">
              {t('clinicOverview.queueTableSubtitle')}
            </p>
          </div>

          <div className="inline-flex border border-[#C8CAC4] rounded-[2px] divide-x divide-[#C8CAC4] bg-[#FFFFFF] text-xs font-mono self-start sm:self-center">
            <button
              type="button"
              onClick={() => setQueueFilter('all')}
              className={`px-3 py-1.5 transition-colors ${
                queueFilter === 'all'
                  ? 'bg-[#18191B] text-[#FFFFFF] font-semibold'
                  : 'text-[#52555A] hover:text-[#18191B] hover:bg-[#F4F3EF]'
              }`}
            >
              {t('clinicOverview.filterAllQueue')}
            </button>
            <button
              type="button"
              onClick={() => setQueueFilter('changes')}
              className={`px-3 py-1.5 transition-colors ${
                queueFilter === 'changes'
                  ? 'bg-[#18191B] text-[#FFFFFF] font-semibold'
                  : 'text-[#52555A] hover:text-[#18191B] hover:bg-[#F4F3EF]'
              }`}
            >
              {t('clinicOverview.filterChangeOnly')}
            </button>
            <button
              type="button"
              onClick={() => setQueueFilter('quality')}
              className={`px-3 py-1.5 transition-colors ${
                queueFilter === 'quality'
                  ? 'bg-[#18191B] text-[#FFFFFF] font-semibold'
                  : 'text-[#52555A] hover:text-[#18191B] hover:bg-[#F4F3EF]'
              }`}
            >
              {t('clinicOverview.filterQualityIssues')}
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          {filteredQueue.length === 0 ? (
            <div className="py-12 text-center space-y-2 border border-[#E2E3E0] rounded-[2px] bg-[#F9F9F7]">
              <CheckCircle2 className="w-7 h-7 text-[#0F766E] mx-auto" aria-hidden="true" />
              <h4 className="text-sm font-semibold text-[#18191B] font-mono">
                {t('clinicOverview.noQueueItems')}
              </h4>
              <p className="text-xs text-[#52555A] max-w-md mx-auto">
                {t('clinicOverview.noQueueDesc')}
              </p>
            </div>
          ) : (
            <table className="min-w-full divide-y divide-[#E2E3E0] text-left text-xs font-sans">
              <thead className="bg-[#F4F3EF] text-[10px] font-mono text-[#7A7E85] uppercase tracking-[0.1em]">
                <tr>
                  <th scope="col" className="px-3.5 py-3 font-semibold">{t('clinicOverview.thPatientId')}</th>
                  <th scope="col" className="px-3.5 py-3 font-semibold">{t('clinicOverview.thDate')}</th>
                  <th scope="col" className="px-3.5 py-3 font-semibold">{t('clinicOverview.thBattery')}</th>
                  <th scope="col" className="px-3.5 py-3 font-semibold">{t('clinicOverview.thQuality')}</th>
                  <th scope="col" className="px-3.5 py-3 font-semibold">{t('clinicOverview.thTriageStatus')}</th>
                  <th scope="col" className="px-3.5 py-3 font-semibold">{t('clinicOverview.thKeyDelta')}</th>
                  <th scope="col" className="px-3.5 py-3 font-semibold text-right">{t('clinicOverview.thAction')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E3E0] bg-[#FFFFFF]">
                {filteredQueue.map((item) => (
                  <tr key={item.assessmentId} className="hover:bg-[#F9F9F7] transition-colors">
                    <td className="px-3.5 py-3 whitespace-nowrap">
                      <Link
                        to={`/patients/${item.patientId}`}
                        className="font-mono font-semibold text-[#18191B] hover:text-[#0F766E] hover:underline underline-offset-4"
                      >
                        {item.pseudonymousCode}
                      </Link>
                    </td>
                    <td className="px-3.5 py-3 whitespace-nowrap font-mono text-[#52555A]">
                      {item.assessmentDate}
                    </td>
                    <td className="px-3.5 py-3 whitespace-nowrap">
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded-[2px] border border-[#E2E3E0] bg-[#F9F9F7] text-[#52555A] uppercase font-semibold">
                        {item.batteryType === 'both'
                          ? t('clinicOverview.batteryCombined')
                          : item.batteryType === 'pupil_reflex'
                            ? t('clinicOverview.batteryPupil')
                            : t('clinicOverview.batteryPursuit')}
                      </span>
                    </td>
                    <td className="px-3.5 py-3 whitespace-nowrap">
                      {item.qualityStatus === 'acceptable' ? (
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded-[2px] border border-[#BBF7D0] bg-[#F0FDF4] text-[#0F766E] font-semibold inline-flex items-center gap-1 uppercase">
                          <CheckCircle2 className="w-3 h-3 text-[#0F766E]" aria-hidden="true" />
                          {t('clinicOverview.badgeAcceptable')}
                        </span>
                      ) : (
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded-[2px] border border-[#C8CAC4] bg-[#F4F3EF] text-[#18191B] font-semibold inline-flex items-center gap-1 uppercase">
                          <AlertTriangle className="w-3 h-3 text-[#B45309]" aria-hidden="true" />
                          {t('clinicOverview.badgeInsufficient')}
                        </span>
                      )}
                    </td>
                    <td className="px-3.5 py-3 whitespace-nowrap">
                      {item.triageStatus === 'change_detected' ? (
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded-[2px] border border-[#FDE68A] bg-[#FFFBEB] text-[#B45309] font-semibold uppercase">
                          {t('clinicOverview.badgeChangeDetected')}
                        </span>
                      ) : item.triageStatus === 'insufficient_quality' ? (
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded-[2px] border border-[#FECACA] bg-[#FEF2F2] text-[#A6362F] font-semibold uppercase">
                          {t('clinicOverview.badgeRepeatRequired')}
                        </span>
                      ) : (
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded-[2px] border border-[#E2E3E0] bg-[#F9F9F7] text-[#52555A] uppercase">
                          {t('clinicOverview.badgeStable')}
                        </span>
                      )}
                    </td>
                    <td className="px-3.5 py-3 font-mono text-[#18191B] text-[11px] max-w-xs truncate">
                      {item.keyDeltaDescription}
                    </td>
                    <td className="px-3.5 py-3 whitespace-nowrap text-right">
                      <Link
                        to={`/patients/${item.patientId}`}
                        className="btn-editorial-secondary py-1 px-2.5 text-[11px] font-mono rounded-[2px]"
                      >
                        <span>{t('clinicOverview.btnInspect')}</span>
                        <ExternalLink className="w-3 h-3 text-[#52555A]" aria-hidden="true" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Scientific Transparency Guardrail Callout */}
      <div className="p-4 sm:p-5 rounded-[2px] border border-[#E2E3E0] border-l-[3px] border-l-[#0F766E] bg-[#FFFFFF] text-xs text-[#52555A] flex flex-col sm:flex-row items-start justify-between gap-3">
        <div className="flex items-start gap-2.5 max-w-3xl">
          <ShieldCheck className="w-4 h-4 text-[#0F766E] mt-0.5 shrink-0" aria-hidden="true" />
          <p className="leading-relaxed">
            <strong className="font-semibold text-[#18191B] font-mono">
              {t('clinicOverview.scientificGuardrail')}
            </strong>{' '}
            {t('clinicOverview.scientificGuardrailText')}
          </p>
        </div>
        <Link
          to="/about"
          className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-[#0F766E] hover:underline underline-offset-4 whitespace-nowrap self-end sm:self-center"
        >
          <span>{t('clinicOverview.methodologySafety')}</span>
          <ExternalLink className="w-3 h-3" aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
};

export default ClinicOverviewPage;
