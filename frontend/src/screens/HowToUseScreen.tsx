import React, { useState } from 'react';
import {
  BookOpen,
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
  Terminal,
  FileSpreadsheet,
} from 'lucide-react';
import { MagneticButton } from '../components/InteractiveEffects';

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
      step: 'STEP 01',
      title: 'Authenticate via Home Page Biometric / Operator Portal',
      moduleLabel: 'Home Page [0]',
      targetTab: 'home',
      icon: ShieldCheck,
      color: '#56d364',
      desc: 'Enter operator id "aegisnet.ai-admin" and access key "admin" (in lowercase) or tap the Fingerprint Flaticon scanner on the Home Page to unlock the Operational Console.',
    },
    {
      step: 'STEP 02',
      title: 'Ingest & Score Network Traffic Flows (CSV or Live Replay)',
      moduleLabel: 'Detection Center [6]',
      targetTab: 'detection',
      icon: Radar,
      color: '#79c0ff',
      desc: 'Upload any CICFlowMeter 24-feature CSV capture (or run a 1-click Benchmark Evaluation Slice / Replay Stream) to score flows through the Calibrated Random Forest + Isolation Forest pipeline.',
    },
    {
      step: 'STEP 03',
      title: 'Monitor Executive Telemetry & Liquid Composition Gauges',
      moduleLabel: 'Overview [1]',
      targetTab: 'overview',
      icon: LayoutDashboard,
      color: '#79c0ff',
      desc: 'Review the 4-way flow classification composition bar, Macro F1 & Open-Set Recall gauges, 90-day activity matrix, and class-level triage ledger.',
    },
    {
      step: 'STEP 04',
      title: 'Triage Open-Set Alerts & Inspect Forensic Payloads',
      moduleLabel: 'Event Explorer [3]',
      targetTab: 'events',
      icon: ListFilter,
      color: '#ff7b72',
      desc: 'Filter detections by triage category (KNOWN_ATTACK, ANOMALOUS_UNKNOWN, UNCERTAIN, BENIGN), inspect flow telemetry, and assign analyst dispositions (Confirmed Threat, Escalated, False Positive).',
    },
    {
      step: 'STEP 05',
      title: 'Verify Local TreeSHAP Waterfalls & AI SOC Briefings',
      moduleLabel: 'SHAP Attribution [7]',
      targetTab: 'explainability',
      icon: GitBranch,
      color: '#d2a8ff',
      desc: 'Inspect exact additive decision-path feature contributions (f(x) = E[f(x)] + Σφ_i), robust z-score deviations against training medians, and generate Fireworks AI incident briefs.',
    },
    {
      step: 'STEP 06',
      title: 'Deploy Synthesized Suricata, nftables & Zeek Containment Rules',
      moduleLabel: 'Threat Intelligence [2]',
      targetTab: 'threat-intel',
      icon: Crosshair,
      color: '#f0883e',
      desc: 'Map detections to MITRE ATT&CK techniques, inspect the Entropy vs. Anomaly decision quadrant, and copy auto-synthesized firewall rules.',
    },
    {
      step: 'STEP 07',
      title: 'Audit Feature Drift (PSI) & Tune Decision Thresholds',
      moduleLabel: 'System Monitoring [4] & Settings [5]',
      targetTab: 'monitoring',
      icon: Activity,
      color: '#56d364',
      desc: 'Track 10-bin Population Stability Index (PSI) feature drift, P95 inference latency, and fine-tune confidence (τ_c), entropy (τ_H), and Isolation Forest quantile (τ_IF) thresholds.',
    },
    {
      step: 'STEP 08',
      title: 'Retrain & Benchmark Open-Set Models',
      moduleLabel: 'Model Lab [8]',
      targetTab: 'model-lab',
      icon: FlaskConical,
      color: '#d2a8ff',
      desc: 'Run reproducible time-aware GroupShuffleSplit or Stratified evaluations with held-out attack families (Botnet, WebAttack) to verify Brier calibration and open-set recall.',
    },
  ];

  return (
    <div className="max-w-6xl w-full mx-auto space-y-5">
      {/* Header Banner */}
      <div className="bg-[#0d1117] p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-mono text-[#79c0ff]">
            <BookOpen className="w-4 h-4" />
            <span>AEGISNET OPERATOR DOCUMENTATION & QUICK-START GUIDE</span>
          </div>
          <h2 className="text-lg font-heading font-bold text-white">
            How to Use AegisNet Open-Set XAI Intrusion Detection Platform
          </h2>
          <p className="text-xs text-[#8b949e]">
            Complete operational guide for SOC analysts, network engineers, and academic evaluators.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <MagneticButton
            onClick={() => onNavigate('detection')}
            className="px-3.5 py-2 rounded-[6px] bg-[#f0f6fc] hover:bg-[#c9d1d9] text-[#0d1117] text-xs font-heading font-semibold inline-flex items-center gap-1.5 transition"
          >
            <Radar className="w-3.5 h-3.5" />
            <span>Start in Detection Center [6]</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </MagneticButton>
        </div>
      </div>

      {/* GradeGuide Sub-Navigation Tabs (.nav-tab) */}
      <div className="nav-container">
        <div
          className={`nav-tab ${subTab === 'workflow' ? 'active' : ''}`}
          onClick={() => setSubTab('workflow')}
        >
          1. Step-by-Step Operational Workflow (01 — 08)
        </div>
        <div
          className={`nav-tab ${subTab === 'engine' ? 'active' : ''}`}
          onClick={() => setSubTab('engine')}
        >
          2. 4-Way Open-Set Triage & TreeSHAP Reference
        </div>
        <div
          className={`nav-tab ${subTab === 'shortcuts' ? 'active' : ''}`}
          onClick={() => setSubTab('shortcuts')}
        >
          3. Keyboard Shortcuts & Sample CSV Datasets
        </div>
      </div>

      {subTab === 'workflow' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {workflowSteps.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.step}
                className="bg-[#0d1117] p-4 flex flex-col justify-between gap-3"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-[#161b22] text-[#79c0ff] border border-[#30363d]">
                      {item.step}
                    </span>
                    <span className="text-[11px] font-mono text-[#8b949e]">
                      {item.moduleLabel}
                    </span>
                  </div>

                  <div className="flex items-start gap-2.5">
                    <Icon
                      className="w-4 h-4 shrink-0 mt-0.5"
                      style={{ color: item.color }}
                    />
                    <h3 className="text-sm font-heading font-semibold text-[#f0f6fc]">
                      {item.title}
                    </h3>
                  </div>

                  <p className="text-xs text-[#8b949e] leading-relaxed">
                    {item.desc}
                  </p>
                </div>

                <div className="pt-2 border-t border-white/[0.06] flex justify-end">
                  <button
                    type="button"
                    onClick={() => onNavigate(item.targetTab)}
                    className="px-3 py-1 rounded-[5px] bg-[#21262d] hover:bg-[#30363d] border border-[#30363d] hover:border-[#79c0ff] text-[11px] font-mono text-[#c9d1d9] hover:text-white inline-flex items-center gap-1.5 transition"
                  >
                    <span>Open {item.moduleLabel}</span>
                    <ChevronRight className="w-3 h-3 text-[#79c0ff]" />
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
            <div className="bg-[#0d1117] p-4 space-y-2 border-l-2 border-l-red-500">
              <div className="text-xs font-mono font-bold text-red-400">
                01 // KNOWN_ATTACK (Supervised Signature Match)
              </div>
              <p className="text-xs text-[#c9d1d9] leading-relaxed">
                Assigned when the Platt-calibrated Random Forest predicts an attack class (e.g., <code className="text-red-300">DDoS_Hulk</code>, <code className="text-red-300">PortScan</code>, <code className="text-red-300">SSH_Patator</code>) with calibrated probability <code className="text-sky-300">P(y|x) ≥ τ_c</code> and low predictive entropy <code className="text-amber-300">H(p) ≤ τ_H</code>.
              </p>
            </div>

            <div className="bg-[#0d1117] p-4 space-y-2 border-l-2 border-l-amber-400">
              <div className="text-xs font-mono font-bold text-amber-300">
                02 // ANOMALOUS_UNKNOWN (Open-Set Novelty Candidate)
              </div>
              <p className="text-xs text-[#c9d1d9] leading-relaxed">
                Assigned when an Isolation Forest fitted strictly on clean benign training traffic scores the flow above the benign reference quantile (<code className="text-purple-300">percentile ≥ τ_IF</code>) while the supervised classifier lacks high-confidence known-attack certainty. Note: Isolation Forest scores measure statistical deviation from benign baseline, not calibrated probability of maliciousness.
              </p>
            </div>

            <div className="bg-[#0d1117] p-4 space-y-2 border-l-2 border-l-sky-400">
              <div className="text-xs font-mono font-bold text-sky-300">
                03 // UNCERTAIN (High Shannon Entropy Ambiguity)
              </div>
              <p className="text-xs text-[#c9d1d9] leading-relaxed">
                Assigned when normalized Shannon entropy <code className="text-amber-300">H(p)/ln(K) &gt; τ_H</code> or maximum class confidence falls below <code className="text-sky-300">τ_c</code> without crossing the open-set anomaly boundary. Routed to human SOC review.
              </p>
            </div>

            <div className="bg-[#0d1117] p-4 space-y-2 border-l-2 border-l-emerald-500">
              <div className="text-xs font-mono font-bold text-emerald-400">
                04 // BENIGN (Verified Baseline Traffic)
              </div>
              <p className="text-xs text-[#c9d1d9] leading-relaxed">
                Assigned when the calibrated classifier predicts <code className="text-emerald-300">BENIGN</code> with high confidence (<code className="text-sky-300">≥ τ_c</code>), low Shannon entropy (<code className="text-amber-300">≤ τ_H</code>), and normal Isolation Forest inlier score (<code className="text-purple-300">&lt; τ_IF</code>).
              </p>
            </div>
          </div>

          <div className="bg-[#0d1117] p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs font-mono text-[#c9d1d9]">
              Want to adjust <code className="text-sky-300">τ_c</code>, <code className="text-amber-300">τ_H</code>, <code className="text-purple-300">τ_IF</code>, or PSI drift thresholds live?
            </div>
            <button
              type="button"
              onClick={() => onNavigate('settings')}
              className="px-3 py-1.5 rounded-[5px] bg-[#21262d] hover:bg-[#30363d] border border-[#30363d] hover:border-[#79c0ff] text-xs font-mono text-white inline-flex items-center gap-1.5 transition"
            >
              <Settings className="w-3.5 h-3.5 text-[#79c0ff]" />
              <span>Open Settings [5]</span>
            </button>
          </div>
        </div>
      )}

      {subTab === 'shortcuts' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-[#0d1117] p-5 space-y-3">
            <div className="flex items-center gap-2 text-xs font-mono text-[#79c0ff] border-b border-white/[0.08] pb-2">
              <Terminal className="w-4 h-4" />
              <span>GLOBAL KEYBOARD SHORTCUTS & NAVIGATION</span>
            </div>
            <div className="space-y-2 text-xs font-mono">
              {[
                { key: '0', desc: 'Return to Home Page & SOC Log In Access Portal' },
                { key: '1 – 5', desc: 'Operational Section (Overview, Threat Intel, Event Explorer, Monitoring, Settings)' },
                { key: '6 – 8', desc: 'Detection Section (Detection Center, SHAP Attribution, Model Lab)' },
                { key: '9', desc: 'Open How to Use Operator Guide' },
                { key: '[ or Ctrl+B', desc: 'Collapse / Expand Left Sidebar' },
                { key: 'Ctrl+K', desc: 'Open Instant Command Palette & Flow Search' },
              ].map((s) => (
                <div
                  key={s.key}
                  className="flex items-center justify-between py-1.5 border-b border-white/[0.05]"
                >
                  <kbd className="px-2 py-0.5 rounded bg-[#161b22] text-[#79c0ff] border border-[#30363d]">
                    {s.key}
                  </kbd>
                  <span className="text-[#c9d1d9] text-right">{s.desc}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-[#0d1117] p-5 space-y-3">
            <div className="flex items-center gap-2 text-xs font-mono text-[#56d364] border-b border-white/[0.08] pb-2">
              <FileSpreadsheet className="w-4 h-4" />
              <span>INCLUDED TEST CSV CAPTURES (test_datasets/)</span>
            </div>
            <div className="space-y-2.5 text-xs">
              {[
                {
                  file: '1_mixed_soc_capture_120_flows.csv',
                  desc: '120 realistic enterprise & attack flows across all 4 triage categories.',
                },
                {
                  file: '2_unseen_mitm_and_c2_anomalies.csv',
                  desc: '60 zero-day-like covert C2 & MITM flows designed to trigger Isolation Forest open-set anomaly detection.',
                },
                {
                  file: '3_clean_enterprise_baseline.csv',
                  desc: '80 normal HTTPS/DNS/SMB office flows for low false-positive baseline verification.',
                },
                {
                  file: '4_my_live_windows_network_capture.csv',
                  desc: 'Live host socket telemetry extracted from active Windows netstat connections.',
                },
              ].map((d) => (
                <div
                  key={d.file}
                  className="p-2.5 rounded bg-[#161b22]/80 border border-[#30363d] space-y-1"
                >
                  <div className="font-mono text-[11px] text-[#79c0ff] font-semibold">
                    {d.file}
                  </div>
                  <div className="text-[11px] text-[#8b949e]">{d.desc}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
