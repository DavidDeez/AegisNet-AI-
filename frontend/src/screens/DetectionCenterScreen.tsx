import React, { useState } from 'react';
import {
  Upload,
  Play,
  Sliders,
  AlertCircle,
  FileSpreadsheet,
  Download,
} from 'lucide-react';
import { aegisApi } from '../api/client';
import type { DetectionBatchResult, NetworkEventRecord } from '../types/aegis';
import { SeverityBadge, TriageBadge } from '../components/Badge';
import { FlowHoverHud } from '../components/InteractiveEffects';

interface Props {
  onBatchAnalyzed: () => void;
  onInspectEvent: (eventUid: string) => void;
}

const PRESET_FLOW_PROFILES: Record<
  string,
  { label: string; description: string; payload: Record<string, any> }
> = {
  dos_hulk: {
    label: 'DoS Hulk HTTP flood',
    description: 'High packet-rate HTTP GET flood on TCP/80.',
    payload: {
      src_ip: '172.16.0.108',
      dst_ip: '192.168.10.50',
      destination_port: 80,
      protocol: 'TCP',
      flow_duration: 135000,
      total_fwd_packets: 30,
      total_backward_packets: 24,
      total_length_of_fwd_packets: 11400,
      total_length_of_bwd_packets: 27600,
      fwd_packet_length_max: 680,
      fwd_packet_length_mean: 380,
      bwd_packet_length_max: 1460,
      bwd_packet_length_mean: 1150,
      flow_bytes_s: 288888.9,
      flow_packets_s: 400.0,
      flow_iat_mean: 2547.2,
      flow_iat_std: 3100.0,
      flow_iat_max: 9800.0,
      fwd_iat_mean: 4500.0,
      bwd_iat_mean: 5625.0,
      fwd_psh_flags: 5,
      syn_flag_count: 2,
      rst_flag_count: 1,
      ack_flag_count: 54,
      average_packet_size: 722.2,
      init_win_bytes_forward: 512,
      active_mean: 4500,
    },
  },
  port_scan: {
    label: 'TCP SYN port scan probe',
    description: 'Single-packet SYN/RST probe with 6-byte payload.',
    payload: {
      src_ip: '172.16.0.135',
      dst_ip: '192.168.10.51',
      destination_port: 3389,
      protocol: 'TCP',
      flow_duration: 420,
      total_fwd_packets: 1,
      total_backward_packets: 1,
      total_length_of_fwd_packets: 6,
      total_length_of_bwd_packets: 6,
      fwd_packet_length_max: 6,
      fwd_packet_length_mean: 6,
      bwd_packet_length_max: 6,
      bwd_packet_length_mean: 6,
      flow_bytes_s: 28571.4,
      flow_packets_s: 4761.9,
      flow_iat_mean: 420.0,
      flow_iat_std: 0.0,
      flow_iat_max: 420.0,
      fwd_iat_mean: 420.0,
      bwd_iat_mean: 0.0,
      fwd_psh_flags: 0,
      syn_flag_count: 1,
      rst_flag_count: 1,
      ack_flag_count: 0,
      average_packet_size: 6.0,
      init_win_bytes_forward: 1024,
      active_mean: 0,
    },
  },
  unseen_botnet_c2: {
    label: 'Unseen C2 beacon (open-set holdout)',
    description: 'Periodic C2 beacon on TCP/8443 excluded from RF training.',
    payload: {
      src_ip: '192.168.10.114',
      dst_ip: '198.51.100.44',
      destination_port: 8443,
      protocol: 'TCP',
      flow_duration: 1950000,
      total_fwd_packets: 36,
      total_backward_packets: 34,
      total_length_of_fwd_packets: 2520,
      total_length_of_bwd_packets: 2312,
      fwd_packet_length_max: 260,
      fwd_packet_length_mean: 70,
      bwd_packet_length_max: 240,
      bwd_packet_length_mean: 68,
      flow_bytes_s: 2477.9,
      flow_packets_s: 35.9,
      flow_iat_mean: 28260.0,
      flow_iat_std: 41000.0,
      flow_iat_max: 145000.0,
      fwd_iat_mean: 54166.0,
      bwd_iat_mean: 57352.0,
      fwd_psh_flags: 22,
      syn_flag_count: 4,
      rst_flag_count: 3,
      ack_flag_count: 70,
      average_packet_size: 69.0,
      init_win_bytes_forward: 128,
      active_mean: 290000,
    },
  },
  mitm_relay: {
    label: 'MITM ARP-relay and TLS downgrade',
    description: 'Double-hop IAT jitter, 128B window resize, and RST/PSH spikes.',
    payload: {
      src_ip: '192.168.1.44',
      dst_ip: '10.0.0.15',
      destination_port: 443,
      protocol: 'TCP',
      flow_duration: 1420000,
      total_fwd_packets: 42,
      total_backward_packets: 39,
      total_length_of_fwd_packets: 5250,
      total_length_of_bwd_packets: 5850,
      fwd_packet_length_max: 480,
      fwd_packet_length_mean: 125,
      bwd_packet_length_max: 520,
      bwd_packet_length_mean: 150,
      flow_bytes_s: 7816.9,
      flow_packets_s: 57.0,
      flow_iat_mean: 17750.0,
      flow_iat_std: 68400.0,
      flow_iat_max: 215000.0,
      fwd_iat_mean: 33809.5,
      bwd_iat_mean: 36410.2,
      fwd_psh_flags: 24,
      syn_flag_count: 5,
      rst_flag_count: 4,
      ack_flag_count: 81,
      average_packet_size: 137.0,
      init_win_bytes_forward: 128,
      active_mean: 265000,
    },
  },
  benign_https: {
    label: 'Benign TLS 1.3 session',
    description: 'Nominal HTTPS transaction on TCP/443.',
    payload: {
      src_ip: '192.168.10.25',
      dst_ip: '172.16.0.12',
      destination_port: 443,
      protocol: 'TCP',
      flow_duration: 32000,
      total_fwd_packets: 11,
      total_backward_packets: 13,
      total_length_of_fwd_packets: 2640,
      total_length_of_bwd_packets: 6760,
      fwd_packet_length_max: 512,
      fwd_packet_length_mean: 240,
      bwd_packet_length_max: 1240,
      bwd_packet_length_mean: 520,
      flow_bytes_s: 293750.0,
      flow_packets_s: 750.0,
      flow_iat_mean: 1391.3,
      flow_iat_std: 1520.0,
      flow_iat_max: 4800.0,
      fwd_iat_mean: 2909.0,
      bwd_iat_mean: 2461.5,
      fwd_psh_flags: 1,
      syn_flag_count: 1,
      rst_flag_count: 0,
      ack_flag_count: 23,
      average_packet_size: 391.7,
      init_win_bytes_forward: 29200,
      active_mean: 14000,
    },
  },
};

