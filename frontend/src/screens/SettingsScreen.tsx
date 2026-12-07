import React, { useEffect, useState } from 'react';
import { Save, Trash2, CheckCircle2 } from 'lucide-react';
import { aegisApi } from '../api/client';

interface Props {
  onSettingsChanged: () => void;
}

export const SettingsScreen: React.FC<Props> = ({ onSettingsChanged }) => {
  const [cfg, setCfg] = useState<Record<string, any> | null>(null);
  const [aiCopilot, setAiCopilot] = useState<Record<string, any> | null>(null);
  const [docs, setDocs] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [savedBanner, setSavedBanner] = useState(false);

  useEffect(() => {
    aegisApi.getSettings().then((res) => {
      setCfg(res.settings);
      setAiCopilot(res.ai_copilot || null);
      setDocs(res.threshold_documentation);
    });
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cfg) return;
    setSaving(true);
    setSavedBanner(false);
    try {
      const res = await aegisApi.updateSettings(cfg);
      setCfg(res.settings);
      setSavedBanner(true);
      onSettingsChanged();
    } finally {
      setSaving(false);
    }
  };

  const handleClearEvents = async () => {
    await aegisApi.clearEvents();
    onSettingsChanged();
  };

  if (!cfg) {
    return (
      <div className="p-6 text-sm text-[#85858b]">
        Loading detection thresholds and runtime settings...
      </div>
    );
  }

  return (
    <div className="max-w-5xl w-full mx-auto space-y-6 animate-enter">
      {savedBanner && (
        <div className="bg-[#4cc38a]/10 border border-[#4cc38a]/35 rounded-xl px-4 py-3 flex items-center justify-center gap-2.5 text-xs text-[#ededed]">
          <CheckCircle2
            className="w-4 h-4 text-[#4cc38a] shrink-0"
            strokeWidth={1.5}
          />
          <span>
            Runtime detection, uncertainty, and drift thresholds saved to database
          </span>
        </div>
      )}

      <form onSubmit={handleSave} className="aegis-card p-6 sm:p-8 space-y-6">
        <div className="text-center border-b border-[rgba(237,237,237,0.08)] pb-5 space-y-1">
          <h2 className="text-lg font-medium text-[#ededed]">
            Decision engine, uncertainty and anomaly thresholds
          </h2>
          <p className="text-xs text-[#85858b]">
            Configure supervised confidence (τ_c), Shannon entropy (τ_H),
            Isolation Forest quantile (τ_IF), and PSI drift ceilings
          </p>
        </div>

        {aiCopilot && (
          <div className="p-4 rounded-xl bg-[#141415] border border-[rgba(237,237,237,0.08)] flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-0.5">
              <div className="text-sm font-medium text-[#ededed]">
                Fireworks AI incident briefing
              </div>
              <div className="text-xs font-mono text-[#85858b]">
                {aiCopilot.model} · Key {aiCopilot.masked_api_key}
              </div>
            </div>
            <span className="inline-flex items-center gap-2 text-xs font-mono text-[#a1a1a6]">
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  aiCopilot.fireworks_configured
                    ? 'bg-[#4cc38a]'
                    : 'bg-[#85858b]'
                }`}
              />
              {aiCopilot.fireworks_configured
                ? 'Connected via environment secret'
                : 'Local deterministic fallback'}
            </span>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-1.5">
            <label className="text-xs text-[#a1a1a6] flex justify-between">
              <span>Supervised confidence threshold (τ_c)</span>
              <span className="font-mono text-[#ededed]">
                {cfg.confidence_threshold}
              </span>
            </label>
            <input
              type="number"
              step="0.01"
              min="0.30"
              max="0.99"
              value={cfg.confidence_threshold}
              onChange={(e) =>
                setCfg({ ...cfg, confidence_threshold: Number(e.target.value) })
              }
              className="aegis-input w-full h-10 px-3 text-sm font-mono"
            />
            <p className="text-xs text-[#85858b] leading-relaxed">
              {docs.confidence_threshold}
            </p>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs text-[#a1a1a6] flex justify-between">
              <span>Shannon entropy ceiling (τ_H)</span>
              <span className="font-mono text-[#ededed]">
                {cfg.entropy_threshold}
              </span>
            </label>
            <input
              type="number"
              step="0.01"
              min="0.10"
              max="0.95"
              value={cfg.entropy_threshold}
              onChange={(e) =>
                setCfg({ ...cfg, entropy_threshold: Number(e.target.value) })
              }
              className="aegis-input w-full h-10 px-3 text-sm font-mono"
            />
            <p className="text-xs text-[#85858b] leading-relaxed">
              {docs.entropy_threshold}
            </p>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs text-[#a1a1a6] flex justify-between">
              <span>Isolation Forest anomaly percentile (τ_IF)</span>
              <span className="font-mono text-[#ededed]">
                p{cfg.anomaly_percentile_threshold}
              </span>
            </label>
            <input
              type="number"
              step="0.5"
              min="75.0"
              max="99.9"
              value={cfg.anomaly_percentile_threshold}
              onChange={(e) =>
                setCfg({
                  ...cfg,
                  anomaly_percentile_threshold: Number(e.target.value),
                })
              }
              className="aegis-input w-full h-10 px-3 text-sm font-mono"
            />
            <p className="text-xs text-[#85858b] leading-relaxed">
              {docs.anomaly_percentile_threshold}
            </p>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs text-[#a1a1a6] flex justify-between">
              <span>Max eager SHAP explanations per batch</span>
              <span className="font-mono text-[#ededed]">
                {cfg.max_shap_rows_per_batch}
              </span>
            </label>
            <input
              type="number"
              min="10"
              max="500"
              value={cfg.max_shap_rows_per_batch}
              onChange={(e) =>
                setCfg({
                  ...cfg,
                  max_shap_rows_per_batch: Number(e.target.value),
                })
              }
              className="aegis-input w-full h-10 px-3 text-sm font-mono"
            />
            <p className="text-xs text-[#85858b] leading-relaxed">
              Non-benign detections always receive immediate TreeSHAP
              explanations; benign events beyond this cap explain on demand.
            </p>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs text-[#a1a1a6] flex justify-between">
              <span>PSI warning drift threshold</span>
              <span className="font-mono text-[#ededed]">
                {cfg.drift_psi_warning_threshold}
              </span>
            </label>
            <input
              type="number"
              step="0.01"
              min="0.05"
              max="0.50"
              value={cfg.drift_psi_warning_threshold}
              onChange={(e) =>
                setCfg({
                  ...cfg,
                  drift_psi_warning_threshold: Number(e.target.value),
                })
              }
              className="aegis-input w-full h-10 px-3 text-sm font-mono"
            />
            <p className="text-xs text-[#85858b]">
              {docs.drift_psi_warning_threshold}
            </p>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs text-[#a1a1a6] flex justify-between">
              <span>PSI critical drift threshold</span>
              <span className="font-mono text-[#ededed]">
                {cfg.drift_psi_critical_threshold}
              </span>
            </label>
            <input
              type="number"
              step="0.01"
              min="0.10"
              max="1.00"
              value={cfg.drift_psi_critical_threshold}
              onChange={(e) =>
                setCfg({
                  ...cfg,
                  drift_psi_critical_threshold: Number(e.target.value),
                })
              }
              className="aegis-input w-full h-10 px-3 text-sm font-mono"
            />
            <p className="text-xs text-[#85858b]">
              {docs.drift_psi_critical_threshold}
            </p>
          </div>
        </div>

        <label className="flex items-center gap-2.5 text-xs text-[#a1a1a6] cursor-pointer pt-2">
          <input
            type="checkbox"
            checked={Boolean(cfg.auto_escalate_critical_anomalies)}
            onChange={(e) =>
              setCfg({
                ...cfg,
                auto_escalate_critical_anomalies: e.target.checked,
              })
            }
            className="rounded border-[rgba(237,237,237,0.2)] bg-[#141415]"
          />
          <span>
            Automatically escalate critical open-set anomalies for immediate
            analyst review
          </span>
        </label>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[rgba(237,237,237,0.08)] pt-5">
          <button
            type="button"
            onClick={handleClearEvents}
            className="h-9 px-3.5 rounded-lg text-xs text-[#e5484d] bg-[#e5484d]/10 hover:bg-[#e5484d]/15 border border-[#e5484d]/30 inline-flex items-center gap-2 transition-colors"
          >
            <Trash2 className="w-4 h-4" strokeWidth={1.5} />
            <span>Clear analyzed event log</span>
          </button>

          <button
            type="submit"
            disabled={saving}
            className="btn-primary h-9 px-5 text-xs inline-flex items-center gap-2 disabled:opacity-50"
          >
            <Save className="w-4 h-4" strokeWidth={1.5} />
            <span>{saving ? 'Saving...' : 'Save configuration'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};
