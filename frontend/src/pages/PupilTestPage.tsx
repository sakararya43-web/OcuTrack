import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Play,
  Square,
  RotateCcw,
  ArrowRight,
  ShieldAlert,
  CheckCircle2,
  SunMedium,
  Eye,
  UploadCloud,
  Loader2,
} from 'lucide-react';
import { useCamera } from '../hooks/useCamera';
import { useMediaRecorder, RecordedVideo } from '../hooks/useMediaRecorder';
import { useRecordingQuality } from '../hooks/useRecordingQuality';
import {
  usePreCaptureQualityGate,
  buildPreCaptureQualityMetadata,
} from '../hooks/usePreCaptureQualityGate';
import { useCountdown } from '../hooks/useCountdown';
import { CameraPreview } from '../components/capture/CameraPreview';
import {
  PreCaptureQualityGate,
  QualityReticleOverlay,
} from '../components/capture/PreCaptureQualityGate';
import {
  CalibrationCheck,
  CalibrationResult,
  CalibrationStatusBadge,
  buildCalibrationUploadMetadata,
} from '../components/capture/CalibrationCheck';
import { SampleVideoFallback } from '../components/capture/SampleVideoFallback';
import {
  getAssessment,
  recoverAssessmentSession,
  saveAssessmentSessionContext,
  triggerAnalysis,
  uploadPupilVideo,
  withAssessmentRecovery,
} from '../services/assessmentService';
import { PROTOCOL_VERSION } from '../lib/constants';
import { ErrorAlert } from '../components/common/ErrorAlert';
import { ApiClientError } from '../services/apiClient';
import { soundFx } from '../lib/soundFx';
import { useTranslation } from '../i18n';

