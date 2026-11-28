import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { User, Calendar, PlusCircle, ArrowLeft, ShieldAlert, History, Award, FileText, Activity, Video } from 'lucide-react';
import { getPatient, getPatientHistory } from '../services/patientService';
import { Patient, AssessmentSummary } from '../types/api';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { ErrorAlert } from '../components/common/ErrorAlert';
import { EmptyState } from '../components/common/EmptyState';
import { StatusBadge } from '../components/common/StatusBadge';
import { LongitudinalTrendChart, LongitudinalDataPoint } from '../components/charts/LongitudinalTrendChart';
import { formatDate } from '../lib/formatters';
import { ApiClientError } from '../services/apiClient';
import { soundFx } from '../lib/soundFx';
import { useTranslation } from '../i18n';

export const PatientDetailPage: React.FC = () => {
  const { patientId } = useParams<{ patientId: string }>();
  const { t } = useTranslation();

  const [patient, setPatient] = useState<Patient | null>(null);
  const [history, setHistory] = useState<AssessmentSummary[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<{ message: string; isUnavailable: boolean } | null>(null);
  const [trendMetric, setTrendMetric] = useState<'latency' | 'velocity' | 'gain'>('latency');

  const fetchPatientDetails = async () => {
    if (!patientId) return;
    setLoading(true);
    setError(null);
    try {
      const [patientData, historyData] = await Promise.all([
        getPatient(patientId),
        getPatientHistory(patientId).catch(() => [] as AssessmentSummary[]),
      ]);
      setPatient(patientData);
      setHistory(historyData);
    } catch (err: unknown) {
      if (err instanceof ApiClientError) {
        setError({ message: err.message, isUnavailable: err.isUnavailable });
      } else if (err instanceof Error) {
        setError({ message: err.message, isUnavailable: false });
      } else {
        setError({ message: t('patientDetailPage.loadError'), isUnavailable: true });
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPatientDetails();
  }, [patientId]);

  if (loading) {
    return (
      <div className="panel-folio p-16">
        <LoadingSpinner label={t('patientDetailPage.loadingLabel')} />
      </div>
    );
  }

  if (error || !patient) {
    return (
      <div className="space-y-4">
        <Link
          to="/patients"
          onClick={() => soundFx.playClick()}
          className="link-editorial text-xs font-semibold"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{t('patientDetailPage.backToRegistry')}</span>
        </Link>
        <ErrorAlert
          message={error?.message || t('patientDetailPage.notRetrieved')}
          isUnavailable={error?.isUnavailable}
          onRetry={fetchPatientDetails}
        />
      </div>
    );
  }

  const sortedHistory = [...history].sort(
    (a, b) => new Date(b.assessment_at).getTime() - new Date(a.assessment_at).getTime()
  );
  const baselineCandidate = sortedHistory.length > 0 ? sortedHistory[sortedHistory.length - 1] : null;

  const trendData: LongitudinalDataPoint[] = sortedHistory
    .slice()
    .reverse()
    .map((item) => ({
      assessmentDate: item.assessment_at,
      latencyMs: item.features?.latency_ms ?? null,
      velocityMmS: item.features?.constriction_velocity ?? null,
      trackingGain: item.features?.tracking_gain ?? null,
      isBaseline: item.assessment_id === baselineCandidate?.assessment_id,
    }));

  return (
    <div className="space-y-8 text-[#18191B]">
      <div>
        <Link
          to="/patients"
          onClick={() => soundFx.playClick()}
          className="link-editorial text-xs font-semibold"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>{t('patientDetailPage.backToPatientRegistry')}</span>
        </Link>
      </div>

      {/* Editorial Participant Dossier Header */}
      <div className="panel-folio border-t-[3px] border-t-[#132826] p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-6">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-[2px] bg-[#F4F3EF] border border-[#E2E3E0] flex items-center justify-center font-mono text-[#18191B]">
              <User className="w-5 h-5 text-[#52555A]" />
            </div>
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-3">
                <h1 className="font-serif text-3xl sm:text-4xl font-normal text-[#18191B] tracking-tight">
                  {patient.pseudonymous_code}
                </h1>
                <StatusBadge type="consent" status={patient.consent_status} />
              </div>
              <p className="text-xs font-mono text-[#52555A]">
                {t('patientDetailPage.ageBand')}{' '}
                <span className="font-semibold text-[#18191B]">{patient.age_band}</span> ·{' '}
                {t('patientDetailPage.enrolled')} {formatDate(patient.created_at)}
              </p>
              {patient.context_notes && (
                <div className="mt-2 text-xs bg-[#F9F9F7] text-[#52555A] p-3.5 rounded-[2px] border border-[#E2E3E0] max-w-xl font-sans leading-relaxed">
                  {patient.context_notes}
                </div>
              )}
            </div>
          </div>

          <Link
            to={`/assessments/new?patientId=${patient.patient_id}`}
            onClick={() => soundFx.playClick()}
            className="btn-editorial-primary rounded-[2px] self-start"
          >
            <PlusCircle className="w-3.5 h-3.5" />
            <span>{t('patientDetailPage.newAssessment')}</span>
          </Link>
        </div>

        <div className="p-3.5 bg-[#FFFBEB] border border-[#FDE68A] border-l-[3px] border-l-[#B45309] rounded-[2px] flex items-start gap-2.5 text-xs text-[#52555A] leading-relaxed font-sans">
          <ShieldAlert className="w-4 h-4 shrink-0 text-[#B45309] mt-0.5" />
          <span>
            <strong className="font-semibold text-[#18191B]">{t('patientDetailPage.safetyScopeTitle')}</strong>{' '}
            {t('patientDetailPage.safetyScopeDesc')}
          </span>
        </div>
      </div>

      {/* Longitudinal Trajectory Folio */}
      {sortedHistory.length >= 2 && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E3E0] pb-3">
            <h2 className="text-[11px] font-mono uppercase tracking-[0.12em] text-[#18191B] flex items-center gap-2 font-semibold">
              <Activity className="w-3.5 h-3.5 text-[#0F766E]" />
              <span>{t('patientDetailPage.trajectoryHeading')}</span>
            </h2>
            <div className="inline-flex border border-[#C8CAC4] rounded-[2px] divide-x divide-[#C8CAC4] bg-[#FFFFFF] font-mono text-xs">
              {(['latency', 'velocity', 'gain'] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => {
                    soundFx.playHover();
                    setTrendMetric(m);
                  }}
                  className={`px-3 py-1.5 text-[11px] uppercase tracking-wider transition-colors ${
                    trendMetric === m
                      ? 'bg-[#18191B] text-[#FFFFFF] font-semibold'
                      : 'text-[#52555A] hover:text-[#18191B] hover:bg-[#F4F3EF]'
                  }`}
                >
                  {m === 'latency'
                    ? t('patientDetailPage.metricLatency')
                    : m === 'velocity'
                      ? t('patientDetailPage.metricVelocity')
                      : t('patientDetailPage.metricGain')}
                </button>
              ))}
            </div>
          </div>
          <div className="panel-folio p-6">
            <LongitudinalTrendChart data={trendData} metric={trendMetric} />
          </div>
        </div>
      )}

      {/* Assessment History Ledger Table */}
      <div className="space-y-4">
        <div className="flex items-center justify-between border-b border-[#E2E3E0] pb-3">
          <div className="flex items-center gap-2">
            <History className="w-3.5 h-3.5 text-[#52555A]" />
            <h2 className="text-[11px] font-mono uppercase tracking-[0.12em] text-[#18191B] font-semibold">
              {t('patientDetailPage.historyHeading')}
            </h2>
          </div>
          <span className="text-xs font-mono text-[#52555A]">
            {t('patientDetailPage.totalVisits')} <strong className="text-[#18191B]">{history.length}</strong>
          </span>
        </div>

        {sortedHistory.length === 0 ? (
          <EmptyState
            title={t('patientDetailPage.emptyTitle')}
            description={t('patientDetailPage.emptyDesc')}
            icon={<Calendar className="w-5 h-5 text-[#52555A]" />}
            action={
              <Link
                to={`/assessments/new?patientId=${patient.patient_id}`}
                onClick={() => soundFx.playClick()}
                className="btn-editorial-primary rounded-[2px]"
              >
                <PlusCircle className="w-3.5 h-3.5" />
                <span>{t('patientDetailPage.captureBaseline')}</span>
              </Link>
            }
          />
        ) : (
          <div className="panel-folio overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse font-mono text-xs">
                <thead>
                  <tr className="bg-[#F4F3EF] border-b border-[#E2E3E0] text-[10px] text-[#7A7E85] uppercase tracking-[0.1em]">
                    <th className="px-5 py-3.5 font-semibold">{t('patientDetailPage.thDate')}</th>
                    <th className="px-5 py-3.5 font-semibold">{t('patientDetailPage.thProtocol')}</th>
                    <th className="px-5 py-3.5 font-semibold">{t('patientDetailPage.thRunStatus')}</th>
                    <th className="px-5 py-3.5 font-semibold">{t('patientDetailPage.thQuality')}</th>
                    <th className="px-5 py-3.5 font-semibold">{t('patientDetailPage.thRole')}</th>
                    <th className="px-5 py-3.5 font-semibold">{t('patientDetailPage.thReviewSummary')}</th>
                    <th className="px-5 py-3.5 text-right font-semibold">{t('patientDetailPage.thAction')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E3E0]">
                  {sortedHistory.map((item) => {
                    const isBaseline = baselineCandidate?.assessment_id === item.assessment_id;
                    return (
                      <tr key={item.assessment_id} className="hover:bg-[#F9F9F7] transition-colors">
                        <td className="px-5 py-4 font-semibold text-[#18191B]">
                          {formatDate(item.assessment_at)}
                        </td>
                        <td className="px-5 py-4 text-xs text-[#52555A]">
                          {item.protocol_version || 'standard'}
                        </td>
                        <td className="px-5 py-4">
                          <StatusBadge type="assessment" status={item.status} />
                        </td>
                        <td className="px-5 py-4">
                          <StatusBadge type="quality" status={item.quality_status} />
                        </td>
                        <td className="px-5 py-4">
                          {isBaseline ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-semibold rounded-[2px] bg-[#F0FDF4] text-[#0F766E] border border-[#BBF7D0] font-mono uppercase tracking-wider">
                              <Award className="w-3 h-3" />
                              {t('patientDetailPage.baseline')}
                            </span>
                          ) : (
                            <span className="text-xs text-[#52555A]">{t('patientDetailPage.followup')}</span>
                          )}
                        </td>
                        <td className="px-5 py-4 text-xs text-[#52555A] max-w-xs truncate font-sans">
                          {item.review_message || t('patientDetailPage.analysisPending')}
                        </td>
                        <td className="px-5 py-4 text-right whitespace-nowrap space-x-3">
                          {item.status === 'created' && (
                            <Link
                              to={
                                item.test_type === 'smooth_pursuit'
                                  ? `/assessments/${item.assessment_id}/pursuit-test`
                                  : `/assessments/${item.assessment_id}/pupil-test`
                              }
                              onClick={() => soundFx.playClick()}
                              className="inline-flex items-center gap-1 text-xs font-semibold text-[#0F766E] hover:underline underline-offset-4"
                            >
                              <Video className="w-3.5 h-3.5" />
                              <span>Capture</span>
                            </Link>
                          )}
                          <Link
                            to={`/assessments/${item.assessment_id}/report`}
                            onClick={() => soundFx.playClick()}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-[#18191B] hover:underline underline-offset-4"
                          >
                            <FileText className="w-3.5 h-3.5 text-[#52555A]" />
                            <span>{t('patientDetailPage.reportArrow')}</span>
                          </Link>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default PatientDetailPage;