export const DetectionCenterScreen: React.FC<Props> = ({
  onBatchAnalyzed,
  onInspectEvent,
}) => {
  const [subTab, setSubTab] = useState<'csv' | 'benchmark' | 'probe' | 'results'>(
    'csv'
  );
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [deduplicate, setDeduplicate] = useState(true);
  const [sliceSize, setSliceSize] = useState(60);
  const [includeHeldOut, setIncludeHeldOut] = useState(true);
  const [sliceSeed, setSliceSeed] = useState(105);

  const [selectedPreset, setSelectedPreset] = useState('dos_hulk');
  const [customFlow, setCustomFlow] = useState<Record<string, any>>(
    PRESET_FLOW_PROFILES.dos_hulk.payload
  );

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<DetectionBatchResult | null>(null);
  const [hoveredEvent, setHoveredEvent] = useState<NetworkEventRecord | null>(
    null
  );
  const [cursorPos, setCursorPos] = useState<{ x: number; y: number }>({
    x: 0,
    y: 0,
  });

  const handlePresetChange = (key: string) => {
    setSelectedPreset(key);
    if (PRESET_FLOW_PROFILES[key]) {
      setCustomFlow({ ...PRESET_FLOW_PROFILES[key].payload });
    }
  };

  const handleUploadCsv = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile) return;
    setBusy(true);
    setError(null);
    try {
      const res = await aegisApi.uploadCsv(selectedFile, deduplicate);
      setResult(res);
      setSubTab('results');
      onBatchAnalyzed();
    } catch (err: any) {
      setError(err.message || 'CSV upload failed');
    } finally {
      setBusy(false);
    }
  };

  const handleLoadAndScoreSampleCsv = async (fileName: string) => {
    setBusy(true);
    setError(null);
    try {
      const resp = await fetch(`/sample_csvs/${fileName}`);
      if (!resp.ok) {
        throw new Error(`Could not fetch sample CSV (${fileName})`);
      }
      const blob = await resp.blob();
      const file = new File([blob], fileName, { type: 'text/csv' });
      setSelectedFile(file);
      const res = await aegisApi.uploadCsv(file, deduplicate);
      setResult(res);
      setSubTab('results');
      onBatchAnalyzed();
    } catch (err: any) {
      setError(err.message || 'Failed to load sample CSV');
    } finally {
      setBusy(false);
    }
  };

  const handleRunBenchmarkSlice = async () => {
    setBusy(true);
    setError(null);
    try {
      const res = await aegisApi.analyzeBenchmarkSlice(
        sliceSize,
        includeHeldOut,
        sliceSeed
      );
      setResult(res);
      setSliceSeed((prev) => prev + 7);
      setSubTab('results');
      onBatchAnalyzed();
    } catch (err: any) {
      setError(err.message || 'Failed to score benchmark slice');
    } finally {
      setBusy(false);
    }
  };

  const handleAnalyzeSingleFlow = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await aegisApi.analyzeFlows(
        `vector_probe_${selectedPreset}`,
        [customFlow]
      );
      setResult(res);
      setSubTab('results');
      onBatchAnalyzed();
    } catch (err: any) {
      setError(err.message || 'Flow analysis failed');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6 animate-enter">
      <FlowHoverHud event={hoveredEvent} x={cursorPos.x} y={cursorPos.y} />

      {error && (
        <div className="bg-[#e5484d]/10 border border-[#e5484d]/35 rounded-xl p-4 flex items-center gap-3 text-xs text-[#ededed]">
          <AlertCircle
            className="w-4 h-4 text-[#e5484d] shrink-0"
            strokeWidth={1.5}
          />
          <span>{error}</span>
        </div>
      )}

      {/* Sub-Navigation Tabs */}
      <div className="nav-container">
        <button
          type="button"
          className={`nav-tab ${subTab === 'csv' ? 'active' : ''}`}
          onClick={() => setSubTab('csv')}
        >
          CSV dataset upload
        </button>
        <button
          type="button"
          className={`nav-tab ${subTab === 'benchmark' ? 'active' : ''}`}
          onClick={() => setSubTab('benchmark')}
        >
          Benchmark slice
        </button>
        <button
          type="button"
          className={`nav-tab ${subTab === 'probe' ? 'active' : ''}`}
          onClick={() => setSubTab('probe')}
        >
          Single-flow probe
        </button>
        {result && (
          <button
            type="button"
            className={`nav-tab ${subTab === 'results' ? 'active' : ''}`}
            onClick={() => setSubTab('results')}
          >
            Scored batch ({result.events.length})
          </button>
        )}
      </div>

      {/* TAB 1: CSV Upload + Sample CSV Downloads */}
      {subTab === 'csv' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form
            onSubmit={handleUploadCsv}
            className="lg:col-span-5 aegis-card flex flex-col justify-between"
          >
            <div>
              <div className="px-5 py-4 border-b border-[rgba(237,237,237,0.08)] flex items-center justify-between">
                <span className="text-sm font-medium text-[#ededed]">
                  Upload flow CSV
                </span>
                <Upload
                  className="w-4 h-4 text-[#85858b]"
                  strokeWidth={1.5}
                />
              </div>

              <div className="p-5 space-y-4">
                <label className="block border border-dashed border-[rgba(237,237,237,0.16)] hover:border-[rgba(237,237,237,0.3)] rounded-xl p-8 text-center cursor-pointer bg-[#141415] transition-colors">
                  <FileSpreadsheet
                    className="w-6 h-6 text-[#85858b] mx-auto mb-3"
                    strokeWidth={1.5}
                  />
                  <span className="text-sm text-[#ededed] block truncate">
                    {selectedFile
                      ? `${selectedFile.name} (${(
                          selectedFile.size / 1024
                        ).toFixed(1)} KB)`
                      : 'Select a CICFlowMeter or NetFlow CSV file'}
                  </span>
                  <span className="text-xs text-[#85858b] block mt-1">
                    Up to 50 MB · Automatically sanitizes NaN and Infinity
                  </span>
                  <input
                    type="file"
                    accept=".csv,text/csv"
                    onChange={(e) =>
                      setSelectedFile(e.target.files ? e.target.files[0] : null)
                    }
                    className="hidden"
                  />
                </label>

                <label className="flex items-center gap-2.5 text-xs text-[#a1a1a6] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={deduplicate}
                    onChange={(e) => setDeduplicate(e.target.checked)}
                    className="rounded border-[rgba(237,237,237,0.2)] bg-[#141415]"
                  />
                  <span>Drop duplicate flow vectors before scoring</span>
                </label>
              </div>
            </div>

            <div className="p-5 pt-0">
              <button
                type="submit"
                disabled={!selectedFile || busy}
                className="btn-primary w-full h-10 px-4 text-xs disabled:opacity-40"
              >
                {busy ? 'Scoring batch...' : 'Validate and score CSV'}
              </button>
            </div>
          </form>

          {/* Ready-to-Download Sample CSV Files Panel */}
          <div className="lg:col-span-7 aegis-card flex flex-col">
            <div className="px-5 py-4 border-b border-[rgba(237,237,237,0.08)] flex items-center justify-between">
              <span className="text-sm font-medium text-[#ededed]">
                Sample test datasets
              </span>
              <span className="text-xs text-[#85858b]">
                Download or score immediately
              </span>
            </div>

            <div className="divide-y divide-[rgba(237,237,237,0.06)]">
              {[
                {
                  file: '1_mixed_soc_capture_120_flows.csv',
                  title: 'Mixed SOC enterprise and attack capture',
                  desc: '120 flows spanning DDoS Hulk, PortScan, SSH Patator, Botnet, WebAttack, and Benign.',
                  size: '28.5 KB',
                },
                {
                  file: '2_unseen_mitm_and_c2_anomalies.csv',
                  title: 'Unseen MITM and covert C2 beacons',
                  desc: '60 zero-day-like flows designed to trigger Isolation Forest open-set anomaly detection.',
                  size: '9.5 KB',
                },
                {
                  file: '3_clean_enterprise_baseline.csv',
                  title: 'Clean enterprise HTTPS and DNS baseline',
                  desc: '80 normal office flows for verifying low false-positive rates.',
                  size: '14.5 KB',
                },
                {
                  file: '4_my_live_windows_network_capture.csv',
                  title: 'Live Windows host socket capture',
                  desc: 'Real active TCP and UDP connections extracted from Windows netstat telemetry.',
                  size: '4.9 KB',
                },
              ].map((sample) => (
                <div
                  key={sample.file}
                  className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-[#ededed] truncate">
                        {sample.title}
                      </span>
                      <span className="text-xs font-mono text-[#85858b] shrink-0">
                        {sample.size}
                      </span>
                    </div>
                    <p className="text-xs text-[#85858b]">{sample.desc}</p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <a
                      href={`/sample_csvs/${sample.file}`}
                      download={sample.file}
                      className="btn-secondary h-8 px-3 text-xs inline-flex items-center gap-1.5"
                    >
                      <Download className="w-3.5 h-3.5 text-[#a1a1a6]" strokeWidth={1.5} />
                      <span>Download</span>
                    </a>

                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => handleLoadAndScoreSampleCsv(sample.file)}
                      className="btn-primary h-8 px-3 text-xs inline-flex items-center gap-1.5 disabled:opacity-40"
                    >
                      <Play className="w-3.5 h-3.5" strokeWidth={1.5} />
                      <span>Score now</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: Holdout Benchmark Slice */}
      {subTab === 'benchmark' && (
        <div className="max-w-xl aegis-card flex flex-col justify-between">
          <div>
            <div className="px-5 py-4 border-b border-[rgba(237,237,237,0.08)] flex items-center justify-between">
              <span className="text-sm font-medium text-[#ededed]">
                Replay CIC-IDS2017 benchmark slice
              </span>
              <Play className="w-4 h-4 text-[#85858b]" strokeWidth={1.5} />
            </div>

            <div className="p-5 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs text-[#a1a1a6] block">
                    Flow count
                  </label>
                  <input
                    type="number"
                    min={10}
                    max={500}
                    value={sliceSize}
                    onChange={(e) => setSliceSize(Number(e.target.value))}
                    className="aegis-input w-full h-10 px-3 text-sm font-mono"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs text-[#a1a1a6] block">
                    Random seed
                  </label>
                  <input
                    type="number"
                    value={sliceSeed}
                    onChange={(e) => setSliceSeed(Number(e.target.value))}
                    className="aegis-input w-full h-10 px-3 text-sm font-mono"
                  />
                </div>
              </div>

              <label className="flex items-center gap-2.5 text-xs text-[#a1a1a6] cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeHeldOut}
                  onChange={(e) => setIncludeHeldOut(e.target.checked)}
                  className="rounded border-[rgba(237,237,237,0.2)] bg-[#141415]"
                />
                <span>
                  Include held-out attack families (Botnet and WebAttack)
                </span>
              </label>
            </div>
          </div>

          <div className="p-5 pt-0">
            <button
              type="button"
              onClick={handleRunBenchmarkSlice}
              disabled={busy}
              className="btn-primary w-full h-10 px-4 text-xs disabled:opacity-40"
            >
              {busy
                ? 'Scoring batch...'
                : `Score ${sliceSize} benchmark flows`}
            </button>
          </div>
        </div>
      )}

      {/* TAB 3: Single-Flow Vector Probe */}
      {subTab === 'probe' && (
        <form
          onSubmit={handleAnalyzeSingleFlow}
          className="max-w-2xl aegis-card flex flex-col justify-between"
        >
          <div>
            <div className="px-5 py-4 border-b border-[rgba(237,237,237,0.08)] flex items-center justify-between">
              <span className="text-sm font-medium text-[#ededed]">
                Single-flow vector probe
              </span>
              <Sliders className="w-4 h-4 text-[#85858b]" strokeWidth={1.5} />
            </div>

            <div className="p-5 space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs text-[#a1a1a6] block">
                  Flow profile preset
                </label>
                <select
                  value={selectedPreset}
                  onChange={(e) => handlePresetChange(e.target.value)}
                  className="aegis-input w-full h-10 px-3 text-sm"
                >
                  {Object.entries(PRESET_FLOW_PROFILES).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v.label}
                    </option>
                  ))}
                </select>
                <p className="text-xs text-[#85858b]">
                  {PRESET_FLOW_PROFILES[selectedPreset]?.description}
                </p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                {[
                  { key: 'destination_port', label: 'Destination port' },
                  { key: 'flow_duration', label: 'Duration (us)' },
                  { key: 'flow_bytes_s', label: 'Flow bytes/s' },
                  { key: 'total_fwd_packets', label: 'Forward packets' },
                  { key: 'syn_flag_count', label: 'SYN count' },
                  { key: 'init_win_bytes_forward', label: 'Init window (fwd)' },
                ].map((field) => (
                  <div key={field.key} className="space-y-1.5">
                    <label className="text-xs text-[#85858b] block">
                      {field.label}
                    </label>
                    <input
                      type="number"
                      value={customFlow[field.key]}
                      onChange={(e) =>
                        setCustomFlow({
                          ...customFlow,
                          [field.key]: Number(e.target.value),
                        })
                      }
                      className="aegis-input w-full h-9 px-3 text-xs font-mono"
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="p-5 pt-0">
            <button
              type="submit"
              disabled={busy}
              className="btn-primary w-full h-10 px-4 text-xs disabled:opacity-40"
            >
              {busy ? 'Scoring vector...' : 'Score and explain flow vector'}
            </button>
          </div>
        </form>
      )}

      {/* TAB 4: Scored Batch Output */}
      {subTab === 'results' && result && (
        <div className="aegis-card overflow-hidden">
          <div className="px-5 py-4 border-b border-[rgba(237,237,237,0.08)] flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-0.5">
              <div className="text-sm font-medium text-[#ededed]">
                Batch {result.batch_id} · {result.source_name}
              </div>
              <div className="text-xs font-mono text-[#85858b]">
                {result.latency_ms} ms · Valid rows {result.validation_report.valid_rows_retained} ·
                Duplicates removed {result.validation_report.duplicate_rows_removed} ·
                Max PSI {result.drift_report.psi_max.toFixed(4)}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4 text-xs font-mono">
              <span className="text-[#e5484d]">
                Known {result.triage_summary.KNOWN_ATTACK || 0}
              </span>
              <span className="text-[#e5a03c]">
                Anomalous {result.triage_summary.ANOMALOUS_UNKNOWN || 0}
              </span>
              <span className="text-[#5e9eff]">
                Uncertain {result.triage_summary.UNCERTAIN || 0}
              </span>
              <span className="text-[#4cc38a]">
                Benign {result.triage_summary.BENIGN || 0}
              </span>
            </div>
          </div>

          <div className="overflow-x-auto max-h-[540px] overflow-y-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead className="bg-[#141415] sticky top-0 z-10">
                <tr className="border-b border-[rgba(237,237,237,0.08)] text-[#85858b]">
                  <th className="py-3 px-5 font-normal">Event ID</th>
                  <th className="py-3 px-4 font-normal">Flow</th>
                  <th className="py-3 px-4 font-normal">Triage</th>
                  <th className="py-3 px-4 font-normal">Class</th>
                  <th className="py-3 px-4 font-normal">Severity</th>
                  <th className="py-3 px-4 font-normal text-right">P(y|x)</th>
                  <th className="py-3 px-4 font-normal text-right">Entropy</th>
                  <th className="py-3 px-5 font-normal text-right">IF pctl</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[rgba(237,237,237,0.06)]">
                {result.events.map((ev) => (
                  <tr
                    key={ev.event_uid}
                    onClick={() => onInspectEvent(ev.event_uid)}
                    onMouseEnter={(e) => {
                      setHoveredEvent(ev);
                      setCursorPos({ x: e.clientX, y: e.clientY });
                    }}
                    onMouseMove={(e) =>
                      setCursorPos({ x: e.clientX, y: e.clientY })
                    }
                    onMouseLeave={() => setHoveredEvent(null)}
                    className="cursor-pointer"
                  >
                    <td className="py-3 px-5 font-mono font-medium text-[#ededed]">
                      {ev.event_uid}
                    </td>
                    <td className="py-3 px-4 font-mono text-[#a1a1a6] whitespace-nowrap">
                      {ev.src_ip} → {ev.dst_ip}:{ev.dst_port}
                    </td>
                    <td className="py-3 px-4">
                      <TriageBadge category={ev.triage_category} />
                    </td>
                    <td className="py-3 px-4 text-[#ededed]">
                      {ev.predicted_label}
                    </td>
                    <td className="py-3 px-4">
                      <SeverityBadge severity={ev.severity} />
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-[#a1a1a6]">
                      {(ev.supervised_confidence * 100).toFixed(1)}%
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-[#a1a1a6]">
                      {ev.predictive_entropy.toFixed(3)}
                    </td>
                    <td className="py-3 px-5 text-right font-mono text-[#a1a1a6]">
                      p{ev.anomaly_percentile.toFixed(1)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
