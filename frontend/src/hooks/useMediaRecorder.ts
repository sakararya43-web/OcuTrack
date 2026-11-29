import { useState, useRef, useCallback, useEffect, useMemo } from 'react';

export interface RecordedVideo {
  blob: Blob;
  previewUrl: string;
  durationMs: number;
  mimeType: string;
  recordedAt: string;
  sizeBytes: number;
}

export interface UseMediaRecorderOptions {
  maxDurationSeconds?: number;
  maxSizeBytes?: number;
  /** Target video encoding bitrate in bps (750 kbps default keeps uploads ~1-2 MB on rural clinics). */
  videoBitsPerSecond?: number;
  onRecordingComplete?: (recorded: RecordedVideo) => void;
  onAutoStop?: () => void;
}

export interface UseMediaRecorderReturn {
  isRecording: boolean;
  isPaused: boolean;
  elapsedMs: number;
  recordedVideo: RecordedVideo | null;
  error: string | null;
  startRecording: (stream: MediaStream) => boolean;
  stopRecording: () => void;
  discardRecording: () => void;
  setExternalRecording: (video: RecordedVideo) => void;
  supportedMimeType: string | null;
}

const CANDIDATE_MIME_TYPES = [
  'video/webm;codecs=vp9',
  'video/webm;codecs=vp8',
  'video/webm',
  'video/webm;codecs=vp9,opus',
  'video/webm;codecs=vp8,opus',
  'video/mp4;codecs=avc1',
  'video/mp4;codecs=avc1,mp4a.40.2',
  'video/mp4',
];

export function getBestSupportedMimeType(): string | null {
  if (typeof window === 'undefined' || typeof MediaRecorder === 'undefined') {
    return null;
  }
  for (const mimeType of CANDIDATE_MIME_TYPES) {
    if (MediaRecorder.isTypeSupported(mimeType)) {
      return mimeType;
    }
  }
  return '';
}

