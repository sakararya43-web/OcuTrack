import React from 'react';
import { Camera, CameraOff, AlertCircle, Zap, ZapOff } from 'lucide-react';
import { CameraError, ObservedCameraSettings } from '../../hooks/useCamera';
import { soundFx } from '../../lib/soundFx';
import { useTranslation } from '../../i18n';

interface CameraPreviewProps {
  videoRef: React.RefObject<HTMLVideoElement>;
  stream?: MediaStream | null;
  isCameraActive: boolean;
  isLoading: boolean;
  error: CameraError | null;
  observedSettings: ObservedCameraSettings | null;
  onStartCamera: () => void;
  onStopCamera: () => void;
  onToggleTorch?: (enabled: boolean) => void;
  torchActive?: boolean;
  showOverlay?: boolean;
  isRecording?: boolean;
  className?: string;
}

export const CameraPreview: React.FC<CameraPreviewProps> = ({
  videoRef,
  stream = null,
  isCameraActive,
  isLoading,
  error,
  observedSettings,
  onStartCamera,
  onStopCamera,
  onToggleTorch,
  torchActive = false,
  showOverlay = true,
  isRecording = false,
  className = '',
}) => {
  const { t } = useTranslation();

  // Re-attach MediaStream when CameraPreview remounts (e.g., after Discard & Retake)
  React.useEffect(() => {
    const videoEl = videoRef.current;
    if (videoEl && stream && isCameraActive && videoEl.srcObject !== stream) {
      videoEl.srcObject = stream;
      videoEl.play().catch(() => {
        // Auto-play was prevented; video starts on user action
      });
    }
  }, [videoRef, stream, isCameraActive]);

  return (
    <div className={`relative bg-[#0E1C1B] rounded-[2px] overflow-hidden aspect-video flex items-center justify-center border border-[#243D3B] ${className}`}>
      {/* Video Element */}
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        className={`w-full h-full object-cover transform -scale-x-100 ${
          isCameraActive ? 'block' : 'hidden'
        }`}
      />

      {/* Calibrated Eye Alignment Reticle Overlay */}
      {isCameraActive && showOverlay && (
        <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
          <div className="relative w-72 sm:w-88 h-32 border border-dashed border-[#5EEAD4]/55 rounded-[2px] flex items-center justify-around px-8">
            <div className="w-14 h-10 border border-[#5EEAD4]/75 rounded-[2px] flex items-center justify-center">
              <span className="w-1.5 h-1.5 rounded-[1px] bg-[#5EEAD4]" />
            </div>
            <div className="w-3 h-3 border-t border-b border-[#5EEAD4]/45" />
            <div className="w-14 h-10 border border-[#5EEAD4]/75 rounded-[2px] flex items-center justify-center">
              <span className="w-1.5 h-1.5 rounded-[1px] bg-[#5EEAD4]" />
            </div>
          </div>

          <div className="absolute bottom-3 left-4 text-[10px] font-mono text-[#F2F4EF]/85 bg-[#132826]/90 px-2.5 py-1 rounded-[2px] border border-[#243D3B]">
            {t('capture.camera.alignEyes')}
          </div>
        </div>
      )}

      {/* Idle / Inactive Overlay */}
      {!isCameraActive && !isLoading && !error && (
        <div className="text-center p-6 space-y-3 font-mono text-xs">
          <div className="w-10 h-10 rounded-[2px] bg-[#132826] text-[#F2F4EF] flex items-center justify-center mx-auto border border-[#243D3B]">
            <Camera className="w-5 h-5 text-[#5EEAD4]" />
          </div>
          <div>
            <h4 className="font-semibold text-[#F2F4EF]">{t('capture.camera.inactiveTitle')}</h4>
            <p className="text-[11px] text-[#9FB3AF] mt-0.5">
              {t('capture.camera.inactiveDesc')}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              soundFx.playClick();
              onStartCamera();
            }}
            className="btn-editorial-accent rounded-[2px]"
          >
            <Camera className="w-3.5 h-3.5" />
            <span>{t('capture.camera.enableBtn')}</span>
          </button>
        </div>
      )}

      {/* Loading Stream State */}
      {isLoading && (
        <div className="text-center p-6 space-y-2 font-mono text-xs text-[#F2F4EF]">
          <div className="w-6 h-6 border-2 border-[#5EEAD4] border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-[#9FB3AF]">{t('capture.camera.requestingStream')}</p>
        </div>
      )}

      {/* Error / Permission State */}
      {error && !isLoading && (
        <div className="text-center p-6 space-y-3 font-mono text-xs max-w-md">
          <div className="w-10 h-10 rounded-[2px] bg-[#FEF2F2]/10 text-[#FCA5A5] border border-[#FCA5A5]/25 flex items-center justify-center mx-auto">
            <AlertCircle className="w-5 h-5" />
          </div>
          <div>
            <h4 className="font-semibold text-[#FCA5A5]">{t('capture.camera.errorTitle')}</h4>
            <p className="text-[11px] text-[#C9D6D3] mt-1 leading-relaxed">
              {error.message || t('capture.camera.errorDefault')}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              soundFx.playClick();
              onStartCamera();
            }}
            className="btn-editorial-accent rounded-[2px]"
          >
            <span>{t('capture.camera.retryAccess')}</span>
          </button>
        </div>
      )}

      {/* Instrument Diagnostics Strip */}
      {isCameraActive && (
        <div className="absolute top-3 left-3 right-3 flex items-center justify-between text-xs font-mono pointer-events-auto">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-1 rounded-[2px] bg-[#132826]/92 border border-[#243D3B] text-[#5EEAD4] font-semibold flex items-center gap-1.5 text-[10px] uppercase tracking-wider">
              <span className={`w-1.5 h-1.5 rounded-[1px] ${isRecording ? 'bg-[#A6362F]' : 'bg-[#5EEAD4]'}`} />
              {isRecording ? t('capture.camera.liveRecording') : t('capture.camera.feedActive')}
            </span>

            {observedSettings && (
              <span className="hidden sm:inline-block px-2.5 py-1 rounded-[2px] bg-[#132826]/92 border border-[#243D3B] text-[#C9D6D3] text-[10px]">
                {observedSettings.width}x{observedSettings.height} @ {Math.round(observedSettings.frameRate || 30)} FPS
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            {onToggleTorch && (
              <button
                type="button"
                onClick={() => onToggleTorch(!torchActive)}
                className={`p-1.5 rounded-[2px] bg-[#132826]/92 border border-[#243D3B] transition-colors ${
                  torchActive ? 'text-[#5EEAD4]' : 'text-[#C9D6D3]'
                }`}
                title={t('capture.camera.toggleTorch')}
              >
                {torchActive ? <Zap className="w-3.5 h-3.5" /> : <ZapOff className="w-3.5 h-3.5" />}
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                soundFx.playClick();
                onStopCamera();
              }}
              disabled={isRecording}
              className="px-2.5 py-1 rounded-[2px] bg-[#132826]/92 hover:bg-[#18191B] border border-[#243D3B] text-[#C9D6D3] text-[10px] uppercase tracking-wider transition-colors disabled:opacity-50"
            >
              <CameraOff className="w-3 h-3 inline mr-1" />
              <span>{t('capture.camera.disconnect')}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
