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
  X,
} from 'lucide-react';
import { aegisApi } from './api/client';
import type { OverviewResponse, ThreatIntelResponse } from './types/aegis';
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
import {
  AegisLogo,
  ElectronCanvasBackground,
  FloatingSentinelDrone,
  MagneticButton,
  TerminalBackground,
  TypewriterText,
  useGlobalGlassCursorEngine,
} from './components/InteractiveEffects';

const OPERATIONAL_NAV_ITEMS = [
  { id: 'overview', key: '1', label: 'Overview', icon: LayoutDashboard },
  { id: 'threat-intel', key: '2', label: 'Threat Intelligence', icon: Crosshair },
  { id: 'events', key: '3', label: 'Event Explorer', icon: ListFilter },
  { id: 'monitoring', key: '4', label: 'System Monitoring', icon: Activity },
  { id: 'settings', key: '5', label: 'Settings', icon: Settings },
];

const DETECTION_NAV_ITEMS = [
  { id: 'detection', key: '6', label: 'Detection Center', icon: Radar },
  { id: 'explainability', key: '7', label: 'SHAP Attribution', icon: GitBranch },
  { id: 'model-lab', key: '8', label: 'Model Lab', icon: FlaskConical },
];

const GUIDE_NAV_ITEMS = [
  { id: 'how-to-use', key: '9', label: 'How to Use', icon: BookOpen },
];

const NAV_ITEMS = [
  { id: 'home', key: '0', label: 'Home Page', icon: Home },
  ...OPERATIONAL_NAV_ITEMS,
  ...DETECTION_NAV_ITEMS,
  ...GUIDE_NAV_ITEMS,
];

const VALID_TABS = new Set(NAV_ITEMS.map((item) => item.id));
const STORAGE_KEY_TAB = 'aegisnet_active_tab_v1';
const STORAGE_KEY_HISTORY = 'aegisnet_nav_history_v1';
const STORAGE_KEY_LAST_CONSOLE = 'aegisnet_last_console_tab_v1';
const STORAGE_KEY_SIDEBAR = 'aegisnet_sidebar_collapsed_v1';