export function useMediaRecorder(options: UseMediaRecorderOptions = {}): UseMediaRecorderReturn {
  const {
    maxDurationSeconds = 15,
    maxSizeBytes = 50 * 1024 * 1024, // 50 MB (matches backend limit)
    videoBitsPerSecond = 750_000,
    onRecordingComplete,
    onAutoStop,
  } = options;

  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [elapsedMs, setElapsedMs] = useState<number>(0);
  const [recordedVideo, setRecordedVideo] = useState<RecordedVideo | null>(null);
  const [error, setError] = useState<string | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const startTimeRef = useRef<number>(0);
  const timerIntervalRef = useRef<any>(null);
  const chosenMimeTypeRef = useRef<string>('');
  const onRecordingCompleteRef = useRef(onRecordingComplete);
  const onAutoStopRef = useRef(onAutoStop);

  onRecordingCompleteRef.current = onRecordingComplete;
  onAutoStopRef.current = onAutoStop;

  const cleanupTimer = useCallback(() => {
    if (timerIntervalRef.current) {
      clearInterval(timerIntervalRef.current);
      timerIntervalRef.current = null;
    }
  }, []);

  const safeRevokeUrl = useCallback((url?: string) => {
    if (url && typeof URL !== 'undefined' && typeof URL.revokeObjectURL === 'function') {
      URL.revokeObjectURL(url);
    }
  }, []);

  const discardRecording = useCallback(() => {
    safeRevokeUrl(recordedVideo?.previewUrl);
    setRecordedVideo(null);
    setElapsedMs(0);
    setError(null);
  }, [recordedVideo, safeRevokeUrl]);

  const setExternalRecording = useCallback(
    (video: RecordedVideo) => {
      if (recordedVideo?.previewUrl && recordedVideo.previewUrl !== video.previewUrl) {
        safeRevokeUrl(recordedVideo.previewUrl);
      }
      setRecordedVideo(video);
      setElapsedMs(video.durationMs);
      setError(null);
    },
    [recordedVideo, safeRevokeUrl]
  );

  const stopRecording = useCallback(() => {
    cleanupTimer();
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      try {
        mediaRecorderRef.current.stop();
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : 'Error stopping recorder');
      }
    }
    setIsRecording(false);
    setIsPaused(false);
  }, [cleanupTimer]);

  const startRecording = useCallback(
    (stream: MediaStream): boolean => {
      discardRecording();
      setError(null);
      chunksRef.current = [];

      if (!stream || stream.getTracks().length === 0 || !stream.active) {
        setError('Cannot record: camera stream is not active.');
        return false;
      }

      if (typeof MediaRecorder === 'undefined') {
        setError('MediaRecorder API is not supported in this browser.');
        return false;
      }

      const bestMime = getBestSupportedMimeType();
      chosenMimeTypeRef.current = bestMime || '';

      const recorderOptions: MediaRecorderOptions = {};
      if (bestMime) {
        recorderOptions.mimeType = bestMime;
      }
      if (videoBitsPerSecond > 0) {
        recorderOptions.videoBitsPerSecond = videoBitsPerSecond;
      }

      let recorder: MediaRecorder;
      try {
        recorder = new MediaRecorder(stream, recorderOptions);
      } catch (err: unknown) {
        // Fallback without bitrate or mimeType options for older browsers/devices
        try {
          recorder = bestMime ? new MediaRecorder(stream, { mimeType: bestMime }) : new MediaRecorder(stream);
        } catch (innerErr: unknown) {
          try {
            recorder = new MediaRecorder(stream);
          } catch (finalErr: unknown) {
            setError(finalErr instanceof Error ? finalErr.message : 'Failed to instantiate MediaRecorder.');
            return false;
          }
        }
      }

      mediaRecorderRef.current = recorder;
      startTimeRef.current = Date.now();
      const isoCapturedAt = new Date().toISOString();

      recorder.ondataavailable = (event: BlobEvent) => {
        if (event.data && event.data.size > 0) {
          chunksRef.current.push(event.data);
          const totalSize = chunksRef.current.reduce((acc, c) => acc + c.size, 0);
          if (totalSize > maxSizeBytes) {
            setError(`Recording exceeded maximum allowable file size (${(maxSizeBytes / (1024 * 1024)).toFixed(0)}MB). Auto-stopped.`);
            stopRecording();
          }
        }
      };

      recorder.onerror = (event: Event) => {
        const errorDetail = (event as any).error ? (event as any).error.message : 'Unknown recorder error';
        setError(`Recording failed: ${errorDetail}`);
        cleanupTimer();
        setIsRecording(false);
      };

      recorder.onstop = () => {
        cleanupTimer();
        const duration = Math.max(100, Date.now() - startTimeRef.current);
        const finalMime = recorder.mimeType || chosenMimeTypeRef.current || 'video/webm';
        const blob = new Blob(chunksRef.current, { type: finalMime });
        const previewUrl = URL.createObjectURL(blob);

        const videoResult: RecordedVideo = {
          blob,
          previewUrl,
          durationMs: duration,
          mimeType: finalMime,
          recordedAt: isoCapturedAt,
          sizeBytes: blob.size,
        };

        setRecordedVideo(videoResult);
        setIsRecording(false);

        if (onRecordingCompleteRef.current) {
          onRecordingCompleteRef.current(videoResult);
        }
      };

      // Request data chunks every 1000ms for continuous streaming and progressive sizing
      try {
        recorder.start(1000);
      } catch (startErr: unknown) {
        // Retry with bare MediaRecorder(stream) if codec/bitrate options were rejected at start()
        try {
          const fallbackRecorder = new MediaRecorder(stream);
          fallbackRecorder.ondataavailable = recorder.ondataavailable;
          fallbackRecorder.onerror = recorder.onerror;
          fallbackRecorder.onstop = recorder.onstop;
          recorder = fallbackRecorder;
          mediaRecorderRef.current = fallbackRecorder;
          chosenMimeTypeRef.current = fallbackRecorder.mimeType || '';
          fallbackRecorder.start(1000);
        } catch (fallbackStartErr: unknown) {
          mediaRecorderRef.current = null;
          const msg =
            fallbackStartErr instanceof Error
              ? fallbackStartErr.message
              : startErr instanceof Error
                ? startErr.message
                : 'Failed to start MediaRecorder.';
          setError(msg);
          return false;
        }
      }
      setIsRecording(true);
      setElapsedMs(0);

      // Start elapsed timer and check max duration
      timerIntervalRef.current = setInterval(() => {
        const elapsed = Date.now() - startTimeRef.current;
        setElapsedMs(elapsed);

        if (elapsed >= maxDurationSeconds * 1000) {
          cleanupTimer();
          stopRecording();
          if (onAutoStopRef.current) {
            onAutoStopRef.current();
          }
        }
      }, 100);

      return true;
    },
    [discardRecording, maxDurationSeconds, maxSizeBytes, videoBitsPerSecond, cleanupTimer, stopRecording]
  );

  useEffect(() => {
    return () => {
      cleanupTimer();
    };
  }, [cleanupTimer]);

  useEffect(() => {
    return () => {
      safeRevokeUrl(recordedVideo?.previewUrl);
    };
  }, [recordedVideo, safeRevokeUrl]);

  const supportedMimeType = useMemo(
    () => chosenMimeTypeRef.current || getBestSupportedMimeType(),
    [recordedVideo, isRecording]
  );

  return useMemo(
    () => ({
      isRecording,
      isPaused,
      elapsedMs,
      recordedVideo,
      error,
      startRecording,
      stopRecording,
      discardRecording,
      setExternalRecording,
      supportedMimeType,
    }),
    [
      isRecording,
      isPaused,
      elapsedMs,
      recordedVideo,
      error,
      startRecording,
      stopRecording,
      discardRecording,
      setExternalRecording,
      supportedMimeType,
    ]
  );
}
