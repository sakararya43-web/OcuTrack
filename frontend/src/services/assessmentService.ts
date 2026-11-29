import { apiRequest, ApiClientError } from './apiClient';
import { createPatient, getPatients, seedDemoPatients } from './patientService';
import { PROTOCOL_VERSION } from '../lib/constants';
import {
  CreateAssessmentPayload,
  AssessmentDetail,
  AssessmentSummary,
  DeviceMetadata,
  LightingMetadata,
  Patient,
} from '../types/api';

const SESSION_CACHE_PREFIX = 'ocutrack_assessment_ctx_';

export interface CachedAssessmentContext {
  assessment_id: string;
  patient_id?: string;
  protocol_version?: string;
  test_type?: 'pupil_reflex' | 'smooth_pursuit' | 'both';
  device_metadata?: DeviceMetadata;
  lighting_metadata?: LightingMetadata;
  patient?: {
    patient_id: string;
    pseudonymous_code: string;
    age_band?: string;
    context_notes?: string | null;
    consent_purpose?: string;
  };
}

export function saveAssessmentSessionContext(ctx: CachedAssessmentContext): void {
  try {
    if (typeof sessionStorage === 'undefined' || !ctx.assessment_id) return;
    const existing = getAssessmentSessionContext(ctx.assessment_id);
    const merged: CachedAssessmentContext = {
      ...existing,
      ...ctx,
      patient: ctx.patient ?? existing?.patient,
    };
    sessionStorage.setItem(`${SESSION_CACHE_PREFIX}${ctx.assessment_id}`, JSON.stringify(merged));
  } catch {
    // Ignore storage access errors in restricted/test environments
  }
}

export function getAssessmentSessionContext(assessmentId: string): CachedAssessmentContext | null {
  try {
    if (typeof sessionStorage === 'undefined' || !assessmentId) return null;
    const raw = sessionStorage.getItem(`${SESSION_CACHE_PREFIX}${assessmentId}`);
    if (!raw) return null;
    return JSON.parse(raw) as CachedAssessmentContext;
  } catch {
    return null;
  }
}

async function resolveConsentedPatientId(cached: CachedAssessmentContext | null): Promise<string> {
  if (cached?.patient_id) {
    return cached.patient_id;
  }

  let patients: Patient[] = await getPatients();
  if (!patients.length) {
    try {
      patients = await seedDemoPatients();
    } catch {
      patients = [];
    }
  }

  const consented = patients.find((p) => p.consent_status === 'granted') || patients[0];
  if (!consented) {
    throw new ApiClientError('No consented participant found on backend to restore assessment.', 404, false);
  }
  return consented.patient_id;
}

async function restoreCachedOrFallbackPatient(
  cached: CachedAssessmentContext | null
): Promise<string> {
  if (cached?.patient?.pseudonymous_code) {
    try {
      const restored = await createPatient({
        patient_id: cached.patient.patient_id,
        pseudonymous_code: cached.patient.pseudonymous_code,
        age_band: cached.patient.age_band || '40-49',
        context_notes: cached.patient.context_notes ?? null,
        consent: {
          consent_status: 'granted',
          purpose: cached.patient.consent_purpose || 'hackathon_demo_recovery',
        },
      });
      return restored.patient_id;
    } catch {
      // Fall through to listing seeded/existing participants
    }
  }

  return resolveConsentedPatientId(null);
}

/**
 * Re-creates an assessment session on the backend if an ephemeral container restart
 * or cold start wiped SQLite storage between session creation and video upload.
 */
export async function recoverAssessmentSession(
  assessmentId: string,
  fallbackTestType: 'pupil_reflex' | 'smooth_pursuit' | 'both' = 'both'
): Promise<AssessmentSummary> {
  const cached = getAssessmentSessionContext(assessmentId);
  const testType = cached?.test_type || fallbackTestType;
  const protocolVersion = cached?.protocol_version || PROTOCOL_VERSION;

  const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(assessmentId);
  const buildPayload = (patientId: string): CreateAssessmentPayload => ({
    ...(isUuid ? { assessment_id: assessmentId } : {}),
    patient_id: patientId,
    protocol_version: protocolVersion,
    test_type: testType,
    ...(cached?.device_metadata ? { device_metadata: cached.device_metadata } : {}),
    ...(cached?.lighting_metadata ? { lighting_metadata: cached.lighting_metadata } : {}),
  });

  let patientId = await resolveConsentedPatientId(cached);
  let recovered: AssessmentSummary;
  try {
    recovered = await createAssessment(buildPayload(patientId));
  } catch (err: unknown) {
    if (err instanceof ApiClientError && err.status === 404) {
      patientId = await restoreCachedOrFallbackPatient(cached);
      recovered = await createAssessment(buildPayload(patientId));
    } else {
      throw err;
    }
  }

  saveAssessmentSessionContext({
    ...cached,
    assessment_id: recovered.assessment_id,
    patient_id: recovered.patient_id,
    protocol_version: recovered.protocol_version || protocolVersion,
    test_type: (recovered.test_type as CachedAssessmentContext['test_type']) || testType,
  });

  return recovered;
}

