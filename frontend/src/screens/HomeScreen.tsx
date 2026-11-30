import React, { useState } from 'react';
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
  Lock,
  CheckCircle2,
  KeyRound,
  UserCheck,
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

/**
 * Custom Flaticon-Style Detailed Concentric Biometric Fingerprint Vector Icon
 */
const FingerprintFlaticon: React.FC<{
  scanning: boolean;
  verified: boolean;
}> = ({ scanning, verified }) => {
  const strokeColor = verified
    ? '#56d364'
    : scanning
    ? '#79c0ff'
    : '#f0f6fc';

  return (
    <div className="relative w-20 h-20 flex items-center justify-center">
      {/* Outer Pulse Ring */}
      <div
        className={`absolute inset-0 rounded-2xl border transition-all duration-300 ${
          verified
            ? 'border-[#56d364] bg-[#2ea043]/15 shadow-[0_0_24px_rgba(86,211,100,0.35)]'
            : scanning
            ? 'border-[#79c0ff] bg-[#388bfd]/15 shadow-[0_0_24px_rgba(121,192,255,0.35)] animate-pulse'
            : 'border-[#30363d] bg-[#0d1117]/90 group-hover:border-[#79c0ff]/70 group-hover:shadow-[0_0_20px_rgba(121,192,255,0.2)]'
        }`}
      />

      {/* Horizontal Laser Biometric Scan Line */}
      {scanning && (
        <div
          className="absolute left-2 right-2 h-0.5 bg-gradient-to-r from-transparent via-[#79c0ff] to-transparent shadow-[0_0_10px_#79c0ff] z-20"
          style={{
            animation: 'floatSlow 0.7s ease-in-out infinite',
          }}
        />
      )}

      {/* Flaticon-Style Concentric Fingerprint Ridges SVG */}
      <svg
        viewBox="0 0 64 64"
        className="w-12 h-12 relative z-10 draw-icon"
        fill="none"
        stroke={strokeColor}
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {/* Outer Arch Ridge */}
        <path d="M12 28C12 16.954 20.954 8 32 8C43.046 8 52 16.954 52 28" />
        <path d="M52 34V40C52 43.5 51.2 46.8 49.8 49.8" />
        <path d="M12 34V38C12 42.2 13 46.1 14.8 49.5" />
        {/* Second Concentric Ridge */}
        <path d="M17.5 28C17.5 20 24 13.5 32 13.5C40 13.5 46.5 20 46.5 28V39C46.5 44.5 44.8 49.6 41.8 53.8" />
        <path d="M17.5 33V40C17.5 44.8 19.2 49.2 22 52.8" />
        {/* Third Concentric Ridge */}
        <path d="M23 28C23 23 27 19 32 19C37 19 41 23 41 28V35" />
        <path d="M41 40V43C41 48.2 38.8 52.8 35.4 56" />
        <path d="M23 28V41C23 46.5 25.6 51.4 29.6 54.6" />
        {/* Inner Core Whorl */}
        <path d="M28.5 28.5C28.5 26.6 30.1 25 32 25C33.9 25 35.5 26.6 35.5 28.5V43C35.5 47.4 33.8 51.5 31 54.5" />
        {/* Center Biometric Pin Ridge */}
        <path d="M32 31V44" />
      </svg>
    </div>
  );
};

