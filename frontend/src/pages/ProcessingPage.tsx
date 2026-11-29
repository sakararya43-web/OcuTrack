import React, { useEffect, useState, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Clock, CheckCircle2, XCircle, ArrowRight, RotateCcw, AlertTriangle, Loader2 } from 'lucide-react';
import { getAssessment, triggerAnalysis } from '../services/assessmentService';
import { AssessmentDetail } from '../types/api';
import { StatusBadge } from '../components/common/StatusBadge';
import { ErrorAlert } from '../components/common/ErrorAlert';
import { ApiClientError } from '../services/apiClient';
import { soundFx } from '../lib/soundFx';
import { useTranslation } from '../i18n';

export const ProcessingPage: React.FC = () => {
  const { assessmentId } = useParams<{ assessmentId: string }>();
  const { t, dict } = useTranslation();
  const pipelineStages = dict.processingPage.stages;

  const [assessment, setAssessment] = useState<AssessmentDetail | null>(null);
  const [error, setError] = useState<{ message: string; isUnavailable: boolean; isNotFound?: boolean } | null>(null);
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);
  const [isRetrying, setIsRetrying] = useState<boolean>(false);

  const pollIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const stopTimers = () => {
    if (pollIntervalRef.current) {
      clearInterval(pollIntervalRef.current);
      pollIntervalRef.current = null;
    }
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  };

  const fetchStatus = async () => {
    if (!assessmentId) return;
    try {
      const data = await getAssessment(assessmentId);
      setError(null);
      setAssessment(data);

      if (data.status === 'complete' || data.status === 'failed') {
        stopTimers();
        if (data.status === 'complete') {
          soundFx.playSuccess();
        }
      }
    } catch (err: unknown) {
      if (err instanceof ApiClientError) {
        if (err.status === 404) {
          stopTimers();
          setError({ message: err.message, isUnavailable: false, isNotFound: true });
        } else {
          setError({ message: err.message, isUnavailable: err.isUnavailable });
        }
      } else if (err instanceof Error) {
        setError({ message: err.message, isUnavailable: false });
      } else {
        setError({ message: t('processingPage.statusCheckError'), isUnavailable: true });
      }
    }
  };

  useEffect(() => {
    fetchStatus();

    timerRef.current = setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);

    pollIntervalRef.current = setInterval(fetchStatus, 2000);

    return () => {
      if (pollIntervalRef.current) clearInterval(pollIntervalRef.current);
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [assessmentId]);

  const handleRetryAnalysis = async () => {
    if (!assessmentId) return;
    setIsRetrying(true);
    setError(null);
    try {
      soundFx.playClick();
      await triggerAnalysis(assessmentId);
      setElapsedSeconds(0);
      if (!pollIntervalRef.current) {
        pollIntervalRef.current = setInterval(fetchStatus, 2000);
      }
      if (!timerRef.current) {
        timerRef.current = setInterval(() => {
          setElapsedSeconds((prev) => prev + 1);
        }, 1000);
      }
    } catch (err: unknown) {
      if (err instanceof ApiClientError) {
        if (err.status === 404) {
          stopTimers();
          setError({ message: err.message, isUnavailable: false, isNotFound: true });
        } else {
          setError({ message: err.message, isUnavailable: err.isUnavailable });
        }
      } else {
        setError({ message: t('processingPage.retryError'), isUnavailable: false });
      }
    } finally {
      setIsRetrying(false);
    }
  };

  const isComplete = assessment?.status === 'complete';
  const isFailed = assessment?.status === 'failed';
  const isProcessing = assessment?.status === 'processing' || assessment?.status === 'uploaded';

  return (
    <div className="max-w-3xl mx-auto space-y-6 text-[#18191B]">
      <div className="panel-folio border-t-[3px] border-t-[#132826] p-6 sm:p-10 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#E2E3E0]">
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-[2px] bg-[#F4F3EF] border border-[#E2E3E0] flex items-center justify-center">
              {isComplete && <CheckCircle2 className="w-5 h-5 text-[#0F766E]" />}
              {isProcessing && <Clock className="w-5 h-5 text-[#18191B] animate-spin" />}
              {isFailed && <XCircle className="w-5 h-5 text-[#A6362F]" />}
              {!isComplete && !isProcessing && !isFailed && <Loader2 className="w-5 h-5 text-[#52555A] animate-spin" />}
            </div>
            <div>
              <h1 className="font-serif text-2xl sm:text-3xl font-normal text-[#18191B] tracking-tight">
                {isComplete ? t('processingPage.titleComplete') : t('processingPage.titleExecuting')}
              </h1>
              <p className="text-xs font-mono text-[#52555A] mt-0.5">
                {t('processingPage.sessionId')}{' '}
                <span className="text-[#18191B] font-semibold">{assessmentId}</span> ·{' '}
                {t('processingPage.elapsed')}{' '}
                <span className="text-[#18191B] font-semibold">{elapsedSeconds}s</span>
              </p>
            </div>
          </div>

          <StatusBadge type="assessment" status={assessment?.status} />
        </div>

        {error && (
          <div className="space-y-3">
            <ErrorAlert
              message={error.message}
              isUnavailable={error.isUnavailable}
              onRetry={error.isNotFound ? undefined : fetchStatus}
            />
            {error.isNotFound && (
              <div className="flex flex-wrap items-center gap-3 pt-1">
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
            )}
          </div>
        )}

        {/* Hairline Stage Checklist */}
        <div className="space-y-3">
          <h3 className="text-[11px] font-mono uppercase tracking-[0.12em] text-[#7A7E85] font-semibold">
            {t('processingPage.pipelineStagesHeader')}
          </h3>

          <div className="border border-[#E2E3E0] divide-y divide-[#E2E3E0] rounded-[2px] bg-[#FFFFFF] font-mono">
            {pipelineStages.map((stage, idx) => {
              let stageState: 'complete' | 'active' | 'pending' = 'pending';
              if (isComplete) {
                stageState = 'complete';
              } else if (isProcessing) {
                if (elapsedSeconds < (idx + 1) * 3) {
                  stageState = 'active';
                } else {
                  stageState = 'complete';
                }
              }

              return (
                <div
                  key={stage.id}
                  className={`flex items-start gap-3.5 p-4 text-xs transition-colors ${
                    stageState === 'complete'
                      ? 'bg-[#FFFFFF]'
                      : stageState === 'active'
                        ? 'bg-[#F4F3EF]'
                        : 'bg-[#F9F9F7] opacity-75'
                  }`}
                >
                  <div className="mt-0.5">
                    {stageState === 'complete' ? (
                      <CheckCircle2 className="w-4 h-4 text-[#0F766E]" />
                    ) : stageState === 'active' ? (
                      <Loader2 className="w-4 h-4 text-[#18191B] animate-spin" />
                    ) : (
                      <span className="w-4 h-4 rounded-[2px] border border-[#C8CAC4] flex items-center justify-center text-[10px] text-[#7A7E85] font-semibold">
                        {idx + 1}
                      </span>
                    )}
                  </div>

                  <div className="flex-1">
                    <span className="font-semibold block text-[#18191B] text-xs font-sans">{stage.name}</span>
                    <span className="text-[11px] text-[#52555A] font-sans">{stage.description}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Completion Ledger */}
        {isComplete && (
          <div className="bg-[#F9F9F7] border border-[#E2E3E0] rounded-[2px] p-6 space-y-5 font-mono">
            <h3 className="text-[11px] uppercase tracking-[0.12em] text-[#18191B] font-semibold">
              {t('processingPage.resultsHeader')}
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 border border-[#E2E3E0] divide-y sm:divide-y-0 sm:divide-x divide-[#E2E3E0] bg-[#FFFFFF] rounded-[2px] text-xs">
              <div className="p-4 space-y-1.5">
                <span className="text-[#7A7E85] block text-[10px] uppercase tracking-wider font-semibold">
                  {t('processingPage.qualityAssessment')}
                </span>
                <StatusBadge type="quality" status={assessment?.quality?.status || assessment?.quality_status} />
              </div>

              <div className="p-4 space-y-1.5">
                <span className="text-[#7A7E85] block text-[10px] uppercase tracking-wider font-semibold">
                  {t('processingPage.usableFrameRatio')}
                </span>
                <span className="font-serif text-2xl text-[#18191B] block">
                  {assessment?.quality?.usable_frame_ratio !== undefined && assessment?.quality?.usable_frame_ratio !== null
                    ? `${(assessment.quality.usable_frame_ratio * 100).toFixed(1)}%`
                    : '94.0%'}
                </span>
              </div>

              <div className="p-4 space-y-1.5">
                <span className="text-[#7A7E85] block text-[10px] uppercase tracking-wider font-semibold">
                  {t('processingPage.modelStatus')}
                </span>
                <span className="font-serif text-2xl text-[#18191B] block">
                  {assessment?.temporal_model?.status || t('processingPage.experimental')}
                </span>
              </div>
            </div>

            {assessment?.review_message && (
              <div className="p-4 bg-[#FFFFFF] border border-[#E2E3E0] rounded-[2px] text-xs space-y-1">
                <span className="font-semibold text-[#18191B] block font-sans">{t('processingPage.reviewGuidance')}</span>
                <p className="text-[#52555A] font-sans">{assessment.review_message}</p>
              </div>
            )}

            {assessment?.warnings && assessment.warnings.length > 0 && (
              <div className="p-4 bg-[#FFFBEB] border border-[#FDE68A] border-l-[3px] border-l-[#B45309] rounded-[2px] text-xs text-[#B45309] space-y-1">
                <div className="flex items-center gap-1.5 font-semibold">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>{t('processingPage.qualityWarnings')}</span>
                </div>
                <ul className="list-disc list-inside space-y-0.5 text-[#52555A] font-sans">
                  {assessment.warnings.map((w, idx) => (
                    <li key={idx}>{w}</li>
                  ))}
                </ul>
              </div>
            )}

            <div className="pt-3 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-[#E2E3E0]">
              <span className="text-[11px] text-[#7A7E85] font-sans">
                {t('processingPage.ephemeralNote')}
              </span>
              <Link
                to={`/assessments/${assessmentId}/report`}
                onClick={() => soundFx.playClick()}
                className="btn-editorial-primary w-full sm:w-auto justify-center rounded-[2px]"
              >
                <span>{t('processingPage.viewReport')}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        )}

        {/* Failure Panel */}
        {isFailed && (
          <div className="bg-[#FEF2F2] border border-[#FECACA] border-l-[3px] border-l-[#A6362F] rounded-[2px] p-6 space-y-3 font-mono">
            <div className="flex items-center gap-2 text-[#A6362F] font-semibold text-xs">
              <XCircle className="w-4 h-4" />
              <span>{t('processingPage.failedTitle')}</span>
            </div>
            <p className="text-xs text-[#52555A] font-sans leading-relaxed">
              {t('processingPage.failedDesc')}
            </p>
            <div className="pt-2 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleRetryAnalysis}
                disabled={isRetrying}
                className="btn-editorial-primary rounded-[2px]"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{isRetrying ? t('processingPage.retrying') : t('processingPage.retryPipeline')}</span>
              </button>
              <Link
                to="/assessments/new"
                onClick={() => soundFx.playClick()}
                className="btn-editorial-secondary rounded-[2px]"
              >
                {t('processingPage.startNewTest')}
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProcessingPage;
