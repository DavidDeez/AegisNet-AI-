import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Home,
  LayoutDashboard,
  Crosshair,
  Radar,
  ListFilter,
  GitBranch,
  FlaskConical,
  Activity,
  Settings,
  RefreshCw,
  Search,
  Radio,
  Download,
  PanelLeftClose,
  PanelLeftOpen,
  ArrowLeft,
  BookOpen,
  LogOut,
  X,
} from 'lucide-react';
import { aegisApi } from './api/client';
import type {
  OperatorUser,
  OverviewResponse,
  ThreatIntelResponse,
} from './types/aegis';
import { HomeScreen } from './screens/HomeScreen';
import { OverviewScreen } from './screens/OverviewScreen';
import { ThreatIntelScreen } from './screens/ThreatIntelScreen';
import { DetectionCenterScreen } from './screens/DetectionCenterScreen';
import { EventExplorerScreen } from './screens/EventExplorerScreen';
import { ExplainabilityScreen } from './screens/ExplainabilityScreen';
import { ModelLabScreen } from './screens/ModelLabScreen';
import { MonitoringScreen } from './screens/MonitoringScreen';
import { SettingsScreen } from './screens/SettingsScreen';
import { HowToUseScreen } from './screens/HowToUseScreen';
import { TriageBadge } from './components/Badge';
import { AegisLogo } from './components/InteractiveEffects';

const OPERATIONAL_NAV_ITEMS = [
  { id: 'overview', key: '1', label: 'Overview', icon: LayoutDashboard },
  { id: 'threat-intel', key: '2', label: 'Threat intelligence', icon: Crosshair },
  { id: 'events', key: '3', label: 'Event explorer', icon: ListFilter },
  { id: 'monitoring', key: '4', label: 'System monitoring', icon: Activity },
  { id: 'settings', key: '5', label: 'Settings', icon: Settings },
];

const DETECTION_NAV_ITEMS = [
  { id: 'detection', key: '6', label: 'Detection center', icon: Radar },
  { id: 'explainability', key: '7', label: 'SHAP attribution', icon: GitBranch },
  { id: 'model-lab', key: '8', label: 'Model lab', icon: FlaskConical },
];

const GUIDE_NAV_ITEMS = [
  { id: 'how-to-use', key: '9', label: 'How to use', icon: BookOpen },
];

const NAV_ITEMS = [
  { id: 'home', key: '0', label: 'Home', icon: Home },
  ...OPERATIONAL_NAV_ITEMS,
  ...DETECTION_NAV_ITEMS,
  ...GUIDE_NAV_ITEMS,
];

const VALID_TABS = new Set(NAV_ITEMS.map((item) => item.id));
const STORAGE_KEY_TAB = 'aegisnet_active_tab_v1';
const STORAGE_KEY_HISTORY = 'aegisnet_nav_history_v1';
const STORAGE_KEY_LAST_CONSOLE = 'aegisnet_last_console_tab_v1';
const STORAGE_KEY_SIDEBAR = 'aegisnet_sidebar_collapsed_v1';
const STORAGE_KEY_USER = 'aegisnet_auth_user_v1';

