import React, { useRef, useState } from 'react';
import {
  ShieldCheck,
  Radar,
  ChevronRight,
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
  AlertTriangle,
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
  alertShake: boolean;
}> = ({ scanning, verified, alertShake }) => {
  const strokeColor = alertShake
    ? '#f85149'
    : verified
    ? '#56d364'
    : scanning
    ? '#79c0ff'
    : '#f0f6fc';

  return (
    <div className="relative w-20 h-20 flex items-center justify-center">
      {/* Outer Pulse Ring */}
      <div
        className={`absolute inset-0 rounded-2xl border transition-all duration-300 ${
          alertShake
            ? 'border-[#f85149] bg-[#f85149]/15 shadow-[0_0_24px_rgba(248,81,73,0.45)]'
            : verified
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
  overview,
}) => {
  const [operatorId, setOperatorId] = useState('aegisnet.ai-admin');
  const [accessPin, setAccessPin] = useState('admin');
  const [bioScanning, setBioScanning] = useState(false);
  const [bioVerified, setBioVerified] = useState(false);

  // Red shake notification state when user clicks Operational Console or a Direct Module card
  const [portalShake, setPortalShake] = useState(false);
  const [portalAlertMsg, setPortalAlertMsg] = useState<string | null>(null);
  const [pendingTargetTab, setPendingTargetTab] = useState<string>('overview');
  const shakeTimerRef = useRef<number | null>(null);
  const operatorInputRef = useRef<HTMLInputElement | null>(null);

  const totalFlows = overview?.total_events ?? 0;
  const knownAttacks = overview?.known_attacks ?? 0;
  const openSetAnomalies = overview?.anomalous_unknown ?? 0;
  const pendingTriage = overview?.pending_triage ?? 0;
  const macroF1 = ((overview?.active_model?.macro_f1 ?? 0.992) * 100).toFixed(1);

  const triggerRedPortalAlert = (targetTab: string, targetLabel: string) => {
    setPendingTargetTab(targetTab);
    setPortalAlertMsg(
      `Authentication required to access ${targetLabel} — click Authorize or tap the Fingerprint scanner below.`
    );
    setPortalShake(false);
    if (shakeTimerRef.current) {
      window.clearTimeout(shakeTimerRef.current);
    }
    window.requestAnimationFrame(() => {
      setPortalShake(true);
      operatorInputRef.current?.focus();
    });
    shakeTimerRef.current = window.setTimeout(() => {
      setPortalShake(false);
    }, 650);
  };

  const triggerPortalLogin = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (bioScanning) return;

    const cleanId = operatorId.trim().toLowerCase();
    const cleanKey = accessPin.trim().toLowerCase();

    if (cleanId !== 'aegisnet.ai-admin' || cleanKey !== 'admin') {
      setPortalAlertMsg(
        'Invalid credentials — use operator id: aegisnet.ai-admin and access key: admin'
      );
      setPortalShake(false);
      window.requestAnimationFrame(() => setPortalShake(true));
      if (shakeTimerRef.current) window.clearTimeout(shakeTimerRef.current);
      shakeTimerRef.current = window.setTimeout(() => setPortalShake(false), 650);
      return;
    }

    setPortalAlertMsg(null);
    setBioScanning(true);
    setTimeout(() => {
      setBioScanning(false);
      setBioVerified(true);
      setTimeout(() => {
        onNavigate(pendingTargetTab || 'overview', 'operations');
      }, 260);
    }, 400);
  };

  // Ordered 01-08 to match the sequential [1]-[8] numbering in the Left Sidebar
  const directModules = [
    {
      id: 'overview',
      code: '01',
      label: 'Overview',
      desc: 'Executive KPIs, Gauges & 90-Day Matrix',
      badge: `${totalFlows} FLOWS`,
      icon: LayoutDashboard,
    },
    {
      id: 'threat-intel',
      code: '02',
      label: 'Threat Intelligence',
      desc: 'MITRE ATT&CK & Suricata / nftables Rules',
      badge: `${knownAttacks} ALERTS`,
      icon: Crosshair,
    },
    {
      id: 'events',
      code: '03',
      label: 'Event Explorer',
      desc: '4-Way Triage Queue & Forensic Payloads',
      badge: `${pendingTriage} PENDING`,
      icon: ListFilter,
    },
    {
      id: 'monitoring',
      code: '04',
      label: 'System Monitoring',
      desc: '10-Bin PSI Feature Drift & P95 Latency',
      badge: 'PSI DRIFT',
      icon: Activity,
    },
    {
      id: 'settings',
      code: '05',
      label: 'Settings',
      desc: 'Configure τ_c, τ_H, τ_IF & Fireworks AI',
      badge: 'τ_c / τ_H / τ_IF',
      icon: Settings,
    },
    {
      id: 'detection',
      code: '06',
      label: 'Detection Center',
      desc: 'CSV Flow Ingestion & Live Batch Scoring',
      badge: 'CSV / STREAM',
      icon: Radar,
    },
    {
      id: 'explainability',
      code: '07',
      label: 'SHAP Attribution',
      desc: 'Local TreeSHAP Waterfalls & AI Briefings',
      badge: 'TreeSHAP',
      icon: GitBranch,
    },
    {
      id: 'model-lab',
      code: '08',
      label: 'Model Lab',
      desc: 'Calibrated RF + Isolation Forest Training',
      badge: `F1 ${macroF1}%`,
      icon: FlaskConical,
    },
  ];

  return (
    <div className="min-h-full w-full flex flex-col items-center justify-between px-3 py-3 sm:px-4 sm:py-5 relative select-none">
      {/* Top Bar: Clean AegisNet Logo (Left) + Operational Console Button (Right — Shakes Log In Portal in Red) */}
      <div className="w-full max-w-[860px] flex items-center justify-between gap-2">
        <div className="flex items-center">
          <AegisLogo size={32} />
        </div>

        {/* Right-Side Operational Console Button -> Shakes Log In Portal in Red to Notify Authentication Required */}
        <div className="flex items-center gap-2">
          <MagneticButton
            onClick={() =>
              triggerRedPortalAlert('overview', 'Operational Console')
            }
            className="px-2.5 sm:px-3.5 py-1.5 rounded-[6px] bg-[#f0f6fc] hover:bg-[#c9d1d9] text-[#0d1117] font-heading font-semibold text-[11px] sm:text-xs inline-flex items-center gap-1 sm:gap-1.5 transition shadow-[0_0_16px_rgba(121,192,255,0.22)]"
            title="Authenticate via the SOC Log In Access Portal to enter Operational Console"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-[#0d1117] shrink-0" />
            <span>Operational Console</span>
            <ChevronRight className="w-3.5 h-3.5 shrink-0" />
          </MagneticButton>
        </div>
      </div>

      {/* Center Section: Hero + Fingerprint Biometric Log In Access Portal + Direct Console Module Directory Down Below */}
      <div className="w-full max-w-[860px] mx-auto flex flex-col items-center text-center my-2 sm:my-3 space-y-3.5 sm:space-y-5">
        {/* Hero Title & Single-Line Pipeline Subtitle */}
        <div className="flex flex-col items-center w-full">
          <h1
            className="brand-title glitch-title font-bold text-[#f0f6fc]"
            style={{
              fontSize: 'clamp(1.5rem, 4.8vw, 2.45rem)',
              letterSpacing: '2px',
            }}
          >
            AEGISNET.ai
          </h1>

          {/* Always fits on a single line at all times and pages (scales cleanly to 8.5px on 360px phone screens) */}
          <div className="w-full overflow-hidden flex justify-center mt-0.5 px-1">
            <TypewriterText
              text="Calibrated RF + Isolation Forest Open-Set Triage + TreeSHAP"
              delay={32}
              className="single-line-pipeline holographic-text font-mono font-bold uppercase tracking-tight sm:tracking-wider text-[8.3px] sm:text-xs md:text-sm"
            />
          </div>
        </div>

        {/* Log In Access Portal with Fingerprint Flaticon Leading to Operational Console */}
        <div
          className={`w-full max-w-[620px] mx-auto rounded-[8px] border bg-[#161b22]/90 p-3.5 sm:p-6 shadow-[0_12px_32px_rgba(0,0,0,0.55)] transition-all ${
            portalShake
              ? 'portal-red-shake'
              : portalAlertMsg
              ? 'border-[#f85149]/80 shadow-[0_0_22px_rgba(248,81,73,0.3)]'
              : 'border-[#30363d] hover:border-[#79c0ff]/65'
          }`}
        >
          {portalAlertMsg && (
            <div className="mb-3 px-2.5 py-2 rounded-[5px] bg-[#f85149]/15 border border-[#f85149]/60 flex items-center gap-2 text-left text-[10.5px] sm:text-[11px] font-mono text-[#ff7b72]">
              <AlertTriangle className="w-4 h-4 text-[#f85149] shrink-0" />
              <span>{portalAlertMsg}</span>
            </div>
          )}

          <div className="flex flex-col sm:flex-row items-center gap-3.5 sm:gap-5 text-left">
            {/* Interactive Fingerprint Flaticon Biometric Scanner Pad */}
            <button
              type="button"
              onClick={() => triggerPortalLogin()}
              className="group flex flex-row sm:flex-col items-center gap-3 sm:gap-2 shrink-0 cursor-pointer focus:outline-none w-full sm:w-auto justify-center bg-[#0d1117]/60 sm:bg-transparent p-2 sm:p-0 rounded-lg border border-white/5 sm:border-none"
              title="Click Fingerprint Scanner to Authenticate & Enter Operational Console"
            >
              <div className="scale-90 sm:scale-100">
                <FingerprintFlaticon
                  scanning={bioScanning}
                  verified={bioVerified}
                  alertShake={portalShake}
                />
              </div>
              <div className="flex flex-col items-start sm:items-center">
                <span
                  className={`text-[10px] font-mono tracking-wider uppercase px-2 py-0.5 rounded border ${
                    portalShake
                      ? 'bg-[#f85149]/20 text-[#ff7b72] border-[#f85149]'
                      : bioVerified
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
                <span className="text-[10px] text-[#8b949e] sm:hidden mt-1">
                  Tap biometric pad for instant entry
                </span>
              </div>
            </button>

            {/* Right Column: SOC Log In Access Portal Form Leading to Operational Console */}
            <form
              onSubmit={triggerPortalLogin}
              className="flex-1 w-full space-y-3"
            >
              <div className="flex items-center justify-between border-b border-[#30363d] pb-2">
                <div>
                  <div className="flex items-center gap-2">
                    <Lock
                      className={`w-3.5 h-3.5 ${
                        portalAlertMsg ? 'text-[#f85149]' : 'text-[#79c0ff]'
                      }`}
                    />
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
                  <label className="block text-[10px] font-mono text-[#8b949e] mb-1">
                    operator id
                  </label>
                  <div className="relative">
                    <UserCheck className="w-3.5 h-3.5 text-[#79c0ff] absolute left-2.5 top-2.5" />
                    <input
                      ref={operatorInputRef}
                      type="text"
                      value={operatorId}
                      onChange={(e) => setOperatorId(e.target.value.toLowerCase())}
                      className="w-full pl-8 pr-2.5 py-1.5 rounded-[5px] bg-[#0d1117] border border-[#30363d] focus:border-[#79c0ff] text-xs font-mono text-[#f0f6fc] lowercase outline-none"
                      placeholder="aegisnet.ai-admin"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-mono text-[#8b949e] mb-1">
                    access key
                  </label>
                  <div className="relative">
                    <KeyRound className="w-3.5 h-3.5 text-[#d2a8ff] absolute left-2.5 top-2.5" />
                    <input
                      type="password"
                      value={accessPin}
                      onChange={(e) => setAccessPin(e.target.value.toLowerCase())}
                      className="w-full pl-8 pr-2.5 py-1.5 rounded-[5px] bg-[#0d1117] border border-[#30363d] focus:border-[#79c0ff] text-xs font-mono text-[#f0f6fc] lowercase outline-none"
                      placeholder="admin"
                    />
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <div className="flex items-center gap-2 text-[10px] font-mono text-[#8b949e]">
                  <span className="text-[#ff7b72]">{knownAttacks} Attacks</span>
                  <span>•</span>
                  <span className="text-amber-300">
                    {openSetAnomalies} Anomalies
                  </span>
                </div>

                <MagneticButton
                  type="submit"
                  className="w-full sm:w-auto px-4 py-2 rounded-[6px] bg-[#f0f6fc] hover:bg-[#c9d1d9] text-[#0d1117] text-xs font-heading font-semibold inline-flex items-center justify-center gap-2 transition shadow-[0_0_18px_rgba(121,192,255,0.2)]"
                >
                  {bioVerified ? (
                    <>
                      <CheckCircle2 className="w-4 h-4 text-[#2ea043]" />
                      <span>Verified — Entering Console...</span>
                    </>
                  ) : (
                    <>
                      <span>
                        Authorize & Enter{' '}
                        {pendingTargetTab !== 'overview'
                          ? directModules.find((m) => m.id === pendingTargetTab)
                              ?.label || 'Operational Console'
                          : 'Operational Console'}
                      </span>
                      <ChevronRight className="w-4 h-4" />
                    </>
                  )}
                </MagneticButton>
              </div>
            </form>
          </div>
        </div>

        {/* Compact Direct Console Module Directory Down Below (Clicking Any Module Shakes Log In Portal in Red to Notify) */}
        <div className="w-full max-w-[620px] pt-1">
          <div className="flex flex-wrap items-center justify-between gap-1 mb-1.5 px-0.5">
            <span className="text-[9px] font-mono text-[#8b949e] uppercase tracking-widest">
              DIRECT CONSOLE MODULE DIRECTORY
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 w-full">
            {directModules.map((mod) => {
              const Icon = mod.icon;
              const isSelectedTarget =
                portalAlertMsg && pendingTargetTab === mod.id;
              return (
                <button
                  key={mod.id}
                  type="button"
                  onClick={() => triggerRedPortalAlert(mod.id, mod.label)}
                  title={`${mod.label} — Authenticate via Log In Portal above to open`}
                  className={`group px-2.5 py-1.5 rounded-[5px] bg-[#161b22]/80 hover:bg-[#21262d] border text-left flex items-center justify-between gap-1.5 transition ${
                    isSelectedTarget
                      ? 'border-[#f85149] bg-[#f85149]/10'
                      : 'border-[#30363d] hover:border-[#f85149]/70'
                  }`}
                >
                  <div className="flex items-center gap-1.5 min-w-0">
                    <Icon className="w-3 h-3 text-[#79c0ff] shrink-0 group-hover:scale-110 transition-transform" />
                    <span className="text-[11px] font-heading font-medium text-[#c9d1d9] group-hover:text-white truncate">
                      {mod.label}
                    </span>
                  </div>
                  <Lock className="w-2.5 h-2.5 text-[#8b949e] group-hover:text-[#f85149] shrink-0 opacity-70 group-hover:opacity-100 transition" />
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
