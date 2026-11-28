import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Users, ClipboardList, AlertCircle, PlusCircle, ArrowRight, FileCheck, Activity } from 'lucide-react';
import { getPatients } from '../services/patientService';
import { Patient } from '../types/api';
import { APP_TAGLINE, PROTOCOL_VERSION } from '../lib/constants';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { ErrorAlert } from '../components/common/ErrorAlert';
import { EmptyState } from '../components/common/EmptyState';
import { StatusBadge } from '../components/common/StatusBadge';
import { CreatePatientModal } from '../components/patients/CreatePatientModal';
import { EditorialSectionHeader } from '../components/design-system';
import { ApiClientError } from '../services/apiClient';
import { formatDate } from '../lib/formatters';
import { soundFx } from '../lib/soundFx';
import { useTranslation } from '../i18n';

export const DashboardPage: React.FC = () => {
  const { t } = useTranslation();
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<{ message: string; isUnavailable: boolean } | null>(null);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);

  const fetchDashboardData = async () => {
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
        setError({ message: t('dashboardPage.connectError'), isUnavailable: true });
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const patientCount = patients.length;
  const totalAssessmentsCount = patients.reduce(
    (acc, p) => acc + (p.assessment_count !== undefined ? p.assessment_count : (p.last_assessment_date ? 1 : 0)),
    0
  );
  const pendingReviewCount = patients.filter(
    (p) => p.last_quality_status === 'insufficient' || p.feature_change_recorded === true
  ).length;

  return (
    <div className="space-y-10 text-[#18191B]">
      {/* Editorial Header */}
      <EditorialSectionHeader
        as="h1"
        eyebrow={t('dashboardPage.badgeProtocol', { version: PROTOCOL_VERSION })}
        title={t('dashboardPage.headingMain')}
        italicTitle={t('dashboardPage.headingItalic')}
        subtitle={t('dashboardPage.description', { tagline: t('common.appTagline', APP_TAGLINE) })}
        rightSlot={
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => {
                soundFx.playClick();
                setIsModalOpen(true);
              }}
              className="btn-editorial-primary rounded-[2px]"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              <span>{t('dashboardPage.registerParticipant')}</span>
            </button>

            <Link
              to="/assessments/new"
              onClick={() => soundFx.playClick()}
              className="btn-editorial-secondary rounded-[2px]"
            >
              <ClipboardList className="w-3.5 h-3.5 text-[#52555A]" />
              <span>{t('dashboardPage.initializeTest')}</span>
            </Link>
          </div>
        }
      />

      {/* Hairline-Ruled 3-Column Ledger Strip (Zero rounded KPI cards) */}
      <div className="grid grid-cols-1 sm:grid-cols-3 border border-[#C8CAC4] border-t-[3px] border-t-[#132826] divide-y sm:divide-y-0 sm:divide-x divide-[#E2E3E0] bg-[#FFFFFF] rounded-[2px]">
        <div className="p-6 sm:p-7 space-y-2">
          <div className="flex items-center justify-between text-[#7A7E85]">
            <span className="text-[10px] font-mono uppercase tracking-[0.12em] font-semibold">
              {t('dashboardPage.metric1Label')}
            </span>
            <Users className="w-4 h-4 text-[#7A7E85]" />
          </div>
          <div className="font-serif text-4xl sm:text-[42px] font-normal text-[#18191B] leading-none">
            {loading ? '—' : error ? '0' : patientCount}
          </div>
          <p className="text-xs text-[#52555A] font-sans">
            {t('dashboardPage.metric1Desc')}
          </p>
        </div>

        <div className="p-6 sm:p-7 space-y-2">
          <div className="flex items-center justify-between text-[#7A7E85]">
            <span className="text-[10px] font-mono uppercase tracking-[0.12em] font-semibold">
              {t('dashboardPage.metric2Label')}
            </span>
            <FileCheck className="w-4 h-4 text-[#0F766E]" />
          </div>
          <div className="font-serif text-4xl sm:text-[42px] font-normal text-[#18191B] leading-none">
            {loading ? '—' : error ? '0' : totalAssessmentsCount}
          </div>
          <p className="text-xs text-[#52555A] font-sans">
            {t('dashboardPage.metric2Desc')}
          </p>
        </div>

        <div className="p-6 sm:p-7 space-y-2">
          <div className="flex items-center justify-between text-[#7A7E85]">
            <span className="text-[10px] font-mono uppercase tracking-[0.12em] font-semibold">
              {t('dashboardPage.metric3Label')}
            </span>
            <AlertCircle className="w-4 h-4 text-[#B45309]" />
          </div>
          <div className={`font-serif text-4xl sm:text-[42px] font-normal leading-none ${pendingReviewCount > 0 ? 'text-[#B45309]' : 'text-[#18191B]'}`}>
            {loading ? '—' : error ? '0' : pendingReviewCount}
          </div>
          <p className="text-xs text-[#52555A] font-sans">
            {t('dashboardPage.metric3Desc')}
          </p>
        </div>
      </div>

      {/* Cohort Ledger Table */}
      <div className="space-y-4">
        <div className="flex items-center justify-between border-b border-[#E2E3E0] pb-3">
          <h2 className="text-[11px] font-mono text-[#18191B] font-semibold flex items-center gap-2 uppercase tracking-[0.12em]">
            <Activity className="w-3.5 h-3.5 text-[#0F766E]" />
            <span>{t('dashboardPage.recentEntries')}</span>
          </h2>
          <Link
            to="/patients"
            onClick={() => soundFx.playClick()}
            className="link-editorial text-xs font-semibold"
          >
            <span>{t('dashboardPage.viewAllRecords')}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {loading ? (
          <div className="panel-folio p-12">
            <LoadingSpinner label={t('dashboardPage.loadingLabel')} />
          </div>
        ) : error ? (
          <ErrorAlert
            message={error.message}
            isUnavailable={error.isUnavailable}
            onRetry={fetchDashboardData}
          />
        ) : patients.length === 0 ? (
          <EmptyState
            title={t('dashboardPage.emptyTitle')}
            description={t('dashboardPage.emptyDesc')}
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
                <span>{t('dashboardPage.addFirstParticipant')}</span>
              </button>
            }
          />
        ) : (
          <div className="panel-folio overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse font-mono text-xs">
                <thead>
                  <tr className="bg-[#F4F3EF] border-b border-[#E2E3E0] text-[10px] text-[#7A7E85] uppercase tracking-[0.1em]">
                    <th className="px-5 py-3.5 font-semibold">{t('dashboardPage.thCode')}</th>
                    <th className="px-5 py-3.5 font-semibold">{t('dashboardPage.thAgeBand')}</th>
                    <th className="px-5 py-3.5 font-semibold">{t('dashboardPage.thConsent')}</th>
                    <th className="px-5 py-3.5 font-semibold">{t('dashboardPage.thLatestSession')}</th>
                    <th className="px-5 py-3.5 font-semibold">{t('dashboardPage.thQualityGate')}</th>
                    <th className="px-5 py-3.5 text-right font-semibold">{t('dashboardPage.thActions')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E3E0]">
                  {patients.map((patient) => {
                    const reportId = patient.latest_completed_assessment_id || patient.latest_assessment_id;
                    return (
                      <tr key={patient.patient_id} className="hover:bg-[#F9F9F7] transition-colors">
                        <td className="px-5 py-4 font-semibold text-[#18191B]">
                          <Link
                            to={`/patients/${patient.patient_id}`}
                            onClick={() => soundFx.playClick()}
                            className="hover:underline underline-offset-4 tracking-wide text-sm font-semibold"
                          >
                            {patient.pseudonymous_code}
                          </Link>
                        </td>
                        <td className="px-5 py-4 text-[#52555A]">{patient.age_band}</td>
                        <td className="px-5 py-4">
                          <StatusBadge type="consent" status={patient.consent_status} />
                        </td>
                        <td className="px-5 py-4 text-[#52555A]">
                          {formatDate(patient.last_assessment_date)}
                        </td>
                        <td className="px-5 py-4">
                          <StatusBadge type="quality" status={patient.last_quality_status} />
                        </td>
                        <td className="px-5 py-4 text-right space-x-3 text-[11px] whitespace-nowrap">
                          {reportId && (
                            <>
                              <Link
                                to={`/assessments/${reportId}/report`}
                                onClick={() => soundFx.playClick()}
                                className="text-[#0F766E] hover:underline font-semibold"
                              >
                                Report
                              </Link>
                              <span className="text-[#C8CAC4]">·</span>
                            </>
                          )}
                          <Link
                            to={`/patients/${patient.patient_id}`}
                            onClick={() => soundFx.playClick()}
                            className="text-[#52555A] hover:text-[#18191B] font-medium"
                          >
                            {t('dashboardPage.trajectory')}
                          </Link>
                          <span className="text-[#C8CAC4]">·</span>
                          <Link
                            to={`/assessments/new?patientId=${patient.patient_id}`}
                            onClick={() => soundFx.playClick()}
                            className="text-[#18191B] hover:underline font-semibold"
                          >
                            {t('dashboardPage.newTestArrow')}
                          </Link>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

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

export default DashboardPage;
