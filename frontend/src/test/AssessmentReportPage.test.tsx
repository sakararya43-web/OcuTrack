import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { AssessmentReportPage } from '../pages/AssessmentReportPage';
import { AuthProvider } from '../context/AuthContext';
import * as exportPdfModule from '../lib/exportClinicalPdf';

describe('AssessmentReportPage', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('renders report with extracted features, units, charts, and non-diagnostic disclaimer', async () => {
    const mockDetail = {
      assessment_id: 'asm-test-report',
      patient_id: 'OT-4091',
      status: 'complete',
      quality_status: 'acceptable',
      assessment_at: '2026-11-16T12:00:00Z',
      protocol_version: 'ocutrack-protocol-0.1',
      review_message: 'Change detected: consider repeat measurement and clinical review',
      warnings: ['Transient motion artifact at 12.1s'],
      quality: {
        status: 'acceptable',
        usable_frame_ratio: 0.96,
        warnings: ['Transient motion artifact at 12.1s'],
      },
      pupil: {
        status: 'complete',
        features: {
          constriction_latency: { value: 245, unit: 'ms', label: 'Constriction Latency' },
          constriction_velocity: { value: 4.3, unit: 'mm/s', label: 'Constriction Velocity' },
          baseline_diameter: { value: 4.8, unit: 'mm', label: 'Baseline Diameter' },
        },
        series: [
          { t_ms: 0, value: 4.8, valid: true },
          { t_ms: 5000, value: 4.8, valid: true },
          { t_ms: 5300, value: 3.2, valid: true },
        ],
      },
      pursuit: {
        status: 'complete',
        features: {
          tracking_gain: { value: 0.92, unit: 'ratio', label: 'Smooth Pursuit Gain' },
          tracking_rmse: { value: 3.8, unit: '%', label: 'Tracking RMSE' },
        },
        series: [
          { t_ms: 0, target_x: 0.5, eye_x: 0.5, valid: true },
          { t_ms: 1000, target_x: 0.7, eye_x: 0.68, valid: true },
        ],
      },
      longitudinal_comparison: {
        status: 'comparable',
        baseline_id: 'asm-baseline-001',
        feature_deltas: {
          constriction_latency: { delta: 25.0, unit: 'ms', direction: 'increased' },
          constriction_velocity: { delta: -0.4, unit: 'mm/s', direction: 'decreased' },
        },
      },
      temporal_model: {
        status: 'experimental',
        model_name: 'TCN-Temporal-Evaluator-v0.1',
        notes: 'Sequence dynamics evaluated. Experimental model output; not clinically validated.',
      },
    };

    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => mockDetail,
    });

    render(
      <MemoryRouter
        initialEntries={['/assessments/asm-test-report/report']}
        future={{
          v7_startTransition: true,
          v7_relativeSplatPath: true,
        }}
      >
        <Routes>
          <Route path="/assessments/:assessmentId/report" element={<AssessmentReportPage />} />
        </Routes>
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Ocular Measurement & Biomarker Report')).toBeInTheDocument();
    });

    // Verify plain-language patient summary and next steps
    expect(screen.getByText('Plain-Language Patient Summary')).toBeInTheDocument();
    expect(screen.getByText('Suggested Next Steps for Patient')).toBeInTheDocument();
    expect(screen.getByText('Clinician Review Advised')).toBeInTheDocument();

    // Verify patient ID & review finding
    expect(screen.getByText('OT-4091')).toBeInTheDocument();
    expect(screen.getByText(/Change detected: consider repeat measurement and clinical review/i)).toBeInTheDocument();

    // Verify feature values and units
    expect(screen.getAllByText('Constriction Latency').length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText('245')).toBeInTheDocument();
    expect(screen.getAllByText('Constriction Velocity').length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText('4.3')).toBeInTheDocument();

    // Verify TCN model card and mandatory non-diagnostic notice
    expect(screen.getByText('Experimental Model Output')).toBeInTheDocument();
    expect(screen.getByText(/TCN-Temporal-Evaluator-v0.1/i)).toBeInTheDocument();
    expect(screen.getByText('Notice of Regulatory & Clinical Status')).toBeInTheDocument();

    // Verify delta table
    expect(screen.getByText('+25.00')).toBeInTheDocument();
    expect(screen.getByText('-0.40')).toBeInTheDocument();

    // Verify highlighted Patient Action Plan below the 4 sections (change detected -> clinician review)
    const nextSteps = screen.getByTestId('patient-next-steps');
    expect(nextSteps).toBeInTheDocument();
    expect(screen.getByText('Priority Action · Clinician Review')).toBeInTheDocument();
    expect(screen.getByText('Schedule Follow-Up Verification & Licensed Clinician Review')).toBeInTheDocument();
    expect(screen.getByText('Schedule Repeat Verification')).toBeInTheDocument();
  });

  it('displays insufficient recording quality warning banner and unvalidated labels when quality is poor', async () => {
    const mockPoorDetail = {
      assessment_id: 'asm-poor-quality',
      patient_id: 'OT-4091',
      status: 'complete',
      quality_status: 'insufficient',
      assessment_at: '2026-11-16T12:00:00Z',
      protocol_version: 'ocutrack-protocol-0.1',
      review_message: 'Insufficient recording quality: repeat test',
      warnings: ['Usable frame ratio below 0.70 threshold', 'Severe subject head motion'],
      quality: {
        status: 'insufficient',
        usable_frame_ratio: 0.52,
        warnings: ['Usable frame ratio below 0.70 threshold'],
      },
      pupil: {
        status: 'insufficient_quality',
        features: {
          constriction_latency: { value: null, unit: 'ms', label: 'Constriction Latency' },
        },
      },
    };

    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => mockPoorDetail,
    });

    render(
      <MemoryRouter
        initialEntries={['/assessments/asm-poor-quality/report']}
        future={{
          v7_startTransition: true,
          v7_relativeSplatPath: true,
        }}
      >
        <Routes>
          <Route path="/assessments/:assessmentId/report" element={<AssessmentReportPage />} />
        </Routes>
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getAllByText(/Insufficient recording quality: repeat test/i).length).toBeGreaterThanOrEqual(1);
    });

    expect(screen.getByText(/extracted values are unvalidated and must not be presented as reliable/i)).toBeInTheDocument();
    expect(screen.getByText('Repeat Assessment Now')).toBeInTheDocument();

    // Verify highlighted Patient Action Plan for insufficient quality
    expect(screen.getByTestId('patient-next-steps')).toBeInTheDocument();
    expect(screen.getByText('Action Required · Repeat Capture')).toBeInTheDocument();
    expect(screen.getByText('Repeat Ocular Recording Under Calibrated Lighting')).toBeInTheDocument();
    expect(screen.getByText('Start Repeat Assessment')).toBeInTheDocument();
  });

  it('displays routine monitoring patient action plan when quality is acceptable and trend is stable', async () => {
    const mockStableDetail = {
      assessment_id: 'asm-stable-report',
      patient_id: 'OT-4092',
      status: 'complete',
      quality_status: 'acceptable',
      assessment_at: '2026-11-16T12:00:00Z',
      protocol_version: 'ocutrack-protocol-0.1',
      review_message: 'No notable change detected in measured features compared with the selected baseline.',
      quality: {
        status: 'acceptable',
        usable_frame_ratio: 0.98,
        warnings: [],
      },
      longitudinal_comparison: {
        status: 'comparable',
        baseline_id: 'asm-baseline-001',
        feature_deltas: {
          constriction_latency: { delta: 2.0, unit: 'ms', direction: 'stable' },
        },
      },
    };

    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => mockStableDetail,
    });

    render(
      <MemoryRouter
        initialEntries={['/assessments/asm-stable-report/report']}
        future={{
          v7_startTransition: true,
          v7_relativeSplatPath: true,
        }}
      >
        <Routes>
          <Route path="/assessments/:assessmentId/report" element={<AssessmentReportPage />} />
        </Routes>
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Stable Trend · Routine Care')).toBeInTheDocument();
    });
    expect(screen.getByText('Maintain Routine Longitudinal Monitoring & Standard Care')).toBeInTheDocument();
  });

  it('shows actionable capture prompt and pseudonymous code when assessment is still in created state', async () => {
    const mockPendingDetail = {
      assessment_id: 'asm-created-only',
      patient_id: 'patient-uuid-123',
      pseudonymous_code: 'OT-5442',
      test_type: 'both',
      status: 'created',
      quality_status: 'pending',
      assessment_at: '2026-11-24T21:20:44Z',
      protocol_version: 'ocutrack-protocol-0.1',
      warnings: [],
    };

    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => mockPendingDetail,
    });

    render(
      <MemoryRouter
        initialEntries={['/assessments/asm-created-only/report']}
        future={{
          v7_startTransition: true,
          v7_relativeSplatPath: true,
        }}
      >
        <Routes>
          <Route path="/assessments/:assessmentId/report" element={<AssessmentReportPage />} />
        </Routes>
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('OT-5442')).toBeInTheDocument();
    });
    expect(screen.getByText(/Assessment Capture Pending/i)).toBeInTheDocument();
    expect(screen.getByText('Capture / Upload Video Now')).toBeInTheDocument();
  });

  it('exports clinical PDF summary with AuthContext metadata and handles errors gracefully', async () => {
    const mockDetail = {
      assessment_id: 'asm-pdf-test',
      patient_id: 'p-1',
      pseudonymous_code: 'OT-7788',
      test_type: 'both',
      status: 'complete',
      quality_status: 'acceptable',
      assessment_at: '2026-11-28T10:30:00Z',
      protocol_version: 'ocutrack-protocol-0.1',
      review_message: 'No notable change detected in measured features.',
      quality: { status: 'acceptable', usable_frame_ratio: 0.94, warnings: [] },
      pupil: {
        status: 'complete',
        features: {
          baseline_diameter: { value: 4.6, unit: 'mm', label: 'Baseline Diameter' },
          constriction_latency: { value: 235, unit: 'ms', label: 'Constriction Latency' },
        },
        series: [
          { t_ms: 0, value: 4.6, valid: true },
          { t_ms: 5000, value: 4.6, valid: true },
          { t_ms: 5500, value: 3.1, valid: true },
        ],
      },
      longitudinal_comparison: {
        status: 'comparable',
        baseline_id: 'asm-base-1',
        feature_deltas: {
          constriction_latency: { delta: 5.0, percentage_delta: 2.2, unit: 'ms', direction: 'stable' },
        },
      },
    };

    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => mockDetail,
    });

    const exportSpy = vi
      .spyOn(exportPdfModule, 'exportClinicalSummaryPdf')
      .mockResolvedValueOnce('OcuTrack_Clinical_Summary_OT-7788_20261128.pdf')
      .mockRejectedValueOnce(new Error('Canvas capture unavailable'));

    render(
      <AuthProvider>
        <MemoryRouter
          initialEntries={['/assessments/asm-pdf-test/report']}
          future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
        >
          <Routes>
            <Route path="/assessments/:assessmentId/report" element={<AssessmentReportPage />} />
          </Routes>
        </MemoryRouter>
      </AuthProvider>
    );

    const exportBtn = await screen.findByRole('button', { name: /Export Clinical Summary \(PDF\)/i });
    expect(exportBtn).toBeInTheDocument();
    expect(exportBtn.className).not.toContain('rounded-full');

    fireEvent.click(exportBtn);

    await waitFor(() => {
      expect(exportSpy).toHaveBeenCalledTimes(1);
    });
    const [templateEl, passedPatientCode, passedDate] = exportSpy.mock.calls[0];
    expect(passedPatientCode).toBe('OT-7788');
    expect(passedDate).toBe('2026-11-28T10:30:00Z');
    expect(templateEl.textContent).toContain('NEURO-TRIAGE-04');
    expect(templateEl.textContent).toContain('NON-DIAGNOSTIC SCREENING SUMMARY - FOR CLINICAL REVIEW ONLY');

    // Trigger second click to verify graceful inline error handling
    fireEvent.click(exportBtn);
    await waitFor(() => {
      expect(screen.getByText('Canvas capture unavailable')).toBeInTheDocument();
    });
  });

  it('shows recovery navigation instead of infinite Retry Request loop when assessment is 404', async () => {
    const missingId = 'cca05fed-04ef-4266-968b-a80d65f782c5';
    global.fetch = vi.fn().mockResolvedValue({
      ok: false,
      status: 404,
      statusText: 'Not Found',
      json: async () => ({ detail: `Assessment with ID '${missingId}' not found.` }),
    });

    render(
      <MemoryRouter
        initialEntries={[`/assessments/${missingId}/report`]}
        future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
      >
        <Routes>
          <Route path="/assessments/:assessmentId/report" element={<AssessmentReportPage />} />
        </Routes>
      </MemoryRouter>
    );

    expect(
      await screen.findByText(`Assessment with ID '${missingId}' not found.`)
    ).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Retry Request/i })).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Start New Test/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Reports/i })).toBeInTheDocument();
  });
});
