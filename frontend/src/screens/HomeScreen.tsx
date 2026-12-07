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
  AlertTriangle,
  LogOut,
} from 'lucide-react';
import { aegisApi } from '../api/client';
import { AegisLogo } from '../components/InteractiveEffects';
import type {
  OperatorRole,
  OperatorUser,
  OverviewResponse,
} from '../types/aegis';

interface HomeScreenProps {
  onNavigate: (tabId: string) => void;
  onAuthenticated: (user: OperatorUser, targetTab: string) => void;
  onSignOut: () => void;
  currentUser: OperatorUser | null;
  overview: OverviewResponse | null;
}

/**
 * Flat biometric fingerprint mark with subtle state tint (no glow, no pulsing aura).
 */
const FingerprintGlyph: React.FC<{
  scanning: boolean;
  verified: boolean;
  alertShake: boolean;
}> = ({ scanning, verified, alertShake }) => {
  const strokeColor = alertShake
    ? '#e5484d'
    : verified
    ? '#4cc38a'
    : scanning
    ? '#5e9eff'
    : '#ededed';

  return (
    <div
      className={`w-14 h-14 rounded-xl border flex items-center justify-center transition-colors duration-150 ${
        alertShake
          ? 'border-[#e5484d] bg-[#e5484d]/10'
          : verified
          ? 'border-[#4cc38a]/60 bg-[#4cc38a]/10'
          : scanning
          ? 'border-[#5e9eff]/60 bg-[#5e9eff]/10'
          : 'border-[rgba(237,237,237,0.1)] bg-[#141415] group-hover:border-[rgba(237,237,237,0.22)]'
      }`}
    >
      <svg
        viewBox="0 0 64 64"
        className="w-8 h-8"
        fill="none"
        stroke={strokeColor}
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M12 28C12 16.954 20.954 8 32 8C43.046 8 52 16.954 52 28" />
        <path d="M52 34V40C52 43.5 51.2 46.8 49.8 49.8" />
        <path d="M12 34V38C12 42.2 13 46.1 14.8 49.5" />
        <path d="M17.5 28C17.5 20 24 13.5 32 13.5C40 13.5 46.5 20 46.5 28V39C46.5 44.5 44.8 49.6 41.8 53.8" />
        <path d="M17.5 33V40C17.5 44.8 19.2 49.2 22 52.8" />
        <path d="M23 28C23 23 27 19 32 19C37 19 41 23 41 28V35" />
        <path d="M41 40V43C41 48.2 38.8 52.8 35.4 56" />
        <path d="M23 28V41C23 46.5 25.6 51.4 29.6 54.6" />
        <path d="M28.5 28.5C28.5 26.6 30.1 25 32 25C33.9 25 35.5 26.6 35.5 28.5V43C35.5 47.4 33.8 51.5 31 54.5" />
        <path d="M32 31V44" />
      </svg>
    </div>
  );
};

