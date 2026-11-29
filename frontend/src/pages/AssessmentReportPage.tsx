import React, { useEffect, useRef, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  FileText,
  Calendar,
  User,
  ShieldAlert,
  ArrowLeft,
  Cpu,
  Crosshair,
  Printer,
  Eye,
  Activity,
  AlertTriangle,
  RotateCcw,
  ClipboardCheck,
  Stethoscope,
  CheckCircle2,
  SlidersHorizontal,
  ArrowRight,
  Video,
  Play,
  Loader2,
  FolderOpen,
  Sparkles,
  FileDown,
} from 'lucide-react';
import { getAssessment, triggerAnalysis } from '../services/assessmentService';
import { getPatients, getPatientHistory } from '../services/patientService';
import { AssessmentDetail, AssessmentSummary, Patient } from '../types/api';
import { StatusBadge } from '../components/common/StatusBadge';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { ErrorAlert } from '../components/common/ErrorAlert';
import { PupilCurveChart } from '../components/charts/PupilCurveChart';
import { SmoothPursuitChart } from '../components/charts/SmoothPursuitChart';
import { BaselineComparisonView } from '../components/charts/BaselineComparisonView';
import { SequenceDynamicsSection } from '../components/charts/SequenceDynamicsSection';
import { buildPatientSituationSummary, interpretMetric, Tone } from '../lib/clinicalSummary';
import { formatDate } from '../lib/formatters';
import { NON_DIAGNOSTIC_DISCLAIMER } from '../lib/constants';
import { ApiClientError } from '../services/apiClient';
import { soundFx } from '../lib/soundFx';
import { useTranslation } from '../i18n';
import { useOptionalAuth } from '../context/AuthContext';
import { TactileButton } from '../components/motion/TactileButton';
import { ClinicalHandoffTemplate } from '../components/reports/ClinicalHandoffTemplate';
import { exportClinicalSummaryPdf } from '../lib/exportClinicalPdf';

type GuidanceKey =
  | 'repeatQuality'
  | 'clinicalReview'
  | 'standardizeRetest'
  | 'baselineEstablished'
  | 'routineMonitoring';

function resolvePatientGuidanceKey(
  assessment: AssessmentDetail,
  isInsufficientQuality: boolean
): GuidanceKey {
  if (isInsufficientQuality) {
    return 'repeatQuality';
  }
  const comp = assessment.longitudinal_comparison;
  if (comp?.status === 'not_comparable') {
    return 'standardizeRetest';
  }
  const hasDeltaShift = Object.values(comp?.feature_deltas || {}).some(
    (d) => d.direction === 'increased' || d.direction === 'decreased'
  );
  const reviewMessage = (assessment.review_message || '').trim();
  const hasReviewChange = /^change detected\b/i.test(reviewMessage);
  if (hasDeltaShift || hasReviewChange) {
    return 'clinicalReview';
  }
  if (!comp || comp.status === 'not_available') {
    return 'baselineEstablished';
  }
  return 'routineMonitoring';
}

const GUIDANCE_THEME: Record<
  GuidanceKey,
  {
    containerClass: string;
    iconBoxClass: string;
    badgeClass: string;
    stepNumClass: string;
    ctaClass: string;
    Icon: React.FC<{ className?: string }>;
    primaryTarget: 'repeat' | 'patient';
    showSecondaryPatientLink: boolean;
  }
> = {
  repeatQuality: {
    containerClass: 'border border-[#FECACA] border-l-[4px] border-l-[#A6362F] bg-[#FEF2F2]/60',
    iconBoxClass: 'bg-[#FFFFFF] text-[#A6362F] border-[#FECACA]',
    badgeClass: 'bg-[#A6362F] text-[#FFFFFF]',
    stepNumClass: 'bg-[#FEF2F2] text-[#A6362F] border-[#FECACA]',
    ctaClass: 'bg-[#A6362F] hover:bg-[#8E2B25] text-[#FFFFFF]',
    Icon: RotateCcw,
    primaryTarget: 'repeat',
    showSecondaryPatientLink: false,
  },
  clinicalReview: {
    containerClass: 'border border-[#FDE68A] border-l-[4px] border-l-[#B45309] bg-[#FFFBEB]/70',
    iconBoxClass: 'bg-[#FFFFFF] text-[#B45309] border-[#FDE68A]',
    badgeClass: 'bg-[#B45309] text-[#FFFFFF]',
    stepNumClass: 'bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]',
    ctaClass: 'bg-[#B45309] hover:bg-[#92400E] text-[#FFFFFF]',
    Icon: Stethoscope,
    primaryTarget: 'repeat',
    showSecondaryPatientLink: true,
  },
  standardizeRetest: {
    containerClass: 'border border-[#C8CAC4] border-l-[4px] border-l-[#18191B] bg-[#F4F3EF]',
    iconBoxClass: 'bg-[#FFFFFF] text-[#18191B] border-[#C8CAC4]',
    badgeClass: 'bg-[#18191B] text-[#FFFFFF]',
    stepNumClass: 'bg-[#F4F3EF] text-[#18191B] border-[#C8CAC4]',
    ctaClass: 'bg-[#18191B] hover:bg-[#132826] text-[#FFFFFF]',
    Icon: SlidersHorizontal,
    primaryTarget: 'repeat',
    showSecondaryPatientLink: true,
  },
  baselineEstablished: {
    containerClass: 'border border-[#BBF7D0] border-l-[4px] border-l-[#0F766E] bg-[#F0FDF4]/60',
    iconBoxClass: 'bg-[#FFFFFF] text-[#0F766E] border-[#BBF7D0]',
    badgeClass: 'bg-[#0F766E] text-[#FFFFFF]',
    stepNumClass: 'bg-[#F0FDF4] text-[#0F766E] border-[#BBF7D0]',
    ctaClass: 'bg-[#0F766E] hover:bg-[#115E59] text-[#FFFFFF]',
    Icon: ClipboardCheck,
    primaryTarget: 'patient',
    showSecondaryPatientLink: false,
  },
  routineMonitoring: {
    containerClass: 'border border-[#BBF7D0] border-l-[4px] border-l-[#0F766E] bg-[#F0FDF4]/60',
    iconBoxClass: 'bg-[#FFFFFF] text-[#0F766E] border-[#BBF7D0]',
    badgeClass: 'bg-[#0F766E] text-[#FFFFFF]',
    stepNumClass: 'bg-[#F0FDF4] text-[#0F766E] border-[#BBF7D0]',
    ctaClass: 'bg-[#0F766E] hover:bg-[#115E59] text-[#FFFFFF]',
    Icon: CheckCircle2,
    primaryTarget: 'patient',
    showSecondaryPatientLink: false,
  },
};

