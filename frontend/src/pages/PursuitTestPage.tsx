import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Play,
  Square,
  RotateCcw,
  CheckCircle2,
  Crosshair,
  UploadCloud,
  Loader2,
  ArrowRight,
  ShieldAlert,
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
import {
  SmoothPursuitTarget,
  TargetTrajectoryMetadata,
  PURSUIT_DURATION_MS,
  PURSUIT_PATH_VERSION,
  generateFullTrajectory,
} from '../components/capture/SmoothPursuitTarget';
import { SampleVideoFallback } from '../components/capture/SampleVideoFallback';
import {
  uploadPursuitVideo,
  triggerAnalysis,
  withAssessmentRecovery,
} from '../services/assessmentService';
import { PROTOCOL_VERSION } from '../lib/constants';
import { ErrorAlert } from '../components/common/ErrorAlert';
import { ApiClientError } from '../services/apiClient';
import { soundFx } from '../lib/soundFx';
import { useTranslation } from '../i18n';

export const PursuitTestPage: React.FC = () => {
  const { assessmentId } = useParams<{ assessmentId: string }>();
  const navigate = useNavigate();
  const { t } = useTranslation();

  const [isTargetActive, setIsTargetActive] = useState<boolean>(false);
  const [isFallbackMode, setIsFallbackMode] = useState<boolean>(false);
  const [trajectoryMetadata, setTrajectoryMetadata] = useState<TargetTrajectoryMetadata | null>(null);
  const [isUploading, setIsUploading] = useState<boolean>(false);
  const [uploadError, setUploadError] = useState<{ message: string; isUnavailable: boolean } | null>(null);
  const [calibrationResult, setCalibrationResult] = useState<CalibrationResult | null>(null);
  const [qualityGateOverridden, setQualityGateOverridden] = useState<boolean>(false);
  const isStartingRef = useRef<boolean>(false);

  const TARGET_DURATION_S = PURSUIT_DURATION_MS / 1000;

  const camera = useCamera('rural_clinic');
  const recorder = useMediaRecorder({
    maxDurationSeconds: TARGET_DURATION_S,
    videoBitsPerSecond: camera.captureProfile === 'rural_clinic' ? 750_000 : 1_500_000,
    onAutoStop: () => {
      setIsTargetActive(false);
    },
  });
  const { countdown, isCountingDown, start: startCountdown, cancel: cancelCountdown } = useCountdown({
    seconds: 3,
    onTick: () => soundFx.playTick(),
    onComplete: () => {
      const activeStream = camera.getStream();
      if (recorder.startRecording(activeStream as MediaStream)) {
        setIsTargetActive(true);
      }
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

  const handleStopRecording = () => {
    soundFx.playClick();
    setIsTargetActive(false);
    recorder.stopRecording();
  };

  const handleTargetComplete = useCallback((meta: TargetTrajectoryMetadata) => {
    setTrajectoryMetadata(meta);
  }, []);

  const handleSampleSelected = (sampleVideo: RecordedVideo) => {
    soundFx.playClick();
    setIsFallbackMode(true);
    recorder.setExternalRecording(sampleVideo);

    // Use standardized reference trajectory for benchmark
    const referenceTraj = generateFullTrajectory();
    setTrajectoryMetadata(referenceTraj);
  };

  const recordedVideo = recorder.recordedVideo;

  const qualityFeedback = useRecordingQuality(
    recordedVideo
      ? {
          durationMs: recordedVideo.durationMs,
          sizeBytes: recordedVideo.sizeBytes,
          observedSettings: camera.observedSettings,
          testType: 'smooth_pursuit',
          isFallback: isFallbackMode,
        }
      : null
  );

  const handleUploadAndAnalyze = async () => {
    if (!assessmentId || !recordedVideo) return;
    setIsUploading(true);
    setUploadError(null);

    try {
      const trajectoryPayload = trajectoryMetadata || generateFullTrajectory();
      const uploadMetadata = {
        is_fallback_benchmark: isFallbackMode,
        trajectory: trajectoryPayload.coordinates_normalized,
        target_path: trajectoryPayload,
        protocol_version: PROTOCOL_VERSION,
        capture_profile: camera.captureProfile,
        observed_camera: camera.observedSettings || undefined,
        source: isFallbackMode ? 'synthetic_benchmark' : 'webcam_live',
        ...buildCalibrationUploadMetadata(calibrationResult, isFallbackMode),
        ...buildPreCaptureQualityMetadata(qualityGate, qualityGateOverridden, isFallbackMode),
      };

      const { assessmentId: resolvedAssessmentId } = await withAssessmentRecovery(
        assessmentId,
        'smooth_pursuit',
        async (targetId) => {
          await uploadPursuitVideo(targetId, recordedVideo.blob, uploadMetadata);
          try {
            await triggerAnalysis(targetId);
          } catch (analysisErr: unknown) {
            // Video is already uploaded; if analysis times out client-side, let ProcessingPage poll
            if (!(analysisErr instanceof ApiClientError && analysisErr.isUnavailable && analysisErr.status === 0)) {
              throw analysisErr;
            }
          }
        }
      );

      soundFx.playSuccess();

      // Navigate to processing screen
      navigate(`/assessments/${resolvedAssessmentId}/processing`);
    } catch (err: unknown) {
      if (err instanceof ApiClientError) {
        setUploadError({ message: err.message, isUnavailable: err.isUnavailable });
      } else if (err instanceof Error) {
        setUploadError({ message: err.message, isUnavailable: false });
      } else {
        setUploadError({ message: t('pursuitTestPage.uploadError'), isUnavailable: true });
      }
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 text-[#18191B]">
      {/* Header Info */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E2E3E0] pb-6">
        <div className="space-y-2">
          <span className="folio-eyebrow">{t('pursuitTestPage.badge')}</span>
          <h1 className="font-serif text-3xl sm:text-4xl lg:text-[42px] font-normal text-[#18191B] tracking-tight">
            {t('pursuitTestPage.headingMain')}{' '}
            <span className="italic text-[#52555A]">{t('pursuitTestPage.headingItalic')}</span>
          </h1>
          <p className="text-sm text-[#52555A] font-sans">
            {t('pursuitTestPage.subtitle')}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto font-mono text-xs">
          {calibrationResult && !isFallbackMode && (
            <CalibrationStatusBadge
              result={calibrationResult}
              canRecalibrate={!recorder.isRecording && !recordedVideo}
              onRecalibrate={() => setCalibrationResult(null)}
              testId="pursuit-calibration-badge"
            />
          )}
          <span className="text-[#7A7E85]">{t('pursuitTestPage.targetLabel')}</span>
          <span className="px-2.5 py-1 bg-[#FFFFFF] border border-[#C8CAC4] rounded-[2px] text-[#18191B] font-semibold">
            {t('pursuitTestPage.targetSpec', { sec: TARGET_DURATION_S })}
          </span>
        </div>
      </div>

      {/* Instructions & Rural Clinic Mode Card */}
      <div className="panel-folio p-5 space-y-3 text-xs leading-relaxed font-sans">
        <div className="flex items-start gap-3.5">
          <div className="p-2 rounded-[2px] bg-[#F4F3EF] text-[#18191B] border border-[#E2E3E0] shrink-0">
            <Crosshair className="w-4 h-4 text-[#0F766E]" />
          </div>
          <div className="space-y-0.5 text-[#52555A] flex-1">
            <strong className="text-[#18191B] font-mono text-[11px] uppercase tracking-wider block font-semibold">
              {t('pursuitTestPage.instructionLabel')}
            </strong>
            {t('pursuitTestPage.instructionText')}
          </div>
        </div>
        <div className="pt-3 border-t border-[#E2E3E0] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className="flex items-start sm:items-center gap-2 text-[11px] text-[#52555A]">
            <span className="inline-flex items-center px-2 py-0.5 rounded-[2px] font-mono font-semibold bg-[#F0FDF4] text-[#0F766E] border border-[#BBF7D0] shrink-0 uppercase text-[10px]">
              {t('pursuitTestPage.ruralModeBadge')}
            </span>
            <span>{t('pursuitTestPage.ruralModeDesc')}</span>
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
                ? t('pursuitTestPage.hdModeToggle')
                : t('pursuitTestPage.ruralModeToggle')}
            </button>
          )}
        </div>
      </div>

      {/* Capture Arena */}
      {recordedVideo ? (
        <div className="panel-folio p-6 sm:p-8 space-y-6">
          <div className="flex items-center justify-between pb-3 border-b border-[#E2E3E0]">
            <div className="flex items-center gap-2">
              <Crosshair className="w-4 h-4 text-[#0F766E]" />
              <h2 className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#18191B] font-semibold">
                {t('pursuitTestPage.reviewHeading')}
              </h2>
            </div>
            {isFallbackMode && (
              <span className="px-2 py-0.5 text-[10px] font-semibold font-mono rounded-[2px] bg-[#FFFBEB] text-[#B45309] border border-[#FDE68A] uppercase">
                {t('pursuitTestPage.fallbackBadge')}
              </span>
            )}
          </div>

          {uploadError && (
            <ErrorAlert
              message={uploadError.message}
              isUnavailable={uploadError.isUnavailable}
              onRetry={handleUploadAndAnalyze}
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
                  <span className="text-[#7A7E85]">{t('pursuitTestPage.videoDuration')}</span>
                  <span className="font-semibold text-[#18191B]">{(recordedVideo.durationMs / 1000).toFixed(2)}s</span>
                </div>
                <div className="p-3 flex justify-between">
                  <span className="text-[#7A7E85]">{t('pursuitTestPage.targetCoordinates')}</span>
                  <span className="font-semibold text-[#18191B]">
                    {trajectoryMetadata
                      ? t('pursuitTestPage.loggedSuffix', { count: trajectoryMetadata.coordinates_normalized.length })
                      : t('pursuitTestPage.standardSweep')}
                  </span>
                </div>
                <div className="p-3 flex justify-between">
                  <span className="text-[#7A7E85]">{t('pursuitTestPage.container')}</span>
                  <span className="font-semibold text-[#18191B]">{recordedVideo.mimeType}</span>
                </div>
                <div className="p-3 flex justify-between">
                  <span className="text-[#7A7E85]">{t('pursuitTestPage.pathVersion')}</span>
                  <span className="font-semibold text-[#18191B]">{PURSUIT_PATH_VERSION}</span>
                </div>
                <div className="p-3 flex justify-between">
                  <span className="text-[#7A7E85]">{t('pursuitTestPage.protocolLabel')}</span>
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
                      {t('pursuitTestPage.qualityHeader')}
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
                      {t('pursuitTestPage.qualityFailedHint')}
                    </p>
                  )}
                </div>
              )}

              <p className="text-xs text-[#52555A] leading-relaxed font-sans">
                {t('pursuitTestPage.reviewDescPrefix')} <strong>{t('pursuitTestPage.reviewDescStrong')}</strong>{' '}
                {t('pursuitTestPage.reviewDescSuffix')}
              </p>

              <div className="flex items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    soundFx.playClick();
                    recorder.discardRecording();
                    setIsFallbackMode(false);
                    setTrajectoryMetadata(null);
                    setUploadError(null);
                  }}
                  disabled={isUploading}
                  className="btn-editorial-secondary rounded-[2px]"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{t('pursuitTestPage.discardRetake')}</span>
                </button>

                <button
                  type="button"
                  onClick={handleUploadAndAnalyze}
                  disabled={isUploading}
                  className="btn-editorial-primary ml-auto rounded-[2px]"
                >
                  {isUploading ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>{t('pursuitTestPage.uploadingAnalyzing')}</span>
                    </>
                  ) : (
                    <>
                      <UploadCloud className="w-3.5 h-3.5" />
                      <span>{t('pursuitTestPage.uploadAnalyze')}</span>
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
          {/* 5-Point Calibration Check or Smooth Pursuit Target Arena */}
          {camera.isCameraActive && !calibrationResult ? (
            <CalibrationCheck
              videoRef={camera.videoRef}
              onCalibrationComplete={(result) => setCalibrationResult(result)}
            />
          ) : (
            <div className="rounded-[2px] overflow-hidden">
              <SmoothPursuitTarget
                isActive={isTargetActive}
                onComplete={handleTargetComplete}
              />
            </div>
          )}

          {/* Edge CV Pre-Capture Quality Gate HUD (hidden when using Sample Video Fallback) */}
          {camera.isCameraActive && !isFallbackMode && !recorder.isRecording && (
            <PreCaptureQualityGate
              gate={qualityGate}
              isOverridden={qualityGateOverridden}
              onOverrideProceed={() => setQualityGateOverridden(true)}
            />
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
            <div className="space-y-2">
              <h4 className="text-[11px] font-mono uppercase tracking-[0.12em] text-[#7A7E85] font-semibold">
                {t('pursuitTestPage.cameraPreviewTitle')}
              </h4>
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
                  isRecording={recorder.isRecording}
                  showOverlay={false}
                />
                {camera.isCameraActive && !recorder.isRecording && !isFallbackMode && (
                  <QualityReticleOverlay
                    allPassed={qualityGate.allPassed}
                    isOverridden={qualityGateOverridden}
                  />
                )}
              </div>
            </div>

            <div className="space-y-3">
              <h4 className="text-[11px] font-mono uppercase tracking-[0.12em] text-[#7A7E85] font-semibold">
                {t('pursuitTestPage.sessionControlsTitle')}
              </h4>

              <div className="panel-folio p-6 space-y-4">
                <div className="text-xs text-[#52555A] leading-relaxed font-sans">
                  {t('pursuitTestPage.controlsHintPrefix')} <strong>{t('pursuitTestPage.controlsHintStrong')}</strong>{' '}
                  {t('pursuitTestPage.controlsHintSuffix')}
                </div>

                {recorder.isRecording ? (
                  <div className="space-y-3 font-mono">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-[#A6362F] font-semibold flex items-center gap-1.5 uppercase tracking-wider">
                        <span className="w-2 h-2 rounded-[1px] bg-[#A6362F]" />
                        {t('pursuitTestPage.syncRecording')}
                      </span>
                      <span className="text-[#18191B] font-semibold">
                        {(recorder.elapsedMs / 1000).toFixed(1)}s / {TARGET_DURATION_S}.0s
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={handleStopRecording}
                      className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-[2px] text-xs font-mono font-semibold uppercase tracking-[0.1em] text-[#FFFFFF] bg-[#A6362F] hover:bg-[#8E2B25] transition-colors"
                    >
                      <Square className="w-3.5 h-3.5 fill-current" />
                      <span>{t('pursuitTestPage.stopRecording')}</span>
                    </button>
                  </div>
                ) : (
                  <div className="space-y-2">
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
                      } rounded-[2px] w-full justify-center disabled:opacity-50 disabled:cursor-not-allowed`}
                    >
                      <Play className="w-3.5 h-3.5 fill-current" />
                      <span>{t('pursuitTestPage.startRecording')}</span>
                    </button>
                    {camera.isCameraActive && !isCountingDown && !calibrationResult && (
                      <p className="text-[11px] font-mono text-[#52555A] leading-snug">
                        {t('capture.calibration.unlockHint')}
                      </p>
                    )}
                    {camera.isCameraActive && !isCountingDown && calibrationResult && !isPreCaptureReady && (
                      <p className="text-[11px] font-mono text-[#B45309] leading-snug">
                        {t('capture.qualityGate.resolveOrOverrideHint')}
                      </p>
                    )}
                  </div>
                )}
              </div>

              {recorder.error && (
                <ErrorAlert message={recorder.error} />
              )}

              {countdown !== null && (
                <div className="p-5 panel-folio text-center space-y-1 font-mono">
                  <span className="font-serif text-4xl font-normal text-[#18191B]">{countdown}</span>
                  <p className="text-xs text-[#7A7E85]">{t('pursuitTestPage.countdownSync')}</p>
                </div>
              )}
            </div>
          </div>

          <SampleVideoFallback
            testType="smooth_pursuit"
            onSampleSelected={handleSampleSelected}
          />
        </div>
      )}
    </div>
  );
};
