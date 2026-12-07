import React, { useEffect, useState } from 'react';
import { aegisApi } from '../api/client';
import type { GlobalImportanceItem, NetworkEventRecord } from '../types/aegis';
import { SeverityBadge, TriageBadge } from '../components/Badge';

interface Props {
  selectedEventUid: string | null;
  recentEvents: NetworkEventRecord[];
  onSelectEventUid: (uid: string) => void;
}

export const ExplainabilityScreen: React.FC<Props> = ({
  selectedEventUid,
  recentEvents,
  onSelectEventUid,
}) => {
  const [subTab, setSubTab] = useState<'local' | 'global'>('local');
  const [globalData, setGlobalData] = useState<{
    model_version: string;
    explainer_backend: string;
    fireworks_ai_configured?: boolean;
    fireworks_model?: string;
    global_importance: GlobalImportanceItem[];
    methodology_note: string;
  } | null>(null);

  const [localEvent, setLocalEvent] = useState<NetworkEventRecord | null>(null);
  const [loadingLocal, setLoadingLocal] = useState(false);
  const [aiBrief, setAiBrief] = useState<{
    provider: string;
    model: string;
    latency_ms: number;
    brief_markdown: string;
  } | null>(null);
  const [loadingBrief, setLoadingBrief] = useState(false);

  useEffect(() => {
    aegisApi.getGlobalExplainability().then(setGlobalData).catch(() => {});
  }, []);

  const activeUid =
    selectedEventUid ||
    (recentEvents.length > 0 ? recentEvents[0].event_uid : null);

  useEffect(() => {
    if (!activeUid) return;
    setLoadingLocal(true);
    setAiBrief(null);
    aegisApi
      .getEventExplanation(activeUid)
      .then(setLocalEvent)
      .catch(() => {})
      .finally(() => setLoadingLocal(false));
  }, [activeUid]);

  const handleGenerateBrief = async () => {
    if (!activeUid) return;
    setLoadingBrief(true);
    try {
      const res = await aegisApi.generateEventAiBrief(activeUid);
      setAiBrief(res);
    } finally {
      setLoadingBrief(false);
    }
  };

  const maxGlobalShap = Math.max(
    0.001,
    ...(globalData?.global_importance.map((g) => g.mean_abs_shap) || [0.05])
  );

  const contributors = localEvent?.explanation?.top_contributors || [];
  const maxLocalAbs = Math.max(
    0.001,
    ...contributors.map((c) => Math.abs(c.shap_value))
  );

  return (
    <div className="space-y-6 animate-enter">
      {/* Sub-Navigation Tabs */}
      <div className="nav-container">
        <button
          type="button"
          className={`nav-tab ${subTab === 'local' ? 'active' : ''}`}
          onClick={() => setSubTab('local')}
        >
          Local TreeSHAP waterfall {activeUid ? `(${activeUid})` : ''}
        </button>
        <button
          type="button"
          className={`nav-tab ${subTab === 'global' ? 'active' : ''}`}
          onClick={() => setSubTab('global')}
        >
          Global feature ranking (24 attributes)
        </button>
      </div>

      {/* TAB 1: Local Flow Waterfall & Incident Briefing (Moment #2) */}
      {subTab === 'local' && (
        <div className="aegis-card overflow-hidden">
          <div className="px-5 py-4 border-b border-[rgba(237,237,237,0.08)] flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-0.5">
              <span className="text-sm font-medium text-[#ededed] block">
                Local additive decision-path attribution
              </span>
              <span className="text-xs font-mono text-[#85858b]">
                E[f(X)] + Σ φ_i = P(y|x)
              </span>
            </div>

            <select
              value={activeUid || ''}
              onChange={(e) => onSelectEventUid(e.target.value)}
              className="aegis-input h-9 px-3 text-xs font-mono max-w-full"
            >
              {recentEvents.map((ev) => (
                <option key={ev.event_uid} value={ev.event_uid}>
                  {ev.event_uid} — {ev.predicted_label} ({ev.triage_category})
                </option>
              ))}
            </select>
          </div>

          {loadingLocal ? (
            <div className="py-16 text-center text-sm text-[#85858b]">
              Computing local TreeSHAP decision path...
            </div>
          ) : !localEvent || !localEvent.explanation ? (
            <div className="py-16 text-center text-sm text-[#85858b]">
              Select a flow record to inspect its feature attributions.
            </div>
          ) : (
            <div className="p-5 space-y-6">
              {/* 4-Cell Additive Summary Strip */}
              <div className="grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 divide-x divide-[rgba(237,237,237,0.08)] bg-[#141415] border border-[rgba(237,237,237,0.08)] rounded-xl">
                <div className="p-4">
                  <div className="text-xs text-[#85858b]">Target class</div>
                  <div className="text-base font-medium text-[#ededed] mt-1 truncate">
                    {localEvent.explanation.target_class}
                  </div>
                </div>
                <div className="p-4">
                  <div className="text-xs text-[#85858b]">Prior E[f(X)]</div>
                  <div className="text-base font-mono font-medium text-[#a1a1a6] mt-1">
                    {localEvent.explanation.base_value.toFixed(4)}
                  </div>
                </div>
                <div className="p-4">
                  <div className="text-xs text-[#85858b]">Posterior P(y|x)</div>
                  <div className="text-base font-mono font-medium text-[#5e9eff] mt-1">
                    {(localEvent.supervised_confidence * 100).toFixed(2)}%
                  </div>
                </div>
                <div className="p-4">
                  <div className="text-xs text-[#85858b]">
                    IF percentile · Entropy
                  </div>
                  <div className="text-base font-mono font-medium text-[#ededed] mt-1">
                    p{localEvent.anomaly_percentile.toFixed(1)} ·{' '}
                    {localEvent.predictive_entropy.toFixed(3)}
                  </div>
                </div>
              </div>

              {/* Decision Rationale & Incident Brief Synthesis */}
              <div className="p-5 rounded-xl bg-[#141415] border border-[rgba(237,237,237,0.08)] space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <span className="text-sm font-medium text-[#ededed]">
                      Decision rationale
                    </span>
                    <TriageBadge category={localEvent.triage_category} />
                    <SeverityBadge severity={localEvent.severity} />
                  </div>
                  <button
                    type="button"
                    onClick={handleGenerateBrief}
                    disabled={loadingBrief}
                    className="btn-primary h-8 px-3.5 text-xs disabled:opacity-40"
                  >
                    {loadingBrief
                      ? 'Generating brief...'
                      : 'Generate SOC incident brief'}
                  </button>
                </div>

                <p className="text-xs text-[#a1a1a6] leading-relaxed">
                  {localEvent.rationale_text}
                </p>

                {aiBrief && (
                  <div className="mt-3 p-4 rounded-xl bg-[#0f0f10] border border-[rgba(237,237,237,0.1)] space-y-2.5">
                    <div className="flex items-center justify-between text-xs font-mono text-[#85858b] border-b border-[rgba(237,237,237,0.08)] pb-2">
                      <span>Incident brief · {aiBrief.model}</span>
                      <span>{aiBrief.latency_ms} ms</span>
                    </div>
                    <pre className="text-xs font-mono text-[#ededed] whitespace-pre-wrap leading-relaxed">
                      {aiBrief.brief_markdown}
                    </pre>
                  </div>
                )}
              </div>

              {/* Diverging TreeSHAP Feature Attribution Waterfall */}
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-medium text-[#ededed]">
                    Top feature contributions
                  </span>
                  <span className="flex items-center gap-4 text-[#85858b]">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-[#e5484d]" />
                      Increases predicted probability
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-[#4cc38a]" />
                      Decreases predicted probability
                    </span>
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {contributors.map((c) => {
                    const widthPct = Math.min(
                      100,
                      (Math.abs(c.shap_value) / maxLocalAbs) * 100
                    );
                    const isPos = c.shap_value >= 0;
                    return (
                      <div
                        key={c.feature}
                        className="p-4 rounded-xl bg-[#141415] border border-[rgba(237,237,237,0.08)] space-y-2"
                      >
                        <div className="flex items-center justify-between gap-2 text-xs font-mono">
                          <div className="truncate">
                            <span className="text-[#ededed] font-medium">
                              {c.feature}
                            </span>{' '}
                            <span className="text-[#85858b]">
                              = {c.feature_value}
                            </span>
                          </div>
                          <span
                            className={`font-medium shrink-0 ${
                              isPos ? 'text-[#e5484d]' : 'text-[#4cc38a]'
                            }`}
                          >
                            {isPos ? '+' : ''}
                            {c.shap_value.toFixed(4)}
                          </span>
                        </div>
                        <div className="h-1.5 w-full bg-[#232325] rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full ${
                              isPos ? 'bg-[#e5484d]' : 'bg-[#4cc38a]'
                            }`}
                            style={{ width: `${Math.max(3, widthPct)}%` }}
                          />
                        </div>
                        <div className="text-xs text-[#85858b] flex justify-between gap-2">
                          <span className="truncate">{c.description}</span>
                          <span className="font-mono shrink-0">
                            med {c.train_median}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: Global Feature Importance Ranking */}
      {subTab === 'global' && (
        <div className="aegis-card p-5 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[rgba(237,237,237,0.08)] pb-4">
            <span className="text-sm font-medium text-[#ededed]">
              Global feature importance (mean |SHAP| and Gini impurity)
            </span>
            {globalData && (
              <span className="text-xs font-mono text-[#85858b]">
                {globalData.explainer_backend} · {globalData.model_version}
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {globalData?.global_importance.slice(0, 16).map((item) => {
              const barPct = (item.mean_abs_shap / maxGlobalShap) * 100;
              return (
                <div
                  key={item.feature}
                  className="p-4 rounded-xl bg-[#141415] border border-[rgba(237,237,237,0.08)] space-y-2"
                >
                  <div className="flex items-center justify-between gap-2 text-xs font-mono">
                    <span className="text-[#ededed] font-medium truncate">
                      {item.rank}. {item.feature}
                    </span>
                    <span className="text-[#a1a1a6] shrink-0">
                      |φ| {item.mean_abs_shap.toFixed(4)} · Gini{' '}
                      {item.gini_importance.toFixed(3)}
                    </span>
                  </div>
                  <div className="h-1.5 w-full bg-[#232325] rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#5e9eff]"
                      style={{ width: `${Math.min(100, barPct)}%` }}
                    />
                  </div>
                  <div className="flex justify-between gap-2 text-xs text-[#85858b]">
                    <span className="truncate">{item.description}</span>
                    <span className="font-mono shrink-0">
                      med {item.train_median}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