export const HomeScreen: React.FC<HomeScreenProps> = ({
  onNavigate,
  onBack,
  canGoBack,
  lastConsoleTab,
  overview,
}) => {
  const [operatorId, setOperatorId] = useState('SOC-OPERATOR-01');
  const [accessPin, setAccessPin] = useState('240917');
  const [bioScanning, setBioScanning] = useState(false);
  const [bioVerified, setBioVerified] = useState(false);

  const totalFlows = overview?.total_events ?? 0;
  const knownAttacks = overview?.known_attacks ?? 0;
  const openSetAnomalies = overview?.anomalous_unknown ?? 0;
  const pendingTriage = overview?.pending_triage ?? 0;
  const macroF1 = ((overview?.active_model?.macro_f1 ?? 0.992) * 100).toFixed(1);

  const triggerPortalLogin = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (bioScanning) return;
    setBioScanning(true);
    setTimeout(() => {
      setBioScanning(false);
      setBioVerified(true);
      setTimeout(() => {
        onNavigate('overview', 'operations');
      }, 280);
    }, 420);
  };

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
      {/* Top Bar: Keep AegisNet Logo + OPEN-SET XAI ENGINE ONLINE Button (Left) + Back & Operational Console Buttons (Right) */}
      <div className="w-full max-w-[860px] flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <AegisLogo size={36} />
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-mono bg-[#2ea043]/15 text-[#56d364] border border-[#2ea043]/40">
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

      {/* Center Section: Hero + Fingerprint Biometric Log In Access Portal + Direct Console Module Directory Down Below */}
      <div className="w-full max-w-[860px] mx-auto flex flex-col items-center text-center my-3 space-y-5">
        {/* Hero Title & Single-Line Pipeline Subtitle */}
        <div className="flex flex-col items-center w-full">
          <h1
            className="brand-title glitch-title font-bold text-[#f0f6fc]"
            style={{
              fontSize: 'clamp(1.85rem, 4.5vw, 2.45rem)',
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

        {/* Log In Access Portal with Fingerprint Flaticon Leading to Operational Console */}
        <div className="w-full max-w-[620px] mx-auto rounded-[8px] border border-[#30363d] hover:border-[#79c0ff]/65 bg-[#161b22]/85 p-5 sm:p-6 shadow-[0_12px_32px_rgba(0,0,0,0.55)] transition">
          <div className="flex flex-col sm:flex-row items-center gap-5 text-left">
            {/* Interactive Fingerprint Flaticon Biometric Scanner Pad */}
            <button
              type="button"
              onClick={() => triggerPortalLogin()}
              className="group flex flex-col items-center gap-2 shrink-0 cursor-pointer focus:outline-none"
              title="Click Fingerprint Scanner to Authenticate & Enter Operational Console"
            >
              <FingerprintFlaticon
                scanning={bioScanning}
                verified={bioVerified}
              />
              <span
                className={`text-[10px] font-mono tracking-wider uppercase px-2 py-0.5 rounded border ${
                  bioVerified
                    ? 'bg-[#2ea043]/20 text-[#56d364] border-[#2ea043]/40'
                    : bioScanning
                    ? 'bg-[#388bfd]/20 text-[#79c0ff] border-[#388bfd]/40'
                    : 'bg-[#0d1117] text-[#8b949e] border-[#30363d] group-hover:text-[#79c0ff] group-hover:border-[#79c0ff]/50'
                }`}
              >
                {bioVerified
                  ? 'ACCESS GRANTED'
                  : bioScanning
                  ? 'SCANNING...'
                  : 'TAP FINGERPRINT'}
              </span>
            </button>

            {/* Right Column: SOC Log In Access Portal Form Leading to Operational Console */}
            <form
              onSubmit={triggerPortalLogin}
              className="flex-1 w-full space-y-3"
            >
              <div className="flex items-center justify-between border-b border-[#30363d] pb-2">
                <div>
                  <div className="flex items-center gap-2">
                    <Lock className="w-3.5 h-3.5 text-[#79c0ff]" />
                    <h2 className="text-base font-heading font-bold text-[#f0f6fc] m-0">
                      SOC Log In Access Portal
                    </h2>
                  </div>
                  <p className="text-[11px] text-[#8b949e] m-0">
                    Biometric or operator authentication into the Operational Console
                  </p>
                </div>
                <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-[#2ea043]/15 text-[#56d364] border border-[#2ea043]/40">
                  {totalFlows} FLOWS
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[10px] font-mono text-[#8b949e] uppercase mb-1">
                    Operator ID
                  </label>
                  <div className="relative">
                    <UserCheck className="w-3.5 h-3.5 text-[#79c0ff] absolute left-2.5 top-2.5" />
                    <input
                      type="text"
                      value={operatorId}
                      onChange={(e) => setOperatorId(e.target.value)}
                      className="w-full pl-8 pr-2.5 py-1.5 rounded-[5px] bg-[#0d1117] border border-[#30363d] focus:border-[#79c0ff] text-xs font-mono text-[#f0f6fc] outline-none"
                      placeholder="SOC-OPERATOR-01"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-mono text-[#8b949e] uppercase mb-1">
                    Access Key / PIN
                  </label>
                  <div className="relative">
                    <KeyRound className="w-3.5 h-3.5 text-[#d2a8ff] absolute left-2.5 top-2.5" />
                    <input
                      type="password"
                      value={accessPin}
                      onChange={(e) => setAccessPin(e.target.value)}
                      className="w-full pl-8 pr-2.5 py-1.5 rounded-[5px] bg-[#0d1117] border border-[#30363d] focus:border-[#79c0ff] text-xs font-mono text-[#f0f6fc] outline-none"
                      placeholder="••••••"
                    />
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 pt-1">
                <div className="flex items-center gap-2 text-[10px] font-mono text-[#8b949e]">
                  <span className="text-[#ff7b72]">{knownAttacks} Attacks</span>
                  <span>•</span>
                  <span className="text-amber-300">
                    {openSetAnomalies} Anomalies
                  </span>
                </div>

                <MagneticButton
                  type="submit"
                  className="px-4 py-2 rounded-[6px] bg-[#f0f6fc] hover:bg-[#c9d1d9] text-[#0d1117] text-xs font-heading font-semibold inline-flex items-center gap-2 transition shadow-[0_0_18px_rgba(121,192,255,0.2)]"
                >
                  {bioVerified ? (
                    <>
                      <CheckCircle2 className="w-4 h-4 text-[#2ea043]" />
                      <span>Verified — Entering Console...</span>
                    </>
                  ) : (
                    <>
                      <span>Authorize & Enter Operational Console</span>
                      <ChevronRight className="w-4 h-4" />
                    </>
                  )}
                </MagneticButton>
              </div>
            </form>
          </div>
        </div>

        {/* Direct Console Module Directory Down Below (4x2 Bento Grid Aligned to 860px) */}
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