export const HomeScreen: React.FC<HomeScreenProps> = ({
  onNavigate,
  onAuthenticated,
  onSignOut,
  currentUser,
  overview,
}) => {
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');

  // Login form state (default admin credentials in lowercase)
  const [operatorId, setOperatorId] = useState('aegisnet.ai-admin');
  const [accessKey, setAccessKey] = useState('admin');

  // Sign up form state (new users)
  const [fullName, setFullName] = useState('');
  const [newOperatorId, setNewOperatorId] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newRole, setNewRole] = useState<OperatorRole>('SOC_ANALYST');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [verified, setVerified] = useState(false);

  // Red shake feedback when clicking Operational Console or a Direct Module before logging in
  const [portalShake, setPortalShake] = useState(false);
  const [portalAlertMsg, setPortalAlertMsg] = useState<string | null>(null);
  const [pendingTargetTab, setPendingTargetTab] = useState<string>('overview');
  const shakeTimerRef = useRef<number | null>(null);
  const operatorInputRef = useRef<HTMLInputElement | null>(null);

  const totalFlows = overview?.total_events ?? 0;
  const knownAttacks = overview?.known_attacks ?? 0;
  const openSetAnomalies = overview?.anomalous_unknown ?? 0;
  const macroF1 = ((overview?.active_model?.macro_f1 ?? 0.992) * 100).toFixed(1);

  const fireRedShake = (message: string) => {
    setPortalAlertMsg(message);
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
    }, 500);
  };

  const handleGatedModuleClick = (targetTab: string, targetLabel: string) => {
    if (currentUser) {
      onNavigate(targetTab);
      return;
    }
    setPendingTargetTab(targetTab);
    fireRedShake(
      `Sign in or create an account to open ${targetLabel}`
    );
  };

  const handleLogin = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (submitting) return;

    const cleanId = operatorId.trim().toLowerCase();
    const cleanKey = accessKey.trim().toLowerCase();

    if (!cleanId || !cleanKey) {
      fireRedShake('Enter your operator ID and access key');
      return;
    }

    setPortalAlertMsg(null);
    setSubmitting(true);
    try {
      const res = await aegisApi.authLogin(cleanId, cleanKey);
      setVerified(true);
      setTimeout(() => {
        onAuthenticated(res.user, pendingTargetTab || 'overview');
      }, 240);
    } catch (err: any) {
      fireRedShake(
        err?.message ||
          'Invalid credentials. Default admin: aegisnet.ai-admin / admin'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    const cleanId = newOperatorId.trim().toLowerCase();
    if (cleanId.length < 3) {
      fireRedShake('Operator ID must be at least 3 characters');
      return;
    }
    if (newPassword.trim().length < 4) {
      fireRedShake('Access key must be at least 4 characters');
      return;
    }
    if (newPassword !== confirmPassword) {
      fireRedShake('Access keys do not match');
      return;
    }

    setPortalAlertMsg(null);
    setSubmitting(true);
    try {
      const res = await aegisApi.authRegister({
        operator_id: cleanId,
        password: newPassword.trim(),
        full_name: fullName.trim() || cleanId,
        email: newEmail.trim().toLowerCase(),
        role: newRole,
      });
      setVerified(true);
      setTimeout(() => {
        onAuthenticated(res.user, pendingTargetTab || 'overview');
      }, 240);
    } catch (err: any) {
      fireRedShake(err?.message || 'Unable to register operator account');
    } finally {
      setSubmitting(false);
    }
  };

  const directModules = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'threat-intel', label: 'Threat intelligence', icon: Crosshair },
    { id: 'events', label: 'Event explorer', icon: ListFilter },
    { id: 'monitoring', label: 'System monitoring', icon: Activity },
    { id: 'settings', label: 'Settings', icon: Settings },
    { id: 'detection', label: 'Detection center', icon: Radar },
    { id: 'explainability', label: 'SHAP attribution', icon: GitBranch },
    { id: 'model-lab', label: 'Model lab', icon: FlaskConical },
  ];

  const targetLabel =
    pendingTargetTab !== 'overview'
      ? directModules.find((m) => m.id === pendingTargetTab)?.label ||
        'Operational console'
      : 'Operational console';

  return (
    <div className="min-h-full w-full bg-[#141415] flex flex-col justify-between px-4 sm:px-8 py-6">
      {/* Quiet Top Bar: Logo Left + Operational Console Right (No Back button, No online pill) */}
      <header className="w-full max-w-[1200px] mx-auto flex items-center justify-between gap-4">
        <AegisLogo size={28} />

        <div className="flex items-center gap-3">
          {currentUser && (
            <button
              type="button"
              onClick={onSignOut}
              className="text-xs text-[#a1a1a6] hover:text-[#ededed] transition-colors inline-flex items-center gap-1.5"
            >
              <LogOut className="w-3.5 h-3.5" strokeWidth={1.5} />
              <span>Sign out</span>
            </button>
          )}
          <button
            type="button"
            onClick={() =>
              handleGatedModuleClick('overview', 'Operational console')
            }
            className="btn-primary h-9 px-4 text-xs sm:text-sm inline-flex items-center gap-1.5"
          >
            <span>Operational console</span>
            <ChevronRight className="w-4 h-4" strokeWidth={1.5} />
          </button>
        </div>
      </header>

      {/* Main Asymmetric Split Layout (Product Context Left, Auth Portal Right) */}
      <main className="w-full max-w-[1200px] mx-auto my-8 sm:my-12 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center animate-enter">
        {/* Left Column (6 cols): Product Identity, Telemetry Summary & Compact Module Directory */}
        <div className="lg:col-span-6 space-y-8 text-left">
          <div className="space-y-4">
            <h1 className="text-3xl sm:text-5xl font-medium tracking-[-0.025em] leading-[1.08] text-[#ededed]">
              Open-set network intrusion detection and forensics
            </h1>

            {/* Single-line pipeline descriptor */}
            <div className="w-full overflow-hidden">
              <p className="single-line-pipeline font-mono text-[10px] sm:text-xs text-[#a1a1a6]">
                Calibrated RF + Isolation Forest Open-Set Triage + TreeSHAP
              </p>
            </div>

            <p className="text-sm sm:text-[15px] text-[#a1a1a6] leading-relaxed max-w-lg">
              Separate verified attack signatures from unseen zero-day anomalies
              using Platt-calibrated probabilities, Shannon entropy, and local
              additive decision-path attribution.
            </p>
          </div>

          {/* Quiet Tabular Telemetry Row */}
          <div className="grid grid-cols-3 gap-4 border-y border-[rgba(237,237,237,0.08)] py-4">
            <div>
              <div className="text-xs text-[#85858b]">Flows scored</div>
              <div className="text-xl sm:text-2xl font-medium font-mono text-[#ededed] mt-1 tabular-nums">
                {totalFlows.toLocaleString()}
              </div>
            </div>
            <div>
              <div className="text-xs text-[#85858b]">Flagged alerts</div>
              <div className="text-xl sm:text-2xl font-medium font-mono text-[#ededed] mt-1 tabular-nums">
                {(knownAttacks + openSetAnomalies).toLocaleString()}
              </div>
            </div>
            <div>
              <div className="text-xs text-[#85858b]">Closed-set F1</div>
              <div className="text-xl sm:text-2xl font-medium font-mono text-[#ededed] mt-1 tabular-nums">
                {macroF1}%
              </div>
            </div>
          </div>

          {/* Compact Direct Console Module Directory (No numbers on Home Page) */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs text-[#85858b]">
                Direct console modules
              </span>
              {!currentUser && (
                <span className="text-xs text-[#85858b]">
                  Sign in required
                </span>
              )}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {directModules.map((mod) => {
                const Icon = mod.icon;
                const isSelectedTarget =
                  !currentUser && portalAlertMsg && pendingTargetTab === mod.id;
                return (
                  <button
                    key={mod.id}
                    type="button"
                    onClick={() => handleGatedModuleClick(mod.id, mod.label)}
                    className={`h-9 px-2.5 rounded-lg bg-[#19191b] hover:bg-[#232325] border text-left flex items-center justify-between gap-2 transition-colors duration-150 ${
                      isSelectedTarget
                        ? 'border-[#e5484d]'
                        : 'border-[rgba(237,237,237,0.08)] hover:border-[rgba(237,237,237,0.16)]'
                    }`}
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      <Icon
                        className="w-3.5 h-3.5 text-[#85858b] shrink-0"
                        strokeWidth={1.5}
                      />
                      <span className="text-xs text-[#ededed] truncate">
                        {mod.label}
                      </span>
                    </span>
                    {!currentUser && (
                      <Lock
                        className="w-3 h-3 text-[#85858b] shrink-0"
                        strokeWidth={1.5}
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Column (6 cols): Operator Log In & Sign Up Portal */}
        <div className="lg:col-span-6 flex justify-center lg:justify-end">
          <div
            className={`w-full max-w-[460px] aegis-panel p-6 sm:p-8 space-y-6 transition-colors duration-150 ${
              portalShake
                ? 'portal-red-shake'
                : portalAlertMsg
                ? 'border-[#e5484d]'
                : ''
            }`}
          >
            {/* Active Session Banner OR Log In / Sign Up Switcher */}
            {currentUser ? (
              <div className="space-y-6">
                <div className="flex items-start justify-between gap-4 border-b border-[rgba(237,237,237,0.08)] pb-5">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-xs text-[#4cc38a]">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#4cc38a]" />
                      <span>Active operator session</span>
                    </div>
                    <h2 className="text-xl font-medium text-[#ededed]">
                      {currentUser.full_name || currentUser.operator_id}
                    </h2>
                    <p className="text-xs font-mono text-[#85858b]">
                      {currentUser.operator_id}
                      {currentUser.email ? ` · ${currentUser.email}` : ''}
                    </p>
                  </div>
                  <ShieldCheck
                    className="w-6 h-6 text-[#4cc38a] shrink-0"
                    strokeWidth={1.5}
                  />
                </div>

                <div className="space-y-3">
                  <button
                    type="button"
                    onClick={() => onNavigate(pendingTargetTab || 'overview')}
                    className="btn-primary w-full h-11 px-4 text-sm inline-flex items-center justify-center gap-2"
                  >
                    <span>Continue to {targetLabel}</span>
                    <ChevronRight className="w-4 h-4" strokeWidth={1.5} />
                  </button>

                  <button
                    type="button"
                    onClick={onSignOut}
                    className="btn-secondary w-full h-10 px-4 text-xs inline-flex items-center justify-center gap-2 text-[#a1a1a6] hover:text-[#ededed]"
                  >
                    <LogOut className="w-4 h-4" strokeWidth={1.5} />
                    <span>Sign out and switch account</span>
                  </button>
                </div>
              </div>
            ) : (
              <>
                {/* Portal Header + Segmented Mode Switcher */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <h2 className="text-lg font-medium text-[#ededed]">
                        {authMode === 'login'
                          ? 'Operator access'
                          : 'Create operator account'}
                      </h2>
                      <p className="text-xs text-[#85858b] mt-0.5">
                        {authMode === 'login'
                          ? 'Sign in with your operator ID or biometric tap'
                          : 'Register a new analyst account in SQLite'}
                      </p>
                    </div>
                  </div>

                  {/* Nested radius: 16px panel -> 8px inner switcher -> 6px active pill */}
                  <div className="grid grid-cols-2 p-1 rounded-lg bg-[#141415] border border-[rgba(237,237,237,0.08)]">
                    <button
                      type="button"
                      onClick={() => {
                        setAuthMode('login');
                        setPortalAlertMsg(null);
                      }}
                      className={`h-8 rounded-[6px] text-xs font-medium transition-colors duration-150 ${
                        authMode === 'login'
                          ? 'bg-[#232325] text-[#ededed] border border-[rgba(237,237,237,0.1)]'
                          : 'text-[#85858b] hover:text-[#ededed]'
                      }`}
                    >
                      Log in
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setAuthMode('signup');
                        setPortalAlertMsg(null);
                      }}
                      className={`h-8 rounded-[6px] text-xs font-medium transition-colors duration-150 ${
                        authMode === 'signup'
                          ? 'bg-[#232325] text-[#ededed] border border-[rgba(237,237,237,0.1)]'
                          : 'text-[#85858b] hover:text-[#ededed]'
                      }`}
                    >
                      Sign up
                    </button>
                  </div>
                </div>

                {/* Error / Gated Access Notice */}
                {portalAlertMsg && (
                  <div className="px-3 py-2.5 rounded-lg bg-[#e5484d]/10 border border-[#e5484d]/35 flex items-center gap-2.5 text-xs text-[#ededed]">
                    <AlertTriangle
                      className="w-4 h-4 text-[#e5484d] shrink-0"
                      strokeWidth={1.5}
                    />
                    <span>{portalAlertMsg}</span>
                  </div>
                )}

                {authMode === 'login' ? (
                  <form onSubmit={handleLogin} className="space-y-4">
                    {/* Biometric Fingerprint Quick-Auth Row */}
                    <button
                      type="button"
                      onClick={() => handleLogin()}
                      className="group w-full p-3 rounded-xl bg-[#141415] hover:bg-[#232325]/60 border border-[rgba(237,237,237,0.08)] flex items-center gap-3.5 text-left transition-colors duration-150"
                    >
                      <FingerprintGlyph
                        scanning={submitting}
                        verified={verified}
                        alertShake={portalShake}
                      />
                      <div className="min-w-0 flex-1">
                        <div className="text-sm font-medium text-[#ededed]">
                          {verified
                            ? 'Identity verified'
                            : submitting
                            ? 'Verifying credentials'
                            : 'Biometric quick verify'}
                        </div>
                        <div className="text-xs text-[#85858b] mt-0.5">
                          Tap fingerprint to authenticate current operator ID
                        </div>
                      </div>
                      <ChevronRight
                        className="w-4 h-4 text-[#85858b] shrink-0"
                        strokeWidth={1.5}
                      />
                    </button>

                    <div className="space-y-3">
                      <div className="space-y-1.5">
                        <label className="block text-xs text-[#a1a1a6]">
                          Operator ID
                        </label>
                        <input
                          ref={operatorInputRef}
                          type="text"
                          value={operatorId}
                          onChange={(e) =>
                            setOperatorId(e.target.value.toLowerCase())
                          }
                          className="aegis-input w-full h-10 px-3 text-sm font-mono lowercase"
                          placeholder="aegisnet.ai-admin"
                          autoComplete="username"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="block text-xs text-[#a1a1a6]">
                          Access key
                        </label>
                        <input
                          type="password"
                          value={accessKey}
                          onChange={(e) =>
                            setAccessKey(e.target.value.toLowerCase())
                          }
                          className="aegis-input w-full h-10 px-3 text-sm font-mono lowercase"
                          placeholder="admin"
                          autoComplete="current-password"
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={submitting}
                      className="btn-primary w-full h-11 px-4 text-sm inline-flex items-center justify-center gap-2 disabled:opacity-50"
                    >
                      {verified ? (
                        <>
                          <CheckCircle2 className="w-4 h-4" strokeWidth={1.5} />
                          <span>Entering console</span>
                        </>
                      ) : (
                        <>
                          <span>Authorize and enter {targetLabel}</span>
                          <ChevronRight className="w-4 h-4" strokeWidth={1.5} />
                        </>
                      )}
                    </button>

                    <p className="text-xs text-[#85858b] text-center">
                      New to AegisNet?{' '}
                      <button
                        type="button"
                        onClick={() => {
                          setAuthMode('signup');
                          setPortalAlertMsg(null);
                        }}
                        className="text-[#ededed] hover:underline"
                      >
                        Create an operator account
                      </button>
                    </p>
                  </form>
                ) : (
                  <form onSubmit={handleSignup} className="space-y-3.5">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="space-y-1.5">
                        <label className="block text-xs text-[#a1a1a6]">
                          Full name
                        </label>
                        <input
                          type="text"
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          className="aegis-input w-full h-10 px-3 text-sm"
                          placeholder="David Olukayode"
                          required
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="block text-xs text-[#a1a1a6]">
                          Operator ID
                        </label>
                        <input
                          ref={operatorInputRef}
                          type="text"
                          value={newOperatorId}
                          onChange={(e) =>
                            setNewOperatorId(
                              e.target.value.toLowerCase().replace(/\s+/g, '-')
                            )
                          }
                          className="aegis-input w-full h-10 px-3 text-sm font-mono lowercase"
                          placeholder="analyst-01"
                          required
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="space-y-1.5">
                        <label className="block text-xs text-[#a1a1a6]">
                          Email address
                        </label>
                        <input
                          type="email"
                          value={newEmail}
                          onChange={(e) => setNewEmail(e.target.value)}
                          className="aegis-input w-full h-10 px-3 text-sm"
                          placeholder="analyst@org.edu"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="block text-xs text-[#a1a1a6]">
                          Role
                        </label>
                        <select
                          value={newRole}
                          onChange={(e) =>
                            setNewRole(e.target.value as OperatorRole)
                          }
                          className="aegis-input w-full h-10 px-3 text-sm"
                        >
                          <option value="SOC_ANALYST">SOC Analyst</option>
                          <option value="THREAT_HUNTER">Threat Hunter</option>
                          <option value="SECURITY_ENGINEER">
                            Security Engineer
                          </option>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="space-y-1.5">
                        <label className="block text-xs text-[#a1a1a6]">
                          Access key
                        </label>
                        <input
                          type="password"
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          className="aegis-input w-full h-10 px-3 text-sm font-mono"
                          placeholder="Min 4 characters"
                          autoComplete="new-password"
                          required
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="block text-xs text-[#a1a1a6]">
                          Confirm key
                        </label>
                        <input
                          type="password"
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          className="aegis-input w-full h-10 px-3 text-sm font-mono"
                          placeholder="Repeat key"
                          autoComplete="new-password"
                          required
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={submitting}
                      className="btn-primary w-full h-11 px-4 text-sm inline-flex items-center justify-center gap-2 disabled:opacity-50 mt-1"
                    >
                      {verified ? (
                        <>
                          <CheckCircle2 className="w-4 h-4" strokeWidth={1.5} />
                          <span>Account created — entering console</span>
                        </>
                      ) : (
                        <>
                          <span>
                            {submitting
                              ? 'Creating account...'
                              : 'Create account and enter console'}
                          </span>
                          <ChevronRight className="w-4 h-4" strokeWidth={1.5} />
                        </>
                      )}
                    </button>

                    <p className="text-xs text-[#85858b] text-center">
                      Already registered?{' '}
                      <button
                        type="button"
                        onClick={() => {
                          setAuthMode('login');
                          setPortalAlertMsg(null);
                        }}
                        className="text-[#ededed] hover:underline"
                      >
                        Log in
                      </button>
                    </p>
                  </form>
                )}
              </>
            )}
          </div>
        </div>
      </main>

      {/* Quiet Footer */}
      <footer className="w-full max-w-[1200px] mx-auto flex flex-wrap items-center justify-between gap-2 text-xs text-[#85858b]">
        <span>Developed by David Olukayode</span>
        <span className="font-mono">CIC-IDS2017 · 24 flow features · TreeSHAP</span>
      </footer>
    </div>
  );
};
