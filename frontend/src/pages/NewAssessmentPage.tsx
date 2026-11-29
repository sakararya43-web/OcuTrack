import React, { useEffect, useState } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import { ClipboardList, ShieldAlert, CheckCircle2, Video, ArrowRight } from 'lucide-react';
import { getPatients } from '../services/patientService';
import { createAssessment, saveAssessmentSessionContext } from '../services/assessmentService';
import { Patient, CreateAssessmentPayload, AssessmentSummary } from '../types/api';
import { PROTOCOL_VERSION } from '../lib/constants';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { ErrorAlert } from '../components/common/ErrorAlert';
import { CreatePatientModal } from '../components/patients/CreatePatientModal';
import { EditorialSectionHeader } from '../components/design-system';
import { ApiClientError } from '../services/apiClient';
import { soundFx } from '../lib/soundFx';
import { useTranslation } from '../i18n';

export const NewAssessmentPage: React.FC = () => {
  const { t } = useTranslation();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const preselectedPatientId = searchParams.get('patientId');

  const [patients, setPatients] = useState<Patient[]>([]);
  const [loadingPatients, setLoadingPatients] = useState<boolean>(true);
  const [patientsError, setPatientsError] = useState<{ message: string; isUnavailable: boolean } | null>(null);

  const [selectedPatientId, setSelectedPatientId] = useState<string>(preselectedPatientId || '');
  const [testType, setTestType] = useState<'both' | 'pupil_reflex' | 'smooth_pursuit'>('both');
  const [lightingMethod, setLightingMethod] = useState<string>('controlled_ambient');
  const [lightingNotes, setLightingNotes] = useState<string>(() => t('newAssessmentPage.defaultNotes'));
  const [consentConfirmed, setConsentConfirmed] = useState<boolean>(false);

  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [creationError, setCreationError] = useState<string | null>(null);
  const [createdAssessment, setCreatedAssessment] = useState<AssessmentSummary | null>(null);
  const [isPatientModalOpen, setIsPatientModalOpen] = useState<boolean>(false);

  const fetchPatientList = async (preferredId?: string) => {
    setLoadingPatients(true);
    setPatientsError(null);
    try {
      const data = await getPatients();
      setPatients(data);
      const targetId = preferredId || selectedPatientId || preselectedPatientId;
      const match = data.find((p) => p.patient_id === targetId);
      if (match) {
        setSelectedPatientId(match.patient_id);
      } else if (data.length > 0) {
        setSelectedPatientId(data[0].patient_id);
      } else {
        setSelectedPatientId('');
      }
    } catch (err: unknown) {
      if (err instanceof ApiClientError) {
        setPatientsError({ message: err.message, isUnavailable: err.isUnavailable });
      } else if (err instanceof Error) {
        setPatientsError({ message: err.message, isUnavailable: false });
      } else {
        setPatientsError({ message: t('newAssessmentPage.errLoadPatients'), isUnavailable: true });
      }
    } finally {
      setLoadingPatients(false);
    }
  };

  useEffect(() => {
    fetchPatientList();
  }, []);

  useEffect(() => {
    if (patients.length > 0 && !patients.some((p) => p.patient_id === selectedPatientId)) {
      setSelectedPatientId(patients[0].patient_id);
    }
  }, [patients, selectedPatientId]);

  const handleStartAssessment = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreationError(null);

    if (!selectedPatientId) {
      setCreationError(t('newAssessmentPage.errNoPatient'));
      return;
    }

    if (!consentConfirmed) {
      setCreationError(t('newAssessmentPage.errNoConsent'));
      return;
    }

    setIsSubmitting(true);

    const deviceMetadata = {
      user_agent: navigator.userAgent,
      screen_width: window.screen.width,
      screen_height: window.screen.height,
    };

    const payload: CreateAssessmentPayload = {
      patient_id: selectedPatientId,
      protocol_version: PROTOCOL_VERSION,
      test_type: testType,
      device_metadata: deviceMetadata,
      lighting_metadata: {
        method: lightingMethod,
        notes: lightingNotes,
      },
    };

    try {
      const result = await createAssessment(payload);
      const patientRecord = patients.find((p) => p.patient_id === selectedPatientId);
      saveAssessmentSessionContext({
        assessment_id: result.assessment_id,
        patient_id: payload.patient_id,
        protocol_version: payload.protocol_version,
        test_type: payload.test_type,
        device_metadata: payload.device_metadata,
        lighting_metadata: payload.lighting_metadata,
        patient: patientRecord
          ? {
              patient_id: patientRecord.patient_id,
              pseudonymous_code: patientRecord.pseudonymous_code,
              age_band: patientRecord.age_band,
              context_notes: patientRecord.context_notes,
              consent_purpose: patientRecord.consent_purpose,
            }
          : undefined,
      });
      soundFx.playSuccess();
      setCreatedAssessment(result);
    } catch (err: unknown) {
      if (err instanceof ApiClientError) {
        setCreationError(err.message);
        if (err.status === 404) {
          // If the participant was not found on the backend, immediately resync the participant list
          fetchPatientList();
        }
      } else if (err instanceof Error) {
        setCreationError(err.message);
      } else {
        setCreationError(t('newAssessmentPage.errCreateFailed'));
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const selectedPatient = patients.find((p) => p.patient_id === selectedPatientId);

  return (
    <div className="max-w-3xl mx-auto space-y-8 text-[#18191B]">
      <EditorialSectionHeader
        as="h1"
        eyebrow={t('newAssessmentPage.badge')}
        title={t('newAssessmentPage.headingMain')}
        italicTitle={t('newAssessmentPage.headingItalic')}
        subtitle={t('newAssessmentPage.subtitle')}
      />

      {createdAssessment ? (
        <div className="panel-folio border-t-[3px] border-t-[#0F766E] p-8 sm:p-10 space-y-6 text-center">
          <div className="w-12 h-12 rounded-[2px] bg-[#F0FDF4] text-[#0F766E] border border-[#BBF7D0] flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div className="space-y-2">
            <h2 className="font-serif text-2xl sm:text-3xl font-normal text-[#18191B] tracking-tight">
              {t('newAssessmentPage.createdTitle')}
            </h2>
            <p className="text-xs sm:text-sm text-[#52555A] max-w-md mx-auto font-mono">
              {t('newAssessmentPage.createdDescPrefix')}{' '}
              <code className="font-mono font-semibold text-[#18191B] bg-[#F4F3EF] px-2 py-0.5 rounded-[2px] border border-[#E2E3E0]">
                {createdAssessment.assessment_id}
              </code>{' '}
              {t('newAssessmentPage.createdDescMiddle')}{' '}
              <span className="font-semibold text-[#18191B]">{selectedPatient?.pseudonymous_code}</span>.
            </p>
          </div>

          <div className="border border-[#E2E3E0] divide-y divide-[#E2E3E0] bg-[#F9F9F7] rounded-[2px] text-xs text-left max-w-md mx-auto font-mono">
            <div className="p-3 flex justify-between">
              <span className="text-[#7A7E85]">{t('newAssessmentPage.protocolLabel')}</span>
              <span className="text-[#18191B] font-semibold">{createdAssessment.protocol_version || PROTOCOL_VERSION}</span>
            </div>
            <div className="p-3 flex justify-between">
              <span className="text-[#7A7E85]">{t('newAssessmentPage.statusLabel')}</span>
              <span className="text-[#0F766E] font-semibold">{createdAssessment.status}</span>
            </div>
            <div className="p-3 flex justify-between">
              <span className="text-[#7A7E85]">{t('newAssessmentPage.qualityGateLabel')}</span>
              <span className="text-[#18191B]">{createdAssessment.quality_status}</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link
              to={
                testType === 'smooth_pursuit'
                  ? `/assessments/${createdAssessment.assessment_id}/pursuit-test`
                  : `/assessments/${createdAssessment.assessment_id}/pupil-test`
              }
              onClick={() => soundFx.playClick()}
              className="btn-editorial-primary rounded-[2px]"
            >
              <Video className="w-3.5 h-3.5" />
              <span>
                {testType === 'smooth_pursuit'
                  ? t('newAssessmentPage.proceedPursuit', 'Proceed to Smooth Pursuit Test')
                  : t('newAssessmentPage.proceedPupil')}
              </span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <button
              type="button"
              onClick={() => {
                soundFx.playClick();
                setCreatedAssessment(null);
                setConsentConfirmed(false);
              }}
              className="btn-editorial-secondary rounded-[2px]"
            >
              {t('newAssessmentPage.startAnother')}
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleStartAssessment} className="space-y-6">
          {creationError && (
            <div className="space-y-2">
              <ErrorAlert message={creationError} />
              {creationError.toLowerCase().includes('not found') && (
                <div className="flex items-center justify-between p-3 bg-[#F4F3EF] border border-[#E2E3E0] rounded-[2px] text-xs font-mono">
                  <span className="text-[#52555A]">
                    {t(
                      'newAssessmentPage.patientNotFoundHint',
                      'The selected participant record was not found on the backend. The participant list has been synchronized — please verify the selection or register a new participant.'
                    )}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setCreationError(null);
                      fetchPatientList();
                    }}
                    className="text-[#0F766E] hover:underline font-semibold ml-3 shrink-0"
                  >
                    {t('common.refresh', 'Refresh List')}
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Step 01: Participant Selection */}
          <div className="panel-folio p-6 sm:p-8 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#E2E3E0]">
              <h3 className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#18191B] font-semibold">
                {t('newAssessmentPage.step1Title')}
              </h3>
              <button
                type="button"
                onClick={() => {
                  soundFx.playClick();
                  setIsPatientModalOpen(true);
                }}
                className="text-xs font-mono text-[#0F766E] hover:underline underline-offset-4 font-semibold"
              >
                {t('newAssessmentPage.registerNewPatient')}
              </button>
            </div>

            {loadingPatients ? (
              <LoadingSpinner label={t('newAssessmentPage.loadingParticipants')} />
            ) : patientsError ? (
              <ErrorAlert
                message={patientsError.message}
                isUnavailable={patientsError.isUnavailable}
                onRetry={fetchPatientList}
              />
            ) : patients.length === 0 ? (
              <div className="text-center py-6 bg-[#F9F9F7] rounded-[2px] border border-[#E2E3E0] p-5">
                <p className="text-xs font-mono text-[#52555A] mb-3">{t('newAssessmentPage.noParticipants')}</p>
                <button
                  type="button"
                  onClick={() => setIsPatientModalOpen(true)}
                  className="btn-editorial-primary rounded-[2px]"
                >
                  {t('newAssessmentPage.createRecord')}
                </button>
              </div>
            ) : (
              <div className="space-y-2">
                <select
                  value={selectedPatientId}
                  onChange={(e) => {
                    soundFx.playHover();
                    setSelectedPatientId(e.target.value);
                  }}
                  className="w-full px-3 py-2.5 text-xs border border-[#C8CAC4] bg-[#F9F9F7] text-[#18191B] focus:outline-none focus:border-[#18191B] focus:bg-[#FFFFFF] font-mono rounded-[2px]"
                  required
                >
                  <option value="" disabled>
                    {t('newAssessmentPage.selectPlaceholder')}
                  </option>
                  {patients.map((p) => (
                    <option key={p.patient_id} value={p.patient_id}>
                      {p.pseudonymous_code} ({t('newAssessmentPage.ageBandPrefix')} {p.age_band})
                    </option>
                  ))}
                </select>
                {selectedPatient && (
                  <p className="mt-1.5 text-xs font-mono text-[#52555A]">
                    {t('newAssessmentPage.selectedPrefix')}{' '}
                    <strong className="text-[#18191B]">{selectedPatient.pseudonymous_code}</strong> ·{' '}
                    {t('newAssessmentPage.consentStatusLabel')}{' '}
                    <span className="text-[#0F766E] font-semibold">{selectedPatient.consent_status}</span>
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Step 02: Protocol Battery & Ambient Conditions */}
          <div className="panel-folio p-6 sm:p-8 space-y-5">
            <h3 className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#18191B] font-semibold pb-3 border-b border-[#E2E3E0]">
              {t('newAssessmentPage.step2Title')}
            </h3>

            <div className="space-y-2.5">
              <label className="block text-[10px] font-mono text-[#7A7E85] uppercase tracking-[0.12em] font-semibold">
                {t('newAssessmentPage.evalBattery')}
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 border border-[#C8CAC4] divide-y sm:divide-y-0 sm:divide-x divide-[#C8CAC4] rounded-[2px] bg-[#FFFFFF]">
                {[
                  {
                    val: 'both' as const,
                    title: t('newAssessmentPage.batteryBoth'),
                    desc: t('newAssessmentPage.batteryBothDesc'),
                  },
                  {
                    val: 'pupil_reflex' as const,
                    title: t('newAssessmentPage.batteryPupil'),
                    desc: t('newAssessmentPage.batteryPupilDesc'),
                  },
                  {
                    val: 'smooth_pursuit' as const,
                    title: t('newAssessmentPage.batteryPursuit'),
                    desc: t('newAssessmentPage.batteryPursuitDesc'),
                  },
                ].map((opt) => {
                  const selected = testType === opt.val;
                  return (
                    <label
                      key={opt.val}
                      onClick={() => soundFx.playHover()}
                      className={`p-4 cursor-pointer flex flex-col justify-between text-xs transition-colors relative ${
                        selected ? 'bg-[#F4F3EF]' : 'bg-[#FFFFFF] hover:bg-[#F9F9F7]'
                      }`}
                    >
                      {selected && <span className="absolute top-0 left-0 right-0 h-[3px] bg-[#132826]" />}
                      <input
                        type="radio"
                        name="testType"
                        value={opt.val}
                        checked={selected}
                        onChange={() => setTestType(opt.val)}
                        className="sr-only"
                      />
                      <span className="font-semibold text-[#18191B] text-xs">{opt.title}</span>
                      <span className="text-[11px] text-[#52555A] mt-2 leading-relaxed">{opt.desc}</span>
                    </label>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div className="space-y-1.5">
                <label className="block text-[10px] font-mono text-[#7A7E85] uppercase tracking-[0.12em] font-semibold">
                  {t('newAssessmentPage.lightingMethodLabel')}
                </label>
                <select
                  value={lightingMethod}
                  onChange={(e) => setLightingMethod(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-[#C8CAC4] bg-[#F9F9F7] text-[#18191B] focus:outline-none focus:border-[#18191B] focus:bg-[#FFFFFF] font-mono rounded-[2px]"
                >
                  <option value="controlled_ambient">{t('newAssessmentPage.lightingMethods.controlled_ambient')}</option>
                  <option value="calibrated_external_luminaire">{t('newAssessmentPage.lightingMethods.calibrated_external_luminaire')}</option>
                  <option value="screen_stimulus_flash">{t('newAssessmentPage.lightingMethods.screen_stimulus_flash')}</option>
                  <option value="natural_diffuse_daylight">{t('newAssessmentPage.lightingMethods.natural_diffuse_daylight')}</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="block text-[10px] font-mono text-[#7A7E85] uppercase tracking-[0.12em] font-semibold">
                  {t('newAssessmentPage.notesLabel')}
                </label>
                <input
                  type="text"
                  value={lightingNotes}
                  onChange={(e) => setLightingNotes(e.target.value)}
                  placeholder={t('newAssessmentPage.notesPlaceholder')}
                  className="w-full px-3 py-2 text-xs border border-[#C8CAC4] bg-[#F9F9F7] text-[#18191B] focus:outline-none focus:border-[#18191B] focus:bg-[#FFFFFF] font-mono rounded-[2px]"
                />
              </div>
            </div>
          </div>

          {/* Step 03: Informed Scope & Consent Gate */}
          <div className="panel-folio p-6 sm:p-8 space-y-4">
            <h3 className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#18191B] font-semibold pb-3 border-b border-[#E2E3E0]">
              {t('newAssessmentPage.step3Title')}
            </h3>

            <div className="p-4 bg-[#FFFBEB] border border-[#FDE68A] border-l-[3px] border-l-[#B45309] rounded-[2px] text-xs text-[#52555A] space-y-1 leading-relaxed font-sans">
              <div className="flex items-center gap-1.5 font-semibold text-[#B45309]">
                <ShieldAlert className="w-4 h-4 shrink-0" />
                <span>{t('newAssessmentPage.safetyNoticeTitle')}</span>
              </div>
              <p>{t('newAssessmentPage.safetyNoticeDesc')}</p>
            </div>

            <label className="flex items-start gap-2.5 cursor-pointer pt-1">
              <input
                type="checkbox"
                required
                checked={consentConfirmed}
                onChange={(e) => {
                  soundFx.playClick();
                  setConsentConfirmed(e.target.checked);
                }}
                className="mt-0.5 accent-[#132826] rounded-[2px]"
              />
              <span className="text-xs text-[#52555A] leading-normal font-sans">
                <strong className="text-[#18191B] font-semibold font-mono">{t('newAssessmentPage.consentBold')}</strong>{' '}
                {t('newAssessmentPage.consentDesc')}
              </span>
            </label>
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => {
                soundFx.playClick();
                navigate('/patients');
              }}
              className="btn-editorial-secondary rounded-[2px]"
            >
              {t('newAssessmentPage.cancel')}
            </button>
            <button
              type="submit"
              disabled={isSubmitting || !consentConfirmed || !selectedPatientId}
              className="btn-editorial-primary rounded-[2px] disabled:opacity-50"
            >
              {isSubmitting ? (
                t('newAssessmentPage.initializing')
              ) : (
                <>
                  <ClipboardList className="w-3.5 h-3.5" />
                  <span>{t('newAssessmentPage.submit')}</span>
                </>
              )}
            </button>
          </div>
        </form>
      )}

      <CreatePatientModal
        isOpen={isPatientModalOpen}
        onClose={() => setIsPatientModalOpen(false)}
        onSuccess={(newPatient: Patient) => {
          setPatients((prev) => [newPatient, ...prev]);
          setSelectedPatientId(newPatient.patient_id);
          setCreationError(null);
        }}
      />
    </div>
  );
};

export default NewAssessmentPage;