/**
 * Runs an assessment-scoped request (such as video upload + analysis) and automatically
 * recovers & retries once if the backend reports HTTP 404 for the assessment ID.
 */
export async function withAssessmentRecovery<T>(
  assessmentId: string,
  fallbackTestType: 'pupil_reflex' | 'smooth_pursuit' | 'both',
  operation: (resolvedAssessmentId: string) => Promise<T>
): Promise<{ result: T; assessmentId: string }> {
  try {
    const result = await operation(assessmentId);
    return { result, assessmentId };
  } catch (err: unknown) {
    if (err instanceof ApiClientError && err.status === 404) {
      const recovered = await recoverAssessmentSession(assessmentId, fallbackTestType);
      const result = await operation(recovered.assessment_id);
      return { result, assessmentId: recovered.assessment_id };
    }
    throw err;
  }
}

export async function listAssessments(params?: {
  patient_id?: string;
  status?: string;
}): Promise<AssessmentSummary[]> {
  const query = new URLSearchParams();
  if (params?.patient_id) query.set('patient_id', params.patient_id);
  if (params?.status) query.set('status', params.status);
  const qs = query.toString();
  return apiRequest<AssessmentSummary[]>(`/api/assessments${qs ? `?${qs}` : ''}`, {
    method: 'GET',
  });
}

export async function createAssessment(payload: CreateAssessmentPayload): Promise<AssessmentSummary> {
  return apiRequest<AssessmentSummary>('/api/assessments', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function getAssessment(assessmentId: string): Promise<AssessmentDetail> {
  return apiRequest<AssessmentDetail>(`/api/assessments/${encodeURIComponent(assessmentId)}`, {
    method: 'GET',
  });
}

function getExtensionFromBlob(blob: Blob): string {
  const mime = (blob.type || '').toLowerCase();
  if (mime.includes('mp4')) return '.mp4';
  if (mime.includes('quicktime')) return '.mov';
  if (mime.includes('matroska')) return '.mkv';
  return '.webm';
}

export async function uploadPupilVideo(
  assessmentId: string,
  videoBlob: Blob,
  metadata: Record<string, unknown>
): Promise<AssessmentDetail> {
  const formData = new FormData();
  formData.append('file', videoBlob, `pupil_recording${getExtensionFromBlob(videoBlob)}`);
  formData.append('metadata_json', JSON.stringify(metadata));

  return apiRequest<AssessmentDetail>(
    `/api/assessments/${encodeURIComponent(assessmentId)}/pupil-video`,
    {
      method: 'POST',
      body: formData,
    },
    60000 // Extended 60s timeout for video payload upload
  );
}

export async function uploadPursuitVideo(
  assessmentId: string,
  videoBlob: Blob,
  metadata: Record<string, unknown>
): Promise<AssessmentDetail> {
  const formData = new FormData();
  formData.append('file', videoBlob, `pursuit_recording${getExtensionFromBlob(videoBlob)}`);
  formData.append('metadata_json', JSON.stringify(metadata));

  return apiRequest<AssessmentDetail>(
    `/api/assessments/${encodeURIComponent(assessmentId)}/pursuit-video`,
    {
      method: 'POST',
      body: formData,
    },
    60000 // Extended 60s timeout for video payload upload
  );
}

export async function triggerAnalysis(assessmentId: string): Promise<AssessmentDetail> {
  return apiRequest<AssessmentDetail>(
    `/api/assessments/${encodeURIComponent(assessmentId)}/analyze`,
    {
      method: 'POST',
    },
    120000 // Extended 120s timeout for MediaPipe + OpenCV analysis on dual video streams
  );
}

export async function compareAssessment(
  assessmentId: string,
  baselineId?: string
): Promise<AssessmentDetail> {
  return apiRequest<AssessmentDetail>(
    `/api/assessments/${encodeURIComponent(assessmentId)}/compare`,
    {
      method: 'POST',
      body: JSON.stringify(baselineId ? { baseline_id: baselineId } : {}),
    }
  );
}
