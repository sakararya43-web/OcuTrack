import React from 'react';
import { AlertCircle, ServerCrash, RefreshCw } from 'lucide-react';
import { getApiBaseUrl } from '../../services/apiClient';
import { soundFx } from '../../lib/soundFx';
import { useTranslation } from '../../i18n';

interface ErrorAlertProps {
  message: string;
  isUnavailable?: boolean;
  onRetry?: () => void;
  className?: string;
}

export const ErrorAlert: React.FC<ErrorAlertProps> = ({
  message,
  isUnavailable = false,
  onRetry,
  className = '',
}) => {
  const { t } = useTranslation();
  const baseUrl = getApiBaseUrl();

  return (
    <div
      className={`rounded-[2px] p-5 border transition-colors ${
        isUnavailable
          ? 'bg-[#FFFDF5] border-[#EBD6B3] border-l-[3px] border-l-[#9A5B13] text-[#18191B]'
          : 'bg-[#FDF6F5] border-[#E8C5C2] border-l-[3px] border-l-[#A6362F] text-[#18191B]'
      } ${className}`}
    >
      <div className="flex items-start gap-3.5">
        <div
          className={`p-2 rounded-[2px] border flex-shrink-0 mt-0.5 ${
            isUnavailable
              ? 'bg-white border-[#EBD6B3] text-[#9A5B13]'
              : 'bg-white border-[#E8C5C2] text-[#A6362F]'
          }`}
        >
          {isUnavailable ? (
            <ServerCrash className="w-4 h-4" />
          ) : (
            <AlertCircle className="w-4 h-4" />
          )}
        </div>
        <div className="flex-1 space-y-1.5">
          <h4 className="font-serif text-base font-normal tracking-tight text-[#18191B]">
            {isUnavailable ? t('errors.backendUnavailable') : t('errors.requestError')}
          </h4>
          <p className="text-xs text-[#4F535A] leading-relaxed font-sans">{message}</p>
          {isUnavailable && (
            <div className="mt-3 text-xs bg-white p-3.5 rounded-[2px] border border-[#E2E3E0] space-y-1 text-[#4F535A] font-mono">
              <p className="font-semibold text-[#18191B]">{t('errors.connectionDiagnostic')}</p>
              <p>
                {t('errors.targetApi')} <code className="text-[#18191B] font-mono font-medium">{baseUrl}</code>
              </p>
              <p className="text-[11px] text-[#727780]">
                {t('errors.runBackendHint')}{' '}
                <code className="text-[#18191B] font-mono">uvicorn backend.app.main:app --reload --port 8000</code>
              </p>
            </div>
          )}
          {onRetry && (
            <div className="pt-2">
              <button
                type="button"
                onClick={() => {
                  soundFx.playClick();
                  onRetry();
                }}
                className="btn-editorial-secondary py-1.5 px-3 text-xs"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>{t('errors.retryRequest')}</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
