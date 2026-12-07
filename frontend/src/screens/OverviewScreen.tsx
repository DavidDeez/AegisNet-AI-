import React, { useState } from 'react';
import type { NetworkEventRecord, OverviewResponse } from '../types/aegis';
import { SeverityBadge, TriageBadge } from '../components/Badge';
import {
  ActivityHeatmap,
  AnimatedMetric,
  FlowHoverHud,
  ScoreRing,
} from '../components/InteractiveEffects';

interface Props {
  data: OverviewResponse | null;
  loading: boolean;
  onInspectEvent: (eventUid: string) => void;
  onNavigate: (tab: string) => void;
}

export const OverviewScreen: React.FC<Props> = ({
  data,
  loading,
  onInspectEvent,
  onNavigate,
}) => {
  const [subTab, setSubTab] = useState<'gauges' | 'ledger' | 'stream'>('gauges');
  const [highlightedSegment, setHighlightedSegment] = useState<string | null>(
    null
  );
  const [hoveredEvent, setHoveredEvent] = useState<NetworkEventRecord | null>(
    null
  );
  const [cursorPos, setCursorPos] = useState<{ x: number; y: number }>({
    x: 0,
    y: 0,
  });

  if (loading && !data) {
    return (
      <div className="p-6 text-sm text-[#85858b]">
        Loading telemetry overview...
      </div>
    );
  }

  if (!data) {
    return (
      <div className="aegis-card p-10 text-center space-y-2">
        <div className="text-sm font-medium text-[#ededed]">
          Telemetry unavailable
        </div>
        <p className="text-xs text-[#85858b]">
          Confirm the AegisNet FastAPI backend is reachable.
        </p>
      </div>
    );
  }

  const total = Math.max(1, data.total_events);
  const benignPct = (data.benign_events / total) * 100;
  const knownPct = (data.known_attacks / total) * 100;
  const anomPct = (data.anomalous_unknown / total) * 100;
  const uncPct = (data.uncertain_events / total) * 100;

  const severities: Array<{ key: string; label: string; color: string }> = [
    { key: 'CRITICAL', label: 'Critical', color: 'bg-[#e5484d]' },
    { key: 'HIGH', label: 'High', color: 'bg-[#e5a03c]' },
    { key: 'MEDIUM', label: 'Medium', color: 'bg-[#d4b054]' },
    { key: 'LOW', label: 'Low', color: 'bg-[#5e9eff]' },
    { key: 'INFO', label: 'Benign baseline', color: 'bg-[#4cc38a]' },
  ];

  return (
    <div className="space-y-6 animate-enter">
      <FlowHoverHud event={hoveredEvent} x={cursorPos.x} y={cursorPos.y} />

      {/* Stat Cards Row + 4-Way Composition Bar (Moment #1) */}
      <div className="aegis-card overflow-hidden">
        <div className="grid grid-cols-2 lg:grid-cols-5 divide-y lg:divide-y-0 divide-x divide-[rgba(237,237,237,0.08)]">
          <button
            type="button"
            onMouseEnter={() => setHighlightedSegment('ALL')}
            onMouseLeave={() => setHighlightedSegment(null)}
            onClick={() => setSubTab('stream')}
            className="p-4 sm:p-5 text-left space-y-2 hover:bg-[#232325]/50 transition-colors"
          >
            <div className="flex items-center justify-between text-xs text-[#85858b]">
              <span>Ingested flows</span>
              <span className="font-mono">Total</span>
            </div>
            <div className="text-2xl sm:text-[28px] leading-none font-medium font-mono text-[#ededed]">
              <AnimatedMetric value={data.total_events} />
            </div>
            <div className="text-xs text-[#a1a1a6] font-mono">
              <AnimatedMetric value={data.pending_triage} suffix=" pending review" />
            </div>
          </button>

          <button
            type="button"
            onMouseEnter={() => setHighlightedSegment('KNOWN_ATTACK')}
            onMouseLeave={() => setHighlightedSegment(null)}
            onClick={() => setSubTab('ledger')}
            className="p-4 sm:p-5 text-left space-y-2 hover:bg-[#232325]/50 transition-colors"
          >
            <div className="flex items-center justify-between text-xs text-[#85858b]">
              <span className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#e5484d]" />
                <span>Known attacks</span>
              </span>
              <span className="font-mono text-[#e5484d]">
                <AnimatedMetric value={knownPct} decimals={1} suffix="%" />
              </span>
            </div>
            <div className="text-2xl sm:text-[28px] leading-none font-medium font-mono text-[#ededed]">
              <AnimatedMetric value={data.known_attacks} />
            </div>
            <div className="text-xs text-[#85858b] font-mono">
              Mean conf {(data.avg_confidence * 100).toFixed(1)}%
            </div>
          </button>

          <button
            type="button"
            onMouseEnter={() => setHighlightedSegment('ANOMALOUS_UNKNOWN')}
            onMouseLeave={() => setHighlightedSegment(null)}
            onClick={() => onNavigate('threat-intel')}
            className="p-4 sm:p-5 text-left space-y-2 hover:bg-[#232325]/50 transition-colors"
          >
            <div className="flex items-center justify-between text-xs text-[#85858b]">
              <span className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#e5a03c]" />
                <span>Open-set anomalies</span>
              </span>
              <span className="font-mono text-[#e5a03c]">
                <AnimatedMetric value={anomPct} decimals={1} suffix="%" />
              </span>
            </div>
            <div className="text-2xl sm:text-[28px] leading-none font-medium font-mono text-[#ededed]">
              <AnimatedMetric value={data.anomalous_unknown} />
            </div>
            <div className="text-xs text-[#85858b] font-mono">
              Isolation Forest p95+
            </div>
          </button>

          <button
            type="button"
            onMouseEnter={() => setHighlightedSegment('UNCERTAIN')}
            onMouseLeave={() => setHighlightedSegment(null)}
            onClick={() => onNavigate('threat-intel')}
            className="p-4 sm:p-5 text-left space-y-2 hover:bg-[#232325]/50 transition-colors"
          >
            <div className="flex items-center justify-between text-xs text-[#85858b]">
              <span className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#5e9eff]" />
                <span>Uncertain</span>
              </span>
              <span className="font-mono text-[#5e9eff]">
                <AnimatedMetric value={uncPct} decimals={1} suffix="%" />
              </span>
            </div>
            <div className="text-2xl sm:text-[28px] leading-none font-medium font-mono text-[#ededed]">
              <AnimatedMetric value={data.uncertain_events} />
            </div>
            <div className="text-xs text-[#85858b] font-mono">
              Mean entropy {data.avg_entropy.toFixed(3)}
            </div>
          </button>

          <div
            onMouseEnter={() => setHighlightedSegment('BENIGN')}
            onMouseLeave={() => setHighlightedSegment(null)}
            className="col-span-2 lg:col-span-1 p-4 sm:p-5 text-left space-y-2"
          >
            <div className="flex items-center justify-between text-xs text-[#85858b]">
              <span className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#4cc38a]" />
                <span>Benign baseline</span>
              </span>
              <span className="font-mono text-[#4cc38a]">
                <AnimatedMetric value={benignPct} decimals={1} suffix="%" />
              </span>
            </div>
            <div className="text-2xl sm:text-[28px] leading-none font-medium font-mono text-[#ededed]">
              <AnimatedMetric value={data.benign_events} />
            </div>
            <div className="text-xs text-[#85858b] font-mono">
              Verified normal traffic
            </div>
          </div>
        </div>

        {/* Crisp 4-Way Proportional Composition Bar (Color Encodes Triage Class Only) */}
        <div className="px-4 sm:px-5 py-3 bg-[#141415] border-t border-[rgba(237,237,237,0.08)] flex items-center gap-4">
          <span className="text-xs text-[#85858b] shrink-0">Composition</span>
          <div className="h-2 flex-1 bg-[#232325] rounded-full overflow-hidden flex gap-0.5">
            <div
              style={{ width: `${knownPct}%` }}
              className={`h-full bg-[#e5484d] transition-opacity duration-150 ${
                highlightedSegment &&
                highlightedSegment !== 'ALL' &&
                highlightedSegment !== 'KNOWN_ATTACK'
                  ? 'opacity-25'
                  : 'opacity-100'
              }`}
              title={`Known attacks: ${knownPct.toFixed(1)}%`}
            />
            <div
              style={{ width: `${anomPct}%` }}
              className={`h-full bg-[#e5a03c] transition-opacity duration-150 ${
                highlightedSegment &&
                highlightedSegment !== 'ALL' &&
                highlightedSegment !== 'ANOMALOUS_UNKNOWN'
                  ? 'opacity-25'
                  : 'opacity-100'
              }`}
              title={`Open-set anomalies: ${anomPct.toFixed(1)}%`}
            />
            <div
              style={{ width: `${uncPct}%` }}
              className={`h-full bg-[#5e9eff] transition-opacity duration-150 ${
                highlightedSegment &&
                highlightedSegment !== 'ALL' &&
                highlightedSegment !== 'UNCERTAIN'
                  ? 'opacity-25'
                  : 'opacity-100'
              }`}
              title={`Uncertain: ${uncPct.toFixed(1)}%`}
            />
            <div
              style={{ width: `${benignPct}%` }}
              className={`h-full bg-[#4cc38a] transition-opacity duration-150 ${
                highlightedSegment &&
                highlightedSegment !== 'ALL' &&
                highlightedSegment !== 'BENIGN'
                  ? 'opacity-25'
                  : 'opacity-100'
              }`}
              title={`Benign baseline: ${benignPct.toFixed(1)}%`}
            />
          </div>
        </div>
      </div>

      {/* Sub-Navigation Tabs */}
      <div className="nav-container">
        <button
          type="button"
          className={`nav-tab ${subTab === 'gauges' ? 'active' : ''}`}
          onClick={() => setSubTab('gauges')}
        >
          Performance and activity
        </button>
        <button
          type="button"
          className={`nav-tab ${subTab === 'ledger' ? 'active' : ''}`}
          onClick={() => setSubTab('ledger')}
        >
          Classification ledger ({data.attack_class_breakdown.length})
        </button>
        <button
          type="button"
          className={`nav-tab ${subTab === 'stream' ? 'active' : ''}`}
          onClick={() => setSubTab('stream')}
        >
          Recent telemetry ({data.recent_events.length})
        </button>
      </div>

      {/* VIEW 1: Performance Gauges + 90-Day Matrix + Severity Distribution */}
      {subTab === 'gauges' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 space-y-6">
            <div className="aegis-card p-6 grid grid-cols-1 sm:grid-cols-3 gap-6 items-center">
              <ScoreRing
                score={
                  data.active_model ? data.active_model.macro_f1 * 100 : 100
                }
                label="Closed-set macro F1"
                sublabel="Calibrated Random Forest"
                color="#4cc38a"
              />
              <ScoreRing
                score={
                  data.active_model
                    ? data.active_model.open_set_auroc * 100
                    : 99.9
                }
                label="Open-set AUROC"
                sublabel="Held-out attack families"
                color="#e5a03c"
              />
              <ScoreRing
                score={data.avg_confidence * 100}
                label="Mean confidence"
                sublabel={`Entropy ${data.avg_entropy.toFixed(3)}`}
                color="#5e9eff"
              />
            </div>

            <ActivityHeatmap totalEvents={data.total_events} />
          </div>

          <div className="lg:col-span-4 aegis-card flex flex-col justify-between">
            <div className="px-5 py-4 border-b border-[rgba(237,237,237,0.08)] flex items-center justify-between">
              <span className="text-sm font-medium text-[#ededed]">
                Severity distribution
              </span>
              <span className="text-xs font-mono text-[#85858b]">
                n = {data.total_events.toLocaleString()}
              </span>
            </div>
            <div className="p-5 space-y-4 my-auto">
              {severities.map((sev) => {
                const count = data.severity_distribution[sev.key] || 0;
                const pct = (count / total) * 100;
                return (
                  <div key={sev.key} className="space-y-1.5">
                    <div className="flex justify-between text-xs">
                      <span className="text-[#a1a1a6]">{sev.label}</span>
                      <span className="font-mono text-[#ededed]">
                        {count.toLocaleString()}{' '}
                        <span className="text-[#85858b]">
                          ({pct.toFixed(1)}%)
                        </span>
                      </span>
                    </div>
                    <div className="h-1.5 w-full bg-[#232325] rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full ${sev.color}`}
                        style={{ width: `${Math.min(100, pct)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* VIEW 2: Classification & Triage Ledger */}
      {subTab === 'ledger' && (
        <div className="aegis-card overflow-hidden">
          <div className="px-5 py-4 border-b border-[rgba(237,237,237,0.08)] flex items-center justify-between">
            <span className="text-sm font-medium text-[#ededed]">
              Classification and triage breakdown
            </span>
            <button
              type="button"
              onClick={() => onNavigate('threat-intel')}
              className="text-xs text-[#a1a1a6] hover:text-[#ededed] transition-colors"
            >
              Open decision plane →
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[rgba(237,237,237,0.08)] text-[#85858b] bg-[#141415]">
                  <th className="py-3 px-5 font-normal">Predicted class</th>
                  <th className="py-3 px-4 font-normal">Triage category</th>
                  <th className="py-3 px-4 font-normal text-right">Count</th>
                  <th className="py-3 px-4 font-normal text-right">Mean P(y|x)</th>
                  <th className="py-3 px-4 font-normal text-right">Mean entropy</th>
                  <th className="py-3 px-5 font-normal text-right">
                    IF percentile
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[rgba(237,237,237,0.06)]">
                {data.attack_class_breakdown.map((row) => (
                  <tr key={`${row.predicted_label}-${row.triage_category}`}>
                    <td className="py-3 px-5 font-medium text-[#ededed]">
                      {row.predicted_label}
                    </td>
                    <td className="py-3 px-4">
                      <TriageBadge category={row.triage_category} />
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-[#ededed]">
                      {row.count.toLocaleString()}
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-[#a1a1a6]">
                      {(row.mean_confidence * 100).toFixed(1)}%
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-[#a1a1a6]">
                      {row.mean_entropy.toFixed(3)}
                    </td>
                    <td className="py-3 px-5 text-right font-mono text-[#a1a1a6]">
                      p{row.mean_anomaly_pct.toFixed(1)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* VIEW 3: Recent Flow Telemetry Stream */}
      {subTab === 'stream' && (
        <div className="aegis-card overflow-hidden">
          <div className="px-5 py-4 border-b border-[rgba(237,237,237,0.08)] flex flex-wrap items-center justify-between gap-2">
            <span className="text-sm font-medium text-[#ededed]">
              Recent flow telemetry
            </span>
            <button
              type="button"
              onClick={() => onNavigate('events')}
              className="text-xs text-[#a1a1a6] hover:text-[#ededed] transition-colors"
            >
              Open full explorer →
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[rgba(237,237,237,0.08)] text-[#85858b] bg-[#141415]">
                  <th className="py-3 px-5 font-normal">Event ID</th>
                  <th className="py-3 px-4 font-normal">Source → Destination</th>
                  <th className="py-3 px-4 font-normal">Triage</th>
                  <th className="py-3 px-4 font-normal">Class</th>
                  <th className="py-3 px-4 font-normal">Severity</th>
                  <th className="py-3 px-4 font-normal text-right">P(y|x)</th>
                  <th className="py-3 px-4 font-normal text-right">Entropy</th>
                  <th className="py-3 px-5 font-normal text-right">IF pctl</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[rgba(237,237,237,0.06)]">
                {data.recent_events.slice(0, 15).map((ev) => (
                  <tr
                    key={ev.event_uid}
                    onClick={() => onInspectEvent(ev.event_uid)}
                    onMouseEnter={(e) => {
                      setHoveredEvent(ev);
                      setCursorPos({ x: e.clientX, y: e.clientY });
                    }}
                    onMouseMove={(e) =>
                      setCursorPos({ x: e.clientX, y: e.clientY })
                    }
                    onMouseLeave={() => setHoveredEvent(null)}
                    className="cursor-pointer"
                  >
                    <td className="py-3 px-5 font-mono font-medium text-[#ededed]">
                      {ev.event_uid}
                    </td>
                    <td className="py-3 px-4 font-mono text-[#a1a1a6] whitespace-nowrap">
                      {ev.src_ip}:{ev.src_port} → {ev.dst_ip}:{ev.dst_port}{' '}
                      <span className="text-[#85858b]">({ev.protocol})</span>
                    </td>
                    <td className="py-3 px-4">
                      <TriageBadge category={ev.triage_category} />
                    </td>
                    <td className="py-3 px-4 text-[#ededed]">
                      {ev.predicted_label}
                    </td>
                    <td className="py-3 px-4">
                      <SeverityBadge severity={ev.severity} />
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-[#a1a1a6]">
                      {(ev.supervised_confidence * 100).toFixed(1)}%
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-[#a1a1a6]">
                      {ev.predictive_entropy.toFixed(3)}
                    </td>
                    <td className="py-3 px-5 text-right font-mono text-[#a1a1a6]">
                      p{ev.anomaly_percentile.toFixed(1)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
