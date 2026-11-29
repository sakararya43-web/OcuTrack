import React, { useEffect, useState } from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, act, cleanup } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { useCountdown } from '../hooks/useCountdown';
import { PupilTestPage } from '../pages/PupilTestPage';
import { PursuitTestPage } from '../pages/PursuitTestPage';

// Mock the ~9 FPS edge CV pre-capture quality gate so tests verify countdown resilience under frequent re-renders
vi.mock('../hooks/usePreCaptureQualityGate', () => ({
  usePreCaptureQualityGate: (_videoRef: unknown, isActive: boolean) => {
    const [, setTick] = useState(0);
    useEffect(() => {
      if (!isActive) return;
      const id = setInterval(() => setTick((t) => t + 1), 110);
      return () => clearInterval(id);
    }, [isActive]);

    return {
      lighting: { status: 'pass', code: 'optimal', meanLuminance: 130, overexposedRatio: 0 },
      headPose: { status: 'pass', code: 'aligned', yaw: 0, pitch: 0, roll: 0, formatted: 'Y:+0° P:+0° R:+0°' },
      eyeVisibility: { status: 'pass', code: 'clear', leftEar: 0.3, rightEar: 0.3 },
      allPassed: true,
      isModelLoading: false,
      isLiteMode: false,
    };
  },
  buildPreCaptureQualityMetadata: () => ({}),
}));

vi.mock('../components/capture/PreCaptureQualityGate', () => ({
  PreCaptureQualityGate: () => <div data-testid="mock-quality-gate" />,
  QualityReticleOverlay: () => null,
}));

vi.mock('../components/capture/CalibrationCheck', () => ({
  CalibrationCheck: ({
    onCalibrationComplete,
  }: {
    onCalibrationComplete: (result: {
      passed: boolean;
      stabilityScore: number;
      meanJitter: number;
      meanLuminance: number;
      sampleCount: number;
      overridden: boolean;
    }) => void;
  }) => (
    <button
      type="button"
      onClick={() =>
        onCalibrationComplete({
          passed: true,
          stabilityScore: 95,
          meanJitter: 1.2,
          meanLuminance: 130,
          sampleCount: 5,
          overridden: false,
        })
      }
    >
      Complete Mock Calibration
    </button>
  ),
  CalibrationStatusBadge: () => null,
  buildCalibrationUploadMetadata: () => ({}),
}));

function setupMediaMocks() {
  const mockTrack = {
    stop: vi.fn(),
    getSettings: vi.fn().mockReturnValue({ width: 640, height: 480, frameRate: 30 }),
    getCapabilities: vi.fn().mockReturnValue({}),
  };

  const mockStream = {
    getTracks: vi.fn().mockReturnValue([mockTrack]),
    getVideoTracks: vi.fn().mockReturnValue([mockTrack]),
    active: true,
  } as unknown as MediaStream;

  Object.defineProperty(global.navigator, 'mediaDevices', {
    value: {
      getUserMedia: vi.fn().mockResolvedValue(mockStream),
    },
    writable: true,
    configurable: true,
  });

  if (typeof HTMLMediaElement !== 'undefined') {
    HTMLMediaElement.prototype.play = vi.fn().mockResolvedValue(undefined);
  }

  class MockMediaRecorder {
    static isTypeSupported = vi.fn().mockReturnValue(true);
    state: 'inactive' | 'recording' | 'paused' = 'inactive';
    mimeType = 'video/webm';
    ondataavailable: ((event: BlobEvent) => void) | null = null;
    onerror: ((event: Event) => void) | null = null;
    onstop: (() => void) | null = null;

    start = vi.fn(() => {
      this.state = 'recording';
    });

    stop = vi.fn(() => {
      this.state = 'inactive';
      this.onstop?.();
    });
  }

  (global as unknown as { MediaRecorder: typeof MockMediaRecorder }).MediaRecorder = MockMediaRecorder;

  return { mockStream, mockTrack };
}

