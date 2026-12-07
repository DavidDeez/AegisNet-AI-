import React, { useEffect, useState } from 'react';
import {
  FlaskConical,
  Play,
  CheckCircle2,
  AlertTriangle,
  Database,
} from 'lucide-react';
import { aegisApi } from '../api/client';
import type { ModelRunRecord } from '../types/aegis';

interface Props {
  onModelTrained: () => void;
}

export const ModelLabScreen: React.FC<Props> = ({ onModelTrained }) => {
  const [subTab, setSubTab] = useState<
    'benchmark' | 'matrix' | 'train' | 'audit'
  >('benchmark');
  const [activeModel, setActiveModel] = useState<ModelRunRecord | null>(null);
  const [runs, setRuns] = useState<ModelRunRecord[]>([]);
  const [families, setFamilies] = useState<string[]>([]);

  const [splitStrategy, setSplitStrategy] = useState<
    'group_time_aware' | 'stratified'
  >('group_time_aware');
  const [heldOut, setHeldOut] = useState<string[]>(['Botnet', 'WebAttack']);
  const [sampleSize, setSampleSize] = useState(3200);
  const [rfTrees, setRfTrees] = useState(120);
  const [ifTrees, setIfTrees] = useState(150);
  const [seed, setSeed] = useState(42);
  const [training, setTraining] = useState(false);

  const loadModels = async () => {
    const res = await aegisApi.getModelsLab();
    setActiveModel(res.active_model);
    setRuns(res.runs);
    setFamilies(res.available_attack_families);
  };

  useEffect(() => {
    loadModels();
  }, []);

  const toggleFamily = (fam: string) => {
    setHeldOut((prev) =>
      prev.includes(fam) ? prev.filter((x) => x !== fam) : [...prev, fam]
    );
  };

  const handleTrain = async (e: React.FormEvent) => {
    e.preventDefault();
    setTraining(true);
    try {
      const res = await aegisApi.triggerTraining({
        split_strategy: splitStrategy,
        held_out_families: heldOut.length > 0 ? heldOut : ['Botnet'],
        sample_size: sampleSize,
        n_estimators_rf: rfTrees,
        n_estimators_if: ifTrees,
        random_seed: seed,
      });
      setActiveModel(res.model_run);
      await loadModels();
      onModelTrained();
      setSubTab('benchmark');
    } finally {
      setTraining(false);
    }
  };

  if (!activeModel) {
    return (
      <div className="p-8 text-sm text-[#a1a1a6]">
        Loading Model Lab benchmark artifacts…
      </div>
    );
  }

  const closedSet = activeModel.metrics.closed_set;
  const openSet = activeModel.metrics.open_set;
  const calibration = activeModel.metrics.calibration;
  const eda = activeModel.eda_summary;

  return (
    <div className="space-y-6 max-w-6xl mx-auto animate-enter">
      {/* Sub-navigation */}
      <div className="nav-container">
        <button
          type="button"
          className={`nav-tab ${subTab === 'benchmark' ? 'active' : ''}`}
          onClick={() => setSubTab('benchmark')}
        >
          Benchmark ({activeModel.version})
        </button>
        <button
          type="button"
          className={`nav-tab ${subTab === 'matrix' ? 'active' : ''}`}
          onClick={() => setSubTab('matrix')}
        >
          Confusion matrix & calibration
        </button>
        <button
          type="button"
          className={`nav-tab ${subTab === 'train' ? 'active' : ''}`}
          onClick={() => setSubTab('train')}
        >
          Run experiment
        </button>
        <button
          type="button"
          className={`nav-tab ${subTab === 'audit' ? 'active' : ''}`}
          onClick={() => setSubTab('audit')}
        >
          EDA audit & history ({runs.length})
        </button>
      </div>

      {/* Tab 1: Active Model Headline Benchmark */}
      {subTab === 'benchmark' && (
        <div className="aegis-card p-6 space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[rgba(237,237,237,0.08)] pb-4">
            <div>
              <div className="flex items-center gap-2">
                <CheckCircle2
                  className="w-4 h-4 text-[#4cc38a]"
                  strokeWidth={1.5}
                />
                <h2 className="text-base font-medium text-[#ededed]">
                  Active model benchmark — {activeModel.version}
                </h2>
              </div>
              <p className="text-xs text-[#a1a1a6] mt-1">
                Dataset: {activeModel.dataset_name} ({activeModel.dataset_source})
                · Split: <span className="font-mono">{activeModel.split_strategy}</span>
              </p>
            </div>
            <span className="text-xs font-mono tabular-nums px-3 py-1.5 rounded-[6px] bg-[#141415] border border-[rgba(237,237,237,0.08)] text-[#a1a1a6]">
              Train {activeModel.train_rows} · Test {activeModel.test_rows} ·
              Open-set {activeModel.open_set_rows}
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="p-4 rounded-[6px] bg-[#141415] border border-[rgba(237,237,237,0.08)]">
              <div className="text-xs text-[#a1a1a6]">Closed-set accuracy</div>
              <div className="text-2xl font-mono font-medium tabular-nums text-[#4cc38a] mt-1">
                {(activeModel.accuracy * 100).toFixed(2)}%
              </div>
            </div>
            <div className="p-4 rounded-[6px] bg-[#141415] border border-[rgba(237,237,237,0.08)]">
              <div className="text-xs text-[#a1a1a6]">Closed-set macro F1</div>
              <div className="text-2xl font-mono font-medium tabular-nums text-[#5e9eff] mt-1">
                {(activeModel.macro_f1 * 100).toFixed(2)}%
              </div>
            </div>
            <div className="p-4 rounded-[6px] bg-[#141415] border border-[rgba(237,237,237,0.08)]">
              <div className="text-xs text-[#a1a1a6]">Open-set AUROC / AUPRC</div>
              <div className="text-2xl font-mono font-medium tabular-nums text-[#ededed] mt-1">
                {activeModel.open_set_auroc.toFixed(3)}{' '}
                <span className="text-[#6e6e73]">/</span>{' '}
                {activeModel.open_set_auprc.toFixed(3)}
              </div>
            </div>
            <div className="p-4 rounded-[6px] bg-[#141415] border border-[rgba(237,237,237,0.08)]">
              <div className="text-xs text-[#a1a1a6]">Calibration ECE</div>
              <div className="text-2xl font-mono font-medium tabular-nums text-[#e5a03c] mt-1">
                {activeModel.expected_calibration_error.toFixed(4)}
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[rgba(237,237,237,0.08)] text-[#a1a1a6]">
                  <th className="py-2.5 pr-3 font-medium">Known training class</th>
                  <th className="py-2.5 px-3 text-right font-medium">Precision</th>
                  <th className="py-2.5 px-3 text-right font-medium">Recall</th>
                  <th className="py-2.5 px-3 text-right font-medium">F1 score</th>
                  <th className="py-2.5 pl-3 text-right font-medium">Support</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[rgba(237,237,237,0.06)]">
                {closedSet.per_class.map((c) => (
                  <tr
                    key={c.class_name}
                    className="hover:bg-[rgba(237,237,237,0.02)]"
                  >
                    <td className="py-2.5 pr-3 text-[#ededed] font-medium">
                      {c.class_name}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums text-[#5e9eff]">
                      {(c.precision * 100).toFixed(2)}%
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums text-[#4cc38a]">
                      {(c.recall * 100).toFixed(2)}%
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums text-[#ededed] font-medium">
                      {(c.f1_score * 100).toFixed(2)}%
                    </td>
                    <td className="py-2.5 pl-3 text-right font-mono tabular-nums text-[#a1a1a6]">
                      {c.support}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 2: Confusion Matrix & Probability Calibration */}
      {subTab === 'matrix' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="aegis-card p-5 space-y-4">
            <div>
              <h2 className="text-sm font-medium text-[#ededed]">
                Closed-set confusion matrix
              </h2>
              <p className="text-xs text-[#a1a1a6] mt-0.5">
                Evaluated strictly on held-out test split ({activeModel.test_rows} flows)
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-xs font-mono tabular-nums">
                <thead>
                  <tr className="border-b border-[rgba(237,237,237,0.08)] text-[#a1a1a6]">
                    <th className="p-2 text-left font-sans font-medium">
                      True \ Pred
                    </th>
                    {closedSet.class_labels.map((lbl) => (
                      <th
                        key={lbl}
                        className="p-2 text-right font-sans font-medium"
                      >
                        {lbl}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[rgba(237,237,237,0.06)]">
                  {closedSet.confusion_matrix.map((row, rIdx) => (
                    <tr key={rIdx}>
                      <td className="p-2 font-sans font-medium text-[#ededed]">
                        {closedSet.class_labels[rIdx]}
                      </td>
                      {row.map((val, cIdx) => {
                        const isDiag = rIdx === cIdx;
                        return (
                          <td
                            key={cIdx}
                            className={`p-2 text-right ${
                              isDiag && val > 0
                                ? 'bg-[#4cc38a]/12 text-[#4cc38a] font-medium'
                                : val > 0
                                ? 'bg-[#e5484d]/12 text-[#e5484d]'
                                : 'text-[#6e6e73]'
                            }`}
                          >
                            {val}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="aegis-card p-5 space-y-4">
            <div>
              <h2 className="text-sm font-medium text-[#ededed]">
                Probability calibration & open-set metrics
              </h2>
              <p className="text-xs text-[#a1a1a6] mt-0.5">
                {calibration.method} · ECE{' '}
                <span className="font-mono tabular-nums text-[#ededed]">
                  {calibration.calibrated.expected_calibration_error.toFixed(4)}
                </span>
              </p>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="p-3 rounded-[6px] bg-[#141415] border border-[rgba(237,237,237,0.08)]">
                <div className="text-[11px] text-[#a1a1a6]">Recall @ 5% FPR</div>
                <div className="text-sm font-mono font-medium tabular-nums text-[#e5a03c] mt-1">
                  {(openSet.recall_at_5pct_fpr * 100).toFixed(1)}%
                </div>
              </div>
              <div className="p-3 rounded-[6px] bg-[#141415] border border-[rgba(237,237,237,0.08)]">
                <div className="text-[11px] text-[#a1a1a6]">Open-set precision</div>
                <div className="text-sm font-mono font-medium tabular-nums text-[#5e9eff] mt-1">
                  {(openSet.precision_at_threshold * 100).toFixed(1)}%
                </div>
              </div>
              <div className="p-3 rounded-[6px] bg-[#141415] border border-[rgba(237,237,237,0.08)]">
                <div className="text-[11px] text-[#a1a1a6]">Empirical FPR</div>
                <div className="text-sm font-mono font-medium tabular-nums text-[#4cc38a] mt-1">
                  {(openSet.empirical_fpr * 100).toFixed(2)}%
                </div>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-[rgba(237,237,237,0.08)] text-[#a1a1a6]">
                    <th className="py-2 pr-2 font-medium">Confidence bin</th>
                    <th className="py-2 px-2 text-right font-medium">Samples</th>
                    <th className="py-2 px-2 text-right font-medium">Mean conf</th>
                    <th className="py-2 px-2 text-right font-medium">Accuracy</th>
                    <th className="py-2 pl-2 text-right font-medium">|Gap|</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[rgba(237,237,237,0.06)] font-mono tabular-nums">
                  {calibration.calibrated.reliability_bins
                    .filter((b) => b.count > 0)
                    .map((b) => (
                      <tr key={b.bin_range}>
                        <td className="py-2 pr-2 text-[#ededed]">
                          {b.bin_range}
                        </td>
                        <td className="py-2 px-2 text-right text-[#a1a1a6]">
                          {b.count}
                        </td>
                        <td className="py-2 px-2 text-right text-[#5e9eff]">
                          {(b.mean_confidence * 100).toFixed(1)}%
                        </td>
                        <td className="py-2 px-2 text-right text-[#4cc38a]">
                          {(b.empirical_accuracy * 100).toFixed(1)}%
                        </td>
                        <td className="py-2 pl-2 text-right text-[#e5a03c]">
                          {(b.calibration_gap * 100).toFixed(2)}%
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Reproducible Experiment Runner */}
      {subTab === 'train' && (
        <form
          onSubmit={handleTrain}
          className="max-w-2xl aegis-card p-6 space-y-5"
        >
          <div className="flex items-center gap-2">
            <FlaskConical
              className="w-4 h-4 text-[#5e9eff]"
              strokeWidth={1.5}
            />
            <h2 className="text-base font-medium text-[#ededed]">
              Run reproducible training & open-set experiment
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="space-y-1.5">
              <label className="text-[#a1a1a6] block">Split strategy</label>
              <select
                value={splitStrategy}
                onChange={(e) => setSplitStrategy(e.target.value as any)}
                className="w-full aegis-input px-3 py-2"
              >
                <option value="group_time_aware">
                  Group / session-aware (no leakage)
                </option>
                <option value="stratified">Stratified shuffle split</option>
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="text-[#a1a1a6] block">Sample size</label>
              <input
                type="number"
                min={800}
                max={12000}
                value={sampleSize}
                onChange={(e) => setSampleSize(Number(e.target.value))}
                className="w-full aegis-input px-3 py-2 font-mono tabular-nums"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-[#a1a1a6] block">RF estimators</label>
              <input
                type="number"
                min={40}
                max={300}
                value={rfTrees}
                onChange={(e) => setRfTrees(Number(e.target.value))}
                className="w-full aegis-input px-3 py-2 font-mono tabular-nums"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-[#a1a1a6] block">IF estimators</label>
              <input
                type="number"
                min={50}
                max={300}
                value={ifTrees}
                onChange={(e) => setIfTrees(Number(e.target.value))}
                className="w-full aegis-input px-3 py-2 font-mono tabular-nums"
              />
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <label className="text-[#a1a1a6] block">Random seed</label>
              <input
                type="number"
                min={0}
                max={99999}
                value={seed}
                onChange={(e) => setSeed(Number(e.target.value))}
                className="w-full sm:w-40 aegis-input px-3 py-2 font-mono tabular-nums"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs text-[#a1a1a6] block">
              Held-out attack families (excluded from training for open-set evaluation)
            </label>
            <div className="flex flex-wrap gap-2">
              {families.map((fam) => {
                const selected = heldOut.includes(fam);
                return (
                  <button
                    type="button"
                    key={fam}
                    onClick={() => toggleFamily(fam)}
                    className={`px-3 py-1.5 text-xs rounded-[6px] border transition-colors ${
                      selected
                        ? 'bg-[#e5a03c]/15 text-[#e5a03c] border-[#e5a03c]/35'
                        : 'bg-[#141415] text-[#a1a1a6] border-[rgba(237,237,237,0.08)] hover:text-[#ededed]'
                    }`}
                  >
                    {fam} {selected ? '· Held out' : '· Known'}
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="submit"
            disabled={training}
            className="btn-primary w-full py-2.5 px-4 text-xs inline-flex items-center justify-center gap-2"
          >
            <Play className="w-3.5 h-3.5" strokeWidth={1.5} />
            {training
              ? 'Training RF, Platt calibrator & Isolation Forest…'
              : 'Execute reproducible experiment'}
          </button>
        </form>
      )}

      {/* Tab 4: EDA Audit, Model Comparison & Run History */}
      {subTab === 'audit' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="aegis-card p-5 space-y-4">
              <div className="flex items-center gap-2">
                <Database
                  className="w-4 h-4 text-[#5e9eff]"
                  strokeWidth={1.5}
                />
                <h2 className="text-sm font-medium text-[#ededed]">
                  EDA & leakage prevention audit
                </h2>
              </div>
              <div className="text-xs font-mono tabular-nums text-[#a1a1a6]">
                Clean flows: {eda.total_clean_rows} · Max:Min imbalance{' '}
                {eda.imbalance_ratio_max_to_min}:1
              </div>
              <div className="space-y-2 text-xs text-[#ededed]">
                {eda.leakage_prevention_notes.map((note, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-[6px] bg-[#141415] border border-[rgba(237,237,237,0.08)] leading-relaxed"
                  >
                    {note}
                  </div>
                ))}
              </div>
            </div>

            <div className="aegis-card p-5 space-y-4">
              <div className="flex items-center gap-2">
                <AlertTriangle
                  className="w-4 h-4 text-[#e5a03c]"
                  strokeWidth={1.5}
                />
                <h2 className="text-sm font-medium text-[#ededed]">
                  Model comparison & documented limitations
                </h2>
              </div>
              <div className="space-y-2.5 text-xs">
                {activeModel.metrics.model_comparison.map((mc) => (
                  <div
                    key={mc.model_name}
                    className="p-3.5 rounded-[6px] bg-[#141415] border border-[rgba(237,237,237,0.08)] space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[#ededed] font-medium">
                        {mc.model_name}
                      </span>
                      <span className="font-mono text-[#5e9eff]">
                        {mc.headline_metric}
                      </span>
                    </div>
                    <p className="text-[#a1a1a6] leading-relaxed">
                      {mc.strengths}
                    </p>
                    <p className="text-[#e5a03c] leading-relaxed">
                      Limitation: {mc.limitations}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {runs.length > 0 && (
            <div className="aegis-card overflow-hidden">
              <div className="px-5 py-3.5 border-b border-[rgba(237,237,237,0.08)] flex items-center justify-between">
                <h2 className="text-sm font-medium text-[#ededed]">
                  Recorded experiment runs
                </h2>
                <span className="text-xs font-mono tabular-nums text-[#6e6e73]">
                  {runs.length} run{runs.length === 1 ? '' : 's'}
                </span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-[rgba(237,237,237,0.08)] text-[#a1a1a6] bg-[#141415]">
                      <th className="py-2.5 px-4 font-medium">Version</th>
                      <th className="py-2.5 px-3 font-medium">Split</th>
                      <th className="py-2.5 px-3 text-right font-medium">Accuracy</th>
                      <th className="py-2.5 px-3 text-right font-medium">Macro F1</th>
                      <th className="py-2.5 px-3 text-right font-medium">Open-set AUROC</th>
                      <th className="py-2.5 px-4 text-right font-medium">ECE</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[rgba(237,237,237,0.06)] font-mono tabular-nums">
                    {runs.slice(0, 10).map((run) => (
                      <tr
                        key={run.version}
                        className="hover:bg-[rgba(237,237,237,0.02)]"
                      >
                        <td className="py-2.5 px-4 text-[#ededed] font-medium">
                          {run.version}
                        </td>
                        <td className="py-2.5 px-3 text-[#a1a1a6]">
                          {run.split_strategy}
                        </td>
                        <td className="py-2.5 px-3 text-right text-[#4cc38a]">
                          {(run.accuracy * 100).toFixed(2)}%
                        </td>
                        <td className="py-2.5 px-3 text-right text-[#5e9eff]">
                          {(run.macro_f1 * 100).toFixed(2)}%
                        </td>
                        <td className="py-2.5 px-3 text-right text-[#ededed]">
                          {run.open_set_auroc.toFixed(4)}
                        </td>
                        <td className="py-2.5 px-4 text-right text-[#e5a03c]">
                          {run.expected_calibration_error.toFixed(4)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