export const App: React.FC = () => {
  useGlobalGlassCursorEngine();

  // Restore exact last visited page across reloads
  const [activeTab, setActiveTabState] = useState<string>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_TAB);
      if (saved && VALID_TABS.has(saved)) {
        return saved;
      }
    } catch {
      // ignore storage errors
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
      localStorage.setItem(STORAGE_KEY_HISTORY, JSON.stringify(navHistory.slice(-25)));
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
    (nextTab: string, _nextPortal?: 'detection' | 'operations') => {
      if (!VALID_TABS.has(nextTab) || nextTab === activeTab) return;
      setNavHistory((prev) => [...prev.slice(-24), activeTab]);
      setActiveTabState(nextTab);
    },
    [activeTab]
  );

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

  // Keyboard shortcuts: Ctrl+K for Command Palette, Ctrl+B or [ to toggle sidebar, 0-8 for screens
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
      const found = NAV_ITEMS.find((n) => n.key === e.key);
      if (found && !e.ctrlKey && !e.metaKey && !e.altKey) {
        navigateTo(found.id);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [cmdOpen, navigateTo]);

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
            `[REPLAY // ${res.batch_id}] +10 flows scored (${attacks} known signatures, ${anomalies} open-set anomalies)`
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
        `[SCAN // ${res.batch_id}] Scored 40 CIC-IDS2017 flows in ${res.latency_ms} ms (${attacks} Known Attacks, ${anomalies} Open-Set Anomalies)`
      );
      await refreshCoreData();
      if (activeTab === 'home') {
        navigateTo('detection', 'detection');
      }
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

  return (
    <div className="h-screen w-screen overflow-hidden text-[#c9d1d9] flex flex-col relative">
      {/* GradeGuide Electron Canvas + Blueprint Grid + Sentinel Flyer + Live Terminal */}
      <ElectronCanvasBackground />
      <div className="blueprint-grid" />
      <FloatingSentinelDrone />
      <TerminalBackground />

      {activeTab === 'home' ? (
        /* Full-Screen GradeGuide-Style Home Page */
        <div className="flex-1 overflow-y-auto relative z-10">
          <HomeScreen
            onNavigate={navigateTo}
            onQuickScan={handleQuickBenchmark}
            onBack={handleBack}
            canGoBack={navHistory.length > 0}
            lastConsoleTab={lastConsoleTab}
            overview={overview}
            scanning={loading}
          />
        </div>
      ) : (
        /* Main Locked Operational Console Area (Sidebar + Right Viewport) */
        <div className="flex-1 flex min-h-0 overflow-hidden relative z-10">
          {/* Collapsible & Locked Left SOC Sidebar (No duplicate close buttons inside sidebar) */}
          <aside
            className={`${
              sidebarCollapsed ? 'w-[68px]' : 'w-60'
            } h-full bg-[#0d1117] border-r border-white/[0.08] flex flex-col justify-between shrink-0 z-20 transition-all duration-300 ease-out select-none overflow-hidden`}
          >
            <div className="flex flex-col min-h-0">
              {/* Custom Vector AegisNet Crest (Clicks to Home Page) */}
              <div
                className={`h-14 px-3.5 border-b border-white/[0.08] flex items-center ${
                  sidebarCollapsed ? 'justify-center' : 'justify-start'
                } shrink-0`}
              >
                <div
                  onClick={() => navigateTo('home')}
                  className="cursor-pointer"
                  title="Return to AegisNet Home Page [0]"
                >
                  <AegisLogo collapsed={sidebarCollapsed} size={34} />
                </div>
              </div>

              <nav
                className={`px-2 py-2 space-y-3 overflow-y-auto ${
                  sidebarCollapsed ? 'mt-1' : ''
                }`}
              >
                {/* Home Page Link */}
                <div>
                  <button
                    onClick={() => navigateTo('home')}
                    title="Home Page [0]"
                    className={`w-full relative flex items-center ${
                      sidebarCollapsed
                        ? 'justify-center py-2.5 px-0'
                        : 'justify-between px-3 py-2'
                    } rounded-[3px] text-xs font-mono transition-all ${
                      activeTab === 'home'
                        ? 'bg-white/[0.1] text-white border-l-2 border-l-sky-400 font-medium'
                        : 'text-slate-400 hover:text-slate-100 hover:bg-white/[0.04]'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <Home className="w-4 h-4 shrink-0 text-slate-400" />
                      {!sidebarCollapsed && <span className="truncate">Home Page</span>}
                    </span>
                    {!sidebarCollapsed && (
                      <span className="text-[10px] text-slate-600">[0]</span>
                    )}
                  </button>
                </div>

                {/* Section 1: OPERATIONAL */}
                <div className="space-y-1">
                  {!sidebarCollapsed ? (
                    <div className="px-2.5 pt-1 pb-0.5 text-[10px] font-mono font-semibold text-[#56d364] tracking-wider flex items-center justify-between border-t border-white/[0.06]">
                      <span>OPERATIONAL</span>
                      <span className="text-slate-600">SOC</span>
                    </div>
                  ) : (
                    <div className="border-t border-white/[0.08] my-1" />
                  )}

                  {OPERATIONAL_NAV_ITEMS.map((item) => {
                    const Icon = item.icon;
                    const isActive = activeTab === item.id;
                    const hasBadge =
                      item.id === 'events' &&
                      overview &&
                      overview.pending_triage > 0;

                    return (
                      <button
                        key={item.id}
                        onClick={() => navigateTo(item.id)}
                        title={`${item.label} [${item.key}]`}
                        className={`w-full relative flex items-center ${
                          sidebarCollapsed
                            ? 'justify-center py-2.5 px-0'
                            : 'justify-between px-3 py-2'
                        } rounded-[3px] text-xs font-mono transition-all ${
                          isActive
                            ? 'bg-white/[0.1] text-white border-l-2 border-l-[#56d364] font-medium shadow-[inset_0_1px_0_0_rgba(255,255,255,0.12)]'
                            : 'text-slate-400 hover:text-slate-100 hover:bg-white/[0.04]'
                        }`}
                      >
                        <span className="flex items-center gap-2.5">
                          <Icon
                            className={`w-4 h-4 shrink-0 ${
                              isActive ? 'text-[#56d364]' : 'text-slate-400'
                            }`}
                          />
                          {!sidebarCollapsed && (
                            <span className="truncate">{item.label}</span>
                          )}
                        </span>

                        {!sidebarCollapsed ? (
                          <span className="flex items-center gap-1.5">
                            {hasBadge && (
                              <span className="px-1.5 py-0.2 text-[10px] font-mono rounded-[2px] bg-red-500/20 text-red-300 border border-red-500/35">
                                {overview?.pending_triage}
                              </span>
                            )}
                            <span className="text-[10px] text-slate-600">
                              [{item.key}]
                            </span>
                          </span>
                        ) : (
                          hasBadge && (
                            <span className="absolute top-1.5 right-2 w-2 h-2 rounded-full bg-red-500" />
                          )
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Section 2: DETECTION */}
                <div className="space-y-1">
                  {!sidebarCollapsed ? (
                    <div className="px-2.5 pt-2 pb-0.5 text-[10px] font-mono font-semibold text-[#79c0ff] tracking-wider flex items-center justify-between border-t border-white/[0.06]">
                      <span>DETECTION</span>
                      <span className="text-slate-600">AI / XAI</span>
                    </div>
                  ) : (
                    <div className="border-t border-white/[0.08] my-1" />
                  )}

                  {DETECTION_NAV_ITEMS.map((item) => {
                    const Icon = item.icon;
                    const isActive = activeTab === item.id;

                    return (
                      <button
                        key={item.id}
                        onClick={() => navigateTo(item.id)}
                        title={`${item.label} [${item.key}]`}
                        className={`w-full relative flex items-center ${
                          sidebarCollapsed
                            ? 'justify-center py-2.5 px-0'
                            : 'justify-between px-3 py-2'
                        } rounded-[3px] text-xs font-mono transition-all ${
                          isActive
                            ? 'bg-white/[0.1] text-white border-l-2 border-l-sky-400 font-medium shadow-[inset_0_1px_0_0_rgba(255,255,255,0.12)]'
                            : 'text-slate-400 hover:text-slate-100 hover:bg-white/[0.04]'
                        }`}
                      >
                        <span className="flex items-center gap-2.5">
                          <Icon
                            className={`w-4 h-4 shrink-0 ${
                              isActive ? 'text-sky-300' : 'text-slate-400'
                            }`}
                          />
                          {!sidebarCollapsed && (
                            <span className="truncate">{item.label}</span>
                          )}
                        </span>

                        {!sidebarCollapsed && (
                          <span className="text-[10px] text-slate-600">
                            [{item.key}]
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Section 3: HOW TO USE */}
                <div className="space-y-1">
                  {!sidebarCollapsed ? (
                    <div className="px-2.5 pt-2 pb-0.5 text-[10px] font-mono font-semibold text-[#d2a8ff] tracking-wider flex items-center justify-between border-t border-white/[0.06]">
                      <span>HOW TO USE</span>
                      <span className="text-slate-600">GUIDE</span>
                    </div>
                  ) : (
                    <div className="border-t border-white/[0.08] my-1" />
                  )}

                  {GUIDE_NAV_ITEMS.map((item) => {
                    const Icon = item.icon;
                    const isActive = activeTab === item.id;

                    return (
                      <button
                        key={item.id}
                        onClick={() => navigateTo(item.id)}
                        title={`${item.label} [${item.key}]`}
                        className={`w-full relative flex items-center ${
                          sidebarCollapsed
                            ? 'justify-center py-2.5 px-0'
                            : 'justify-between px-3 py-2'
                        } rounded-[3px] text-xs font-mono transition-all ${
                          isActive
                            ? 'bg-white/[0.1] text-white border-l-2 border-l-[#d2a8ff] font-medium shadow-[inset_0_1px_0_0_rgba(255,255,255,0.12)]'
                            : 'text-slate-400 hover:text-slate-100 hover:bg-white/[0.04]'
                        }`}
                      >
                        <span className="flex items-center gap-2.5">
                          <Icon
                            className={`w-4 h-4 shrink-0 ${
                              isActive ? 'text-[#d2a8ff]' : 'text-slate-400'
                            }`}
                          />
                          {!sidebarCollapsed && (
                            <span className="truncate">{item.label}</span>
                          )}
                        </span>

                        {!sidebarCollapsed && (
                          <span className="text-[10px] text-slate-600">
                            [{item.key}]
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </nav>
            </div>

            {/* Bottom Sidebar Status Indicator (No duplicate collapse button) */}
            {sidebarCollapsed ? (
              <div className="p-3 border-t border-white/[0.08] flex flex-col items-center">
                <span
                  title={
                    overview?.system_health?.ml_engine_ready
                      ? 'Engine Ready'
                      : 'Syncing'
                  }
                  className={`w-2.5 h-2.5 rounded-full ${
                    overview?.system_health?.ml_engine_ready
                      ? 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.6)]'
                      : 'bg-amber-400'
                  }`}
                />
              </div>
            ) : (
              <div className="p-3 m-2.5 rounded-[3px] bg-[#090c10] border border-white/[0.07] space-y-1.5 text-[10px] font-mono shrink-0">
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">PIPELINE</span>
                  <span
                    className={`inline-flex items-center gap-1.5 ${
                      overview?.system_health?.ml_engine_ready
                        ? 'text-emerald-400'
                        : 'text-amber-400'
                    }`}
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-current" />
                    {overview?.system_health?.ml_engine_ready ? 'READY' : 'SYNC'}
                  </span>
                </div>
                <div className="text-slate-400 truncate">
                  ID: {overview?.system_health?.active_model_version || '—'}
                </div>
                <div className="text-slate-500 flex items-center justify-between">
                  <span>INGEST:</span>
                  <span className="text-slate-300">
                    {liveReplayActive ? 'REPLAY_STREAM' : 'BATCH_VERIFIED'}
                  </span>
                </div>
              </div>
            )}
          </aside>

          {/* Right Column: Fixed Top Bar + Independently Scrollable Main Viewport */}
          <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
            {/* Locked Top Console Bar (Single Sidebar Button + Always-Visible Back Button + Single-Line Pipeline Text) */}
            <header className="h-14 bg-[#0d1117] border-b border-white/[0.08] px-4 flex items-center justify-between gap-3 shrink-0 z-20">
              <div className="flex items-center gap-2 min-w-0 flex-1 font-mono">
                {/* 1 Single Sidebar Toggle Button */}
                <button
                  onClick={() => setSidebarCollapsed((prev) => !prev)}
                  className="p-1.5 rounded-[4px] bg-[#090c10] border border-white/10 text-slate-300 hover:text-white hover:border-white/25 transition shrink-0"
                  title={
                    sidebarCollapsed
                      ? 'Expand Sidebar ([ or Ctrl+B)'
                      : 'Collapse Sidebar ([ or Ctrl+B)'
                  }
                >
                  {sidebarCollapsed ? (
                    <PanelLeftOpen className="w-3.5 h-3.5 text-sky-400" />
                  ) : (
                    <PanelLeftClose className="w-3.5 h-3.5 text-slate-400" />
                  )}
                </button>

                {/* Always-Visible Back Button */}
                <button
                  type="button"
                  onClick={handleBack}
                  className="px-2.5 py-1 rounded-[4px] bg-[#21262d] hover:bg-[#30363d] border border-[#30363d] hover:border-[#79c0ff] text-[11px] font-mono text-[#c9d1d9] hover:text-white inline-flex items-center gap-1.5 transition shrink-0"
                  title="Go Back to Previous Page"
                >
                  <ArrowLeft className="w-3.5 h-3.5 text-[#79c0ff]" />
                  <span>Back</span>
                </button>

                <div className="flex items-center gap-2 min-w-0 overflow-hidden">
                  <h1 className="text-xs sm:text-sm font-heading font-bold holographic-text uppercase tracking-wide whitespace-nowrap shrink-0">
                    {NAV_ITEMS.find((n) => n.id === activeTab)?.label}
                  </h1>
                  <span className="single-line-pipeline text-[10px] sm:text-[11px] font-mono text-[#8b949e] whitespace-nowrap overflow-hidden text-ellipsis">
                    //{' '}
                    <TypewriterText
                      text="Calibrated RF + Isolation Forest Open-Set Triage + TreeSHAP"
                      delay={28}
                      className="single-line-pipeline whitespace-nowrap"
                    />
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {/* Command Palette Trigger + Tiny Workflow Number Sequence Underneath */}
                <div className="flex flex-col items-center">
                  <MagneticButton
                    onClick={() => setCmdOpen(true)}
                    className="px-2.5 py-1 rounded-[6px] bg-[#21262d] border border-[#30363d] text-[11px] font-mono text-[#c9d1d9] hover:text-white hover:border-[#79c0ff] inline-flex items-center gap-2 transition"
                    title="Open Command Palette (Ctrl+K)"
                  >
                    <Search className="w-3 h-3 text-[#79c0ff]" />
                    <span className="hidden lg:inline">Search / Command</span>
                    <kbd className="px-1 py-0.2 text-[9px] rounded-[3px] bg-[#0d1117] text-[#8b949e] border border-[#30363d]">
                      Ctrl+K
                    </kbd>
                  </MagneticButton>
                  <span
                    className="text-[9px] font-mono font-extrabold text-[#f0f6fc] leading-none mt-0.5 tracking-tight whitespace-nowrap"
                    title="Recommended Usage Sequence: [6] Detection → [1] Overview → [3] Event Explorer → [7] SHAP → [2] Threat Intel → [4] Monitoring → [5] Settings → [8] Model Lab"
                  >
                    6 → 1 → 3 → 7 → 2 → 4 → 5 → 8
                  </span>
                </div>

                {/* Live Benchmark Replay Stream Toggle */}
                <MagneticButton
                  onClick={() => setLiveReplayActive((prev) => !prev)}
                  className={`px-2.5 py-1.5 rounded-[6px] text-[11px] font-mono border inline-flex items-center gap-1.5 transition ${
                    liveReplayActive
                      ? 'bg-[#2ea043]/20 text-[#56d364] border-[#2ea043]'
                      : 'bg-[#21262d] text-[#c9d1d9] border-[#30363d] hover:border-[#8b949e]'
                  }`}
                >
                  <Radio
                    className={`w-3 h-3 ${
                      liveReplayActive
                        ? 'text-[#56d364] animate-pulse'
                        : 'text-[#8b949e]'
                    }`}
                  />
                  <span className="hidden sm:inline">
                    {liveReplayActive ? 'STREAM: ACTIVE' : 'REPLAY STREAM'}
                  </span>
                </MagneticButton>

                {/* Export CSV */}
                <a
                  href={aegisApi.getExportCsvUrl()}
                  download="aegisnet_forensic_events.csv"
                  className="px-2.5 py-1.5 rounded-[6px] bg-[#21262d] border border-[#30363d] text-[11px] font-mono text-[#c9d1d9] hover:text-white hover:border-[#79c0ff] hidden xl:inline-flex items-center gap-1.5 transition"
                >
                  <Download className="w-3 h-3 text-[#79c0ff]" />
                  <span>EXPORT CSV</span>
                </a>

                {/* Refresh */}
                <MagneticButton
                  onClick={refreshCoreData}
                  className="px-2.5 py-1.5 rounded-[6px] bg-[#21262d] border border-[#30363d] text-[11px] font-mono text-[#c9d1d9] hover:text-white hover:border-[#79c0ff] inline-flex items-center gap-1.5 transition"
                >
                  <RefreshCw
                    className={`w-3 h-3 ${
                      loading ? 'animate-spin text-[#79c0ff]' : ''
                    }`}
                  />
                  <span className="hidden md:inline">SYNC</span>
                </MagneticButton>
              </div>
            </header>

            {/* Stream Activity Banner */}
            {streamToast && (
              <div className="mx-5 mt-3 px-3.5 py-2 rounded-[3px] bg-[#0d1117] border border-white/15 border-l-2 border-l-emerald-400 flex items-center justify-between text-xs font-mono text-slate-200 shrink-0">
                <span>{streamToast}</span>
                <button
                  onClick={() => setStreamToast(null)}
                  className="text-slate-400 hover:text-white"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {/* Independently Scrollable Workspace Content */}
            <main className="p-5 flex-1 overflow-y-auto min-h-0">
              {backendError && (
                <div className="mb-4 bg-red-950/50 border border-red-500/40 rounded-[3px] p-3 text-xs font-mono text-red-200">
                  [ERR_BACKEND_UNREACHABLE] {backendError}
                </div>
              )}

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
            </main>
          </div>
        </div>
      )}

      {/* Locked Bottom Terminal Status Bar */}
      <footer className="h-7 bg-[#090c10] border-t border-white/[0.08] px-4 flex items-center justify-between text-[10px] font-mono text-slate-400 select-none shrink-0 z-20">
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1.5 text-emerald-400">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
            ENGINE_ONLINE
          </span>
          <span className="hidden sm:inline">
            MODEL: {overview?.system_health?.active_model_version || '—'}
          </span>
          <span className="hidden md:inline">
            XAI: TreeSHAP (Additive Path Decomposition)
          </span>
          <span className="hidden lg:inline">
            P95_LATENCY:{' '}
            {overview?.system_health?.p95_latency_ms?.toFixed(1) || '0.0'} ms
          </span>
          <span className="hidden lg:inline">
            PSI_MAX:{' '}
            {overview?.system_health?.max_drift_psi?.toFixed(4) || '0.0000'}
          </span>
        </div>
        <div className="flex items-center gap-4">
          <span className="hidden sm:inline text-slate-500">
            KEYS: [0] HOME // [1-8] NAV // [ [ ] SIDEBAR // [CTRL+K] CMD
          </span>
          <span className="text-slate-300">{utcClock}</span>
        </div>
      </footer>

      {/* Command Palette Modal (Ctrl+K) */}
      {cmdOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-start justify-center pt-20 p-4"
          onClick={() => setCmdOpen(false)}
        >
          <div
            className="glass-modal w-full max-w-2xl rounded-[4px] overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-3.5 pt-3 pb-2 border-b border-white/10 space-y-1">
              <div className="flex items-center gap-3">
                <Search className="w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  autoFocus
                  placeholder="Query event_uid, src_ip, dst_ip, signature, or execute command..."
                  value={cmdQuery}
                  onChange={(e) => setCmdQuery(e.target.value)}
                  className="w-full bg-transparent text-xs font-mono text-white focus:outline-none"
                />
                <button
                  onClick={() => setCmdOpen(false)}
                  className="text-[10px] font-mono text-slate-400 hover:text-white px-1.5 py-0.5 rounded-[2px] border border-white/10"
                >
                  ESC
                </button>
              </div>
              <div className="pl-7 text-[9.5px] font-mono font-extrabold text-[#f0f6fc]">
                SEQUENCE: 6 → 1 → 3 → 7 → 2 → 4 → 5 → 8
              </div>
            </div>

            <div className="p-3.5 max-h-96 overflow-y-auto space-y-4">
              <div className="space-y-1.5">
                <div className="text-[10px] font-mono text-slate-500 uppercase tracking-wider">
                  COMMANDS
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <button
                    onClick={handleQuickBenchmark}
                    className="p-2.5 rounded-[3px] bg-white/[0.03] hover:bg-white/[0.08] border border-white/10 text-left text-xs font-mono flex items-center justify-between transition"
                  >
                    <span className="text-slate-200">
                      EXEC // BENCHMARK_SLICE_40
                    </span>
                    <span className="text-slate-400 text-[10px]">[ENTER]</span>
                  </button>
                  <button
                    onClick={() => {
                      setLiveReplayActive((prev) => !prev);
                      setCmdOpen(false);
                    }}
                    className="p-2.5 rounded-[3px] bg-white/[0.03] hover:bg-white/[0.08] border border-white/10 text-left text-xs font-mono flex items-center justify-between transition"
                  >
                    <span className="text-slate-200">
                      STREAM // {liveReplayActive ? 'STOP_REPLAY' : 'START_REPLAY'}
                    </span>
                    <span className="text-slate-400 text-[10px]">[TOGGLE]</span>
                  </button>
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="text-[10px] font-mono text-slate-500 uppercase tracking-wider">
                  MATCHING FLOW RECORDS ({recentMatches.length})
                </div>
                <div className="space-y-1">
                  {recentMatches.slice(0, 8).map((ev) => (
                    <div
                      key={ev.event_uid}
                      onClick={() => handleInspectEvent(ev.event_uid)}
                      className="p-2 rounded-[3px] bg-white/[0.02] hover:bg-white/[0.06] border border-white/[0.07] cursor-pointer flex items-center justify-between text-xs font-mono transition"
                    >
                      <div className="flex items-center gap-2.5">
                        <span className="text-slate-200 font-semibold">
                          {ev.event_uid}
                        </span>
                        <span className="text-slate-400">
                          {ev.src_ip} → {ev.dst_ip}:{ev.dst_port}
                        </span>
                        <TriageBadge category={ev.triage_category} />
                      </div>
                      <span className="text-slate-400">
                        P={(ev.supervised_confidence * 100).toFixed(0)}% | p
                        {ev.anomaly_percentile.toFixed(0)}
                      </span>
                    </div>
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