describe('useCountdown & Recording Countdown Flow', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ test_type: 'both' }),
    });
  });

  afterEach(() => {
    cleanup();
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('completes 3-second countdown even when parent re-renders with new callbacks in StrictMode', () => {
    const onTick = vi.fn();
    const onComplete = vi.fn();

    const TestHarness: React.FC = () => {
      const [noise, setNoise] = useState(0);
      const { countdown, start } = useCountdown({
        seconds: 3,
        onTick: (n) => onTick(n),
        onComplete: () => onComplete(),
      });

      return (
        <div>
          <span data-testid="count">{countdown === null ? 'idle' : countdown}</span>
          <button type="button" onClick={start}>
            Start
          </button>
          <button type="button" onClick={() => setNoise((n) => n + 1)}>
            Rerender ({noise})
          </button>
        </div>
      );
    };

    render(
      <React.StrictMode>
        <TestHarness />
      </React.StrictMode>
    );

    expect(screen.getByTestId('count')).toHaveTextContent('idle');

    fireEvent.click(screen.getByText('Start'));
    expect(screen.getByTestId('count')).toHaveTextContent('3');
    expect(onTick).toHaveBeenCalledWith(3);

    act(() => {
      vi.advanceTimersByTime(400);
    });
    fireEvent.click(screen.getByText(/Rerender/));
    act(() => {
      vi.advanceTimersByTime(400);
    });
    fireEvent.click(screen.getByText(/Rerender/));
    expect(screen.getByTestId('count')).toHaveTextContent('3');

    act(() => {
      vi.advanceTimersByTime(200);
    });
    expect(screen.getByTestId('count')).toHaveTextContent('2');
    expect(onTick).toHaveBeenCalledWith(2);

    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(screen.getByTestId('count')).toHaveTextContent('1');
    expect(onTick).toHaveBeenCalledWith(1);

    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(screen.getByTestId('count')).toHaveTextContent('idle');
    expect(onComplete).toHaveBeenCalledTimes(1);
  });

  it('PupilTestPage progresses through 3 -> 2 -> 1 countdown and starts recording despite 110ms quality-gate ticks', async () => {
    setupMediaMocks();

    render(
      <React.StrictMode>
        <MemoryRouter
          initialEntries={['/assessments/asm-1/pupil-test']}
          future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
        >
          <Routes>
            <Route path="/assessments/:assessmentId/pupil-test" element={<PupilTestPage />} />
          </Routes>
        </MemoryRouter>
      </React.StrictMode>
    );

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /Enable Webcam Device/i }));
    });
    fireEvent.click(screen.getByRole('button', { name: /Complete Mock Calibration/i }));

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /Start 15s Recording/i }));
    });

    expect(screen.getByText('3')).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(screen.getByText('2')).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(screen.getByText('1')).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(screen.queryByText(/Get ready: Look into camera reticle/i)).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Stop Recording/i })).toBeInTheDocument();
  });

  it('PursuitTestPage progresses through 3 -> 2 -> 1 countdown and starts recording despite 110ms quality-gate ticks', async () => {
    setupMediaMocks();

    render(
      <React.StrictMode>
        <MemoryRouter
          initialEntries={['/assessments/asm-1/pursuit-test']}
          future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
        >
          <Routes>
            <Route path="/assessments/:assessmentId/pursuit-test" element={<PursuitTestPage />} />
          </Routes>
        </MemoryRouter>
      </React.StrictMode>
    );

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /Enable Webcam Device/i }));
    });
    fireEvent.click(screen.getByRole('button', { name: /Complete Mock Calibration/i }));

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /Start Pursuit Recording \(10s\)/i }));
    });

    expect(screen.getByText('3')).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(screen.getByText('2')).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(screen.getByText('1')).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(screen.queryByText(/Synchronizing target sweep/i)).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Stop Pursuit Recording/i })).toBeInTheDocument();
  });

  it('does not stall countdown if onTick throws an error', () => {
    const onComplete = vi.fn();

    const FaultyTickHarness: React.FC = () => {
      const { countdown, start } = useCountdown({
        seconds: 3,
        onTick: () => {
          throw new Error('AudioContext blocked');
        },
        onComplete,
      });

      return (
        <div>
          <span data-testid="faulty-count">{countdown === null ? 'idle' : countdown}</span>
          <button type="button" onClick={start}>
            Start
          </button>
        </div>
      );
    };

    render(<FaultyTickHarness />);
    fireEvent.click(screen.getByText('Start'));
    expect(screen.getByTestId('faulty-count')).toHaveTextContent('3');

    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(screen.getByTestId('faulty-count')).toHaveTextContent('2');

    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(screen.getByTestId('faulty-count')).toHaveTextContent('1');

    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(screen.getByTestId('faulty-count')).toHaveTextContent('idle');
    expect(onComplete).toHaveBeenCalledTimes(1);
  });
});
