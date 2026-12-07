import React, { useEffect, useState } from 'react';
import {
  Search,
  Download,
  Terminal,
  Copy,
  Check,
  CheckSquare,
  ArrowUpRight,
} from 'lucide-react';
import { aegisApi } from '../api/client';
import type { NetworkEventRecord, ReviewStatus } from '../types/aegis';
import {
  ReviewBadge,
  ScoreMeter,
  SeverityBadge,
  TriageBadge,
} from '../components/Badge';

interface Props {
  selectedEventUid: string | null;
  onSelectEventUid: (uid: string) => void;
  onOpenExplainability: (uid: string) => void;
  onEventUpdated: () => void;
}

export const EventExplorerScreen: React.FC<Props> = ({
  selectedEventUid,
  onSelectEventUid,
  onOpenExplainability,
  onEventUpdated,
}) => {
  const [events, setEvents] = useState<NetworkEventRecord[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);

  const [triageFilter, setTriageFilter] = useState('ALL');
  const [severityFilter, setSeverityFilter] = useState('ALL');
  const [reviewFilter, setReviewFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [onlyAnomalous, setOnlyAnomalous] = useState(false);

  const [selectedBatchUids, setSelectedBatchUids] = useState<string[]>([]);
  const [bulkBusy, setBulkBusy] = useState(false);

  const [detailEvent, setDetailEvent] = useState<NetworkEventRecord | null>(
    null
  );
  const [mitigationRules, setMitigationRules] = useState<{
    suricata_rule: string;
    iptables_command: string;
    nftables_command: string;
    zeek_hunt_query: string;
  } | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const [reviewStatusInput, setReviewStatusInput] =
    useState<ReviewStatus>('UNREVIEWED');
  const [analystNotesInput, setAnalystNotesInput] = useState('');
  const [savingReview, setSavingReview] = useState(false);

  const fetchEvents = async () => {
    setLoading(true);
    try {
      const res = await aegisApi.listEvents({
        limit: 80,
        offset: 0,
        triage_category: triageFilter,
        severity: severityFilter,
        review_status: reviewFilter,
        search: searchQuery,
        only_anomalous: onlyAnomalous,
      });
      setEvents(res.items);
      setTotal(res.total);
      if (!selectedEventUid && res.items.length > 0) {
        onSelectEventUid(res.items[0].event_uid);
      }
    } catch {
      // handled
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, [triageFilter, severityFilter, reviewFilter, onlyAnomalous]);

  useEffect(() => {
    if (!selectedEventUid) {
      setDetailEvent(null);
      setMitigationRules(null);
      return;
    }
    aegisApi
      .getEventDetail(selectedEventUid)
      .then((ev) => {
        setDetailEvent(ev);
        setReviewStatusInput(ev.review_status);
        setAnalystNotesInput(ev.analyst_notes || '');
      })
      .catch(() => setDetailEvent(null));

    aegisApi
      .getEventMitigationRules(selectedEventUid)
      .then(setMitigationRules)
      .catch(() => setMitigationRules(null));
  }, [selectedEventUid]);

  const handleSaveReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!detailEvent) return;
    setSavingReview(true);
    try {
      const updated = await aegisApi.updateEventReview(
        detailEvent.event_uid,
        reviewStatusInput,
        analystNotesInput
      );
      setDetailEvent(updated);
      fetchEvents();
      onEventUpdated();
    } finally {
      setSavingReview(false);
    }
  };

  const toggleSelectRow = (uid: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedBatchUids((prev) =>
      prev.includes(uid) ? prev.filter((x) => x !== uid) : [...prev, uid]
    );
  };

  const handleBulkAction = async (
    status: ReviewStatus,
    customUids?: string[]
  ) => {
    const targets = customUids || selectedBatchUids;
    if (targets.length === 0) return;
    setBulkBusy(true);
    try {
      await aegisApi.bulkUpdateEventReview(
        targets,
        status,
        `Bulk disposition (${status}) applied via Event Explorer.`
      );
      setSelectedBatchUids([]);
      await fetchEvents();
      if (selectedEventUid) {
        const refreshed = await aegisApi.getEventDetail(selectedEventUid);
        setDetailEvent(refreshed);
        setReviewStatusInput(refreshed.review_status);
      }
      onEventUpdated();
    } finally {
      setBulkBusy(false);
    }
  };

  const handleEscalateAllCritical = () => {
    const critUids = events
      .filter(
        (ev) =>
          (ev.severity === 'CRITICAL' ||
            ev.triage_category === 'ANOMALOUS_UNKNOWN') &&
          ev.review_status === 'UNREVIEWED'
      )
      .map((ev) => ev.event_uid);
    if (critUids.length > 0) {
      handleBulkAction('ESCALATED', critUids);
    }
  };

  const copyRule = (key: string, text: string) => {
    navigator.clipboard?.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1800);
  };

  return (
    <div className="space-y-4 animate-enter">
      {/* Filter Bar */}
      <div className="aegis-card p-3 flex flex-wrap items-center gap-2">
        <span className="text-xs font-mono tabular-nums text-[#a1a1a6] px-1">
          {total.toLocaleString()} flows
        </span>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            fetchEvents();
          }}
          className="flex items-center aegis-input px-2.5 py-1.5 w-full sm:w-56"
        >
          <Search
            className="w-3.5 h-3.5 text-[#6e6e73] mr-2 shrink-0"
            strokeWidth={1.5}
          />
          <input
            type="text"
            placeholder="Event UID, IP, or class..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="bg-transparent text-xs text-[#ededed] placeholder-[#6e6e73] focus:outline-none w-full"
          />
        </form>

        <select
          value={triageFilter}
          onChange={(e) => setTriageFilter(e.target.value)}
          className="flex-1 sm:flex-none aegis-input px-2.5 py-1.5 text-xs"
        >
          <option value="ALL">All triage</option>
          <option value="KNOWN_ATTACK">Known attack</option>
          <option value="ANOMALOUS_UNKNOWN">Open-set anomaly</option>
          <option value="UNCERTAIN">High entropy</option>
          <option value="BENIGN">Benign</option>
        </select>

        <select
          value={severityFilter}
          onChange={(e) => setSeverityFilter(e.target.value)}
          className="flex-1 sm:flex-none aegis-input px-2.5 py-1.5 text-xs"
        >
          <option value="ALL">All severity</option>
          <option value="CRITICAL">Critical</option>
          <option value="HIGH">High</option>
          <option value="MEDIUM">Medium</option>
          <option value="LOW">Low</option>
          <option value="INFO">Info</option>
        </select>

        <select
          value={reviewFilter}
          onChange={(e) => setReviewFilter(e.target.value)}
          className="flex-1 sm:flex-none aegis-input px-2.5 py-1.5 text-xs"
        >
          <option value="ALL">All status</option>
          <option value="UNREVIEWED">Unreviewed</option>
          <option value="ESCALATED">Escalated</option>
          <option value="CONFIRMED_THREAT">Confirmed threat</option>
          <option value="FALSE_POSITIVE">False positive</option>
        </select>

        <label className="flex items-center gap-2 text-xs text-[#a1a1a6] hover:text-[#ededed] cursor-pointer px-1">
          <input
            type="checkbox"
            checked={onlyAnomalous}
            onChange={(e) => setOnlyAnomalous(e.target.checked)}
            className="rounded border-[rgba(237,237,237,0.18)] bg-[#141415]"
          />
          IF outliers only
        </label>

        <div className="w-full sm:w-auto sm:ml-auto flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={handleEscalateAllCritical}
            disabled={bulkBusy}
            className="btn-secondary px-2.5 py-1.5 text-xs text-[#e5a03c] truncate"
          >
            Escalate critical
          </button>

          <a
            href={aegisApi.getExportCsvUrl(triageFilter, severityFilter)}
            download="aegisnet_forensic_events.csv"
            className="btn-secondary px-2.5 py-1.5 text-xs inline-flex items-center gap-1.5 shrink-0"
          >
            <Download className="w-3.5 h-3.5" strokeWidth={1.5} />
            Export CSV
          </a>
        </div>
      </div>

      {/* Bulk Triage Bar */}
      {selectedBatchUids.length > 0 && (
        <div className="aegis-card border-l-2 border-l-[#5e9eff] p-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs text-[#ededed]">
            <CheckSquare
              className="w-4 h-4 text-[#5e9eff]"
              strokeWidth={1.5}
            />
            <span className="font-mono tabular-nums">
              {selectedBatchUids.length} flow
              {selectedBatchUids.length === 1 ? '' : 's'} selected
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <button
              type="button"
              disabled={bulkBusy}
              onClick={() => handleBulkAction('CONFIRMED_THREAT')}
              className="px-2.5 py-1 rounded-[6px] bg-[#e5484d]/15 text-[#e5484d] border border-[#e5484d]/30 hover:bg-[#e5484d]/25 transition-colors"
            >
              Confirm threat
            </button>
            <button
              type="button"
              disabled={bulkBusy}
              onClick={() => handleBulkAction('ESCALATED')}
              className="px-2.5 py-1 rounded-[6px] bg-[#e5a03c]/15 text-[#e5a03c] border border-[#e5a03c]/30 hover:bg-[#e5a03c]/25 transition-colors"
            >
              Escalate
            </button>
            <button
              type="button"
              disabled={bulkBusy}
              onClick={() => handleBulkAction('FALSE_POSITIVE')}
              className="px-2.5 py-1 rounded-[6px] bg-[#4cc38a]/15 text-[#4cc38a] border border-[#4cc38a]/30 hover:bg-[#4cc38a]/25 transition-colors"
            >
              False positive
            </button>
            <button
              type="button"
              onClick={() => setSelectedBatchUids([])}
              className="px-2 py-1 text-[#a1a1a6] hover:text-[#ededed] transition-colors"
            >
              Clear
            </button>
          </div>
        </div>
      )}

      {/* Master-Detail Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left Ledger (7 cols) */}
        <div className="lg:col-span-7 aegis-card overflow-hidden">
          <div className="max-h-[460px] lg:max-h-[720px] overflow-x-auto overflow-y-auto">
            <table className="w-full min-w-[600px] text-left border-collapse text-xs">
              <thead className="bg-[#141415] sticky top-0 z-10">
                <tr className="border-b border-[rgba(237,237,237,0.08)] text-[#a1a1a6]">
                  <th className="py-2.5 pl-3 pr-1 w-7">
                    <input
                      type="checkbox"
                      checked={
                        events.length > 0 &&
                        selectedBatchUids.length === events.length
                      }
                      onChange={(e) =>
                        setSelectedBatchUids(
                          e.target.checked ? events.map((x) => x.event_uid) : []
                        )
                      }
                      className="rounded border-[rgba(237,237,237,0.18)] bg-[#141415]"
                    />
                  </th>
                  <th className="py-2.5 px-2 font-medium">Event UID</th>
                  <th className="py-2.5 px-2 font-medium">Flow</th>
                  <th className="py-2.5 px-2 font-medium">Triage</th>
                  <th className="py-2.5 px-2 font-medium">Class</th>
                  <th className="py-2.5 px-2 text-right font-medium">P(y|x)</th>
                  <th className="py-2.5 px-2 text-right font-medium">H(p)</th>
                  <th className="py-2.5 px-3 text-right font-medium">IF pctl</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[rgba(237,237,237,0.06)]">
                {events.map((ev) => {
                  const active = ev.event_uid === selectedEventUid;
                  const checked = selectedBatchUids.includes(ev.event_uid);
                  return (
                    <tr
                      key={ev.event_uid}
                      onClick={() => onSelectEventUid(ev.event_uid)}
                      className={`cursor-pointer transition-colors ${
                        active
                          ? 'bg-[rgba(237,237,237,0.07)]'
                          : checked
                          ? 'bg-[rgba(237,237,237,0.04)]'
                          : 'hover:bg-[rgba(237,237,237,0.02)]'
                      }`}
                    >
                      <td
                        className="py-2.5 pl-3 pr-1"
                        onClick={(e) => toggleSelectRow(ev.event_uid, e)}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => {}}
                          className="rounded border-[rgba(237,237,237,0.18)] bg-[#141415]"
                        />
                      </td>
                      <td className="py-2.5 px-2 font-mono text-[#ededed] font-medium">
                        {ev.event_uid}
                      </td>
                      <td className="py-2.5 px-2 font-mono text-[#a1a1a6]">
                        {ev.src_ip} → :{ev.dst_port}
                      </td>
                      <td className="py-2.5 px-2">
                        <TriageBadge category={ev.triage_category} />
                      </td>
                      <td className="py-2.5 px-2 text-[#ededed] truncate max-w-[130px]">
                        {ev.predicted_label}
                      </td>
                      <td className="py-2.5 px-2 text-right font-mono tabular-nums text-[#ededed]">
                        {(ev.supervised_confidence * 100).toFixed(1)}%
                      </td>
                      <td className="py-2.5 px-2 text-right font-mono tabular-nums text-[#a1a1a6]">
                        {ev.predictive_entropy.toFixed(3)}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums text-[#e5a03c]">
                        p{ev.anomaly_percentile.toFixed(1)}
                      </td>
                    </tr>
                  );
                })}
                {!loading && events.length === 0 && (
                  <tr>
                    <td
                      colSpan={8}
                      className="py-12 text-center text-xs text-[#6e6e73]"
                    >
                      No matching flow records found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right Detail Inspector (5 cols) */}
        <div className="lg:col-span-5 aegis-card p-5 space-y-5">
          {!detailEvent ? (
            <div className="py-16 text-center text-xs text-[#6e6e73]">
              Select a flow record from the ledger to inspect scores and mitigation rules.
            </div>
          ) : (
            <>
              <div className="flex items-start justify-between gap-2 border-b border-[rgba(237,237,237,0.08)] pb-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-sm font-medium text-[#ededed]">
                      {detailEvent.event_uid}
                    </span>
                    <SeverityBadge severity={detailEvent.severity} />
                    <ReviewBadge status={detailEvent.review_status} />
                  </div>
                  <div className="text-xs font-mono text-[#a1a1a6] mt-1.5">
                    {detailEvent.src_ip}:{detailEvent.src_port} →{' '}
                    {detailEvent.dst_ip}:{detailEvent.dst_port}{' '}
                    <span className="text-[#6e6e73]">
                      ({detailEvent.protocol})
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onOpenExplainability(detailEvent.event_uid)}
                  className="btn-secondary px-2.5 py-1.5 text-xs inline-flex items-center gap-1 shrink-0"
                >
                  SHAP waterfall
                  <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={1.5} />
                </button>
              </div>

              {/* Four Separated Scores */}
              <div className="space-y-3 bg-[#141415] border border-[rgba(237,237,237,0.08)] rounded-[6px] p-4">
                <div className="text-xs font-medium text-[#a1a1a6]">
                  Separated probability, entropy & anomaly metrics
                </div>
                <ScoreMeter
                  label="Calibrated top-class P(y|x)"
                  valueText={`${(detailEvent.supervised_confidence * 100).toFixed(1)}% (${detailEvent.predicted_label})`}
                  percent={detailEvent.supervised_confidence * 100}
                  colorClass="bg-[#ededed]"
                  subtitle={`Margin (P₁ − P₂): ${(detailEvent.prediction_margin * 100).toFixed(1)}%`}
                />
                <ScoreMeter
                  label="Known-attack mass (1 − P(Benign))"
                  valueText={`${(detailEvent.known_attack_probability * 100).toFixed(1)}%`}
                  percent={detailEvent.known_attack_probability * 100}
                  colorClass="bg-[#e5484d]"
                />
                <ScoreMeter
                  label="Shannon entropy H(p) / ln(K)"
                  valueText={detailEvent.predictive_entropy.toFixed(4)}
                  percent={detailEvent.predictive_entropy * 100}
                  colorClass="bg-[#5e9eff]"
                />
                <ScoreMeter
                  label="Isolation Forest score (non-probability)"
                  valueText={`${detailEvent.anomaly_score.toFixed(4)} (p${detailEvent.anomaly_percentile.toFixed(1)})`}
                  percent={detailEvent.anomaly_percentile}
                  colorClass="bg-[#e5a03c]"
                />
              </div>

              {/* Decision Rationale */}
              <div className="p-3.5 rounded-[6px] bg-[#141415] border border-[rgba(237,237,237,0.08)] space-y-1">
                <div className="text-xs font-medium text-[#a1a1a6]">
                  Decision rationale
                </div>
                <p className="text-xs text-[#ededed] leading-relaxed">
                  {detailEvent.rationale_text}
                </p>
              </div>

              {/* Defensive Ruleset Synthesis */}
              {mitigationRules && (
                <div className="p-3.5 rounded-[6px] bg-[#141415] border border-[rgba(237,237,237,0.08)] space-y-2.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="inline-flex items-center gap-1.5 font-medium text-[#ededed]">
                      <Terminal
                        className="w-3.5 h-3.5 text-[#a1a1a6]"
                        strokeWidth={1.5}
                      />
                      Defensive ruleset synthesis
                    </span>
                    <span className="text-[11px] text-[#6e6e73]">
                      Click to copy
                    </span>
                  </div>

                  {[
                    {
                      key: 'suricata',
                      label: 'Suricata IDS rule',
                      val: mitigationRules.suricata_rule,
                    },
                    {
                      key: 'nft',
                      label: 'nftables drop command',
                      val: mitigationRules.nftables_command,
                    },
                    {
                      key: 'zeek',
                      label: 'Zeek connection filter',
                      val: mitigationRules.zeek_hunt_query,
                    },
                  ].map((item) => (
                    <div
                      key={item.key}
                      className="p-2.5 rounded-[6px] bg-[#19191b] border border-[rgba(237,237,237,0.06)] space-y-1"
                    >
                      <div className="flex items-center justify-between text-[11px] text-[#a1a1a6]">
                        <span>{item.label}</span>
                        <button
                          type="button"
                          onClick={() => copyRule(item.key, item.val)}
                          className="text-[#a1a1a6] hover:text-[#ededed] inline-flex items-center gap-1 transition-colors"
                        >
                          {copiedKey === item.key ? (
                            <>
                              <Check
                                className="w-3 h-3 text-[#4cc38a]"
                                strokeWidth={1.5}
                              />
                              Copied
                            </>
                          ) : (
                            <>
                              <Copy className="w-3 h-3" strokeWidth={1.5} />
                              Copy
                            </>
                          )}
                        </button>
                      </div>
                      <div className="text-[11px] font-mono text-[#ededed] break-all leading-relaxed">
                        {item.val}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Analyst Disposition Form */}
              <form
                onSubmit={handleSaveReview}
                className="space-y-2.5 border-t border-[rgba(237,237,237,0.08)] pt-4"
              >
                <div className="text-xs font-medium text-[#a1a1a6]">
                  Analyst disposition
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={reviewStatusInput}
                    onChange={(e) =>
                      setReviewStatusInput(e.target.value as ReviewStatus)
                    }
                    className="aegis-input px-2.5 py-2 text-xs"
                  >
                    <option value="UNREVIEWED">Unreviewed</option>
                    <option value="CONFIRMED_THREAT">Confirmed threat</option>
                    <option value="FALSE_POSITIVE">False positive</option>
                    <option value="ESCALATED">Escalated</option>
                  </select>
                  <button
                    type="submit"
                    disabled={savingReview}
                    className="btn-primary px-3 py-2 text-xs"
                  >
                    {savingReview ? 'Saving…' : 'Save disposition'}
                  </button>
                </div>
                <textarea
                  rows={2}
                  placeholder="Investigation notes or PCAP reference…"
                  value={analystNotesInput}
                  onChange={(e) => setAnalystNotesInput(e.target.value)}
                  className="w-full aegis-input p-2.5 text-xs placeholder-[#6e6e73]"
                />
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
