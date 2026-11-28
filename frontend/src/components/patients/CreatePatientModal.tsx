import React, { useState } from 'react';
import { X, UserPlus, ShieldAlert } from 'lucide-react';
import { createPatient } from '../../services/patientService';
import { Patient, CreatePatientPayload } from '../../types/api';
import { AGE_BANDS } from '../../lib/constants';
import { ApiClientError } from '../../services/apiClient';
import { soundFx } from '../../lib/soundFx';
import { useTranslation } from '../../i18n';

interface CreatePatientModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (patient: Patient) => void;
}

export const CreatePatientModal: React.FC<CreatePatientModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
}) => {
  const { t } = useTranslation();
  const [pseudonymousCode, setPseudonymousCode] = useState(
    () => `OT-${Math.floor(1000 + Math.random() * 9000)}`
  );
  const [ageBand, setAgeBand] = useState<string>('40-49');
  const [contextNotes, setContextNotes] = useState<string>('');
  const [consentGranted, setConsentGranted] = useState<boolean>(true);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const cleanCode = pseudonymousCode.trim();
    if (!cleanCode) {
      setError(t('modals.createPatient.errNoCode'));
      return;
    }

    if (!consentGranted) {
      setError(t('modals.createPatient.errNoConsent'));
      return;
    }

    setIsSubmitting(true);

    const payload: CreatePatientPayload = {
      pseudonymous_code: cleanCode,
      age_band: ageBand,
      context_notes: contextNotes.trim() ? contextNotes.trim() : null,
      consent: {
        consent_status: 'granted',
        purpose: 'hackathon_demo_evaluation',
      },
    };

    try {
      const patient = await createPatient(payload);
      soundFx.playSuccess();
      onSuccess(patient);
      onClose();
    } catch (err: unknown) {
      if (err instanceof ApiClientError) {
        setError(err.message);
      } else if (err instanceof Error) {
        setError(err.message);
      } else {
        setError(t('modals.createPatient.errFailed'));
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-[#18191B]/55 backdrop-blur-[2px] z-50 flex items-center justify-center p-4">
      <div className="bg-[#FFFFFF] border border-[#C8CAC4] border-t-[3px] border-t-[#132826] rounded-[2px] max-w-lg w-full p-6 shadow-[0_20px_50px_rgba(24,25,27,0.2)] space-y-5 text-[#18191B]">
        <div className="flex items-center justify-between border-b border-[#E2E3E0] pb-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-[2px] bg-[#F4F3EF] text-[#18191B] border border-[#E2E3E0]">
              <UserPlus className="w-4 h-4 text-[#0F766E]" />
            </div>
            <div>
              <h3 className="font-serif text-xl font-normal text-[#18191B] leading-tight">
                {t('modals.createPatient.title')}
              </h3>
              <p className="text-[11px] text-[#7A7E85] font-mono">
                {t('modals.createPatient.subtitle')}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t('modals.createPatient.cancel')}
            className="p-1.5 rounded-[2px] border border-transparent hover:border-[#E2E3E0] text-[#7A7E85] hover:text-[#18191B] hover:bg-[#F9F9F7] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {error && (
          <div className="p-3 bg-[#FEF2F2] border border-[#FECACA] rounded-[2px] text-xs text-[#A6362F]">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="block text-[11px] font-mono text-[#52555A] uppercase tracking-[0.1em] font-semibold">
              {t('modals.createPatient.codeLabel')}
            </label>
            <input
              type="text"
              required
              value={pseudonymousCode}
              onChange={(e) => setPseudonymousCode(e.target.value)}
              placeholder={t('modals.createPatient.codePlaceholder')}
              className="w-full px-3 py-2 text-xs font-mono bg-[#F9F9F7] border border-[#C8CAC4] rounded-[2px] text-[#18191B] focus:outline-none focus:border-[#18191B] focus:bg-[#FFFFFF]"
            />
            <p className="text-[11px] text-[#7A7E85] font-sans">
              {t('modals.createPatient.codeHint')}
            </p>
          </div>

          <div className="space-y-1.5">
            <label className="block text-[11px] font-mono text-[#52555A] uppercase tracking-[0.1em] font-semibold">
              {t('modals.createPatient.ageBandLabel')}
            </label>
            <select
              value={ageBand}
              onChange={(e) => setAgeBand(e.target.value)}
              className="w-full px-3 py-2 text-xs font-mono bg-[#F9F9F7] border border-[#C8CAC4] rounded-[2px] text-[#18191B] focus:outline-none focus:border-[#18191B] focus:bg-[#FFFFFF]"
            >
              {AGE_BANDS.map((band) => (
                <option key={band} value={band}>
                  {band}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="block text-[11px] font-mono text-[#52555A] uppercase tracking-[0.1em] font-semibold">
              {t('modals.createPatient.notesLabel')}
            </label>
            <textarea
              rows={2}
              value={contextNotes}
              onChange={(e) => setContextNotes(e.target.value)}
              placeholder={t('modals.createPatient.notesPlaceholder')}
              className="w-full px-3 py-2 text-xs font-sans bg-[#F9F9F7] border border-[#C8CAC4] rounded-[2px] text-[#18191B] focus:outline-none focus:border-[#18191B] focus:bg-[#FFFFFF]"
            />
          </div>

          <div className="p-3.5 bg-[#F9F9F7] border border-[#E2E3E0] rounded-[2px]">
            <label className="flex items-start gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                required
                checked={consentGranted}
                onChange={(e) => setConsentGranted(e.target.checked)}
                className="mt-0.5 accent-[#132826] rounded-[2px]"
              />
              <span className="text-xs text-[#52555A] leading-normal font-sans">
                <strong className="text-[#18191B] font-semibold">{t('modals.createPatient.consentBold')}</strong>{' '}
                {t('modals.createPatient.consentText')}
              </span>
            </label>
          </div>

          <div className="p-3 bg-[#FFFBEB] border border-[#FDE68A] border-l-[3px] border-l-[#B45309] rounded-[2px] flex items-start gap-2 text-xs text-[#52555A] leading-relaxed">
            <ShieldAlert className="w-4 h-4 text-[#B45309] shrink-0 mt-0.5" />
            <span>{t('modals.createPatient.notice')}</span>
          </div>

          <div className="flex items-center justify-end gap-3 pt-2 border-t border-[#E2E3E0]">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="btn-editorial-secondary rounded-[2px]"
            >
              {t('modals.createPatient.cancel')}
            </button>
            <button
              type="submit"
              disabled={isSubmitting || !consentGranted}
              className="btn-editorial-primary rounded-[2px] disabled:opacity-50"
            >
              {isSubmitting ? t('modals.createPatient.submitting') : t('modals.createPatient.submit')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreatePatientModal;
