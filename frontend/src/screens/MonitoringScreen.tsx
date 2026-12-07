import React, { useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { aegisApi } from '../api/client';
import type { MonitoringResponse } from '../types/aegis';
import { AnimatedMetric } from '../components/InteractiveEffects';

export const MonitoringScreen: React.FC = () => {
  const [subTab, setSubTab] = useState<'drift' | 'telemetry' | 'errors'>(
    'drift'
  );
  const [data, setData] = useState<MonitoringResponse | null>(null);
  const [loading, setLoading] = useState(false);

  const loadMonitoring = async () => {
    setLoading(true);
    try {
      const res = await aegisApi.getMonitoring();
      setData(res);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMonitoring();
  }, []);

  if (!data) {
    return (
      <div className="p-6 text-sm text-[#85858b]">
        Loading system telemetry and drift indicators...
      </div>
    );
  }

  const critThresh = Math.max(0.01, data.drift_thresholds.psi_critical || 0.25);

  return (
    <div className="space-y-6 animate-enter">
      {/* 4-Column Stat Strip */}
      <div className="aegis-card overflow-hidden">
        <div className="grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 divide-x divide-[rgba(237,237,237,0.08)]">
          <button
            type="button"
            onClick={() => setSubTab('telemetry')}
            className="p-4 sm:p-5 text-left space-y-2 hover:bg-[#232325]/50 transition-colors"
          >
            <div className="flex items-center justify-between text-xs text-[#85858b]">
              <span>Inference latency</span>
              <span className="font-mono text-[#4cc38a]">P95</span>
            </div>
            <div className="text-2xl sm:text-[28px] leading-none font-medium font-mono text-[#ededed]">
              <AnimatedMetric
                value={data.avg_latency_ms}
                decimals={1}
                suffix=" ms"
              />
            </div>
            <div className="text-xs font-mono text-[#85858b]">
              p95 {data.p95_latency_ms.toFixed(1)} ms · peak{' '}
              {data.max_latency_ms.toFixed(1)} ms
            </div>
          </button>

          <button
            type="button"
            onClick={() => setSubTab('drift')}
            className="p-4 sm:p-5 text-left space-y-2 hover:bg-[#232325]/50 transition-colors"
          >
            <div className="flex items-center justify-between text-xs text-[#85858b]">
              <span>Drift PSI mean</span>
              <span className="font-mono text-[#e5a03c]">
                Crit ≥ {data.drift_thresholds.psi_critical}
              </span>
            </div>
            <div className="text-2xl sm:text-[28px] leading-none font-medium font-mono text-[#ededed]">
              {data.avg_drift_psi.toFixed(4)}
            </div>
            <div className="text-xs font-mono text-[#85858b]">
              Max {data.max_drift_psi.toFixed(4)} · warn ≥{' '}
              {data.drift_thresholds.psi_warning}
            </div>
          </button>

          <button
            type="button"
            onClick={() => setSubTab('telemetry')}
            className="p-4 sm:p-5 text-left space-y-2 hover:bg-[#232325]/50 transition-colors"
          >
            <div className="flex items-center justify-between text-xs text-[#85858b]">
              <span>Scored throughput</span>
              <span className="font-mono text-[#a1a1a6]">
                {data.total_requests} req
              </span>
            </div>
            <div className="text-2xl sm:text-[28px] leading-none font-medium font-mono text-[#ededed]">
              <AnimatedMetric value={data.total_flows_scored} />
            </div>
            <div className="text-xs font-mono text-[#85858b] truncate">
              Model {data.active_model_version}
            </div>
          </button>

          <button
            type="button"
            onClick={() => setSubTab('errors')}
            className="p-4 sm:p-5 text-left space-y-2 hover:bg-[#232325]/50 transition-colors"
          >
            <div className="flex items-center justify-between text-xs text-[#85858b]">
              <span>Validation faults</span>
              <span className="font-mono text-[#85858b]">HTTP 4xx/5xx</span>
            </div>
            <div className="text-2xl sm:text-[28px] leading-none font-medium font-mono text-[#ededed]">
              <AnimatedMetric value={data.error_count} />
            </div>
            <div className="text-xs text-[#85858b]">
              Schema and boundary guard
            </div>
          </button>
        </div>
      </div>

      {/* Sub-Navigation Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[rgba(237,237,237,0.08)]">
        <div className="nav-container border-b-0">
          <button
            type="button"
            className={`nav-tab ${subTab === 'drift' ? 'active' : ''}`}
            onClick={() => setSubTab('drift')}
          >
            Feature drift (PSI)
          </button>
          <button
            type="button"
            className={`nav-tab ${subTab === 'telemetry' ? 'active' : ''}`}
            onClick={() => setSubTab('telemetry')}
          >
            Batch telemetry ({data.recent_telemetry.length})
          </button>
          <button
            type="button"
            className={`nav-tab ${subTab === 'errors' ? 'active' : ''}`}
            onClick={() => setSubTab('errors')}
          >
            Fault log ({data.operational_errors.length})
          </button>
        </div>

        <button
          type="button"
          onClick={loadMonitoring}
          className="btn-secondary h-8 px-3 mb-1.5 text-xs inline-flex items-center gap-1.5"
        >
          <RefreshCw
            className={`w-3.5 h-3.5 text-[#85858b] ${
              loading ? 'animate-spin text-[#ededed]' : ''
            }`}
            strokeWidth={1.5}
          />
          <span>Refresh</span>
        </button>
      </div>

      {/* TAB 1: Feature Drift Matrix */}
      {subTab === 'drift' && (
        <div className="aegis-card p-5 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[rgba(237,237,237,0.08)] pb-4">
            <span className="text-sm font-medium text-[#ededed]">
              Population stability index (10-bin quantiles vs training baseline)
            </span>
            <span className="text-xs font-mono text-[#85858b]">
              Stable &lt; {data.drift_thresholds.psi_warning} · Warning ≥{' '}
              {data.drift_thresholds.psi_warning} · Critical ≥{' '}
              {data.drift_thresholds.psi_critical}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {data.latest_feature_drift.map((d) => {
              const isCrit = d.status === 'CRITICAL_DRIFT';
              const isWarn = d.status === 'MODERATE_DRIFT';
              const statusDot = isCrit
                ? 'bg-[#e5484d]'
                : isWarn
                ? 'bg-[#e5a03c]'
                : 'bg-[#4cc38a]';
              const statusLabel = isCrit
                ? 'Critical'
                : isWarn
                ? 'Moderate'
                : 'Stable';
              const barColor = isCrit
                ? 'bg-[#e5484d]'
                : isWarn
                ? 'bg-[#e5a03c]'
                : 'bg-[#4cc38a]';
              const barPct = Math.min(100, (d.psi / (critThresh * 1.4)) * 100);

              return (
                <div
                  key={d.feature}
                  className="p-4 rounded-xl bg-[#141415] border border-[rgba(237,237,237,0.08)] flex flex-col justify-between space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-mono font-medium text-[#ededed] truncate">
                      {d.feature}
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-xs text-[#a1a1a6] shrink-0">
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${statusDot}`}
                      />
                      {statusLabel}
                    </span>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-[#85858b]">PSI score</span>
                      <span className="font-mono font-medium text-[#ededed]">
                        {d.psi.toFixed(4)}
                      </span>
                    </div>
                    <div className="h-1.5 w-full bg-[#232325] rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full ${barColor}`}
                        style={{ width: `${Math.max(4, barPct)}%` }}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-2.5 border-t border-[rgba(237,237,237,0.06)] text-xs font-mono">
                    <div>
                      <span className="text-[#85858b] block text-[11px]">
                        Train median
                      </span>
                      <span className="text-[#a1a1a6]">{d.train_median}</span>
                    </div>
                    <div className="text-right">
                      <span className="text-[#85858b] block text-[11px]">
                        Batch median
                      </span>
                      <span className="text-[#ededed]">{d.batch_median}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 2: Inference Batch Telemetry Table */}
      {subTab === 'telemetry' && (
        <div className="aegis-card overflow-hidden">
          <div className="px-5 py-4 border-b border-[rgba(237,237,237,0.08)] flex items-center justify-between">
            <span className="text-sm font-medium text-[#ededed]">
              Recent inference batches
            </span>
            <span className="text-xs font-mono text-[#85858b]">
              {data.total_requests} total requests
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[rgba(237,237,237,0.08)] text-[#85858b] bg-[#141415]">
                  <th className="py-3 px-5 font-normal">Batch ID</th>
                  <th className="py-3 px-4 font-normal">Endpoint</th>
                  <th className="py-3 px-4 font-normal text-right">Flows</th>
                  <th className="py-3 px-4 font-normal text-right">Latency</th>
                  <th className="py-3 px-4 font-normal text-right">Max PSI</th>
                  <th className="py-3 px-4 font-normal text-right">
                    Mean entropy
                  </th>
                  <th className="py-3 px-5 font-normal text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[rgba(237,237,237,0.06)] font-mono">
                {data.recent_telemetry.map((t) => (
                  <tr key={t.id}>
                    <td className="py-3 px-5 text-[#ededed] font-medium">
                      {t.batch_id}
                    </td>
                    <td className="py-3 px-4 text-[#a1a1a6]">{t.endpoint}</td>
                    <td className="py-3 px-4 text-right text-[#ededed]">
                      {t.record_count.toLocaleString()}
                    </td>
                    <td className="py-3 px-4 text-right text-[#a1a1a6]">
                      {t.latency_ms.toFixed(1)} ms
                    </td>
                    <td className="py-3 px-4 text-right text-[#a1a1a6]">
                      {t.drift_psi_max.toFixed(4)}
                    </td>
                    <td className="py-3 px-4 text-right text-[#a1a1a6]">
                      {t.mean_entropy.toFixed(3)}
                    </td>
                    <td
                      className={`py-3 px-5 text-right font-medium ${
                        t.status_code >= 400
                          ? 'text-[#e5484d]'
                          : 'text-[#4cc38a]'
                      }`}
                    >
                      {t.status_code}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: Operational Fault Log */}
      {subTab === 'errors' && (
        <div className="aegis-card p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-[rgba(237,237,237,0.08)] pb-3">
            <span className="text-sm font-medium text-[#ededed]">
              Validation and API fault log
            </span>
            <span className="text-xs font-mono text-[#85858b]">
              {data.operational_errors.length} recorded
            </span>
          </div>

          {data.operational_errors.length === 0 ? (
            <div className="py-12 text-center text-xs text-[#85858b]">
              No operational faults recorded. All scored batches completed cleanly.
            </div>
          ) : (
            <div className="space-y-2">
              {data.operational_errors.map((err) => (
                <div
                  key={err.id}
                  className="p-3.5 rounded-xl bg-[#e5484d]/10 border border-[#e5484d]/30 flex flex-wrap items-center justify-between gap-2 text-xs"
                >
                  <div>
                    <span className="font-mono font-medium text-[#e5484d]">
                      HTTP {err.status_code}
                    </span>{' '}
                    <span className="font-mono text-[#a1a1a6]">
                      {err.endpoint}
                    </span>{' '}
                    — <span className="text-[#ededed]">{err.error_message}</span>
                  </div>
                  <span className="text-xs font-mono text-[#85858b]">
                    {err.created_at}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
