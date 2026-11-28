import React, { useEffect, useState, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, PlusCircle } from 'lucide-react';
import { getPatients } from '../services/patientService';
import { Patient } from '../types/api';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { ErrorAlert } from '../components/common/ErrorAlert';
import { EmptyState } from '../components/common/EmptyState';
import { PatientCard } from '../components/patients/PatientCard';
import { CreatePatientModal } from '../components/patients/CreatePatientModal';
import { EditorialSectionHeader } from '../components/design-system';
import { ApiClientError } from '../services/apiClient';
import { soundFx } from '../lib/soundFx';
import { useTranslation } from '../i18n';

export const PatientsPage: React.FC = () => {
  const { t } = useTranslation();
  const [searchParams] = useSearchParams();
  const initialSearch = searchParams.get('search') || '';
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<{ message: string; isUnavailable: boolean } | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>(initialSearch);
  const [selectedAgeBand, setSelectedAgeBand] = useState<string>('all');
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);

  useEffect(() => {
    const q = searchParams.get('search');
    if (q !== null) {
      setSearchQuery(q);
    }
  }, [searchParams]);

  const fetchPatients = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getPatients();
      setPatients(data);
    } catch (err: unknown) {
      if (err instanceof ApiClientError) {
        setError({ message: err.message, isUnavailable: err.isUnavailable });
      } else if (err instanceof Error) {
        setError({ message: err.message, isUnavailable: false });
      } else {
        setError({ message: t('patientsPage.loadError'), isUnavailable: true });
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPatients();
  }, []);

  const filteredPatients = useMemo(() => {
    return patients.filter((p) => {
      const matchesSearch =
        !searchQuery.trim() ||
        p.pseudonymous_code.toLowerCase().includes(searchQuery.toLowerCase().trim()) ||
        p.age_band.toLowerCase().includes(searchQuery.toLowerCase().trim()) ||
        (p.context_notes && p.context_notes.toLowerCase().includes(searchQuery.toLowerCase().trim()));

      const matchesBand = selectedAgeBand === 'all' || p.age_band === selectedAgeBand;
      return matchesSearch && matchesBand;
    });
  }, [patients, searchQuery, selectedAgeBand]);

  const ageBands = ['all', '18-29', '30-39', '40-49', '50-59', '60-69', '70+'];

  return (
    <div className="space-y-8 text-[#18191B]">
      <EditorialSectionHeader
        as="h1"
        eyebrow={t('patientsPage.badge')}
        title={t('patientsPage.headingMain')}
        italicTitle={t('patientsPage.headingItalic')}
        subtitle={t('patientsPage.subtitle')}
        rightSlot={
          <button
            type="button"
            onClick={() => {
              soundFx.playClick();
              setIsModalOpen(true);
            }}
            className="btn-editorial-primary rounded-[2px]"
          >
            <PlusCircle className="w-3.5 h-3.5" />
            <span>{t('patientsPage.registerParticipant')}</span>
          </button>
        }
      />

      {/* Search & Hairline Age Band Filter Strip */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
        <div className="relative max-w-md w-full">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#7A7E85]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t('patientsPage.searchPlaceholder')}
            className="w-full pl-10 pr-4 py-2 text-xs font-mono bg-[#FFFFFF] border border-[#C8CAC4] rounded-[2px] text-[#18191B] placeholder-[#7A7E85] focus:outline-none focus:border-[#18191B] transition-colors"
          />
        </div>

        <div className="inline-flex flex-wrap border border-[#C8CAC4] rounded-[2px] divide-x divide-[#C8CAC4] bg-[#FFFFFF] font-mono text-xs overflow-x-auto">
          {ageBands.map((band) => (
            <button
              key={band}
              type="button"
              onClick={() => {
                soundFx.playHover();
                setSelectedAgeBand(band);
              }}
              className={`px-3 py-1.5 text-[11px] uppercase tracking-wider transition-colors ${
                selectedAgeBand === band
                  ? 'bg-[#18191B] text-[#FFFFFF] font-semibold'
                  : 'text-[#52555A] hover:text-[#18191B] hover:bg-[#F4F3EF]'
              }`}
            >
              {band === 'all' ? t('patientsPage.allCohorts') : band}
            </button>
          ))}
        </div>
      </div>

      {/* States */}
      {loading ? (
        <div className="panel-folio p-16">
          <LoadingSpinner label={t('patientsPage.loadingLabel')} />
        </div>
      ) : error ? (
        <ErrorAlert
          message={error.message}
          isUnavailable={error.isUnavailable}
          onRetry={fetchPatients}
        />
      ) : filteredPatients.length === 0 ? (
        <EmptyState
          title={searchQuery ? t('patientsPage.noMatchTitle') : t('patientsPage.noRecordsTitle')}
          description={
            searchQuery
              ? t('patientsPage.noMatchDesc', { query: searchQuery })
              : t('patientsPage.noRecordsDesc')
          }
          action={
            <button
              type="button"
              onClick={() => {
                soundFx.playClick();
                setIsModalOpen(true);
              }}
              className="btn-editorial-primary rounded-[2px]"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              <span>{t('patientsPage.registerFirst')}</span>
            </button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredPatients.map((patient) => (
            <PatientCard key={patient.patient_id} patient={patient} />
          ))}
        </div>
      )}

      <CreatePatientModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSuccess={(newPatient: Patient) => {
          setPatients((prev) => [newPatient, ...prev]);
        }}
      />
    </div>
  );
};

export default PatientsPage;
