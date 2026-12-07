import React, { useRef, useState } from 'react';
import type { ThreatIntelResponse } from '../types/aegis';
import { SeverityBadge, TriageBadge } from '../components/Badge';

interface Props {
  data: ThreatIntelResponse | null;
  loading: boolean;
  onInspectEvent: (eventUid: string) => void;
}

export const ThreatIntelScreen: React.FC<Props> = ({
  data,
  loading,
  onInspectEvent,
}) => {
  const [subTab, setSubTab] = useState<'plane' | 'endpoints' | 'spec'>('plane');
  const planeRef = useRef<HTMLDivElement | null>(null);
  const [crosshair, setCrosshair] = useState<{
    visible: boolean;
    xPct: number;
    yPct: number;
  }>({ visible: false, xPct: 50, yPct: 50 });
  const [hoveredPoint, setHoveredPoint] = useState<any | null>(null);

  if (loading && !data) {
    return (
      <div className="p-6 text-sm text-[#a1a1a6]">
        Aggregating threat telemetry…
      </div>
    );
  }

  if (!data || data.total_analyzed === 0) {
    return (
      <div className="aegis-card p-10 text-center space-y-2 max-w-2xl mx-auto">
        <div className="text-sm font-medium text-[#ededed]">
          No threat telemetry yet
        </div>
        <p className="text-xs text-[#a1a1a6]">
          Score a flow dataset in Detection Center to populate the open-set decision plane.
        </p>
      </div>
    );
  }

  const openSet = data.open_set_evaluation || {};
  const perFamily: Array<any> = openSet.per_family_detection || [];

  const handlePlaneMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!planeRef.current) return;
    const rect = planeRef.current.getBoundingClientRect();
    const xPct = Math.max(
      0,
      Math.min(100, ((e.clientX - rect.left) / rect.width) * 100)
    );
    const yPct = Math.max(
      0,
      Math.min(100, (1 - (e.clientY - rect.top) / rect.height) * 100)
    );
    setCrosshair({ visible: true, xPct, yPct });
  };

  const getQuadrantName = (xPct: number, yPct: number) => {
    const entropy = yPct / 100;
    if (xPct >= 95 && entropy >= 0.55) return 'Open-set high-entropy outlier';
    if (xPct >= 95) return 'Isolation Forest anomaly zone';
    if (entropy >= 0.55) return 'Ambiguous decision boundary';
    return 'Closed-set supervised regime';
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto animate-enter">
      {/* Sub-navigation */}
      <div className="nav-container">
        <button
          type="button"
          className={`nav-tab ${subTab === 'plane' ? 'active' : ''}`}
          onClick={() => setSubTab('plane')}
        >
          Decision plane & holdout
        </button>
        <button
          type="button"
          className={`nav-tab ${subTab === 'endpoints' ? 'active' : ''}`}
          onClick={() => setSubTab('endpoints')}
        >
          Targeted ports & sources
        </button>
        <button
          type="button"
          className={`nav-tab ${subTab === 'spec' ? 'active' : ''}`}
          onClick={() => setSubTab('spec')}
        >
          Taxonomy & score spec
        </button>
      </div>

      {/* Tab 1: Moment #1 — 2D Open-Set Decision Plane */}
      {subTab === 'plane' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-8 aegis-card flex flex-col justify-between overflow-hidden">
            <div className="px-5 py-3.5 border-b border-[rgba(237,237,237,0.08)] flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-medium text-[#ededed]">
                  Open-set decision plane
                </h2>
                <p className="text-xs text-[#6e6e73] mt-0.5">
                  Isolation Forest percentile (x) against normalized Shannon entropy (y)
                </p>
              </div>
              {crosshair.visible ? (
                <span className="text-[11px] font-mono tabular-nums text-[#ededed] bg-[#141415] px-2.5 py-1 rounded-[6px] border border-[rgba(237,237,237,0.08)]">
                  IF p{crosshair.xPct.toFixed(1)} · H(p){' '}
                  {(crosshair.yPct / 100).toFixed(3)} ·{' '}
                  <span className="text-[#a1a1a6] font-sans">
                    {getQuadrantName(crosshair.xPct, crosshair.yPct)}
                  </span>
                </span>
              ) : (
                <span className="text-xs text-[#6e6e73]">
                  Hover plane to inspect coordinates
                </span>
              )}
            </div>

            <div className="p-5">
              <div
                ref={planeRef}
                onMouseMove={handlePlaneMouseMove}
                onMouseLeave={() => {
                  setCrosshair((prev) => ({ ...prev, visible: false }));
                  setHoveredPoint(null);
                }}
                className="relative h-80 w-full bg-[#141415] border border-[rgba(237,237,237,0.08)] rounded-[6px] overflow-hidden cursor-crosshair select-none"
              >
                {/* Live crosshair */}
                {crosshair.visible && (
                  <>
                    <div
                      className="absolute top-0 bottom-0 border-l border-[rgba(237,237,237,0.16)] pointer-events-none"
                      style={{ left: `${crosshair.xPct}%` }}
                    />
                    <div
                      className="absolute left-0 right-0 border-t border-[rgba(237,237,237,0.16)] pointer-events-none"
                      style={{ bottom: `${crosshair.yPct}%` }}
                    />
                  </>
                )}

                {/* Entropy threshold */}
                <div
                  className="absolute left-0 right-0 border-t border-dashed border-[#5e9eff]/40 pointer-events-none"
                  style={{ bottom: '55%' }}
                >
                  <span className="text-[10px] font-mono text-[#5e9eff] pl-2.5">
                    τ_H = 0.55
                  </span>
                </div>

                {/* IF anomaly percentile threshold */}
                <div
                  className="absolute top-0 bottom-0 border-l border-dashed border-[#e5a03c]/40 pointer-events-none"
                  style={{ left: '95%' }}
                >
                  <span className="text-[10px] font-mono text-[#e5a03c] -ml-16 mt-1.5 inline-block">
                    τ_IF = p95
                  </span>
                </div>

                {/* Flow markers */}
                {data.uncertainty_vs_anomaly_points.map((pt) => {
                  const xPct = Math.max(
                    1.5,
                    Math.min(98.5, pt.anomaly_percentile)
                  );
                  const yPct = Math.max(
                    3,
                    Math.min(97, pt.predictive_entropy * 100)
                  );
                  const isHovered = hoveredPoint?.event_uid === pt.event_uid;
                  const colorMap: Record<string, string> = {
                    KNOWN_ATTACK: 'bg-[#e5484d] border-[#e5484d]/40',
                    ANOMALOUS_UNKNOWN: 'bg-[#e5a03c] border-[#e5a03c]/40',
                    UNCERTAIN: 'bg-[#5e9eff] border-[#5e9eff]/40',
                    BENIGN: 'bg-[#4cc38a]/75 border-[#4cc38a]/30',
                  };
                  return (
                    <button
                      type="button"
                      key={pt.event_uid}
                      onMouseEnter={() => setHoveredPoint(pt)}
                      onClick={() => onInspectEvent(pt.event_uid)}
                      style={{ left: `${xPct}%`, bottom: `${yPct}%` }}
                      className={`absolute w-2.5 h-2.5 -ml-1.25 -mb-1.25 rounded-full border transition-transform duration-150 ${
                        isHovered
                          ? 'scale-[1.9] z-20 ring-2 ring-[#ededed]'
                          : 'hover:scale-150 z-10'
                      } ${colorMap[pt.triage_category] || 'bg-[#a1a1a6]'}`}
                      aria-label={`Inspect flow ${pt.event_uid}`}
                    />
                  );
                })}

                {/* Hover readout card */}
                {hoveredPoint && (
                  <div className="absolute top-3 left-3 z-30 aegis-modal rounded-[8px] p-3 text-xs space-y-2 pointer-events-none w-72">
                    <div className="flex items-center justify-between border-b border-[rgba(237,237,237,0.08)] pb-2">
                      <span className="font-mono font-medium text-[#ededed]">
                        {hoveredPoint.event_uid}
                      </span>
                      <SeverityBadge severity={hoveredPoint.severity} />
                    </div>
                    <div className="flex items-center justify-between">
                      <TriageBadge category={hoveredPoint.triage_category} />
                      <span className="font-mono text-[11px] tabular-nums text-[#a1a1a6]">
                        Port {hoveredPoint.dst_port}
                      </span>
                    </div>
                    <div className="grid grid-cols-3 gap-2 pt-2 text-[11px] font-mono tabular-nums border-t border-[rgba(237,237,237,0.08)]">
                      <div>
                        <span className="text-[#6e6e73] font-sans block">
                          P(y|x)
                        </span>
                        <span className="text-[#ededed]">
                          {(hoveredPoint.supervised_confidence * 100).toFixed(1)}%
                        </span>
                      </div>
                      <div>
                        <span className="text-[#6e6e73] font-sans block">
                          Entropy
                        </span>
                        <span className="text-[#5e9eff]">
                          {hoveredPoint.predictive_entropy.toFixed(3)}
                        </span>
                      </div>
                      <div>
                        <span className="text-[#6e6e73] font-sans block">
                          IF pctl
                        </span>
                        <span className="text-[#e5a03c]">
                          p{hoveredPoint.anomaly_percentile.toFixed(1)}
                        </span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="px-5 py-3 bg-[#141415] border-t border-[rgba(237,237,237,0.08)] flex flex-wrap items-center justify-between gap-4 text-xs text-[#a1a1a6]">
              <div className="flex flex-wrap items-center gap-4">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#e5484d]" /> Known attack
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#e5a03c]" /> Open-set anomaly
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#5e9eff]" /> High entropy
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#4cc38a]" /> Benign
                </span>
              </div>
              <span className="font-mono text-[11px] tabular-nums text-[#6e6e73]">
                Latest {data.uncertainty_vs_anomaly_points.length} flows
              </span>
            </div>
          </div>

          {/* Open-set holdout panel */}
          <div className="lg:col-span-4 aegis-card flex flex-col justify-between overflow-hidden">
            <div>
              <div className="px-5 py-3.5 border-b border-[rgba(237,237,237,0.08)] flex items-center justify-between">
                <h2 className="text-sm font-medium text-[#ededed]">
                  Open-set holdout
                </h2>
                <span className="text-xs text-[#6e6e73]">Unseen classes</span>
              </div>

              <div className="grid grid-cols-2 divide-x divide-[rgba(237,237,237,0.08)] border-b border-[rgba(237,237,237,0.08)]">
                <div className="p-4">
                  <div className="text-xs text-[#a1a1a6]">Open-set AUROC</div>
                  <div className="text-xl font-mono font-medium tabular-nums text-[#e5a03c] mt-1">
                    {openSet.auroc !== undefined
                      ? openSet.auroc.toFixed(4)
                      : '—'}
                  </div>
                </div>
                <div className="p-4">
                  <div className="text-xs text-[#a1a1a6]">Open-set AUPRC</div>
                  <div className="text-xl font-mono font-medium tabular-nums text-[#ededed] mt-1">
                    {openSet.auprc !== undefined
                      ? openSet.auprc.toFixed(4)
                      : '—'}
                  </div>
                </div>
              </div>

              <div className="p-4 space-y-3">
                <div className="text-xs text-[#a1a1a6]">
                  Excluded from training:{' '}
                  <span className="text-[#ededed] font-medium">
                    {data.held_out_families.join(', ')}
                  </span>
                </div>
                {perFamily.map((fam: any) => (
                  <div
                    key={fam.attack_family}
                    className="p-3.5 rounded-[6px] bg-[#141415] border border-[rgba(237,237,237,0.08)] space-y-1.5"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-[#ededed] font-medium">
                        {fam.attack_family}
                      </span>
                      <span className="font-mono tabular-nums text-[#e5a03c]">
                        {(fam.detection_recall * 100).toFixed(1)}% ({fam.detected_count}/{fam.support})
                      </span>
                    </div>
                    <div className="text-[11px] font-mono tabular-nums text-[#6e6e73] flex justify-between">
                      <span>Mean IF {fam.mean_anomaly_score.toFixed(3)}</span>
                      <span>
                        Entropy {fam.mean_predictive_entropy.toFixed(3)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="px-4 py-3 bg-[#141415] border-t border-[rgba(237,237,237,0.08)] text-xs text-[#6e6e73]">
              Threshold calibrated to 95th percentile benign baseline
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Targeted Ports & Suspicious Sources */}
      {subTab === 'endpoints' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="aegis-card overflow-hidden">
            <div className="px-5 py-3.5 border-b border-[rgba(237,237,237,0.08)] flex items-center justify-between">
              <h2 className="text-sm font-medium text-[#ededed]">
                Targeted ports (non-benign)
              </h2>
              <span className="text-xs text-[#6e6e73]">Top 15</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-[rgba(237,237,237,0.08)] text-[#a1a1a6] bg-[#141415]">
                    <th className="py-2.5 px-4 font-medium">Dest port</th>
                    <th className="py-2.5 px-3 font-medium">Proto</th>
                    <th className="py-2.5 px-3 font-medium">Triage</th>
                    <th className="py-2.5 px-3 text-right font-medium">Flows</th>
                    <th className="py-2.5 px-4 text-right font-medium">Mean IF</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[rgba(237,237,237,0.06)]">
                  {data.targeted_ports.map((p, i) => (
                    <tr key={i} className="hover:bg-[rgba(237,237,237,0.02)]">
                      <td className="py-2.5 px-4 font-mono tabular-nums text-[#ededed]">
                        {p.dst_port}
                      </td>
                      <td className="py-2.5 px-3 font-mono text-[#a1a1a6]">
                        {p.protocol}
                      </td>
                      <td className="py-2.5 px-3">
                        <TriageBadge category={p.triage_category} />
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums text-[#ededed]">
                        {p.count}
                      </td>
                      <td className="py-2.5 px-4 text-right font-mono tabular-nums text-[#e5a03c]">
                        p{p.avg_anomaly_pct.toFixed(1)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="aegis-card overflow-hidden">
            <div className="px-5 py-3.5 border-b border-[rgba(237,237,237,0.08)] flex items-center justify-between">
              <h2 className="text-sm font-medium text-[#ededed]">
                Source endpoint aggregation
              </h2>
              <span className="text-xs text-[#6e6e73]">Non-benign flows</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-[rgba(237,237,237,0.08)] text-[#a1a1a6] bg-[#141415]">
                    <th className="py-2.5 px-4 font-medium">Source IP</th>
                    <th className="py-2.5 px-3 text-right font-medium">Alerts</th>
                    <th className="py-2.5 px-3 text-right font-medium">Known</th>
                    <th className="py-2.5 px-3 text-right font-medium">Anomalies</th>
                    <th className="py-2.5 px-4 text-right font-medium">Peak IF</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[rgba(237,237,237,0.06)]">
                  {data.suspicious_sources.map((s, i) => (
                    <tr key={i} className="hover:bg-[rgba(237,237,237,0.02)]">
                      <td className="py-2.5 px-4 font-mono text-[#ededed]">
                        {s.src_ip}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums text-[#ededed]">
                        {s.event_count}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums text-[#e5484d]">
                        {s.known_attack_count}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums text-[#e5a03c]">
                        {s.anomaly_count}
                      </td>
                      <td className="py-2.5 px-4 text-right font-mono tabular-nums text-[#e5a03c]">
                        p{s.max_anomaly_pct.toFixed(1)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Taxonomy & Score Specification */}
      {subTab === 'spec' && (
        <div className="aegis-card p-6 space-y-5">
          <div className="space-y-1">
            <h2 className="text-sm font-medium text-[#ededed]">
              Score separation contract
            </h2>
            <p className="text-sm text-[#a1a1a6] leading-relaxed max-w-3xl">
              Closed-set calibrated probabilities P(y|x), Shannon entropy H(p)/ln(K), and Isolation Forest anomaly percentiles are strictly separated. Anomaly scores measure structural deviation from training benign flows and are never treated as calibrated probabilities of maliciousness.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {Object.entries(data.taxonomy_definitions).map(([key, desc]) => (
              <div
                key={key}
                className="p-4 rounded-[6px] bg-[#141415] border border-[rgba(237,237,237,0.08)] space-y-2"
              >
                <TriageBadge category={key as any} />
                <p className="text-xs text-[#a1a1a6] leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
