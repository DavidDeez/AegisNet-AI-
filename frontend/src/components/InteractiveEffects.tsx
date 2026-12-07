import React, { useEffect, useMemo, useRef, useState } from 'react';
import type { NetworkEventRecord } from '../types/aegis';
import { SeverityBadge, TriageBadge } from './Badge';

/**
 * Flat, monochrome AegisNet shield glyph and wordmark.
 */
export const AegisLogo: React.FC<{
  collapsed?: boolean;
  size?: number;
}> = ({ collapsed = false, size = 28 }) => {
  return (
    <div className="flex items-center gap-2.5 select-none">
      <div
        style={{ width: size, height: size }}
        className="shrink-0 flex items-center justify-center"
      >
        <svg
          viewBox="0 0 32 32"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-full"
        >
          <path
            d="M16 3L27 7.8V16.2C27 23.1 22.3 27.9 16 29.6C9.7 27.9 5 23.1 5 16.2V7.8L16 3Z"
            stroke="#ededed"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M16 10.5L11.2 21.5M16 10.5L20.8 21.5M12.9 18.2H19.1"
            stroke="#ededed"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>

      {!collapsed && (
        <span className="text-[16px] leading-none font-medium tracking-[-0.01em] text-[#ededed]">
          AegisNet
        </span>
      )}
    </div>
  );
};

/**
 * Clean button primitive (replaces magnetic pull physics with a quiet 140ms press response).
 */
export const MagneticButton: React.FC<{
  children: React.ReactNode;
  onClick?: () => void;
  className?: string;
  title?: string;
  disabled?: boolean;
  type?: 'button' | 'submit';
}> = ({
  children,
  onClick,
  className = '',
  title,
  disabled = false,
  type = 'button',
}) => {
  return (
    <button
      type={type}
      disabled={disabled}
      title={title}
      onClick={onClick}
      className={`active:scale-[0.98] transition-[background-color,border-color,color,transform] duration-150 ${className}`}
    >
      {children}
    </button>
  );
};

/**
 * Clean static inline text (replaces looping typewriter animation and blinking block cursor).
 */
export const TypewriterText: React.FC<{
  text: string;
  delay?: number;
  className?: string;
}> = ({ text, className = '' }) => {
  return <span className={className}>{text}</span>;
};

/**
 * Precision Circular Telemetry Gauge (flat hairline track, crisp arc, tabular readout).
 */
