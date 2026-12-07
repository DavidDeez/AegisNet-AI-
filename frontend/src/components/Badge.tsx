import React from 'react';
import type { ReviewStatus, SeverityLevel, TriageCategory } from '../types/aegis';

export const TriageBadge: React.FC<{ category: TriageCategory }> = ({
  category,
}) => {
  const styles: Record<
    TriageCategory,
    { dot: string; label: string; text: string }
  > = {
    KNOWN_ATTACK: {
      dot: 'bg-[#e5484d]',
      text: 'text-[#ededed]',
      label: 'Known attack',
    },
    ANOMALOUS_UNKNOWN: {
      dot: 'bg-[#e5a03c]',
      text: 'text-[#ededed]',
      label: 'Open-set anomaly',
    },
    UNCERTAIN: {
      dot: 'bg-[#5e9eff]',
      text: 'text-[#ededed]',
      label: 'Uncertain',
    },
    BENIGN: {
      dot: 'bg-[#4cc38a]',
      text: 'text-[#a1a1a6]',
      label: 'Benign',
    },
  };

  const cfg = styles[category] || {
    dot: 'bg-[#85858b]',
    text: 'text-[#a1a1a6]',
    label: category,
  };

  return (
    <span
      className={`inline-flex items-center gap-2 px-2 py-0.5 text-xs font-normal rounded-[6px] bg-[#232325] border border-[rgba(237,237,237,0.08)] whitespace-nowrap ${cfg.text}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${cfg.dot}`} />
      {cfg.label}
    </span>
  );
};

export const SeverityBadge: React.FC<{ severity: SeverityLevel }> = ({
  severity,
}) => {
  const styles: Record<SeverityLevel, { color: string; label: string }> = {
    CRITICAL: { color: 'text-[#e5484d]', label: 'Critical' },
    HIGH: { color: 'text-[#e5a03c]', label: 'High' },
    MEDIUM: { color: 'text-[#d4b054]', label: 'Medium' },
    LOW: { color: 'text-[#5e9eff]', label: 'Low' },
    INFO: { color: 'text-[#85858b]', label: 'Info' },
  };

  const cfg = styles[severity] || styles.INFO;

  return (
    <span
      className={`inline-flex items-center text-xs font-mono font-medium whitespace-nowrap ${cfg.color}`}
    >
      {cfg.label}
    </span>
  );
};

export const ReviewBadge: React.FC<{ status: ReviewStatus }> = ({ status }) => {
  const styles: Record<ReviewStatus, { dot: string; label: string }> = {
    UNREVIEWED: { dot: 'bg-[#85858b]', label: 'Unreviewed' },
    CONFIRMED_THREAT: { dot: 'bg-[#e5484d]', label: 'Confirmed threat' },
    FALSE_POSITIVE: { dot: 'bg-[#4cc38a]', label: 'False positive' },
    ESCALATED: { dot: 'bg-[#e5a03c]', label: 'Escalated' },
  };

  const cfg = styles[status] || styles.UNREVIEWED;

  return (
    <span className="inline-flex items-center gap-1.5 text-xs text-[#a1a1a6] whitespace-nowrap">
      <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${cfg.dot}`} />
      {cfg.label}
    </span>
  );
};

export const ScoreMeter: React.FC<{
  label: string;
  valueText: string;
  percent: number;
  colorClass?: string;
  subtitle?: string;
}> = ({
  label,
  valueText,
  percent,
  colorClass = 'bg-[#5e9eff]',
  subtitle,
}) => {
  const clamped = Math.max(0, Math.min(100, percent));
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-xs">
        <span className="text-[#a1a1a6]">{label}</span>
        <span className="font-mono font-medium text-[#ededed] tabular-nums">
          {valueText}
        </span>
      </div>
      <div className="h-1.5 w-full bg-[#232325] rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-[width] duration-300 ease-out ${colorClass}`}
          style={{ width: `${clamped}%` }}
        />
      </div>
      {subtitle && (
        <p className="text-xs text-[#85858b] leading-snug">{subtitle}</p>
      )}
    </div>
  );
};