export const PupilTestPage: React.FC = () => {
  const { assessmentId } = useParams<{ assessmentId: string }>();
  const navigate = useNavigate();
  const { t } = useTranslation();

  const [isStimulusActive, setIsStimulusActive] = useState<boolean>(false);
  const [isFallbackMode, setIsFallbackMode] = useState<boolean>(false);
  const [isUploading, setIsUploading] = useState<boolean>(false);
  const [uploadError, setUploadError] = useState<{ message: string; isUnavailable: boolean } | null>(null);
  const [testType, setTestType] = useState<'both' | 'pupil_reflex' | 'smooth_pursuit'>('both');
  const [calibrationResult, setCalibrationResult] = useState<CalibrationResult | null>(null);
  const [qualityGateOverridden, setQualityGateOverridden] = useState<boolean>(false);
  const isStartingRef = useRef<boolean>(false);

  useEffect(() => {
    if (!assessmentId) return;
    getAssessment(assessmentId)
      .then((detail) => {
        const resolvedType =
          detail.test_type === 'pupil_reflex' ||
          detail.test_type === 'smooth_pursuit' ||
          detail.test_type === 'both'
            ? detail.test_type
            : 'both';
        setTestType(resolvedType);
        saveAssessmentSessionContext({
          assessment_id: detail.assessment_id,
          patient_id: detail.patient_id,
          protocol_version: detail.protocol_version,
          test_type: resolvedType,
        });
      })
      .catch(async (err: unknown) => {
        if (err instanceof ApiClientError && err.status === 404) {
          try {
            const recovered = await recoverAssessmentSession(assessmentId);
            if (
              recovered.test_type === 'pupil_reflex' ||
              recovered.test_type === 'smooth_pursuit' ||
              recovered.test_type === 'both'
            ) {
              setTestType(recovered.test_type);
            }
          } catch {
            // Default to 'both' and retry recovery during upload
          }
        }
      });
  }, [assessmentId]);

  const TARGET_DURATION_S = 15;

  const camera = useCamera('rural_clinic');
  const recorder = useMediaRecorder({
    maxDurationSeconds: TARGET_DURATION_S,
    videoBitsPerSecond: camera.captureProfile === 'rural_clinic' ? 750_000 : 1_500_000,
  });
  const { countdown, isCountingDown, start: startCountdown, cancel: cancelCountdown } = useCountdown({
    seconds: 3,
    onTick: () => soundFx.playTick(),
    onComplete: () => {
      const activeStream = camera.getStream();
      recorder.startRecording(activeStream as MediaStream);
    },
  });

  const isQualityGateActive =
    camera.isCameraActive && !recorder.recordedVideo && !recorder.isRecording && !isFallbackMode;
  const qualityGate = usePreCaptureQualityGate(
    camera.videoRef,
    isQualityGateActive,
    isCountingDown
  );
  const isPreCaptureReady = qualityGate.allPassed || qualityGateOverridden;

  // Schedule diffuse screen flash stimulus at 5-second mark
  useEffect(() => {
    if (recorder.isRecording) {
      const stimulusTimer = setTimeout(() => {
        soundFx.playFlash();
        setIsStimulusActive(true);
        setTimeout(() => setIsStimulusActive(false), 1500);
      }, 5000);

      return () => clearTimeout(stimulusTimer);
    } else {
      setIsStimulusActive(false);
    }
  }, [recorder.isRecording]);

  // Reset calibration and quality override whenever live camera stream stops or disconnects
  useEffect(() => {
    if (!camera.isCameraActive) {
      if (isCountingDown) {
        cancelCountdown();
      }
      setCalibrationResult(null);
      setQualityGateOverridden(false);
    }
  }, [camera.isCameraActive, isCountingDown, cancelCountdown]);

  const handleStartCountdown = async () => {
    if (isStartingRef.current || isCountingDown || camera.isLoading) return;
    isStartingRef.current = true;
    try {
      soundFx.playClick();
      if (!camera.isCameraActive) {
        const success = await camera.startCamera();
        if (!success) return;
        // Camera is now active; CalibrationCheck runs automatically before recording can begin
        return;
      }
      if (!calibrationResult || !isPreCaptureReady) return;
      startCountdown();
    } finally {
      isStartingRef.current = false;
    }
  };

  const handleSampleSelected = (sampleVideo: RecordedVideo) => {
    soundFx.playClick();
    setIsFallbackMode(true);
    recorder.setExternalRecording(sampleVideo);
  };

  const recordedVideo = recorder.recordedVideo;

  const qualityFeedback = useRecordingQuality(
    recordedVideo
      ? {
          durationMs: recordedVideo.durationMs,
          sizeBytes: recordedVideo.sizeBytes,
          observedSettings: camera.observedSettings,
          testType: 'pupil_reflex',
          isFallback: isFallbackMode,
        }
      : null
  );

  const handleUploadAndProceed = async () => {
    if (!assessmentId || !recordedVideo) return;
    setIsUploading(true);
    setUploadError(null);

    try {
      const onsetMs = isFallbackMode ? 2000 : 5000;
      const uploadMetadata = {
        is_fallback_benchmark: isFallbackMode,
        stimulus_onset_ms: onsetMs,
        stimulus_onset_seconds: onsetMs / 1000,
        protocol_version: PROTOCOL_VERSION,
        capture_profile: camera.captureProfile,
        observed_camera: camera.observedSettings || undefined,
        source: isFallbackMode ? 'synthetic_benchmark' : 'webcam_live',
        ...buildCalibrationUploadMetadata(calibrationResult, isFallbackMode),
        ...buildPreCaptureQualityMetadata(qualityGate, qualityGateOverridden, isFallbackMode),
      };

      const { assessmentId: resolvedAssessmentId } = await withAssessmentRecovery(
        assessmentId,
        testType,
        async (targetId) => {
          await uploadPupilVideo(targetId, recordedVideo.blob, uploadMetadata);
          if (testType === 'pupil_reflex') {
            try {
              await triggerAnalysis(targetId);
            } catch (analysisErr: unknown) {
              // Video is already uploaded; if analysis times out client-side, let ProcessingPage poll
              if (!(analysisErr instanceof ApiClientError && analysisErr.isUnavailable && analysisErr.status === 0)) {
                throw analysisErr;
              }
            }
          }
        }
      );

      if (testType === 'pupil_reflex') {
        soundFx.playSuccess();
        navigate(`/assessments/${resolvedAssessmentId}/processing`);
      } else {
        soundFx.playSuccess();
        navigate(`/assessments/${resolvedAssessmentId}/pursuit-test`);
      }
    } catch (err: unknown) {
      if (err instanceof ApiClientError) {
        setUploadError({ message: err.message, isUnavailable: err.isUnavailable });
      } else if (err instanceof Error) {
        setUploadError({ message: err.message, isUnavailable: false });
      } else {
        setUploadError({ message: t('pupilTestPage.uploadError'), isUnavailable: true });
      }
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 text-[#18191B]">
      {/* Diffuse Stimulus Flash Overlay */}
      {isStimulusActive && (
        <div
          role="region"
          aria-label={t('pupilTestPage.stimulusAria')}
          className="fixed inset-0 bg-[#FFFFFF] z-50 pointer-events-none transition-opacity duration-150 opacity-95 flex items-center justify-center text-[#18191B] font-mono text-sm font-semibold tracking-[0.16em] uppercase"
        >
          <span>{t('pupilTestPage.stimulusBanner')}</span>
        </div>
      )}

      {/* Editorial Capture Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E2E3E0] pb-6">
        <div className="space-y-2">
          <span className="folio-eyebrow">{t('pupilTestPage.badge')}</span>
          <h1 className="font-serif text-3xl sm:text-4xl lg:text-[42px] font-normal text-[#18191B] tracking-tight">
            {t('pupilTestPage.headingMain')}{' '}
            <span className="italic text-[#52555A]">{t('pupilTestPage.headingItalic')}</span>
          </h1>
          <p className="text-sm text-[#52555A] font-sans">
            {t('pupilTestPage.subtitle')}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto font-mono text-xs">
          {calibrationResult && !isFallbackMode && (
            <CalibrationStatusBadge
              result={calibrationResult}
              canRecalibrate={!recorder.isRecording && !recordedVideo}
              onRecalibrate={() => setCalibrationResult(null)}
              testId="pupil-calibration-badge"
            />
          )}
          <span className="text-[#7A7E85]">{t('pupilTestPage.targetLabel')}</span>
          <span className="px-2.5 py-1 bg-[#FFFFFF] border border-[#C8CAC4] rounded-[2px] text-[#18191B] font-semibold">
            {t('pupilTestPage.targetSpec', { sec: TARGET_DURATION_S })}
          </span>
        </div>
      </div>

      {/* Instructions & Rural Clinic Mode Card */}
      <div className="panel-folio p-5 space-y-3 text-xs leading-relaxed font-sans">
        <div className="flex items-start gap-3.5">
          <div className="p-2 rounded-[2px] bg-[#FFFBEB] text-[#B45309] border border-[#FDE68A] shrink-0">
            <SunMedium className="w-4 h-4" />
          </div>
          <div className="space-y-0.5 text-[#52555A] flex-1">
            <strong className="text-[#18191B] font-mono text-[11px] uppercase tracking-wider block font-semibold">
              {t('pupilTestPage.instructionLabel')}
            </strong>
            {t('pupilTestPage.instructionText')}
          </div>
        </div>
        <div className="pt-3 border-t border-[#E2E3E0] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className="flex items-start sm:items-center gap-2 text-[11px] text-[#52555A]">
            <span className="inline-flex items-center px-2 py-0.5 rounded-[2px] font-mono font-semibold bg-[#F0FDF4] text-[#0F766E] border border-[#BBF7D0] shrink-0 uppercase text-[10px]">
              {t('pupilTestPage.ruralModeBadge')}
            </span>
            <span>{t('pupilTestPage.ruralModeDesc')}</span>
          </div>
          {!recorder.isRecording && !recordedVideo && (
            <button
              type="button"
              onClick={() => {
                const nextProfile = camera.captureProfile === 'rural_clinic' ? 'standard' : 'rural_clinic';
                camera.setCaptureProfile(nextProfile);
                if (camera.isCameraActive) {
                  camera.stopCamera();
                }
              }}
              className="btn-editorial-secondary py-1.5 px-3 text-[11px] font-mono shrink-0 self-start sm:self-auto rounded-[2px]"
            >
              {camera.captureProfile === 'rural_clinic'
                ? t('pupilTestPage.hdModeToggle')
                : t('pupilTestPage.ruralModeToggle')}
            </button>
          )}
        </div>
      </div>

      {/* Capture Arena */}
      {recordedVideo ? (
        <div className="panel-folio p-6 sm:p-8 space-y-6">
          <div className="flex items-center justify-between pb-3 border-b border-[#E2E3E0]">
            <div className="flex items-center gap-2">
              <Eye className="w-4 h-4 text-[#0F766E]" />
              <h2 className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#18191B] font-semibold">
                {t('pupilTestPage.reviewHeading')}
              </h2>
            </div>
            {isFallbackMode && (
              <span className="px-2 py-0.5 text-[10px] font-semibold font-mono rounded-[2px] bg-[#FFFBEB] text-[#B45309] border border-[#FDE68A] uppercase">
                {t('pupilTestPage.fallbackBadge')}
              </span>
            )}
          </div>

          {uploadError && (
            <ErrorAlert
              message={uploadError.message}
              isUnavailable={uploadError.isUnavailable}
              onRetry={handleUploadAndProceed}
            />
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
            <div className="bg-[#0E1C1B] overflow-hidden aspect-video border border-[#243D3B] rounded-[2px]">
              <video
                src={recordedVideo.previewUrl}
                controls
                className="w-full h-full object-cover"
              />
            </div>

            <div className="space-y-4 font-mono text-xs">
              <div className="bg-[#F9F9F7] border border-[#E2E3E0] divide-y divide-[#E2E3E0] rounded-[2px]">
                <div className="p-3 flex justify-between">
                  <span className="text-[#7A7E85]">{t('pupilTestPage.actualDuration')}</span>
                  <span className="font-semibold text-[#18191B]">{(recordedVideo.durationMs / 1000).toFixed(2)}s</span>
                </div>
                <div className="p-3 flex justify-between">
                  <span className="text-[#7A7E85]">{t('pupilTestPage.fileSize')}</span>
                  <span className="font-semibold text-[#18191B]">{(recordedVideo.sizeBytes / 1024).toFixed(1)} KB</span>
                </div>
                <div className="p-3 flex justify-between">
                  <span className="text-[#7A7E85]">{t('pupilTestPage.container')}</span>
                  <span className="font-semibold text-[#18191B]">{recordedVideo.mimeType}</span>
                </div>
                <div className="p-3 flex justify-between">
                  <span className="text-[#7A7E85]">{t('pupilTestPage.protocolVersion')}</span>
                  <span className="font-semibold text-[#18191B]">{PROTOCOL_VERSION}</span>
                </div>
              </div>

              {qualityFeedback && (
                <div
                  className={`p-3.5 rounded-[2px] border text-xs space-y-1.5 ${
                    qualityFeedback.isAcceptable
                      ? 'bg-[#F0FDF4] border-[#BBF7D0] text-[#18191B]'
                      : 'bg-[#FEF2F2] border-[#FECACA] text-[#18191B]'
                  }`}
                >
                  <div className="flex items-center justify-between font-semibold">
                    <span className="flex items-center gap-1.5">
                      {qualityFeedback.isAcceptable ? (
                        <CheckCircle2 className="w-4 h-4 text-[#0F766E]" />
                      ) : (
                        <ShieldAlert className="w-4 h-4 text-[#A6362F]" />
                      )}
                      {t('pupilTestPage.qualityHeader')}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-[2px] text-[10px] font-semibold uppercase ${
                        qualityFeedback.isAcceptable
                          ? 'bg-[#FFFFFF] text-[#0F766E] border border-[#BBF7D0]'
                          : 'bg-[#FFFFFF] text-[#A6362F] border border-[#FECACA]'
                      }`}
                    >
                      {qualityFeedback.reviewMessage}
                    </span>
                  </div>
                  {qualityFeedback.warnings.length > 0 && (
                    <ul className="list-disc list-inside space-y-0.5 text-[11px] text-[#52555A] font-sans">
                      {qualityFeedback.warnings.map((w, idx) => (
                        <li key={idx}>{w}</li>
                      ))}
                    </ul>
                  )}
                  {!qualityFeedback.isAcceptable && (
                    <p className="text-[11px] font-semibold text-[#A6362F]">
                      {t('pupilTestPage.qualityFailedHint')}
                    </p>
                  )}
                </div>
              )}

              <p className="text-xs text-[#52555A] leading-relaxed font-sans">
                {t('pupilTestPage.reviewDesc')}
              </p>

              <div className="flex items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    soundFx.playClick();
                    recorder.discardRecording();
                    setIsFallbackMode(false);
                    setUploadError(null);
                  }}
                  disabled={isUploading}
                  className="btn-editorial-secondary rounded-[2px]"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{t('pupilTestPage.discardRetake')}</span>
                </button>

                <button
                  type="button"
                  onClick={handleUploadAndProceed}
                  disabled={isUploading}
                  className="btn-editorial-primary ml-auto rounded-[2px]"
                >
                  {isUploading ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>{t('pupilTestPage.uploadingVideo')}</span>
                    </>
                  ) : (
                    <>
                      <UploadCloud className="w-3.5 h-3.5" />
                      <span>{t('pupilTestPage.uploadContinue')}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Edge CV Pre-Capture Quality Gate HUD (hidden when using Sample Video Fallback) */}
          {camera.isCameraActive && !isFallbackMode && !recorder.isRecording && (
            <PreCaptureQualityGate
              gate={qualityGate}
              isOverridden={qualityGateOverridden}
              onOverrideProceed={() => setQualityGateOverridden(true)}
            />
          )}

          {/* 5-Point Pre-Test Calibration Check (runs automatically once camera stream is active) */}
          {camera.isCameraActive && !calibrationResult && (
            <CalibrationCheck
              videoRef={camera.videoRef}
              onCalibrationComplete={(result) => setCalibrationResult(result)}
            />
          )}

          <div className="relative rounded-[2px] overflow-hidden">
            <CameraPreview
              videoRef={camera.videoRef}
              stream={camera.stream}
              isCameraActive={camera.isCameraActive}
              isLoading={camera.isLoading}
              error={camera.error}
              observedSettings={camera.observedSettings}
              onStartCamera={camera.startCamera}
              onStopCamera={camera.stopCamera}
              onToggleTorch={camera.toggleTorch}
              isRecording={recorder.isRecording}
            />

            {camera.isCameraActive && !recorder.isRecording && !isFallbackMode && (
              <QualityReticleOverlay
                allPassed={qualityGate.allPassed}
                isOverridden={qualityGateOverridden}
              />
            )}

            {/* Countdown Overlay */}
            {countdown !== null && (
              <div className="absolute inset-0 bg-[#0E1C1B]/90 backdrop-blur-[2px] flex flex-col items-center justify-center text-[#FFFFFF] z-20">
                <span className="font-serif text-7xl font-normal text-[#5EEAD4]">{countdown}</span>
                <span className="text-xs font-mono uppercase tracking-[0.14em] text-[#C9D6D3] mt-3 font-semibold">
                  {t('pupilTestPage.countdownPrompt')}
                </span>
              </div>
            )}
          </div>

          {recorder.isRecording && (
            <div className="panel-folio p-4 space-y-2">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-[#A6362F] font-semibold flex items-center gap-1.5 uppercase tracking-wider">
                  <span className="w-2 h-2 rounded-[1px] bg-[#A6362F]" />
                  {t('pupilTestPage.recordingInProgress')}
                </span>
                <span className="text-[#18191B] font-semibold">
                  {(recorder.elapsedMs / 1000).toFixed(1)}s / {TARGET_DURATION_S}.0s
                </span>
              </div>
              <div className="w-full bg-[#E2E3E0] h-1.5 rounded-[1px] overflow-hidden">
                <div
                  className="bg-[#132826] h-full transition-all duration-100 ease-linear"
                  style={{ width: `${Math.min(100, (recorder.elapsedMs / (TARGET_DURATION_S * 1000)) * 100)}%` }}
                />
              </div>
            </div>
          )}

          {recorder.error && (
            <ErrorAlert message={recorder.error} />
          )}

          <div className="panel-folio p-4 flex flex-wrap items-center justify-between gap-4">
            <div className="text-xs font-mono text-[#52555A]">
              {recorder.isRecording
                ? t('pupilTestPage.autoStopHint')
                : isCountingDown
                ? t('pupilTestPage.countdownPrompt')
                : camera.isCameraActive && !calibrationResult
                ? t('capture.calibration.unlockHint')
                : camera.isCameraActive && !isPreCaptureReady
                ? t('capture.qualityGate.resolveOrOverrideHint')
                : t('pupilTestPage.countdownHint')}
            </div>

            <div>
              {recorder.isRecording ? (
                <button
                  type="button"
                  onClick={() => {
                    soundFx.playClick();
                    recorder.stopRecording();
                  }}
                  className="px-4 py-2.5 rounded-[2px] bg-[#A6362F] hover:bg-[#8E2B25] text-[#FFFFFF] font-mono text-[11px] font-semibold uppercase tracking-[0.1em] transition-colors flex items-center gap-1.5"
                >
                  <Square className="w-3 h-3 fill-current" />
                  <span>{t('pupilTestPage.stopRecording')}</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleStartCountdown}
                  disabled={
                    isCountingDown ||
                    camera.isLoading ||
                    (camera.isCameraActive && (!calibrationResult || !isPreCaptureReady))
                  }
                  className={`${
                    camera.isCameraActive && calibrationResult && qualityGate.allPassed
                      ? 'btn-editorial-primary bg-[#0F766E] border-[#0F766E] hover:bg-[#115E59]'
                      : 'btn-editorial-primary'
                  } rounded-[2px] disabled:opacity-50 disabled:cursor-not-allowed`}
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>{t('pupilTestPage.startRecording')}</span>
                </button>
              )}
            </div>
          </div>

          <SampleVideoFallback
            testType="pupil_reflex"
            onSampleSelected={handleSampleSelected}
          />
        </div>
      )}
    </div>
  );
};
