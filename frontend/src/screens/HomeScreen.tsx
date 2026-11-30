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
} from 'lucide-react';
import uiLogo from '../assets/ui_logo.png';
import { MagneticButton, TypewriterText } from '../components/InteractiveEffects';
import type { OverviewResponse } from '../types/aegis';

interface HomeScreenProps {
  onNavigate: (tabId: string) => void;
  onBack: () => void;
  canGoBack: boolean;
  lastConsoleTab: string;
  overview: OverviewResponse | null;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  onNavigate,
  onBack,
  canGoBack,
  lastConsoleTab,
  overview,
}) => {
  const quickModules = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'threat-intel', label: 'Threat Intel', icon: Crosshair },
    { id: 'detection', label: 'Detection Center', icon: Radar },
    { id: 'events', label: 'Event Explorer', icon: ListFilter },
    { id: 'explainability', label: 'SHAP Attribution', icon: GitBranch },
    { id: 'model-lab', label: 'Model Lab', icon: FlaskConical },
    { id: 'monitoring', label: 'System Monitoring', icon: Activity },
    { id: 'settings', label: 'Thresholds & Settings', icon: Settings },
  ];

  return (
    <div className="min-h-full w-full flex flex-col items-center justify-between px-4 py-6 relative select-none">
      {/* Top Bar: University of Ibadan Header (Left) + Back & Operational Console Buttons (Right) */}
      <div className="w-full max-w-6xl flex flex-wrap items-center justify-between gap-4">
        {/* GradeGuide University of Ibadan Crest & Department */}
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 sm:w-14 sm:h-14 flex items-center justify-center shrink-0">
            <img
              src={uiLogo}
              alt="University of Ibadan Logo"
              className="w-full h-full object-contain drop-shadow-[0_4px_6px_rgba(0,0,0,0.45)]"
            />
          </div>
          <div className="flex flex-col text-left">
            <span className="font-bold text-sm sm:text-lg tracking-wide text-[#f0f6fc] leading-tight">
              ᴜɴɪᴠᴇʀꜱɪᴛʏ ᴏꜰ ɪʙᴀᴅᴀɴ
            </span>
            <span className="text-[10px] sm:text-xs text-[#8b949e] tracking-[1.2px] font-bold">
              ɪᴄᴛ ᴄʏʙᴇʀ ꜱᴇᴄᴜʀɪᴛʏ ᴅᴇᴘᴀʀᴛᴍᴇɴᴛ
            </span>
          </div>
        </div>

        {/* Always-Visible Back Button & Right-Side Operational Console Quick Launch */}
        <div className="flex items-center gap-2.5">
          <MagneticButton
            onClick={onBack}
            className="px-3 py-1.5 rounded-[6px] bg-[#21262d] border border-[#30363d] hover:border-[#8b949e] text-xs font-mono text-[#c9d1d9] hover:text-white inline-flex items-center gap-1.5 transition"
            title={
              canGoBack
                ? 'Return to previous page'
                : 'Enter Operational Console'
            }
          >
            <ArrowLeft className="w-3.5 h-3.5 text-[#79c0ff]" />
            <span>Back</span>
          </MagneticButton>

          <MagneticButton
            onClick={() => onNavigate(lastConsoleTab || 'overview')}
            className="px-3.5 py-1.5 rounded-[6px] bg-[#f0f6fc] hover:bg-[#c9d1d9] text-[#0d1117] font-heading font-semibold text-xs inline-flex items-center gap-1.5 transition shadow-[0_0_16px_rgba(121,192,255,0.22)]"
            title="Open Operational Console"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-[#0d1117]" />
            <span>Operational Console</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </MagneticButton>
        </div>
      </div>

      {/* Center GradeGuide-Style Hero Section */}
      <div className="w-full max-w-4xl mx-auto flex flex-col items-center text-center my-6 space-y-6">
        <div className="flex flex-col items-center">
          <div
            className="inline-flex p-4 sm:p-5 rounded-[8px] border border-[#30363d] mb-5"
            style={{ background: 'rgba(22, 27, 34, 0.85)' }}
          >
            <ShieldCheck
              size={56}
              color="#f0f6fc"
              className="draw-icon"
            />
          </div>

          <h1
            className="brand-title glitch-title font-bold text-[#f0f6fc]"
            style={{
              fontSize: 'clamp(1.9rem, 5vw, 2.65rem)',
              letterSpacing: '2px',
            }}
          >
            AEGISNET.ai
          </h1>

          {/* Always fits on a single line at all times and pages */}
          <div className="w-full overflow-x-auto no-scrollbar flex justify-center mt-1.5 px-2">
            <TypewriterText
              text="Calibrated RF + Isolation Forest Open-Set Triage + TreeSHAP"
              delay={32}
              className="single-line-pipeline holographic-text font-mono font-bold uppercase tracking-wider"
            />
          </div>
        </div>

        {/* GradeGuide 2-Column Role Grid — Operational Console positioned on the Right Side */}
        <div className="role-grid">
          {/* Left Card: Detection & Evaluation Lab */}
          <div
            className="role-card"
            onClick={() => onNavigate('detection')}
          >
            <div className="flex items-center justify-between w-full">
              <Radar size={44} color="#c9d1d9" className="draw-icon" />
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono bg-[#388bfd]/15 text-[#79c0ff] border border-[#388bfd]/40">
                INGEST & XAI LAB
              </span>
            </div>
            <h3 className="text-lg font-heading font-semibold text-[#f0f6fc] m-0">
              Detection & Evaluation Portal
            </h3>
            <p className="text-xs sm:text-sm text-[#8b949e] m-0 leading-relaxed">
              Upload CICFlowMeter network CSVs, score live packet streams, and inspect local TreeSHAP decision-path waterfall attributions.
            </p>
            <MagneticButton
              onClick={() => onNavigate('detection')}
              className="mt-auto w-full py-2 px-4 rounded-[6px] bg-[#21262d] hover:bg-[#30363d] border border-[#30363d] hover:border-[#8b949e] text-xs sm:text-sm font-medium text-[#c9d1d9] inline-flex items-center justify-center gap-2 transition"
            >
              <span>Enter Detection Portal</span>
              <ChevronRight size={16} />
            </MagneticButton>
          </div>

          {/* Right Card: Operational Console (Explicitly on the Right Side of the Homepage) */}
          <div
            className="role-card border-[#79c0ff]/45"
            onClick={() => onNavigate('overview')}
          >
            <div className="flex items-center justify-between w-full">
              <ShieldCheck size={44} color="#f0f6fc" className="draw-icon" />
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono bg-[#2ea043]/15 text-[#56d364] border border-[#2ea043]/40">
                {overview
                  ? `${overview.total_events.toLocaleString()} FLOWS VERIFIED`
                  : 'SOC COMMAND READY'}
              </span>
            </div>
            <h3 className="text-lg font-heading font-semibold text-[#f0f6fc] m-0">
              Operational Console
            </h3>
            <p className="text-xs sm:text-sm text-[#8b949e] m-0 leading-relaxed">
              Full SOC command dashboard for 4-way open-set triage, threat intelligence, active firewall mitigation rules, and PSI drift monitoring.
            </p>
            <MagneticButton
              onClick={() => onNavigate('overview')}
              className="mt-auto w-full py-2 px-4 rounded-[6px] bg-[#f0f6fc] hover:bg-[#c9d1d9] text-[#0d1117] text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 transition"
            >
              <span>Enter Operational Console</span>
              <ChevronRight size={16} />
            </MagneticButton>
          </div>
        </div>

        {/* Direct Module Launcher Pills */}
        <div className="w-full max-w-[860px] pt-2">
          <div className="text-[10px] font-mono text-[#8b949e] uppercase tracking-widest mb-2.5">
            Direct Console Module Access
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2">
            {quickModules.map((mod) => {
              const Icon = mod.icon;
              return (
                <button
                  key={mod.id}
                  type="button"
                  onClick={() => onNavigate(mod.id)}
                  className="px-3 py-1.5 rounded-[6px] bg-[#161b22]/85 hover:bg-[#21262d] border border-[#30363d] hover:border-[#79c0ff]/60 text-xs font-mono text-[#c9d1d9] hover:text-white inline-flex items-center gap-1.5 transition"
                >
                  <Icon className="w-3.5 h-3.5 text-[#79c0ff]" />
                  <span>{mod.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* GradeGuide Animated Handwriting Footer */}
      <footer className="text-center py-3 w-full">
        <div className="animated-handwriting">
          Developed by David Olukayode
        </div>
      </footer>
    </div>
  );
};