export const AssessmentReportPage: React.FC = () => {
  const { assessmentId } = useParams<{ assessmentId: string }>();
  const navigate = useNavigate();
  const { t, dict } = useTranslation();
  const auth = useOptionalAuth();

  const [assessment, setAssessment] = useState<AssessmentDetail | null>(null);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [patientVisits, setPatientVisits] = useState<AssessmentSummary[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<{ message: string; isUnavailable: boolean; isNotFound?: boolean } | null>(null);
  const [isTriggeringAnalysis, setIsTriggeringAnalysis] = useState<boolean>(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [simpleMode, setSimpleMode] = useState<boolean>(true);
  const [isExportingPdf, setIsExportingPdf] = useState<boolean>(false);
  const [pdfExportError, setPdfExportError] = useState<string | null>(null);
  const [showHandoffTemplate, setShowHandoffTemplate] = useState<boolean>(false);
  const clinicalHandoffRef = useRef<HTMLDivElement>(null);

  const fetchReport = async () => {
    if (!assessmentId) return;
    setLoading(true);
    setError(null);
    setActionError(null);
    try {
      const data = await getAssessment(assessmentId);
      setAssessment(data);

      getPatients()
        .then((list) => {
          if (Array.isArray(list)) setPatients(list);
        })
        .catch(() => {});

      if (data.patient_id) {
        getPatientHistory(data.patient_id)
          .then((hist) => {
            if (Array.isArray(hist)) setPatientVisits(hist);
          })
          .catch(() => {});
      }
    } catch (err: unknown) {
      if (err instanceof ApiClientError) {
        setError({
          message: err.message,
          isUnavailable: err.isUnavailable,
          isNotFound: err.status === 404,
        });
      } else if (err instanceof Error) {
        setError({ message: err.message, isUnavailable: false });
      } else {
        setError({ message: t('reportPage.fetchError'), isUnavailable: true });
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReport();
  }, [assessmentId]);

  const handleRunAnalysisNow = async () => {
    if (!assessment) return;
    setIsTriggeringAnalysis(true);
    setActionError(null);
    try {
      soundFx.playClick();
      const updated = await triggerAnalysis(assessment.assessment_id);
      setAssessment(updated);
      soundFx.playSuccess();
    } catch (err: unknown) {
      setActionError(
        err instanceof Error ? err.message : 'Unable to execute analysis pipeline.'
      );
    } finally {
      setIsTriggeringAnalysis(false);
    }
  };

  const handleExportPdf = async () => {
    if (!assessment) return;
    soundFx.playClick();
    setIsExportingPdf(true);
    setPdfExportError(null);
    setShowHandoffTemplate(true);
    // Allow React to mount the off-screen template and paint Recharts SVGs before capture
    await new Promise<void>((resolve) => {
      if (typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function') {
        window.requestAnimationFrame(() => {
          window.requestAnimationFrame(() => setTimeout(resolve, 120));
        });
      } else {
        setTimeout(resolve, 120);
      }
    });
    try {
      if (!clinicalHandoffRef.current) {
        throw new Error(t('reportPage.pdfExportError'));
      }
      const patientCode =
        assessment.pseudonymous_code ||
        patients.find((p) => p.patient_id === assessment.patient_id)?.pseudonymous_code ||
        assessment.patient_id;
      await exportClinicalSummaryPdf(
        clinicalHandoffRef.current,
        patientCode,
        assessment.assessment_at
      );
      soundFx.playSuccess();
    } catch (err: unknown) {
      setPdfExportError(
        err instanceof Error ? err.message : t('reportPage.pdfExportError')
      );
    } finally {
      setIsExportingPdf(false);
      setShowHandoffTemplate(false);
    }
  };

  if (loading) {
    return (
      <div className="panel-folio p-16 text-center">
        <LoadingSpinner label={t('reportPage.loadingLabel')} />
      </div>
    );
  }

  if (error || !assessment) {
    return (
      <div className="space-y-4 max-w-3xl mx-auto text-[#18191B]">
        <Link
          to="/patients"
          onClick={() => soundFx.playClick()}
          className="link-editorial text-xs font-semibold"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{t('reportPage.backToRegistry')}</span>
        </Link>
        <ErrorAlert
          message={error?.message || t('reportPage.notRetrieved')}
          isUnavailable={error?.isUnavailable}
          onRetry={error?.isNotFound ? undefined : fetchReport}
        />
        {error?.isNotFound && (
          <div className="panel-folio p-5 flex flex-wrap items-center justify-between gap-4">
            <p className="text-xs text-[#52555A] font-sans leading-relaxed max-w-xl">
              This assessment session is no longer stored on the backend (for example, after a server restart or database reset). Start a new assessment or open an existing report from the directory.
            </p>
            <div className="flex flex-wrap items-center gap-2.5">
              <Link
                to="/assessments/new"
                onClick={() => soundFx.playClick()}
                className="btn-editorial-primary rounded-[2px]"
              >
                <span>{t('processingPage.startNewTest')}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <Link
                to="/reports"
                onClick={() => soundFx.playClick()}
                className="btn-editorial-secondary rounded-[2px]"
              >
                <span>{t('nav.reports')}</span>
              </Link>
            </div>
          </div>
        )}
      </div>
    );
  }

  const pupilFeatures = assessment.pupil?.features || {};
  const pursuitFeatures = assessment.pursuit?.features || {};

  const isInsufficientQuality =
    assessment.quality_status === 'insufficient' ||
    assessment.quality?.status === 'insufficient' ||
    assessment.pupil?.status === 'insufficient_quality' ||
    assessment.pursuit?.status === 'insufficient_quality';

  const guidanceKey = resolvePatientGuidanceKey(assessment, isInsufficientQuality);
  const guidanceCopy = dict.reportPage.patientNextSteps[guidanceKey];
  const guidanceTheme = GUIDANCE_THEME[guidanceKey];
  const GuidanceIcon = guidanceTheme.Icon;
  const repeatHref = `/assessments/new?patientId=${assessment.patient_id}`;
  const patientRecordHref = assessment.patient_id ? `/patients/${assessment.patient_id}` : '/patients';
  const primaryHref = guidanceTheme.primaryTarget === 'repeat' ? repeatHref : patientRecordHref;

  const currentPatient = patients.find((p) => p.patient_id === assessment.patient_id);
  const displayPatientCode =
    assessment.pseudonymous_code || currentPatient?.pseudonymous_code || assessment.patient_id;
  const latestCompletedVisit = patientVisits.find(
    (v) => v.status === 'complete' && v.assessment_id !== assessment.assessment_id
  );
  const continueCaptureHref =
    assessment.test_type === 'smooth_pursuit' || assessment.has_pupil_video
      ? `/assessments/${assessment.assessment_id}/pursuit-test`
      : `/assessments/${assessment.assessment_id}/pupil-test`;
  const isIncompleteSession = assessment.status !== 'complete';

  const handlePatientSwitch = (targetPatientId: string) => {
    const target = patients.find((p) => p.patient_id === targetPatientId);
    if (!target) return;
    soundFx.playClick();
    const targetReportId = target.latest_completed_assessment_id || target.latest_assessment_id;
    if (targetReportId) {
      navigate(`/assessments/${targetReportId}/report`);
    } else {
      navigate(`/patients/${target.patient_id}`);
    }
  };

  const patientSummary = buildPatientSituationSummary(assessment);
  const pupilUnit = pupilFeatures.baseline_diameter?.unit || 'mm';

  const toneBadgeClasses = (tone: Tone) => {
    switch (tone) {
      case 'good':
        return 'bg-[#F0FDF4] text-[#0F766E] border-[#BBF7D0]';
      case 'warn':
        return 'bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]';
      case 'alert':
        return 'bg-[#FEF2F2] text-[#A6362F] border-[#FECACA]';
      default:
        return 'bg-[#F4F3EF] text-[#52555A] border-[#E2E3E0]';
    }
  };

  const summaryPalette = {
    typical: {
      box: 'bg-[#F0FDF4]/60 border-[#BBF7D0] border-l-[3px] border-l-[#0F766E]',
      badge: 'bg-[#FFFFFF] text-[#0F766E] border-[#BBF7D0]',
      iconColor: 'text-[#0F766E]',
    },
    attention: {
      box: 'bg-[#FFFBEB]/70 border-[#FDE68A] border-l-[3px] border-l-[#B45309]',
      badge: 'bg-[#FFFFFF] text-[#B45309] border-[#FDE68A]',
      iconColor: 'text-[#B45309]',
    },
    review: {
      box: 'bg-[#FEF2F2]/70 border-[#FECACA] border-l-[3px] border-l-[#A6362F]',
      badge: 'bg-[#FFFFFF] text-[#A6362F] border-[#FECACA]',
      iconColor: 'text-[#A6362F]',
    },
    retake: {
      box: 'bg-[#FEF2F2]/70 border-[#FECACA] border-l-[3px] border-l-[#A6362F]',
      badge: 'bg-[#FFFFFF] text-[#A6362F] border-[#FECACA]',
      iconColor: 'text-[#A6362F]',
    },
  }[patientSummary.level];

  return (
    <div className="max-w-5xl mx-auto space-y-6 text-[#18191B]">
      {/* Top Action & Switcher Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 print:hidden">
        <div className="flex flex-wrap items-center gap-4">
          <Link
            to={assessment.patient_id ? `/patients/${assessment.patient_id}` : '/patients'}
            onClick={() => soundFx.playClick()}
            className="link-editorial text-xs font-semibold"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{t('reportPage.backToRecord')}</span>
          </Link>
          <Link
            to="/reports"
            onClick={() => soundFx.playClick()}
            className="inline-flex items-center gap-1.5 text-xs font-mono text-[#52555A] hover:text-[#18191B] transition-colors"
          >
            <FolderOpen className="w-3.5 h-3.5" />
            <span>All Reports</span>
          </Link>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {patients.length > 0 && (
            <select
              value={assessment.patient_id}
              onChange={(e) => handlePatientSwitch(e.target.value)}
              aria-label="Switch participant report"
              className="px-2.5 py-1.5 text-xs font-mono bg-[#FFFFFF] border border-[#C8CAC4] rounded-[2px] text-[#18191B] focus:outline-none focus:border-[#18191B]"
            >
              {patients.map((p) => (
                <option key={p.patient_id} value={p.patient_id}>
                  {p.pseudonymous_code} ({p.assessment_count ?? 0} visits)
                </option>
              ))}
            </select>
          )}
          {patientVisits.length > 1 && (
            <select
              value={assessment.assessment_id}
              onChange={(e) => {
                soundFx.playClick();
                navigate(`/assessments/${e.target.value}/report`);
              }}
              aria-label="Switch visit report"
              className="px-2.5 py-1.5 text-xs font-mono bg-[#FFFFFF] border border-[#C8CAC4] rounded-[2px] text-[#18191B] focus:outline-none focus:border-[#18191B]"
            >
              {patientVisits.map((v, idx) => (
                <option key={v.assessment_id} value={v.assessment_id}>
                  Visit #{patientVisits.length - idx} · {formatDate(v.assessment_at)} ({v.status})
                </option>
              ))}
            </select>
          )}
          <div className="inline-flex rounded-[2px] border border-[#C8CAC4] divide-x divide-[#C8CAC4] bg-[#FFFFFF] text-[11px] font-mono">
            <button
              type="button"
              onClick={() => setSimpleMode(true)}
              className={`px-2.5 py-1.5 transition-colors ${
                simpleMode ? 'bg-[#18191B] text-[#FFFFFF] font-semibold' : 'text-[#52555A] hover:bg-[#F4F3EF]'
              }`}
            >
              Simple View
            </button>
            <button
              type="button"
              onClick={() => setSimpleMode(false)}
              className={`px-2.5 py-1.5 transition-colors ${
                !simpleMode ? 'bg-[#18191B] text-[#FFFFFF] font-semibold' : 'text-[#52555A] hover:bg-[#F4F3EF]'
              }`}
            >
              Clinical Detail
            </button>
          </div>
          <button
            type="button"
            onClick={() => {
              soundFx.playClick();
              window.print();
            }}
            className="btn-editorial-secondary py-1.5 px-3 text-xs font-mono rounded-[2px]"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>{t('reportPage.printReport')}</span>
          </button>
          <TactileButton
            type="button"
            variant="outline"
            size="sm"
            onClick={handleExportPdf}
            disabled={isExportingPdf}
            className="btn-editorial-secondary py-1.5 px-3 text-xs font-mono rounded-[2px]"
          >
            {isExportingPdf ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <FileDown className="w-3.5 h-3.5" />
            )}
            <span>{isExportingPdf ? t('reportPage.pdfGenerating') : t('reportPage.exportClinicalPdf')}</span>
          </TactileButton>
        </div>
      </div>

      {/* Main Clinical Telemetry Dossier */}
      <div className="panel-folio border-t-[3px] border-t-[#132826] print:border-none print:shadow-none overflow-hidden">
        {/* Masthead Header */}
        <div className="p-6 sm:p-10 border-b border-[#E2E3E0] bg-[#F9F9F7]">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div className="space-y-1.5">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-[2px] bg-[#FFFFFF] border border-[#E2E3E0] text-[#18191B]">
                  <FileText className="w-5 h-5 text-[#0F766E]" />
                </div>
                <h1 className="font-serif text-2xl sm:text-3xl font-normal text-[#18191B] tracking-tight">
                  {t('reportPage.reportTitle')}
                </h1>
              </div>
              <p className="text-xs text-[#52555A] font-mono">
                {t('reportPage.sessionId')}{' '}
                <span className="text-[#18191B] font-semibold">{assessment.assessment_id}</span> ·{' '}
                {t('reportPage.protocolLabel')}{' '}
                <span className="text-[#18191B] font-semibold">
                  {assessment.protocol_version || 'ocutrack-protocol-0.1'}
                </span>
              </p>
            </div>

            <div className="flex flex-col sm:items-end gap-2">
              <StatusBadge type="assessment" status={assessment.status} />
              <StatusBadge type="quality" status={assessment.quality?.status || assessment.quality_status} />
            </div>
          </div>

          {/* 4-Column Hairline Metadata Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 border border-[#E2E3E0] divide-y sm:divide-y-0 sm:divide-x divide-[#E2E3E0] bg-[#FFFFFF] rounded-[2px] mt-6 text-xs font-mono">
            <div className="p-3.5 space-y-1">
              <span className="text-[#7A7E85] block text-[10px] uppercase tracking-[0.1em] font-semibold">
                {t('reportPage.pseudonymousId')}
              </span>
              <Link
                to={patientRecordHref}
                className="font-semibold text-[#18191B] hover:underline flex items-center gap-1.5 text-sm"
              >
                <User className="w-3.5 h-3.5 text-[#52555A]" />
                {displayPatientCode}
              </Link>
            </div>
            <div className="p-3.5 space-y-1">
              <span className="text-[#7A7E85] block text-[10px] uppercase tracking-[0.1em] font-semibold">
                {t('reportPage.capturedTimestamp')}
              </span>
              <span className="font-medium text-[#18191B] flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-[#52555A]" />
                {formatDate(assessment.assessment_at)}
              </span>
            </div>
            <div className="p-3.5 space-y-1">
              <span className="text-[#7A7E85] block text-[10px] uppercase tracking-[0.1em] font-semibold">
                {t('reportPage.qualityUsability')}
              </span>
              <span className={`font-semibold ${isInsufficientQuality ? 'text-[#A6362F]' : 'text-[#0F766E]'}`}>
                {assessment.quality?.usable_frame_ratio !== undefined && assessment.quality?.usable_frame_ratio !== null
                  ? t('reportPage.usableSuffix', { pct: (assessment.quality.usable_frame_ratio * 100).toFixed(1) })
                  : t('reportPage.acceptableFallback')}
              </span>
            </div>
            <div className="p-3.5 space-y-1">
              <span className="text-[#7A7E85] block text-[10px] uppercase tracking-[0.1em] font-semibold">
                {t('reportPage.reviewStatus')}
              </span>
              <span className="font-medium text-[#18191B]">
                {assessment.review_message ? t('reportPage.reviewed') : t('reportPage.awaitingReview')}
              </span>
            </div>
          </div>
        </div>

        {/* Report Body */}
        <div className="p-6 sm:p-10 space-y-8 bg-[#FFFFFF]">
          {/* Actionable Incomplete Session Banner */}
          {isIncompleteSession && (
            <div className="p-5 bg-[#F4F3EF] border border-[#C8CAC4] border-l-[3px] border-l-[#18191B] rounded-[2px] text-xs text-[#18191B] space-y-3 font-mono print:hidden">
              <div className="flex items-start gap-3">
                <Video className="w-5 h-5 text-[#18191B] shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <h4 className="font-semibold text-sm uppercase tracking-wider text-[#18191B]">
                    {assessment.status === 'created'
                      ? 'Assessment Capture Pending — No Video Uploaded Yet'
                      : assessment.status === 'failed'
                        ? 'Analysis Pipeline Did Not Complete'
                        : 'Recordings Uploaded — Ready for Biometric Analysis'}
                  </h4>
                  <p className="leading-relaxed text-[#52555A] font-sans">
                    {assessment.status === 'created'
                      ? 'This session was initialized without completing the video recording or calibrated benchmark upload, so biometric curves are not yet populated.'
                      : assessment.status === 'failed'
                        ? 'The previous analysis run encountered an error. You can retry analysis or record a new capture.'
                        : 'Uploaded video streams are awaiting analysis extraction.'}
                  </p>
                </div>
              </div>
              {actionError && <ErrorAlert message={actionError} />}
              <div className="flex flex-wrap items-center gap-3 pt-1">
                {assessment.status === 'created' && (
                  <Link
                    to={continueCaptureHref}
                    onClick={() => soundFx.playClick()}
                    className="btn-editorial-primary rounded-[2px]"
                  >
                    <Video className="w-3.5 h-3.5" />
                    <span>Capture / Upload Video Now</span>
                  </Link>
                )}
                {(assessment.status === 'uploaded' ||
                  assessment.status === 'failed' ||
                  assessment.has_pupil_video ||
                  assessment.has_pursuit_video) && (
                  <button
                    type="button"
                    onClick={handleRunAnalysisNow}
                    disabled={isTriggeringAnalysis}
                    className="btn-editorial-primary rounded-[2px]"
                  >
                    {isTriggeringAnalysis ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Play className="w-3.5 h-3.5" />
                    )}
                    <span>{isTriggeringAnalysis ? 'Running Analysis...' : 'Run Analysis Now'}</span>
                  </button>
                )}
                {latestCompletedVisit && (
                  <Link
                    to={`/assessments/${latestCompletedVisit.assessment_id}/report`}
                    onClick={() => soundFx.playClick()}
                    className="btn-editorial-secondary rounded-[2px]"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>View Latest Completed Report</span>
                  </Link>
                )}
              </div>
            </div>
          )}

          {/* Plain-Language Patient Situation Summary */}
          <div className={`p-6 rounded-[2px] border space-y-4 ${summaryPalette.box}`}>
            <div className="flex items-start gap-3">
              <div className={`p-2 rounded-[2px] bg-[#FFFFFF] border border-[#E2E3E0] shrink-0 ${summaryPalette.iconColor}`}>
                {patientSummary.level === 'typical' ? (
                  <CheckCircle2 className="w-5 h-5" />
                ) : patientSummary.level === 'attention' ? (
                  <AlertTriangle className="w-5 h-5" />
                ) : (
                  <ShieldAlert className="w-5 h-5" />
                )}
              </div>
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-[10px] uppercase tracking-[0.12em] font-semibold text-[#52555A] flex items-center gap-1">
                    <Sparkles className="w-3 h-3" />
                    Plain-Language Patient Summary
                  </span>
                  <span className={`px-2 py-0.5 rounded-[2px] text-[10px] font-mono uppercase tracking-wider font-semibold border ${summaryPalette.badge}`}>
                    {patientSummary.badgeText}
                  </span>
                </div>
                <h2 className="font-serif text-xl sm:text-2xl text-[#18191B] font-normal">
                  {patientSummary.headline}
                </h2>
                <p className="text-xs sm:text-sm text-[#52555A] font-sans leading-relaxed">
                  {patientSummary.summaryText}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 border border-[#E2E3E0] divide-y md:divide-y-0 md:divide-x divide-[#E2E3E0] bg-[#FFFFFF] rounded-[2px]">
              <div className="p-4 space-y-2">
                <h3 className="font-mono text-[10px] uppercase tracking-[0.12em] font-semibold text-[#18191B]">
                  What We Observed
                </h3>
                <ul className="space-y-1.5 text-xs font-sans text-[#52555A]">
                  {patientSummary.highlights.map((h, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span
                        className={`mt-1.5 w-1.5 h-1.5 rounded-[1px] shrink-0 ${
                          h.tone === 'good'
                            ? 'bg-[#0F766E]'
                            : h.tone === 'warn'
                              ? 'bg-[#B45309]'
                              : h.tone === 'alert'
                                ? 'bg-[#A6362F]'
                                : 'bg-[#7A7E85]'
                        }`}
                      />
                      <span>{h.text}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="p-4 space-y-2">
                <h3 className="font-mono text-[10px] uppercase tracking-[0.12em] font-semibold text-[#18191B] flex items-center gap-1.5">
                  <ClipboardCheck className="w-3.5 h-3.5 text-[#0F766E]" />
                  Suggested Next Steps for Patient
                </h3>
                <ol className="list-decimal list-inside space-y-1.5 text-xs font-sans text-[#52555A]">
                  {patientSummary.recommendations.map((rec, i) => (
                    <li key={i} className="leading-relaxed">{rec}</li>
                  ))}
                </ol>
              </div>
            </div>

            <p className="text-[11px] font-mono text-[#7A7E85]">{patientSummary.disclaimerNote}</p>
          </div>

          {/* Insufficient Quality Alert */}
          {isInsufficientQuality && (
            <div className="p-5 bg-[#FEF2F2] border border-[#FECACA] border-l-[3px] border-l-[#A6362F] rounded-[2px] text-xs text-[#18191B] space-y-3 font-mono">
              <div className="flex items-start gap-3">
                <ShieldAlert className="w-5 h-5 text-[#A6362F] shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <h4 className="font-semibold text-sm uppercase tracking-wider text-[#A6362F]">
                    {t('reportPage.insufficientTitle')}
                  </h4>
                  <p className="leading-relaxed text-[#52555A] font-sans">
                    {t('reportPage.insufficientDesc')}
                  </p>
                </div>
              </div>
              {Array.isArray(dict.reportPage.ruralTips) && dict.reportPage.ruralTips.length > 0 && (
                <div className="bg-[#FFFFFF] border border-[#FECACA] rounded-[2px] p-3.5 space-y-1.5 font-sans">
                  <h5 className="font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-[#18191B]">
                    {t('reportPage.ruralTipsTitle')}
                  </h5>
                  <ul className="list-disc list-inside space-y-1 text-[#52555A] text-[11px] leading-relaxed">
                    {dict.reportPage.ruralTips.map((tip, idx) => (
                      <li key={idx}>{tip}</li>
                    ))}
                  </ul>
                </div>
              )}
              <div className="flex items-center gap-3 pt-1">
                <Link
                  to={`/assessments/new?patientId=${assessment.patient_id}`}
                  onClick={() => soundFx.playClick()}
                  className="btn-editorial-primary rounded-[2px]"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>{t('reportPage.repeatAssessment')}</span>
                </Link>
              </div>
            </div>
          )}

          {assessment.review_message && (
            <div className="p-4 bg-[#F9F9F7] border border-[#E2E3E0] rounded-[2px] text-xs space-y-1 font-mono">
              <span className="font-semibold block uppercase tracking-[0.12em] text-[#18191B]">
                {t('reportPage.automatedFinding')}
              </span>
              <p className="leading-relaxed text-[#52555A] font-sans">{assessment.review_message}</p>
            </div>
          )}

          {assessment.warnings && assessment.warnings.length > 0 && (
            <div className="p-4 bg-[#FFFBEB] border border-[#FDE68A] border-l-[3px] border-l-[#B45309] rounded-[2px] text-xs text-[#B45309] space-y-1 font-mono">
              <div className="flex items-center gap-1.5 font-semibold">
                <AlertTriangle className="w-4 h-4 text-[#B45309]" />
                <span>{t('reportPage.qualityFlags')}</span>
              </div>
              <ul className="list-disc list-inside space-y-0.5 text-[#52555A] font-sans">
                {assessment.warnings.map((w, i) => (
                  <li key={i}>{w}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Section 01: Pupil Light Reflex Measurements */}
          <div className="space-y-4 pt-2">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 pb-3 border-b border-[#E2E3E0]">
              <div className="flex items-center gap-2">
                <span className="font-serif italic text-base text-[#A6362F]">01.</span>
                <Eye className="w-4 h-4 text-[#18191B]" />
                <h3 className="text-[11px] font-mono uppercase tracking-[0.12em] text-[#18191B] font-semibold">
                  {t('reportPage.section1Title')}
                </h3>
              </div>
              <span className="text-xs font-sans text-[#52555A]">
                How quickly and clearly the pupil shrinks when light flashes
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs font-mono">
              {Object.keys(pupilFeatures).length > 0 ? (
                Object.entries(pupilFeatures).map(([key, item]) => {
                  const interp = interpretMetric(key, item, pupilFeatures);
                  const displayUnit =
                    simpleMode && item.unit === 'px_or_normalized'
                      ? 'px'
                      : simpleMode && item.unit === 'px_or_normalized per second'
                        ? 'px/s'
                        : item.unit;

                  return (
                    <div key={key} className="bg-[#F9F9F7] border border-[#E2E3E0] rounded-[2px] p-4 space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[#18191B] font-sans font-semibold text-xs">
                          {interp.plainLabel}
                        </span>
                        {!isInsufficientQuality && (
                          <span className={`px-2 py-0.5 rounded-[2px] text-[10px] font-mono uppercase tracking-wider font-semibold border ${toneBadgeClasses(interp.tone)}`}>
                            {interp.statusLabel}
                          </span>
                        )}
                      </div>
                      <span className="text-[#7A7E85] block truncate text-[10px] uppercase tracking-wider">
                        {item.label || key}
                      </span>
                      <div className="flex items-baseline gap-1.5 pt-0.5">
                        <span className="font-serif text-2xl font-normal text-[#18191B]">
                          {isInsufficientQuality
                            ? t('reportPage.unvalidated')
                            : item.value !== null
                              ? item.value
                              : t('reportPage.notAvailable')}
                        </span>
                        <span className="text-[11px] text-[#52555A] font-mono">
                          {isInsufficientQuality ? t('reportPage.repeatTest') : displayUnit}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#52555A] font-sans leading-snug">
                        {interp.plainMeaning}
                      </p>
                    </div>
                  );
                })
              ) : (
                <div className="col-span-full p-4 bg-[#F9F9F7] rounded-[2px] border border-[#E2E3E0] text-[#52555A] text-xs font-mono">
                  {t('reportPage.pupilPending')}
                </div>
              )}
            </div>

            <div className="pt-2">
              <PupilCurveChart series={assessment.pupil?.series} unit={pupilUnit} />
            </div>
          </div>

          {/* Section 02: Smooth Pursuit Kinematics */}
          <div className="space-y-4 pt-6 border-t border-[#E2E3E0]">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 pb-3 border-b border-[#E2E3E0]">
              <div className="flex items-center gap-2">
                <span className="font-serif italic text-base text-[#A6362F]">02.</span>
                <Crosshair className="w-4 h-4 text-[#18191B]" />
                <h3 className="text-[11px] font-mono uppercase tracking-[0.12em] text-[#18191B] font-semibold">
                  {t('reportPage.section2Title')}
                </h3>
              </div>
              <span className="text-xs font-sans text-[#52555A]">
                How smoothly the eyes follow a moving dot across the screen
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs font-mono">
              {Object.keys(pursuitFeatures).length > 0 ? (
                Object.entries(pursuitFeatures).map(([key, item]) => {
                  const interp = interpretMetric(key, item, pursuitFeatures);
                  const displayValue =
                    simpleMode &&
                    !isInsufficientQuality &&
                    item.value !== null &&
                    (key === 'tracking_continuity' || key === 'mean_tracking_error')
                      ? `${Math.round(item.value * 100)}`
                      : isInsufficientQuality
                        ? t('reportPage.unvalidated')
                        : item.value !== null
                          ? item.value
                          : t('reportPage.notAvailable');
                  const displayUnit =
                    simpleMode &&
                    !isInsufficientQuality &&
                    item.value !== null &&
                    (key === 'tracking_continuity' || key === 'mean_tracking_error')
                      ? '%'
                      : isInsufficientQuality
                        ? t('reportPage.repeatTest')
                        : item.unit || t('reportPage.ratioUnit');

                  return (
                    <div key={key} className="bg-[#F9F9F7] border border-[#E2E3E0] rounded-[2px] p-4 space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[#18191B] font-sans font-semibold text-xs">
                          {interp.plainLabel}
                        </span>
                        {!isInsufficientQuality && (
                          <span className={`px-2 py-0.5 rounded-[2px] text-[10px] font-mono uppercase tracking-wider font-semibold border ${toneBadgeClasses(interp.tone)}`}>
                            {interp.statusLabel}
                          </span>
                        )}
                      </div>
                      <span className="text-[#7A7E85] block truncate text-[10px] uppercase tracking-wider">
                        {item.label || key}
                      </span>
                      <div className="flex items-baseline gap-1.5 pt-0.5">
                        <span className="font-serif text-2xl font-normal text-[#18191B]">
                          {displayValue}
                        </span>
                        <span className="text-[11px] text-[#52555A] font-mono">
                          {displayUnit}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#52555A] font-sans leading-snug">
                        {interp.plainMeaning}
                      </p>
                    </div>
                  );
                })
              ) : (
                <div className="col-span-full p-4 bg-[#F9F9F7] rounded-[2px] border border-[#E2E3E0] text-[#52555A] text-xs font-mono">
                  {t('reportPage.pursuitPending')}
                </div>
              )}
            </div>

            <div className="pt-2">
              <SmoothPursuitChart series={assessment.pursuit?.series} />
            </div>
          </div>

          {/* Section 03: Longitudinal Baseline Comparison */}
          <div className="space-y-4 pt-6 border-t border-[#E2E3E0]">
            <div className="flex items-center gap-2 pb-3 border-b border-[#E2E3E0]">
              <span className="font-serif italic text-base text-[#A6362F]">03.</span>
              <Activity className="w-4 h-4 text-[#18191B]" />
              <h3 className="text-[11px] font-mono uppercase tracking-[0.12em] text-[#18191B] font-semibold">
                {t('reportPage.section3Title')}
              </h3>
            </div>

            <BaselineComparisonView comparison={assessment.longitudinal_comparison} />
          </div>

          {/* Section 04: Experimental Temporal Convolutional Network */}
          <div className="space-y-4 pt-6 border-t border-[#E2E3E0]">
            <div className="flex items-center gap-2 pb-3 border-b border-[#E2E3E0]">
              <span className="font-serif italic text-base text-[#A6362F]">04.</span>
              <Cpu className="w-4 h-4 text-[#18191B]" />
              <h3 className="text-[11px] font-mono uppercase tracking-[0.12em] text-[#18191B] font-semibold">
                {t('reportPage.section4Title')}
              </h3>
            </div>

            <SequenceDynamicsSection
              assessment={assessment}
              isInsufficientQuality={isInsufficientQuality}
              modelPrefixLabel={t('reportPage.modelPrefix')}
              experimentalBadgeLabel={t('reportPage.experimentalOutput')}
              defaultNotes={t('reportPage.tcnDefaultNotes')}
            />
          </div>

          {/* Highlighted Patient Next Steps & Action Plan */}
          <section
            aria-label={dict.reportPage.patientNextSteps.sectionLabel}
            data-testid="patient-next-steps"
            className={`rounded-[2px] p-6 sm:p-7 space-y-5 ${guidanceTheme.containerClass}`}
          >
            <div className="flex items-start gap-3.5">
              <div className={`p-2.5 rounded-[2px] border shrink-0 ${guidanceTheme.iconBoxClass}`}>
                <GuidanceIcon className="w-5 h-5" aria-hidden="true" />
              </div>
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[10px] font-mono uppercase tracking-[0.14em] font-semibold text-[#52555A]">
                    {dict.reportPage.patientNextSteps.sectionLabel}
                  </span>
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-[2px] text-[10px] font-mono font-semibold uppercase tracking-wider ${guidanceTheme.badgeClass}`}>
                    {guidanceCopy.badge}
                  </span>
                </div>
                <h3 className="font-serif text-xl sm:text-2xl font-normal text-[#18191B] tracking-tight">
                  {guidanceCopy.title}
                </h3>
                <p className="text-sm text-[#52555A] leading-relaxed font-sans">
                  {guidanceCopy.summary}
                </p>
              </div>
            </div>

            <ol className="grid grid-cols-1 md:grid-cols-3 border border-[#E2E3E0] divide-y md:divide-y-0 md:divide-x divide-[#E2E3E0] bg-[#FFFFFF] rounded-[2px]">
              {guidanceCopy.steps.map((step, idx) => (
                <li key={idx} className="p-4 flex items-start gap-3">
                  <span
                    className={`w-6 h-6 rounded-[2px] border flex items-center justify-center font-mono text-xs font-semibold shrink-0 ${guidanceTheme.stepNumClass}`}
                  >
                    {idx + 1}
                  </span>
                  <span className="text-xs text-[#18191B] leading-relaxed font-sans font-medium">
                    {step}
                  </span>
                </li>
              ))}
            </ol>

            <div className="flex flex-wrap items-center gap-3 pt-1 print:hidden">
              <Link
                to={primaryHref}
                onClick={() => soundFx.playClick()}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-[2px] text-[11px] font-mono uppercase tracking-[0.1em] font-semibold transition-colors ${guidanceTheme.ctaClass}`}
              >
                <span>{guidanceCopy.ctaLabel}</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
              {guidanceTheme.showSecondaryPatientLink && 'secondaryCtaLabel' in guidanceCopy && (
                <Link
                  to={patientRecordHref}
                  onClick={() => soundFx.playClick()}
                  className="btn-editorial-secondary rounded-[2px]"
                >
                  <span>{guidanceCopy.secondaryCtaLabel}</span>
                </Link>
              )}
            </div>
          </section>

          {/* Regulatory Disclaimer Banner */}
          <div className="mt-8 bg-[#F9F9F7] border border-[#E2E3E0] border-l-[3px] border-l-[#B45309] rounded-[2px] p-5 flex items-start gap-3.5 text-xs text-[#52555A] leading-relaxed font-sans">
            <div className="p-2 rounded-[2px] bg-[#FFFBEB] text-[#B45309] border border-[#FDE68A] shrink-0">
              <ShieldAlert className="w-4 h-4" />
            </div>
            <div className="space-y-0.5">
              <p className="font-semibold uppercase tracking-[0.12em] font-mono text-[#18191B] text-[11px]">
                {t('reportPage.regulatoryNoticeTitle')}
              </p>
              <p className="text-[#52555A]">{t('common.disclaimer', NON_DIAGNOSTIC_DISCLAIMER)}</p>
            </div>
          </div>
        </div>
      </div>

      {/* PDF Export error alert */}
      {pdfExportError && (
        <div className="mt-4 print:hidden">
          <ErrorAlert message={pdfExportError} />
        </div>
      )}

      {/* Off-screen ClinicalHandoffTemplate — mounted on demand off-screen (kept visible for html2canvas) */}
      {showHandoffTemplate && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: '-9999px',
            width: 794,
            pointerEvents: 'none',
            zIndex: -1,
          }}
          aria-hidden="true"
          data-testid="clinical-handoff-offscreen"
        >
          <ClinicalHandoffTemplate
            ref={clinicalHandoffRef}
            assessment={assessment}
            patientCode={displayPatientCode}
            ageBand={currentPatient?.age_band}
            facilityId={auth?.user?.ward}
            staffId={auth?.user ? `${auth.user.name} (${auth.user.email || auth.user.id})` : undefined}
            patientVisits={patientVisits}
          />
        </div>
      )}
    </div>
  );
};

export default AssessmentReportPage;
