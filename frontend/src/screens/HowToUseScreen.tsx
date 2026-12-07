import React, { useState } from 'react';
import {
  Radar,
  ListFilter,
  GitBranch,
  Crosshair,
  FlaskConical,
  Activity,
  Settings,
  LayoutDashboard,
  ChevronRight,
  ShieldCheck,
} from 'lucide-react';

interface HowToUseScreenProps {
  onNavigate: (tabId: string) => void;
}

export const HowToUseScreen: React.FC<HowToUseScreenProps> = ({
  onNavigate,
}) => {
  const [subTab, setSubTab] = useState<'workflow' | 'engine' | 'shortcuts'>(
    'workflow'
  );

  const workflowSteps = [
    {
      step: 'Step 1',
      title: 'Authenticate or create an operator account',
      moduleLabel: 'Home',
      targetTab: 'home',
      icon: ShieldCheck,
      desc: 'Sign in with the default administrator account (aegisnet.ai-admin / admin) or register a new analyst account from the Sign up tab.',
    },
    {
      step: 'Step 2',
      title: 'Score network flows via CSV or benchmark replay',
      moduleLabel: 'Detection center',
      keycap: '6',
      targetTab: 'detection',
      icon: Radar,
      desc: 'Upload any CICFlowMeter 24-feature CSV capture, score one of the 4 bundled sample datasets, or run a live benchmark slice.',
    },
    {
      step: 'Step 3',
      title: 'Review executive metrics and composition',
      moduleLabel: 'Overview',
      keycap: '1',
      targetTab: 'overview',
      icon: LayoutDashboard,
      desc: 'Inspect the 4-way flow classification breakdown, Macro F1 and open-set AUROC gauges, and 90-window activity matrix.',
    },
    {
      step: 'Step 4',
      title: 'Triage flagged flows and record dispositions',
      moduleLabel: 'Event explorer',
      keycap: '3',
      targetTab: 'events',
      icon: ListFilter,
      desc: 'Filter detections by triage class or severity, inspect full telemetry payloads, and apply single or bulk analyst dispositions.',
    },
    {
      step: 'Step 5',
      title: 'Verify local TreeSHAP waterfalls and AI briefs',
      moduleLabel: 'SHAP attribution',
      keycap: '7',
      targetTab: 'explainability',
      icon: GitBranch,
      desc: 'Examine exact additive decision-path contributions against training medians and generate Fireworks AI incident briefings.',
    },
    {
      step: 'Step 6',
      title: 'Inspect the decision plane and containment rules',
      moduleLabel: 'Threat intelligence',
      keycap: '2',
      targetTab: 'threat-intel',
      icon: Crosshair,
      desc: 'Explore the 2D Isolation Forest vs. Shannon entropy plane, targeted destination ports, and synthesized Suricata or nftables rules.',
    },
    {
      step: 'Step 7',
      title: 'Audit feature drift and tune thresholds',
      moduleLabel: 'System monitoring & Settings',
      keycap: '4',
      targetTab: 'monitoring',
      icon: Activity,
      desc: 'Track 10-bin Population Stability Index (PSI) feature drift, P95 latency, and adjust τ_c, τ_H, and τ_IF decision boundaries.',
    },
    {
      step: 'Step 8',
      title: 'Retrain and evaluate open-set models',
      moduleLabel: 'Model lab',
      keycap: '8',
      targetTab: 'model-lab',
      icon: FlaskConical,
      desc: 'Run reproducible time-aware GroupShuffleSplit experiments with held-out attack families to audit calibration and open-set recall.',
    },
  ];

  return (
    <div className="space-y-6 animate-enter">
      {/* Header */}
      <div className="aegis-card p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-lg font-medium text-[#ededed]">
            Operator guide and workflow reference
          </h2>
          <p className="text-xs text-[#85858b]">
            Recommended sequence: 6 → 1 → 3 → 7 → 2 → 4 → 5 → 8
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('detection')}
          className="btn-primary h-9 px-4 text-xs inline-flex items-center gap-1.5"
        >
          <span>Start in Detection center</span>
          <ChevronRight className="w-4 h-4" strokeWidth={1.5} />
        </button>
      </div>

      {/* Sub-Navigation Tabs */}
      <div className="nav-container">
        <button
          type="button"
          className={`nav-tab ${subTab === 'workflow' ? 'active' : ''}`}
          onClick={() => setSubTab('workflow')}
        >
          Operational workflow
        </button>
        <button
          type="button"
          className={`nav-tab ${subTab === 'engine' ? 'active' : ''}`}
          onClick={() => setSubTab('engine')}
        >
          Triage taxonomy
        </button>
        <button
          type="button"
          className={`nav-tab ${subTab === 'shortcuts' ? 'active' : ''}`}
          onClick={() => setSubTab('shortcuts')}
        >
          Shortcuts and sample CSVs
        </button>
      </div>

      {subTab === 'workflow' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {workflowSteps.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.step}
                className="aegis-card p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono text-[#85858b]">
                      {item.step}
                    </span>
                    <span className="flex items-center gap-1.5 text-xs text-[#85858b]">
                      <span>{item.moduleLabel}</span>
                      {item.keycap && (
                        <span className="keycap">{item.keycap}</span>
                      )}
                    </span>
                  </div>

                  <div className="flex items-start gap-2.5">
                    <Icon
                      className="w-4 h-4 text-[#a1a1a6] shrink-0 mt-0.5"
                      strokeWidth={1.5}
                    />
                    <h3 className="text-sm font-medium text-[#ededed]">
                      {item.title}
                    </h3>
                  </div>

                  <p className="text-xs text-[#85858b] leading-relaxed">
                    {item.desc}
                  </p>
                </div>

                <div className="pt-3 border-t border-[rgba(237,237,237,0.06)] flex justify-end">
                  <button
                    type="button"
                    onClick={() => onNavigate(item.targetTab)}
                    className="btn-secondary h-8 px-3 text-xs inline-flex items-center gap-1.5"
                  >
                    <span>Open {item.moduleLabel}</span>
                    <ChevronRight className="w-3.5 h-3.5 text-[#85858b]" strokeWidth={1.5} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {subTab === 'engine' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="aegis-card p-5 space-y-2">
              <div className="flex items-center gap-2 text-sm font-medium text-[#ededed]">
                <span className="w-2 h-2 rounded-full bg-[#e5484d]" />
                <span>Known attack</span>
              </div>
              <p className="text-xs text-[#a1a1a6] leading-relaxed">
                Assigned when the Platt-calibrated Random Forest predicts a
                trained attack class with calibrated probability P(y|x) ≥ τ_c
                and predictive entropy H(p) ≤ τ_H.
              </p>
            </div>

            <div className="aegis-card p-5 space-y-2">
              <div className="flex items-center gap-2 text-sm font-medium text-[#ededed]">
                <span className="w-2 h-2 rounded-full bg-[#e5a03c]" />
                <span>Open-set anomaly</span>
              </div>
              <p className="text-xs text-[#a1a1a6] leading-relaxed">
                Assigned when the Isolation Forest (fitted strictly on benign
                training traffic) scores a flow above the benign reference
                quantile (percentile ≥ τ_IF) without high-confidence known
                signature certainty. This measures statistical deviation from
                benign baseline, not a calibrated probability of maliciousness.
              </p>
            </div>

            <div className="aegis-card p-5 space-y-2">
              <div className="flex items-center gap-2 text-sm font-medium text-[#ededed]">
                <span className="w-2 h-2 rounded-full bg-[#5e9eff]" />
                <span>Uncertain</span>
              </div>
              <p className="text-xs text-[#a1a1a6] leading-relaxed">
                Assigned when normalized Shannon entropy H(p)/ln(K) exceeds τ_H
                or top-class confidence falls below τ_c without crossing the
                open-set anomaly threshold. Routed for analyst verification.
              </p>
            </div>

            <div className="aegis-card p-5 space-y-2">
              <div className="flex items-center gap-2 text-sm font-medium text-[#ededed]">
                <span className="w-2 h-2 rounded-full bg-[#4cc38a]" />
                <span>Benign</span>
              </div>
              <p className="text-xs text-[#a1a1a6] leading-relaxed">
                Assigned when the classifier predicts Benign with probability ≥
                τ_c, low Shannon entropy (≤ τ_H), and an inlier Isolation Forest
                score (&lt; τ_IF).
              </p>
            </div>
          </div>

          <div className="aegis-card p-5 flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs text-[#a1a1a6]">
              Adjust τ_c, τ_H, τ_IF, or PSI drift boundaries live in runtime
              settings
            </span>
            <button
              type="button"
              onClick={() => onNavigate('settings')}
              className="btn-secondary h-8 px-3 text-xs inline-flex items-center gap-2"
            >
              <Settings className="w-3.5 h-3.5 text-[#85858b]" strokeWidth={1.5} />
              <span>Open Settings</span>
              <span className="keycap">5</span>
            </button>
          </div>
        </div>
      )}

      {subTab === 'shortcuts' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="aegis-card p-5 space-y-4">
            <div className="text-sm font-medium text-[#ededed]">
              Keyboard shortcuts
            </div>
            <div className="divide-y divide-[rgba(237,237,237,0.06)] text-xs">
              {[
                { key: '1 – 5', desc: 'Operational section screens' },
                { key: '6 – 8', desc: 'Detection, SHAP, and Model lab' },
                { key: '9', desc: 'How to use guide' },
                { key: '[ or ⌘B', desc: 'Collapse or expand sidebar' },
                { key: '⌘K', desc: 'Open command palette and search' },
              ].map((s) => (
                <div
                  key={s.key}
                  className="flex items-center justify-between py-2.5"
                >
                  <span className="keycap">{s.key}</span>
                  <span className="text-[#a1a1a6]">{s.desc}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="aegis-card p-5 space-y-4">
            <div className="text-sm font-medium text-[#ededed]">
              Bundled test CSV captures
            </div>
            <div className="divide-y divide-[rgba(237,237,237,0.06)]">
              {[
                {
                  file: '1_mixed_soc_capture_120_flows.csv',
                  desc: '120 realistic enterprise and attack flows across all four triage categories.',
                },
                {
                  file: '2_unseen_mitm_and_c2_anomalies.csv',
                  desc: '60 unseen covert C2 and MITM flows to test open-set Isolation Forest detection.',
                },
                {
                  file: '3_clean_enterprise_baseline.csv',
                  desc: '80 normal HTTPS, DNS, and SMB office flows for baseline verification.',
                },
                {
                  file: '4_my_live_windows_network_capture.csv',
                  desc: 'Host socket telemetry extracted from active Windows netstat connections.',
                },
              ].map((d) => (
                <div key={d.file} className="py-2.5 space-y-0.5">
                  <div className="font-mono text-xs text-[#ededed]">
                    {d.file}
                  </div>
                  <div className="text-xs text-[#85858b]">{d.desc}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
