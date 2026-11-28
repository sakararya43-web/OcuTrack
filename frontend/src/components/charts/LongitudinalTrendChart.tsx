import React, { useEffect, useState } from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { formatShortDate } from '../../lib/formatters';
import { useTranslation } from '../../i18n';

export interface LongitudinalDataPoint {
  assessmentDate: string;
  latencyMs?: number | null;
  velocityMmS?: number | null;
  trackingGain?: number | null;
  isBaseline?: boolean;
}

interface LongitudinalTrendChartProps {
  data: LongitudinalDataPoint[];
  metric?: 'latency' | 'velocity' | 'gain';
  className?: string;
}

export const LongitudinalTrendChart: React.FC<LongitudinalTrendChartProps> = ({
  data = [],
  metric = 'latency',
  className = '',
}) => {
  const { t } = useTranslation();
  const [activeMetric, setActiveMetric] = useState<'latency' | 'velocity' | 'gain'>(metric);

  useEffect(() => {
    setActiveMetric(metric);
  }, [metric]);

  if (!data || data.length < 2) {
    return (
      <div className={`p-8 bg-[#FFFFFF] rounded-[2px] border border-[#E2E3E0] text-center text-xs text-[#52555A] ${className}`}>
        <p className="font-semibold text-[#18191B] font-mono text-sm">{t('charts.longitudinal.buildingTitle')}</p>
        <p className="mt-1 font-sans max-w-sm mx-auto">
          {t('charts.longitudinal.buildingDesc')}
        </p>
      </div>
    );
  }

  const metricConfigs = {
    latency: {
      key: 'latencyMs',
      title: t('charts.longitudinal.metrics.latency.title'),
      unit: 'ms',
      color: '#18191B',
      description: t('charts.longitudinal.metrics.latency.desc'),
    },
    velocity: {
      key: 'velocityMmS',
      title: t('charts.longitudinal.metrics.velocity.title'),
      unit: 'mm/s',
      color: '#18191B',
      description: t('charts.longitudinal.metrics.velocity.desc'),
    },
    gain: {
      key: 'trackingGain',
      title: t('charts.longitudinal.metrics.gain.title'),
      unit: 'ratio',
      color: '#18191B',
      description: t('charts.longitudinal.metrics.gain.desc'),
    },
  };

  const currentConfig = metricConfigs[activeMetric];

  const chartData = data.map((d) => ({
    dateStr: formatShortDate(d.assessmentDate),
    val: d[currentConfig.key as keyof LongitudinalDataPoint] as number | null,
    isBaseline: d.isBaseline,
  }));

  return (
    <div className={`space-y-4 ${className}`}>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-[#E2E3E0] pb-3 gap-2">
        <div>
          <h4 className="font-sans text-sm font-semibold text-[#18191B]">{currentConfig.title}</h4>
          <p className="text-xs text-[#52555A] font-sans">{currentConfig.description}</p>
        </div>
        <div className="inline-flex flex-wrap border border-[#C8CAC4] rounded-[2px] divide-x divide-[#C8CAC4] bg-[#FFFFFF] text-xs font-mono">
          {(['latency', 'velocity', 'gain'] as const).map((mKey) => (
            <button
              key={mKey}
              type="button"
              onClick={() => setActiveMetric(mKey)}
              className={`px-2.5 py-1 text-[10px] uppercase tracking-wider transition-colors ${
                activeMetric === mKey
                  ? 'bg-[#18191B] text-[#FFFFFF] font-semibold'
                  : 'text-[#52555A] hover:text-[#18191B] hover:bg-[#F4F3EF]'
              }`}
            >
              {mKey === 'latency' ? 'Reaction Speed' : mKey === 'velocity' ? 'Narrowing Speed' : 'Eye Following'}
            </button>
          ))}
        </div>
      </div>

      <div className="w-full h-56">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData} margin={{ top: 10, right: 20, left: -10, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#E2E3E0" />
            <XAxis
              dataKey="dateStr"
              stroke="#7A7E85"
              fontSize={10}
              tickLine={false}
              fontFamily="JetBrains Mono, monospace"
            />
            <YAxis
              unit={` ${currentConfig.unit}`}
              stroke="#7A7E85"
              fontSize={10}
              tickLine={false}
              domain={['auto', 'auto']}
              fontFamily="JetBrains Mono, monospace"
            />
            <Tooltip
              content={({ active, payload }) => {
                if (active && payload && payload.length) {
                  const pt = payload[0].payload;
                  return (
                    <div className="bg-[#FFFFFF] border border-[#C8CAC4] text-[#18191B] p-2.5 rounded-[2px] text-xs shadow-sm space-y-1 font-mono">
                      <p className="text-[#52555A]">{t('charts.longitudinal.dateLabel')} {pt.dateStr}</p>
                      <p className="font-semibold text-[#18191B]">
                        {currentConfig.title}: {pt.val !== null ? `${pt.val} ${currentConfig.unit}` : t('charts.longitudinal.notAvailable')}
                      </p>
                      {pt.isBaseline && (
                        <p className="text-[10px] text-[#0F766E] font-semibold">{t('charts.longitudinal.acceptedBaseline')}</p>
                      )}
                    </div>
                  );
                }
                return null;
              }}
            />
            <Line
              type="monotone"
              dataKey="val"
              stroke="#18191B"
              strokeWidth={2}
              dot={(props: any) => {
                const { cx, cy, payload } = props;
                if (!cx || !cy) return null;
                return (
                  <circle
                    key={`dot-${cx}-${cy}`}
                    cx={cx}
                    cy={cy}
                    r={payload.isBaseline ? 5 : 3.5}
                    fill={payload.isBaseline ? '#0F766E' : '#18191B'}
                    stroke="#FFFFFF"
                    strokeWidth={1.5}
                  />
                );
              }}
              isAnimationActive={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