export const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<OperatorUser | null>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_USER);
      if (raw) return JSON.parse(raw) as OperatorUser;
    } catch {
      // ignore
    }
    return null;
  });

  // Restore exact last visited page across reloads
  const [activeTab, setActiveTabState] = useState<string>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_TAB);
      if (saved && VALID_TABS.has(saved)) {
        return saved;
      }
    } catch {
      // ignore
    }
    return 'home';
  });

  const [navHistory, setNavHistory] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_HISTORY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          return parsed.filter((t) => typeof t === 'string' && VALID_TABS.has(t));
        }
      }
    } catch {
      // ignore
    }
    return [];
  });

  const [lastConsoleTab, setLastConsoleTab] = useState<string>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_LAST_CONSOLE);
      if (saved && VALID_TABS.has(saved) && saved !== 'home') {
        return saved;
      }
    } catch {
      // ignore
    }
    return 'overview';
  });

  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(() => {
    try {
      return localStorage.getItem(STORAGE_KEY_SIDEBAR) === 'true';
    } catch {
      return false;
    }
  });

  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_TAB, activeTab);
      if (activeTab !== 'home') {
        setLastConsoleTab(activeTab);
        localStorage.setItem(STORAGE_KEY_LAST_CONSOLE, activeTab);
      }
    } catch {
      // ignore
    }
  }, [activeTab]);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY_HISTORY,
        JSON.stringify(navHistory.slice(-25))
      );
    } catch {
      // ignore
    }
  }, [navHistory]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_SIDEBAR, String(sidebarCollapsed));
    } catch {
      // ignore
    }
  }, [sidebarCollapsed]);

  const navigateTo = useCallback(
    (nextTab: string) => {
      setMobileMenuOpen(false);
      if (!VALID_TABS.has(nextTab) || nextTab === activeTab) return;
      setNavHistory((prev) => [...prev.slice(-24), activeTab]);
      setActiveTabState(nextTab);
    },
    [activeTab]
  );

  const handleAuthenticated = useCallback(
    (user: OperatorUser, targetTab: string) => {
      setCurrentUser(user);
      try {
        localStorage.setItem(STORAGE_KEY_USER, JSON.stringify(user));
      } catch {
        // ignore
      }
      navigateTo(VALID_TABS.has(targetTab) && targetTab !== 'home' ? targetTab : 'overview');
    },
    [navigateTo]
  );

  const handleSignOut = useCallback(() => {
    setCurrentUser(null);
    setMobileMenuOpen(false);
    try {
      localStorage.removeItem(STORAGE_KEY_USER);
    } catch {
      // ignore
    }
    setActiveTabState('home');
  }, []);

  const toggleSidebar = useCallback(() => {
    if (typeof window !== 'undefined' && window.innerWidth < 768) {
      setMobileMenuOpen((prev) => !prev);
    } else {
      setSidebarCollapsed((prev) => !prev);
    }
  }, []);

  const handleBack = useCallback(() => {
    if (navHistory.length > 0) {
      const prevTab = navHistory[navHistory.length - 1];
      setNavHistory((prev) => prev.slice(0, -1));
      setActiveTabState(prevTab);
    } else if (activeTab !== 'home') {
      setActiveTabState('home');
    } else {
      setActiveTabState(lastConsoleTab || 'overview');
    }
  }, [navHistory, activeTab, lastConsoleTab]);

  const [overview, setOverview] = useState<OverviewResponse | null>(null);
  const [threatIntel, setThreatIntel] = useState<ThreatIntelResponse | null>(
    null
  );
  const [selectedEventUid, setSelectedEventUid] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [backendError, setBackendError] = useState<string | null>(null);

  // Live Benchmark Replay Stream state
  const [liveReplayActive, setLiveReplayActive] = useState<boolean>(false);
  const [replaySeed, setReplaySeed] = useState<number>(301);
  const [streamToast, setStreamToast] = useState<string | null>(null);
  const replaySeedRef = useRef<number>(301);
  replaySeedRef.current = replaySeed;

  // Command Palette (Ctrl+K) state
  const [cmdOpen, setCmdOpen] = useState<boolean>(false);
  const [cmdQuery, setCmdQuery] = useState<string>('');

  // Live UTC Clock for bottom console status bar
  const [utcClock, setUtcClock] = useState<string>(() =>
    new Date().toISOString().replace('T', ' ').slice(0, 19) + ' UTC'
  );

  useEffect(() => {
    const t = setInterval(() => {
      setUtcClock(
        new Date().toISOString().replace('T', ' ').slice(0, 19) + ' UTC'
      );
    }, 1000);
    return () => clearInterval(t);
  }, []);

  const refreshCoreData = useCallback(async () => {
    setLoading(true);
    setBackendError(null);
    try {
      const [ov, ti] = await Promise.all([
        aegisApi.getOverview(),
        aegisApi.getThreatIntel(),
      ]);
      setOverview(ov);
      setThreatIntel(ti);
      if (!selectedEventUid && ov.recent_events.length > 0) {
        setSelectedEventUid(ov.recent_events[0].event_uid);
      }
    } catch (err: any) {
      setBackendError(
        err.message || 'Unable to reach AegisNet FastAPI backend.'
      );
    } finally {
      setLoading(false);
    }
  }, [selectedEventUid]);

  useEffect(() => {
    refreshCoreData();
  }, []);

  // Keyboard shortcuts: Ctrl+K, Ctrl+B, [, 0-9
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCmdOpen((prev) => !prev);
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'b') {
        e.preventDefault();
        setSidebarCollapsed((prev) => !prev);
        return;
      }
      if (e.key === 'Escape') {
        setCmdOpen(false);
        return;
      }
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || cmdOpen) {
        return;
      }
      if (e.key === '[') {
        setSidebarCollapsed((prev) => !prev);
        return;
      }
      if (activeTab === 'home') return;
      const found = NAV_ITEMS.find((n) => n.key === e.key);
      if (found && !e.ctrlKey && !e.metaKey && !e.altKey) {
        navigateTo(found.id);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [cmdOpen, navigateTo, activeTab]);

  // Live Benchmark Replay Stream loop
  useEffect(() => {
    if (!liveReplayActive) return;
    let cancelled = false;

    const runMicroBatch = async () => {
      try {
        const nextSeed = replaySeedRef.current + 13;
        setReplaySeed(nextSeed);
        const res = await aegisApi.analyzeBenchmarkSlice(10, true, nextSeed);
        if (!cancelled) {
          const attacks = res.triage_summary['KNOWN_ATTACK'] || 0;
          const anomalies = res.triage_summary['ANOMALOUS_UNKNOWN'] || 0;
          setStreamToast(
            `Batch ${res.batch_id}: scored 10 flows (${attacks} known attacks, ${anomalies} open-set anomalies)`
          );
          await refreshCoreData();
        }
      } catch {
        // ignore transient error
      }
    };

    runMicroBatch();
    const timer = setInterval(runMicroBatch, 7500);
    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, [liveReplayActive, refreshCoreData]);

  const handleInspectEvent = (eventUid: string) => {
    setSelectedEventUid(eventUid);
    navigateTo('events');
    setCmdOpen(false);
  };

  const handleOpenExplainability = (eventUid: string) => {
    setSelectedEventUid(eventUid);
    navigateTo('explainability');
    setCmdOpen(false);
  };

  const handleQuickBenchmark = async () => {
    setCmdOpen(false);
    setLoading(true);
    try {
      const nextSeed = replaySeed + 17;
      setReplaySeed(nextSeed);
      const res = await aegisApi.analyzeBenchmarkSlice(40, true, nextSeed);
      const attacks = res.triage_summary['KNOWN_ATTACK'] || 0;
      const anomalies = res.triage_summary['ANOMALOUS_UNKNOWN'] || 0;
      setStreamToast(
        `Batch ${res.batch_id}: scored 40 CIC-IDS2017 flows in ${res.latency_ms} ms (${attacks} known attacks, ${anomalies} open-set anomalies)`
      );
      await refreshCoreData();
    } finally {
      setLoading(false);
    }
  };

  const recentMatches = (overview?.recent_events || []).filter((ev) => {
    if (!cmdQuery.trim()) return true;
    const q = cmdQuery.toLowerCase();
    return (
      ev.event_uid.toLowerCase().includes(q) ||
      ev.src_ip.toLowerCase().includes(q) ||
      ev.dst_ip.toLowerCase().includes(q) ||
      ev.predicted_label.toLowerCase().includes(q) ||
      ev.triage_category.toLowerCase().includes(q)
    );
  });

  const isCompactSidebar = sidebarCollapsed && !mobileMenuOpen;

  const renderSidebarRow = (
    item: { id: string; key: string; label: string; icon: React.ComponentType<any> },
    showKeycap = true
  ) => {
    const Icon = item.icon;
    const isActive = activeTab === item.id;
    const hasBadge =
      item.id === 'events' && overview && overview.pending_triage > 0;

    return (
      <button
        key={item.id}
        type="button"
        onClick={() => navigateTo(item.id)}
        title={showKeycap ? `${item.label} (${item.key})` : item.label}
        className={`w-full h-9 relative flex items-center ${
          isCompactSidebar ? 'justify-center px-0' : 'justify-between px-3'
        } rounded-lg text-[13px] transition-colors duration-150 ${
          isActive
            ? 'bg-[#232325] text-[#ededed] font-medium border border-[rgba(237,237,237,0.1)] shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]'
            : 'text-[#a1a1a6] hover:text-[#ededed] hover:bg-[#19191b] border border-transparent'
        }`}
      >
        <span className="flex items-center gap-2.5 min-w-0">
          <Icon
            className={`w-4 h-4 shrink-0 ${
              isActive ? 'text-[#ededed]' : 'text-[#85858b]'
            }`}
            strokeWidth={1.5}
          />
          {!isCompactSidebar && <span className="truncate">{item.label}</span>}
        </span>

        {!isCompactSidebar ? (
          <span className="flex items-center gap-2 shrink-0">
            {hasBadge && (
              <span className="text-xs font-mono text-[#e5a03c] tabular-nums">
                {overview?.pending_triage}
              </span>
            )}
            {showKeycap && <span className="keycap">{item.key}</span>}
          </span>
        ) : (
          hasBadge && (
            <span className="absolute top-1.5 right-2 w-1.5 h-1.5 rounded-full bg-[#e5a03c]" />
          )
        )}
      </button>
    );
  };

  return (
    <div className="h-[100dvh] w-screen overflow-hidden bg-[#141415] text-[#ededed] flex flex-col relative">
      {activeTab === 'home' ? (
        <div className="flex-1 overflow-y-auto">
          <HomeScreen
            onNavigate={navigateTo}
            onAuthenticated={handleAuthenticated}
            onSignOut={handleSignOut}
            currentUser={currentUser}
            overview={overview}
          />
        </div>
      ) : (
        <div className="flex-1 flex min-h-0 overflow-hidden">
          {/* Mobile Drawer Backdrop */}
          {mobileMenuOpen && (
            <div
              className="fixed inset-0 bg-black/70 z-30 md:hidden"
              onClick={() => setMobileMenuOpen(false)}
            />
          )}

          {/* Left Navigation Sidebar (#0f0f10 deepest surface, 256px desktop, 64px collapsed) */}
          <aside
            className={`fixed inset-y-0 left-0 z-40 w-64 transform transition-[transform,width] duration-200 ease-out md:static md:translate-x-0 ${
              mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
            } ${
              sidebarCollapsed ? 'md:w-16' : 'md:w-64'
            } h-full bg-[#0f0f10] border-r border-[rgba(237,237,237,0.08)] flex flex-col shrink-0 select-none overflow-hidden`}
          >
            {/* Brand Header (56px height) */}
            <div
              className={`h-14 px-4 border-b border-[rgba(237,237,237,0.08)] flex items-center ${
                isCompactSidebar ? 'justify-center px-0' : 'justify-between'
              } shrink-0`}
            >
              <button
                type="button"
                onClick={() => navigateTo('home')}
                className="text-left focus:outline-none"
                title="Return to Home"
              >
                <AegisLogo collapsed={isCompactSidebar} size={26} />
              </button>

              {mobileMenuOpen && (
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  className="md:hidden p-1.5 rounded-lg text-[#85858b] hover:text-[#ededed] hover:bg-[#19191b]"
                >
                  <X className="w-4 h-4" strokeWidth={1.5} />
                </button>
              )}
            </div>

            {/* Sidebar Navigation (4px scale: 36px rows, 4px gaps, 24px above / 8px below section labels) */}
            <nav className="flex-1 overflow-y-auto px-3 py-4">
              {/* Home link (no number on Home) */}
              <div className="space-y-1">
                {renderSidebarRow(
                  { id: 'home', key: '', label: 'Home', icon: Home },
                  false
                )}
              </div>

              {/* Section 1: Operational */}
              <div className="pt-6">
                {!isCompactSidebar ? (
                  <div className="px-3 pb-2 text-xs text-[#85858b]">
                    Operational
                  </div>
                ) : (
                  <div className="border-t border-[rgba(237,237,237,0.08)] my-3" />
                )}
                <div className="space-y-1">
                  {OPERATIONAL_NAV_ITEMS.map((item) => renderSidebarRow(item))}
                </div>
              </div>

              {/* Section 2: Detection */}
              <div className="pt-6">
                {!isCompactSidebar ? (
                  <div className="px-3 pb-2 text-xs text-[#85858b]">
                    Detection
                  </div>
                ) : (
                  <div className="border-t border-[rgba(237,237,237,0.08)] my-3" />
                )}
                <div className="space-y-1">
                  {DETECTION_NAV_ITEMS.map((item) => renderSidebarRow(item))}
                </div>
              </div>

              {/* Section 3: How to use */}
              <div className="pt-6">
                {!isCompactSidebar ? (
                  <div className="px-3 pb-2 text-xs text-[#85858b]">
                    Guide
                  </div>
                ) : (
                  <div className="border-t border-[rgba(237,237,237,0.08)] my-3" />
                )}
                <div className="space-y-1">
                  {GUIDE_NAV_ITEMS.map((item) => renderSidebarRow(item))}
                </div>
              </div>
            </nav>

            {/* Quiet Operator Session Footer (only when logged in, no pipeline clutter) */}
            {currentUser && !isCompactSidebar && (
              <div className="px-4 py-3 border-t border-[rgba(237,237,237,0.08)] flex items-center justify-between gap-2 shrink-0">
                <div className="min-w-0">
                  <div className="text-xs font-medium text-[#ededed] truncate">
                    {currentUser.full_name || currentUser.operator_id}
                  </div>
                  <div className="text-[11px] font-mono text-[#85858b] truncate">
                    {currentUser.operator_id}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="p-1.5 rounded-lg text-[#85858b] hover:text-[#ededed] hover:bg-[#19191b] transition-colors shrink-0"
                  title="Sign out"
                >
                  <LogOut className="w-4 h-4" strokeWidth={1.5} />
                </button>
              </div>
            )}
          </aside>

          {/* Right Column: Top Header + Scrollable Content */}
          <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
            {/* Top Bar (56px desktop, clean 2-row mobile) */}
            <header className="bg-[#0f0f10] border-b border-[rgba(237,237,237,0.08)] px-3 py-2 md:py-0 md:h-14 sm:px-6 flex flex-col justify-center gap-1.5 md:flex-row md:items-center md:justify-between shrink-0 z-20">
              <div className="flex items-center justify-between gap-2 w-full md:w-auto min-w-0 flex-1">
                <div className="flex items-center gap-2 min-w-0 flex-1">
                  {/* Single Sidebar Toggle */}
                  <button
                    type="button"
                    onClick={toggleSidebar}
                    className="h-8 w-8 rounded-lg bg-[#19191b] hover:bg-[#232325] border border-[rgba(237,237,237,0.08)] text-[#a1a1a6] hover:text-[#ededed] inline-flex items-center justify-center transition-colors shrink-0"
                    title={
                      sidebarCollapsed ? 'Expand sidebar ([)' : 'Collapse sidebar ([)'
                    }
                  >
                    {sidebarCollapsed && !mobileMenuOpen ? (
                      <PanelLeftOpen className="w-4 h-4" strokeWidth={1.5} />
                    ) : (
                      <PanelLeftClose className="w-4 h-4" strokeWidth={1.5} />
                    )}
                  </button>

                  {/* Permanent Back Button */}
                  <button
                    type="button"
                    onClick={handleBack}
                    className="btn-secondary h-8 px-2.5 text-xs inline-flex items-center gap-1.5 shrink-0"
                    title="Go back"
                  >
                    <ArrowLeft className="w-3.5 h-3.5 text-[#a1a1a6]" strokeWidth={1.5} />
                    <span>Back</span>
                  </button>

                  <div className="flex items-center gap-2.5 min-w-0 overflow-hidden pl-1">
                    <h1 className="text-sm font-medium text-[#ededed] whitespace-nowrap truncate">
                      {NAV_ITEMS.find((n) => n.id === activeTab)?.label}
                    </h1>
                    <span className="hidden md:inline-block single-line-pipeline text-xs font-mono text-[#85858b] whitespace-nowrap overflow-hidden text-ellipsis">
                      · Calibrated RF + Isolation Forest Open-Set Triage + TreeSHAP
                    </span>
                  </div>
                </div>

                {/* Right Toolbar Actions */}
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setCmdOpen(true)}
                    className="btn-secondary h-8 px-2.5 text-xs inline-flex items-center gap-2"
                    title="Search (Ctrl+K)"
                  >
                    <Search className="w-3.5 h-3.5 text-[#85858b]" strokeWidth={1.5} />
                    <span className="hidden lg:inline text-[#a1a1a6]">Search</span>
                    <span className="hidden sm:inline-flex keycap">⌘K</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setLiveReplayActive((prev) => !prev)}
                    className={`h-8 px-2.5 rounded-lg text-xs font-medium border inline-flex items-center gap-1.5 transition-colors duration-150 ${
                      liveReplayActive
                        ? 'bg-[#4cc38a]/12 text-[#4cc38a] border-[#4cc38a]/40'
                        : 'btn-secondary text-[#a1a1a6] hover:text-[#ededed]'
                    }`}
                    title="Toggle live benchmark replay stream"
                  >
                    {liveReplayActive ? (
                      <span className="w-1.5 h-1.5 rounded-full bg-[#4cc38a]" />
                    ) : (
                      <Radio className="w-3.5 h-3.5 text-[#85858b]" strokeWidth={1.5} />
                    )}
                    <span className="hidden sm:inline">
                      {liveReplayActive ? 'Streaming' : 'Replay stream'}
                    </span>
                  </button>

                  <a
                    href={aegisApi.getExportCsvUrl()}
                    download="aegisnet_forensic_events.csv"
                    className="btn-secondary h-8 px-2.5 text-xs hidden xl:inline-flex items-center gap-1.5 text-[#a1a1a6] hover:text-[#ededed]"
                  >
                    <Download className="w-3.5 h-3.5 text-[#85858b]" strokeWidth={1.5} />
                    <span>Export CSV</span>
                  </a>

                  <button
                    type="button"
                    onClick={refreshCoreData}
                    className="btn-secondary h-8 px-2.5 text-xs inline-flex items-center gap-1.5 text-[#a1a1a6] hover:text-[#ededed]"
                    title="Sync telemetry"
                  >
                    <RefreshCw
                      className={`w-3.5 h-3.5 text-[#85858b] ${
                        loading ? 'animate-spin text-[#ededed]' : ''
                      }`}
                      strokeWidth={1.5}
                    />
                    <span className="hidden md:inline">Sync</span>
                  </button>
                </div>
              </div>

              {/* Mobile Dedicated Single-Line Pipeline Row */}
              <div className="md:hidden w-full overflow-hidden border-t border-[rgba(237,237,237,0.06)] pt-1">
                <span className="single-line-pipeline text-[9px] font-mono text-[#85858b] whitespace-nowrap">
                  Calibrated RF + Isolation Forest Open-Set Triage + TreeSHAP
                </span>
              </div>
            </header>

            {/* Stream Toast Banner */}
            {streamToast && (
              <div className="mx-4 sm:mx-6 mt-4 px-4 py-2.5 rounded-lg bg-[#19191b] border border-[rgba(237,237,237,0.1)] flex items-center justify-between gap-3 text-xs text-[#ededed] shrink-0">
                <span className="flex items-center gap-2 min-w-0">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#4cc38a] shrink-0" />
                  <span className="truncate font-mono">{streamToast}</span>
                </span>
                <button
                  type="button"
                  onClick={() => setStreamToast(null)}
                  className="text-[#85858b] hover:text-[#ededed] shrink-0"
                >
                  <X className="w-3.5 h-3.5" strokeWidth={1.5} />
                </button>
              </div>
            )}

            {/* Main Content Area (24px–32px edge padding, fluid capped at 1440px) */}
            <main className="p-4 sm:p-6 lg:p-8 flex-1 overflow-y-auto min-h-0">
              {backendError && (
                <div className="max-w-[1440px] mx-auto mb-6 bg-[#e5484d]/10 border border-[#e5484d]/35 rounded-xl p-4 text-xs text-[#ededed]">
                  Backend unreachable: {backendError}
                </div>
              )}

              <div className="max-w-[1440px] mx-auto">
                {activeTab === 'overview' && (
                  <OverviewScreen
                    data={overview}
                    loading={loading}
                    onInspectEvent={handleInspectEvent}
                    onNavigate={navigateTo}
                  />
                )}

                {activeTab === 'threat-intel' && (
                  <ThreatIntelScreen
                    data={threatIntel}
                    loading={loading}
                    onInspectEvent={handleInspectEvent}
                  />
                )}

                {activeTab === 'detection' && (
                  <DetectionCenterScreen
                    onBatchAnalyzed={refreshCoreData}
                    onInspectEvent={handleInspectEvent}
                  />
                )}

                {activeTab === 'events' && (
                  <EventExplorerScreen
                    selectedEventUid={selectedEventUid}
                    onSelectEventUid={setSelectedEventUid}
                    onOpenExplainability={handleOpenExplainability}
                    onEventUpdated={refreshCoreData}
                  />
                )}

                {activeTab === 'explainability' && (
                  <ExplainabilityScreen
                    selectedEventUid={selectedEventUid}
                    recentEvents={overview?.recent_events || []}
                    onSelectEventUid={setSelectedEventUid}
                  />
                )}

                {activeTab === 'model-lab' && (
                  <ModelLabScreen onModelTrained={refreshCoreData} />
                )}

                {activeTab === 'monitoring' && <MonitoringScreen />}

                {activeTab === 'settings' && (
                  <SettingsScreen onSettingsChanged={refreshCoreData} />
                )}

                {activeTab === 'how-to-use' && (
                  <HowToUseScreen onNavigate={navigateTo} />
                )}
              </div>
            </main>
          </div>
        </div>
      )}

      {/* Mobile Bottom Quick-Navigation Dock (< 768px) */}
      {activeTab !== 'home' && (
        <nav className="md:hidden bg-[#0f0f10] border-t border-[rgba(237,237,237,0.08)] px-2 py-1.5 grid grid-cols-6 gap-1 shrink-0 z-20 select-none">
          {[
            { id: 'home', label: 'Home', icon: Home },
            { id: 'detection', label: 'Detect', icon: Radar },
            { id: 'overview', label: 'Overview', icon: LayoutDashboard },
            { id: 'events', label: 'Events', icon: ListFilter },
            { id: 'explainability', label: 'SHAP', icon: GitBranch },
            { id: '__menu__', label: 'Menu', icon: PanelLeftOpen },
          ].map((m) => {
            const Icon = m.icon;
            const isActive = activeTab === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() =>
                  m.id === '__menu__'
                    ? setMobileMenuOpen((prev) => !prev)
                    : navigateTo(m.id)
                }
                className={`py-1.5 px-1 rounded-lg flex flex-col items-center justify-center gap-1 text-[11px] transition-colors ${
                  isActive
                    ? 'bg-[#232325] text-[#ededed] font-medium'
                    : 'text-[#85858b] hover:text-[#ededed]'
                }`}
              >
                <Icon className="w-4 h-4" strokeWidth={1.5} />
                <span className="truncate max-w-full leading-none">
                  {m.label}
                </span>
              </button>
            );
          })}
        </nav>
      )}

      {/* Bottom Status Bar (Console Screens Only) */}
      {activeTab !== 'home' && (
        <footer className="h-7 bg-[#0f0f10] border-t border-[rgba(237,237,237,0.08)] px-3 sm:px-6 flex items-center justify-between text-[11px] font-mono text-[#85858b] select-none shrink-0 z-20">
          <div className="flex items-center gap-4">
            <span className="md:hidden font-medium text-[#ededed]">
              6 → 1 → 3 → 7 → 2 → 4 → 5 → 8
            </span>
            <span className="hidden md:inline">
              TreeSHAP additive path decomposition
            </span>
            <span className="hidden lg:inline">
              P95 {overview?.system_health?.p95_latency_ms?.toFixed(1) || '0.0'} ms
            </span>
            <span className="hidden lg:inline">
              PSI max{' '}
              {overview?.system_health?.max_drift_psi?.toFixed(4) || '0.0000'}
            </span>
          </div>
          <div className="flex items-center gap-4">
            <span className="hidden md:inline">
              Workflow{' '}
              <strong className="font-semibold text-[#ededed]">
                6 → 1 → 3 → 7 → 2 → 4 → 5 → 8
              </strong>
            </span>
            <span className="text-[#a1a1a6] whitespace-nowrap">{utcClock}</span>
          </div>
        </footer>
      )}

      {/* Command Palette Modal (Ctrl+K) */}
      {cmdOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/70 flex items-start justify-center pt-20 p-4"
          onClick={() => setCmdOpen(false)}
        >
          <div
            className="aegis-modal w-full max-w-xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-4 py-3 border-b border-[rgba(237,237,237,0.08)] flex items-center gap-3">
              <Search className="w-4 h-4 text-[#85858b]" strokeWidth={1.5} />
              <input
                type="text"
                autoFocus
                placeholder="Search flows, IPs, signatures, or commands"
                value={cmdQuery}
                onChange={(e) => setCmdQuery(e.target.value)}
                className="w-full bg-transparent text-sm text-[#ededed] placeholder:text-[#85858b] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setCmdOpen(false)}
                className="keycap"
              >
                Esc
              </button>
            </div>

            <div className="p-4 max-h-96 overflow-y-auto space-y-5">
              <div className="space-y-2">
                <div className="text-xs text-[#85858b]">Commands</div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={handleQuickBenchmark}
                    className="h-10 px-3 rounded-lg bg-[#232325] hover:bg-[#2a2a2d] border border-[rgba(237,237,237,0.08)] text-left text-xs text-[#ededed] flex items-center justify-between transition-colors"
                  >
                    <span>Score 40 benchmark flows</span>
                    <span className="keycap">↵</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setLiveReplayActive((prev) => !prev);
                      setCmdOpen(false);
                    }}
                    className="h-10 px-3 rounded-lg bg-[#232325] hover:bg-[#2a2a2d] border border-[rgba(237,237,237,0.08)] text-left text-xs text-[#ededed] flex items-center justify-between transition-colors"
                  >
                    <span>
                      {liveReplayActive
                        ? 'Stop replay stream'
                        : 'Start replay stream'}
                    </span>
                    <span className="keycap">Toggle</span>
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                <div className="text-xs text-[#85858b]">
                  Matching flow records ({recentMatches.length})
                </div>
                <div className="space-y-1">
                  {recentMatches.slice(0, 8).map((ev) => (
                    <button
                      type="button"
                      key={ev.event_uid}
                      onClick={() => handleInspectEvent(ev.event_uid)}
                      className="w-full px-3 py-2 rounded-lg hover:bg-[#232325] text-left flex items-center justify-between gap-2 text-xs transition-colors"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="font-mono font-medium text-[#ededed] shrink-0">
                          {ev.event_uid}
                        </span>
                        <span className="font-mono text-[#85858b] truncate">
                          {ev.src_ip} → {ev.dst_ip}:{ev.dst_port}
                        </span>
                        <TriageBadge category={ev.triage_category} />
                      </div>
                      <span className="font-mono text-[#85858b] shrink-0">
                        {(ev.supervised_confidence * 100).toFixed(0)}% · p
                        {ev.anomaly_percentile.toFixed(0)}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
