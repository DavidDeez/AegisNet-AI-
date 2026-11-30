import React from 'react';
import {
  ShieldCheck,
  Radar,
  ChevronRight,
  ArrowLeft,
  LayoutDashboard,
  Crosshair,
  ListFilter,
  GitBranch,
  FlaskConical,
  Activity,
  Settings,
  Zap,
  Upload,
} from 'lucide-react';
import {
  AegisLogo,
  MagneticButton,
  TypewriterText,
} from '../components/InteractiveEffects';
import type { OverviewResponse } from '../types/aegis';

interface HomeScreenProps {
  onNavigate: (tabId: string, portalMode?: 'detection' | 'operations') => void;
  onQuickScan: () => void;
  onBack: () => void;
  canGoBack: boolean;
  lastConsoleTab: string;
  overview: OverviewResponse | null;
  scanning?: boolean;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  onNavigate,
  onQuickScan,
  onBack,
  canGoBack,
  lastConsoleTab,
  overview,
  scanning = false,
}) => {
  const totalFlows = overview?.total_events ?? 0;
  const knownAttacks = overview?.known_attack_events ?? 0;
  const openSetAnomalies = overview?.anomalous_unknown_events ?? 0;
  const pendingTriage = overview?.pending_triage ?? 0;
  const macroF1 = ((overview?.latest_model?.macro_f1 ?? 0.992) * 100).toFixed(1);
  const openSetRecall = (
    (overview?.latest_model?.open_set_anomaly_recall ?? 0.918) * 100
  ).toFixed(1);

  const directModules = [
    {
      id: 'overview',
      code: '01',
      label: 'Overview',
      desc: 'Executive KPIs, Gauges & 90-Day Matrix',
      badge: `${totalFlows} FLOWS`,
      icon: LayoutDashboard,
      portal: 'operations' as const,
    },
    {
      id: 'threat-intel',
      code: '02',
      label: 'Threat Intelligence',
      desc: 'MITRE ATT&CK & Suricata / nftables Rules',
      badge: `${knownAttacks} ALERTS`,
      icon: Crosshair,
      portal: 'operations' as const,
    },
    {
      id: 'detection',
      code: '03',
      label: 'Detection Center',
      desc: 'CSV Flow Ingestion & Live Batch Scoring',
      badge: 'CSV / STREAM',
      icon: Radar,
      portal: 'detection' as const,
    },
    {
      id: 'events',
      code: '04',
      label: 'Event Explorer',
      desc: '4-Way Triage Queue & Forensic Payloads',
      badge: `${pendingTriage} PENDING`,
      icon: ListFilter,
      portal: 'operations' as const,
    },
    {
      id: 'explainability',
      code: '05',
      label: 'SHAP Attribution',
      desc: 'Local TreeSHAP Waterfalls & AI Briefings',
      badge: 'TreeSHAP',
      icon: GitBranch,
      portal: 'detection' as const,
    },
    {
      id: 'model-lab',
      code: '06',
      label: 'Model Lab',
      desc: 'Calibrated RF + Isolation Forest Training',
      badge: `F1 ${macroF1}%`,
      icon: FlaskConical,
      portal: 'detection' as const,
    },
    {
      id: 'monitoring',
      code: '07',
      label: 'System Monitoring',
      desc: '10-Bin PSI Feature Drift & P95 Latency',
      badge: 'PSI DRIFT',
      icon: Activity,
      portal: 'operations' as const,
    },
    {
      id: 'settings',
      code: '08',
      label: 'Thresholds & Settings',
      desc: 'Configure τ_c, τ_H, τ_IF & Fireworks AI',
      badge: 'τ_c / τ_H / τ_IF',
      icon: Settings,
      portal: 'operations' as const,
    },
  ];

  return (
    <div className="min-h-full w-full flex flex-col items-center justify-between px-4 py-5 relative select-none">
      {/* Top Bar: Clean AegisNet Brand Mark (Left) + Back & Operational Console Buttons (Right) */}
      <div className="w-full max-w-[860px] flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <AegisLogo size={36} />
          <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-mono bg-[#2ea043]/15 text-[#56d364] border border-[#2ea043]/40">
            <span className="w-1.5 h-1.5 rounded-full bg-[#56d364]" />
            OPEN-SET XAI ENGINE ONLINE
          </span>
        </div>

        {/* Always-Visible Back Button & Right-Side Operational Console Quick Launch */}
        <div className="flex items-center gap-2">
          <MagneticButton
            onClick={onBack}
            className="px-3 py-1.5 rounded-[6px] bg-[#21262d] border border-[#30363d] hover:border-[#8b949e] text-xs font-mono text-[#c9d1d9] hover:text-white inline-flex items-center gap-1.5 transition"
            title={
              canGoBack
                ? 'Return to previous page'
                : 'Return to last active console screen'
            }
          >
            <ArrowLeft className="w-3.5 h-3.5 text-[#79c0ff]" />
            <span>Back</span>
          </MagneticButton>

          <MagneticButton
            onClick={() => onNavigate(lastConsoleTab || 'overview', 'operations')}
            className="px-3.5 py-1.5 rounded-[6px] bg-[#f0f6fc] hover:bg-[#c9d1d9] text-[#0d1117] font-heading font-semibold text-xs inline-flex items-center gap-1.5 transition shadow-[0_0_16px_rgba(121,192,255,0.22)]"
            title="Open SOC Operational Console"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-[#0d1117]" />
            <span>Operational Console</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </MagneticButton>
        </div>
      </div>

      {/* Center GradeGuide-Style Hero Section */}
      <div className="w-full max-w-[860px] mx-auto flex flex-col items-center text-center my-4 space-y-5">
        <div className="flex flex-col items-center w-full">
          <div
            className="inline-flex p-4 rounded-[8px] border border-[#30363d] mb-3.5"
            style={{ background: 'rgba(22, 27, 34, 0.85)' }}
          >
            <ShieldCheck size={52} color="#f0f6fc" className="draw-icon" />
          </div>

          <h1
            className="brand-title glitch-title font-bold text-[#f0f6fc]"
            style={{
              fontSize: 'clamp(1.85rem, 4.5vw, 2.5rem)',
              letterSpacing: '2px',
            }}
          >
            AEGISNET.ai
          </h1>

          {/* Always fits on a single line at all times and pages */}
          <div className="w-full overflow-x-auto no-scrollbar flex justify-center mt-1 px-2">
            <TypewriterText
              text="Calibrated RF + Isolation Forest Open-Set Triage + TreeSHAP"
              delay={32}
              className="single-line-pipeline holographic-text font-mono font-bold uppercase tracking-wider text-xs sm:text-sm"
            />
          </div>
        </div>

        {/* GradeGuide 2-Column Role Grid — Detection Portal (Left) & Operational Console (Right) */}
        <div className="role-grid">
          {/* Left Card: Detection & Evaluation Portal */}
          <div className="role-card justify-between">
            <div className="w-full space-y-3">
              <div className="flex items-center justify-between w-full">
                <Radar size={42} color="#79c0ff" className="draw-icon" />
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono bg-[#388bfd]/15 text-[#79c0ff] border border-[#388bfd]/40">
                  AI DETECTION & XAI SUITE
                </span>
              </div>

              <div>
                <h3 className="text-lg font-heading font-semibold text-[#f0f6fc] m-0">
                  Detection & Evaluation Portal
                </h3>
                <p className="text-xs text-[#8b949e] mt-1 leading-relaxed">
                  Upload CICFlowMeter CSVs, trigger instant 24-feature packet scoring, inspect local TreeSHAP waterfalls, and train open-set models.
                </p>
              </div>

              {/* Live Detection Portal Telemetry Strip */}
              <div className="grid grid-cols-3 gap-2 pt-1">
                <div className="p-2 rounded bg-[#0d1117]/90 border border-[#30363d] text-left">
                  <div className="text-[9px] font-mono text-[#8b949e]">MACRO F1</div>
                  <div className="text-xs font-mono font-bold text-[#79c0ff]">
                    {macroF1}%
                  </div>
                </div>
                <div className="p-2 rounded bg-[#0d1117]/90 border border-[#30363d] text-left">
                  <div className="text-[9px] font-mono text-[#8b949e]">OPEN-SET</div>
                  <div className="text-xs font-mono font-bold text-[#d2a8ff]">
                    {openSetRecall}%
                  </div>
                </div>
                <div className="p-2 rounded bg-[#0d1117]/90 border border-[#30363d] text-left">
                  <div className="text-[9px] font-mono text-[#8b949e]">FEATURES</div>
                  <div className="text-xs font-mono font-bold text-white">
                    24 FLOWS
                  </div>
                </div>
              </div>
            </div>

            <div className="w-full space-y-2 pt-3">
              <MagneticButton
                onClick={() => onNavigate('detection', 'detection')}
                className="w-full py-2.5 px-4 rounded-[6px] bg-[#21262d] hover:bg-[#30363d] border border-[#79c0ff]/50 hover:border-[#79c0ff] text-xs font-heading font-semibold text-[#f0f6fc] inline-flex items-center justify-center gap-2 transition"
              >
                <Upload size={14} className="text-[#79c0ff]" />
                <span>Open CSV & Live Detection Lab</span>
                <ChevronRight size={15} />
              </MagneticButton>

              <div className="grid grid-cols-3 gap-1.5">
                <button
                  type="button"
                  onClick={onQuickScan}
                  disabled={scanning}
                  className="py-1.5 px-2 rounded bg-[#0d1117] hover:bg-[#21262d] border border-[#30363d] hover:border-[#56d364] text-[10px] font-mono text-[#56d364] inline-flex items-center justify-center gap-1 transition"
                  title="Score 40 benchmark flows immediately and open Event Explorer"
                >
                  <Zap size={11} />
                  <span>{scanning ? 'Scanning...' : 'Quick Scan'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('explainability', 'detection')}
                  className="py-1.5 px-2 rounded bg-[#0d1117] hover:bg-[#21262d] border border-[#30363d] hover:border-[#79c0ff] text-[10px] font-mono text-[#c9d1d9] hover:text-white inline-flex items-center justify-center gap-1 transition"
                >
                  <GitBranch size={11} className="text-[#79c0ff]" />
                  <span>TreeSHAP</span>
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('model-lab', 'detection')}
                  className="py-1.5 px-2 rounded bg-[#0d1117] hover:bg-[#21262d] border border-[#30363d] hover:border-[#d2a8ff] text-[10px] font-mono text-[#c9d1d9] hover:text-white inline-flex items-center justify-center gap-1 transition"
                >
                  <FlaskConical size={11} className="text-[#d2a8ff]" />
                  <span>Model Lab</span>
                </button>
              </div>
            </div>
          </div>

          {/* Right Card: Operational Console (Positioned on the Right Side of the Homepage) */}
          <div className="role-card border-[#79c0ff]/45 justify-between">
            <div className="w-full space-y-3">
              <div className="flex items-center justify-between w-full">
                <ShieldCheck size={42} color="#56d364" className="draw-icon" />
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono bg-[#2ea043]/15 text-[#56d364] border border-[#2ea043]/40">
                  SOC COMMAND & TRIAGE
                </span>
              </div>

              <div>
                <h3 className="text-lg font-heading font-semibold text-[#f0f6fc] m-0">
                  Operational Console
                </h3>
                <p className="text-xs text-[#8b949e] mt-1 leading-relaxed">
                  Command live SOC telemetry, disposition 4-way open-set alerts, synthesize Suricata/nftables containment rules, and track PSI drift.
                </p>
              </div>

              {/* Live SOC Operational Telemetry Strip */}
              <div className="grid grid-cols-3 gap-2 pt-1">
                <div className="p-2 rounded bg-[#0d1117]/90 border border-[#30363d] text-left">
                  <div className="text-[9px] font-mono text-[#8b949e]">ATTACKS</div>
                  <div className="text-xs font-mono font-bold text-[#ff7b72]">
                    {knownAttacks}
                  </div>
                </div>
                <div className="p-2 rounded bg-[#0d1117]/90 border border-[#30363d] text-left">
                  <div className="text-[9px] font-mono text-[#8b949e]">ANOMALIES</div>
                  <div className="text-xs font-mono font-bold text-amber-300">
                    {openSetAnomalies}
                  </div>
                </div>
                <div className="p-2 rounded bg-[#0d1117]/90 border border-[#30363d] text-left">
                  <div className="text-[9px] font-mono text-[#8b949e]">PENDING</div>
                  <div className="text-xs font-mono font-bold text-[#56d364]">
                    {pendingTriage}
                  </div>
                </div>
              </div>
            </div>

            <div className="w-full space-y-2 pt-3">
              <MagneticButton
                onClick={() => onNavigate('overview', 'operations')}
                className="w-full py-2.5 px-4 rounded-[6px] bg-[#f0f6fc] hover:bg-[#c9d1d9] text-[#0d1117] text-xs font-heading font-semibold inline-flex items-center justify-center gap-2 transition"
              >
                <ShieldCheck size={15} />
                <span>Launch SOC Operational Console</span>
                <ChevronRight size={15} />
              </MagneticButton>

              <div className="grid grid-cols-3 gap-1.5">
                <button
                  type="button"
                  onClick={() => onNavigate('events', 'operations')}
                  className="py-1.5 px-2 rounded bg-[#0d1117] hover:bg-[#21262d] border border-[#30363d] hover:border-[#ff7b72] text-[10px] font-mono text-[#c9d1d9] hover:text-white inline-flex items-center justify-center gap-1 transition"
                >
                  <ListFilter size={11} className="text-[#ff7b72]" />
                  <span>Triage ({pendingTriage})</span>
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('threat-intel', 'operations')}
                  className="py-1.5 px-2 rounded bg-[#0d1117] hover:bg-[#21262d] border border-[#30363d] hover:border-amber-400 text-[10px] font-mono text-[#c9d1d9] hover:text-white inline-flex items-center justify-center gap-1 transition"
                >
                  <Crosshair size={11} className="text-amber-400" />
                  <span>Threat Intel</span>
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('monitoring', 'operations')}
                  className="py-1.5 px-2 rounded bg-[#0d1117] hover:bg-[#21262d] border border-[#30363d] hover:border-[#56d364] text-[10px] font-mono text-[#c9d1d9] hover:text-white inline-flex items-center justify-center gap-1 transition"
                >
                  <Activity size={11} className="text-[#56d364]" />
                  <span>PSI Drift</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Properly Arranged Direct Console Module Directory (Structured 4x2 Bento Grid Aligned to 860px) */}
        <div className="w-full max-w-[860px] pt-1">
          <div className="flex items-center justify-between mb-2.5 px-0.5">
            <span className="text-[10px] font-mono text-[#8b949e] uppercase tracking-widest">
              DIRECT CONSOLE MODULE DIRECTORY (01 — 08)
            </span>
            <span className="text-[10px] font-mono text-[#79c0ff]">
              SHORTCUTS: KEYS [1–8]
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 w-full">
            {directModules.map((mod) => {
              const Icon = mod.icon;
              return (
                <button
                  key={mod.id}
                  type="button"
                  onClick={() => onNavigate(mod.id, mod.portal)}
                  className="group p-3 rounded-[6px] bg-[#161b22]/85 hover:bg-[#21262d] border border-[#30363d] hover:border-[#79c0ff]/70 text-left flex flex-col justify-between gap-2 transition"
                >
                  <div className="flex items-center justify-between w-full">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="text-[10px] font-mono text-[#8b949e]">
                        {mod.code}
                      </span>
                      <Icon className="w-3.5 h-3.5 text-[#79c0ff] group-hover:scale-110 transition-transform" />
                    </span>
                    <span className="px-1.5 py-0.2 rounded text-[9px] font-mono bg-[#0d1117] text-[#8b949e] border border-[#30363d] group-hover:text-[#c9d1d9]">
                      {mod.badge}
                    </span>
                  </div>

                  <div>
                    <div className="text-xs font-heading font-semibold text-[#f0f6fc] group-hover:text-[#79c0ff] flex items-center justify-between">
                      <span className="truncate">{mod.label}</span>
                      <ChevronRight className="w-3 h-3 opacity-60 group-hover:opacity-100 group-hover:translate-x-0.5 transition" />
                    </div>
                    <div className="text-[10px] text-[#8b949e] line-clamp-1 mt-0.5">
                      {mod.desc}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* GradeGuide Animated Handwriting Footer */}
      <footer className="text-center py-2 w-full">
        <div className="animated-handwriting">
          Developed by David Olukayode
        </div>
      </footer>
    </div>
  );
};
