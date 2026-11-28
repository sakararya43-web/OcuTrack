import React from 'react';
import { QualityStatus, AssessmentStatus } from '../../types/api';
import { formatStatusLabel } from '../../lib/formatters';
import { useTranslation } from '../../i18n';

interface StatusBadgeProps {
  type: 'quality' | 'assessment' | 'consent' | 'change';
  status?: QualityStatus | AssessmentStatus | 'granted' | 'denied' | boolean | null;
  className?: string;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ type, status, className = '' }) => {
  const { t } = useTranslation();

  if (status === null || status === undefined) {
    return (
      <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-[2px] text-[10.5px] font-mono font-medium bg-[#F2F2EE] text-[#4F535A] border border-[#E2E3E0] ${className}`}>
        {t('status.unavailable')}
      </span>
    );
  }

  if (type === 'quality') {
    switch (status) {
      case 'acceptable':
        return (
          <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-[2px] text-[10.5px] font-mono font-medium bg-[#F0FDF9] text-[#0F766E] border border-[#B9E4DC] ${className}`}>
            <span className="w-1.5 h-1.5 bg-[#0F766E]" />
            {t('status.acceptable')}
          </span>
        );
      case 'insufficient':
        return (
          <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-[2px] text-[10.5px] font-mono font-medium bg-[#FDF6F5] text-[#A6362F] border border-[#E8C5C2] ${className}`}>
            <span className="w-1.5 h-1.5 bg-[#A6362F]" />
            {t('status.insufficient')}
          </span>
        );
      case 'pending':
      default:
        return (
          <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-[2px] text-[10.5px] font-mono font-medium bg-[#F2F2EE] text-[#4F535A] border border-[#E2E3E0] ${className}`}>
            <span className="w-1.5 h-1.5 bg-[#727780]" />
            {t('status.pending')}
          </span>
        );
    }
  }

  if (type === 'assessment') {
    switch (status) {
      case 'complete':
        return (
          <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-[2px] text-[10.5px] font-mono font-medium bg-[#F0FDF9] text-[#0F766E] border border-[#B9E4DC] ${className}`}>
            <span className="w-1.5 h-1.5 bg-[#0F766E]" />
            {t('status.complete')}
          </span>
        );
      case 'processing':
        return (
          <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-[2px] text-[10.5px] font-mono font-medium bg-[#FFFDF5] text-[#9A5B13] border border-[#EBD6B3] ${className}`}>
            <span className="w-1.5 h-1.5 bg-[#9A5B13] animate-pulse" />
            {t('status.processing')}
          </span>
        );
      case 'uploaded':
        return (
          <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-[2px] text-[10.5px] font-mono font-medium bg-[#F4F8FB] text-[#1F4B6E] border border-[#C5D7E6] ${className}`}>
            <span className="w-1.5 h-1.5 bg-[#1F4B6E]" />
            {t('status.uploaded')}
          </span>
        );
      case 'failed':
        return (
          <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-[2px] text-[10.5px] font-mono font-medium bg-[#FDF6F5] text-[#A6362F] border border-[#E8C5C2] ${className}`}>
            <span className="w-1.5 h-1.5 bg-[#A6362F]" />
            {t('status.failed')}
          </span>
        );
      case 'created':
      default:
        return (
          <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-[2px] text-[10.5px] font-mono font-medium bg-[#F2F2EE] text-[#4F535A] border border-[#E2E3E0] ${className}`}>
            <span className="w-1.5 h-1.5 bg-[#727780]" />
            {t('status.created')}
          </span>
        );
    }
  }

  if (type === 'consent') {
    if (status === 'granted') {
      return (
        <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-[2px] text-[10.5px] font-mono font-medium bg-[#F0FDF9] text-[#0F766E] border border-[#B9E4DC] ${className}`}>
          <span className="w-1.5 h-1.5 bg-[#0F766E]" />
          {t('status.consentVerified')}
        </span>
      );
    }
    return (
      <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-[2px] text-[10.5px] font-mono font-medium bg-[#FDF6F5] text-[#A6362F] border border-[#E8C5C2] ${className}`}>
        <span className="w-1.5 h-1.5 bg-[#A6362F]" />
        {t('status.consentDenied')}
      </span>
    );
  }

  if (type === 'change') {
    if (status === true) {
      return (
        <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-[2px] text-[10.5px] font-mono font-medium bg-[#FFFDF5] text-[#9A5B13] border border-[#EBD6B3] ${className}`}>
          <span className="w-1.5 h-1.5 bg-[#9A5B13]" />
          {t('status.deltaObserved')}
        </span>
      );
    }
    return (
      <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-[2px] text-[10.5px] font-mono font-medium bg-[#F2F2EE] text-[#4F535A] border border-[#E2E3E0] ${className}`}>
        <span className="w-1.5 h-1.5 bg-[#727780]" />
        {t('status.stableNoDrift')}
      </span>
    );
  }

  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-[2px] text-[10.5px] font-mono font-medium bg-[#F2F2EE] text-[#4F535A] border border-[#E2E3E0] ${className}`}>
      {formatStatusLabel(String(status))}
    </span>
  );
};