export const ScoreRing: React.FC<{
  score: number;
  label: string;
  sublabel?: string;
  size?: number;
  strokeWidth?: number;
  color?: string;
}> = ({
  score,
  label,
  sublabel,
  size = 84,
  strokeWidth = 6,
  color,
}) => {
  const clamped = Math.max(0, Math.min(100, score));
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const offset = circumference - (clamped / 100) * circumference;
  const activeColor =
    color ||
    (clamped >= 80 ? '#4cc38a' : clamped >= 50 ? '#5e9eff' : '#e5484d');

  return (
    <div className="flex items-center gap-4">
      <div
        style={{ width: size, height: size }}
        className="relative shrink-0"
      >
        <svg
          width={size}
          height={size}
          style={{ transform: 'rotate(-90deg)' }}
        >
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke="rgba(237, 237, 237, 0.08)"
            strokeWidth={strokeWidth}
            fill="none"
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke={activeColor}
            strokeWidth={strokeWidth}
            fill="none"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            style={{
              transition:
                'stroke-dashoffset 500ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
            strokeLinecap="round"
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-sm font-mono font-medium text-[#ededed] tabular-nums">
            {clamped.toFixed(1)}%
          </span>
        </div>
      </div>
      <div className="min-w-0">
        <div className="text-sm font-medium text-[#ededed] truncate">
          {label}
        </div>
        {sublabel && (
          <div className="text-xs text-[#85858b] mt-0.5 leading-snug">
            {sublabel}
          </div>
        )}
      </div>
    </div>
  );
};

/**
 * 90-Day Telemetry Inspection Matrix (matte neutral ramp + muted sage intensity steps).
 */
export const ActivityHeatmap: React.FC<{ totalEvents: number }> = ({
  totalEvents,
}) => {
  const [selectedCell, setSelectedCell] = useState<{
    index: number;
    level: number;
    flows: number;
  } | null>(null);

  const cells = useMemo(() => {
    return Array.from({ length: 7 * 18 }, (_, idx) => {
      const v = (idx * 17 + totalEvents * 3) % 11;
      if (idx > 118) return Math.min(4, Math.max(2, (totalEvents % 4) + 1));
      if (v < 5) return 0;
      if (v < 7) return 1;
      if (v < 9) return 2;
      if (v === 9) return 3;
      return 4;
    });
  }, [totalEvents]);

  const getColor = (val: number) => {
    if (val === 0) return '#232325';
    if (val === 1) return '#1e352b';
    if (val === 2) return '#285741';
    if (val === 3) return '#388761';
    return '#4cc38a';
  };

  return (
    <div className="aegis-card p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-medium text-[#ededed]">
          Inspection activity across 90 windows
        </h3>
        <div className="flex items-center gap-2 text-xs text-[#85858b]">
          {selectedCell ? (
            <span className="font-mono text-[#ededed]">
              Window {selectedCell.index + 1}: {selectedCell.flows} flows verified
            </span>
          ) : (
            <>
              <span>Less</span>
              {[0, 1, 2, 3, 4].map((lv) => (
                <span
                  key={lv}
                  style={{ backgroundColor: getColor(lv) }}
                  className="w-2.5 h-2.5 rounded-[3px] inline-block"
                />
              ))}
              <span>More</span>
            </>
          )}
        </div>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateRows: 'repeat(7, 1fr)',
          gridAutoFlow: 'column',
          gap: '4px',
        }}
        className="overflow-x-auto pb-1"
      >
        {cells.map((val, i) => (
          <button
            type="button"
            key={i}
            onClick={() =>
              setSelectedCell({
                index: i,
                level: val,
                flows: val * 18 + (i % 7),
              })
            }
            style={{
              width: '12px',
              height: '12px',
              backgroundColor: getColor(val),
              borderRadius: '3px',
            }}
            className={`cursor-pointer transition-opacity duration-150 hover:opacity-80 ${
              selectedCell?.index === i
                ? 'ring-1 ring-[#ededed] ring-offset-1 ring-offset-[#19191b]'
                : ''
            }`}
            title={`Window ${i + 1}: ${val * 18} flows verified`}
          />
        ))}
      </div>
    </div>
  );
};

/**
 * Smooth ease-out counter tween for changed metric figures.
 */
export const AnimatedMetric: React.FC<{
  value: number;
  decimals?: number;
  suffix?: string;
  prefix?: string;
  durationMs?: number;
}> = ({
  value,
  decimals = 0,
  suffix = '',
  prefix = '',
  durationMs = 420,
}) => {
  const [display, setDisplay] = useState<number>(value);
  const prevRef = useRef<number>(value);

  useEffect(() => {
    const startVal = prevRef.current;
    const delta = value - startVal;
    if (Math.abs(delta) < 1e-6) {
      setDisplay(value);
      return;
    }
    const t0 = performance.now();
    let frame = 0;

    const tick = (now: number) => {
      const progress = Math.min(1, (now - t0) / durationMs);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(startVal + delta * eased);
      if (progress < 1) {
        frame = requestAnimationFrame(tick);
      } else {
        prevRef.current = value;
      }
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value, durationMs]);

  const formatted =
    decimals > 0
      ? display.toFixed(decimals)
      : Math.round(display).toLocaleString();

  return (
    <span className="tabular-nums">
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
};

/**
 * Quiet forensic preview popover on desktop row hover.
 */
export const FlowHoverHud: React.FC<{
  event: NetworkEventRecord | null;
  x: number;
  y: number;
}> = ({ event, x, y }) => {
  if (!event) return null;

  const winW = typeof window !== 'undefined' ? window.innerWidth : 1280;
  const winH = typeof window !== 'undefined' ? window.innerHeight : 800;
  const left = Math.min(winW - 336, Math.max(16, x + 16));
  const top = Math.min(winH - 220, Math.max(16, y - 24));

  return (
    <div
      style={{ transform: `translate3d(${left}px, ${top}px, 0)` }}
      className="hidden md:block fixed top-0 left-0 z-50 w-80 pointer-events-none aegis-modal p-4 space-y-3 text-xs"
    >
      <div className="flex items-center justify-between border-b border-[rgba(237,237,237,0.08)] pb-2.5">
        <span className="font-mono font-medium text-[#ededed]">
          {event.event_uid}
        </span>
        <div className="flex items-center gap-2">
          <TriageBadge category={event.triage_category} />
          <SeverityBadge severity={event.severity} />
        </div>
      </div>

      <div className="px-3 py-2 rounded-lg bg-[#141415] border border-[rgba(237,237,237,0.08)] flex items-center justify-between font-mono text-[11px]">
        <span className="text-[#a1a1a6]">
          {event.src_ip}:{event.src_port}
        </span>
        <span className="text-[#85858b]">{event.protocol}</span>
        <span className="text-[#ededed]">
          {event.dst_ip}:{event.dst_port}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-3 font-mono text-[11px]">
        <div className="flex justify-between">
          <span className="text-[#85858b]">Confidence</span>
          <span className="text-[#ededed]">
            {(event.supervised_confidence * 100).toFixed(1)}%
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-[#85858b]">Attack mass</span>
          <span className="text-[#ededed]">
            {(event.known_attack_probability * 100).toFixed(1)}%
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-[#85858b]">Entropy</span>
          <span className="text-[#ededed]">
            {event.predictive_entropy.toFixed(3)}
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-[#85858b]">IF percentile</span>
          <span className="text-[#ededed]">
            p{event.anomaly_percentile.toFixed(1)}
          </span>
        </div>
      </div>

      {event.rationale_text && (
        <p className="text-xs text-[#a1a1a6] line-clamp-2 border-t border-[rgba(237,237,237,0.08)] pt-2.5 leading-relaxed">
          {event.rationale_text}
        </p>
      )}
    </div>
  );
};
