"use client";

import type { MetricasModelo } from "@/types/sad";
import { formatPercent } from "@/lib/sad-ui";

interface MetricasModeloCardProps {
  titulo: string;
  subtitulo?: string;
  metricas: MetricasModelo;
  testId?: string;
}

const RESULT_CLASSES = [
  { key: "derrota", label: "Derrota (0)", short: "Derrota" },
  { key: "empate", label: "Empate (1)", short: "Empate" },
  { key: "vitoria", label: "Vitória (2)", short: "Vitória" },
] as const;

function Matrix2x2({ matriz }: { matriz: number[][] }) {
  const vn = matriz?.[0]?.[0] ?? 0;
  const fp = matriz?.[0]?.[1] ?? 0;
  const fn = matriz?.[1]?.[0] ?? 0;
  const vp = matriz?.[1]?.[1] ?? 0;

  return (
    <div className="mt-5">
      <div className="mb-2 flex items-center justify-between">
        <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
          Matriz de Confusão (2×2 • Gols)
        </h4>
        <span className="text-xs text-slate-400">
          Total: {vn + fp + fn + vp} amostras
        </span>
      </div>

      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        <div className="rounded-lg border border-emerald-200 bg-emerald-50/60 p-3.5">
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-xs font-semibold text-emerald-800">
              Verdadeiro Negativo (VN)
            </span>
            <span className="font-mono text-xl font-bold text-emerald-900">
              {vn}
            </span>
          </div>
          <p className="mt-1 text-xs text-emerald-700">
            Real: Não Gol | Previsto: Não Gol
          </p>
        </div>

        <div className="rounded-lg border border-rose-200 bg-rose-50/60 p-3.5">
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-xs font-semibold text-rose-800">
              Falso Positivo (FP)
            </span>
            <span className="font-mono text-xl font-bold text-rose-900">
              {fp}
            </span>
          </div>
          <p className="mt-1 text-xs text-rose-700">
            Real: Não Gol | Previsto: Gol
          </p>
        </div>

        <div className="rounded-lg border border-rose-200 bg-rose-50/60 p-3.5">
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-xs font-semibold text-rose-800">
              Falso Negativo (FN)
            </span>
            <span className="font-mono text-xl font-bold text-rose-900">
              {fn}
            </span>
          </div>
          <p className="mt-1 text-xs text-rose-700">
            Real: Gol | Previsto: Não Gol
          </p>
        </div>

        <div className="rounded-lg border border-emerald-200 bg-emerald-50/60 p-3.5">
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-xs font-semibold text-emerald-800">
              Verdadeiro Positivo (VP)
            </span>
            <span className="font-mono text-xl font-bold text-emerald-900">
              {vp}
            </span>
          </div>
          <p className="mt-1 text-xs text-emerald-700">
            Real: Gol | Previsto: Gol
          </p>
        </div>
      </div>
    </div>
  );
}

function Matrix3x3({ matriz }: { matriz: number[][] }) {
  const total = matriz.reduce(
    (sum, row) =>
      sum + (row?.reduce((rowSum, val) => rowSum + (val ?? 0), 0) ?? 0),
    0
  );

  return (
    <div className="mt-5">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
          Matriz de Confusão (3×3 • Resultado)
        </h4>
        <div className="flex items-center gap-3 text-xs text-slate-500">
          <span className="inline-flex items-center gap-1">
            <span className="h-2.5 w-2.5 rounded-xs border border-emerald-300 bg-emerald-100" />
            Acerto (diagonal)
          </span>
          <span className="text-slate-400">Total: {total} amostras</span>
        </div>
      </div>

      <div className="overflow-x-auto rounded-lg border border-slate-200">
        <table className="w-full min-w-[420px] border-collapse text-xs">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50/90 text-slate-600">
              <th className="px-3 py-2 text-left font-semibold">
                Real ↓ / Previsto →
              </th>
              {RESULT_CLASSES.map((col) => (
                <th
                  key={col.key}
                  className="px-3 py-2 text-center font-semibold"
                >
                  {col.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {RESULT_CLASSES.map((rowMeta, rIdx) => (
              <tr key={rowMeta.key}>
                <th className="bg-slate-50/70 px-3 py-2.5 text-left font-semibold text-slate-700">
                  {rowMeta.label}
                </th>
                {RESULT_CLASSES.map((colMeta, cIdx) => {
                  const value = matriz?.[rIdx]?.[cIdx] ?? 0;
                  const isDiagonal = rIdx === cIdx;
                  return (
                    <td key={colMeta.key} className="p-1.5 text-center">
                      <div
                        className={`rounded-md border px-2 py-2 ${
                          isDiagonal
                            ? "border-emerald-200 bg-emerald-50/80 text-emerald-900"
                            : value > 0
                              ? "border-rose-200 bg-rose-50/60 text-rose-900"
                              : "border-slate-200 bg-slate-50/60 text-slate-600"
                        }`}
                      >
                        <span className="block font-mono text-base font-bold">
                          {value}
                        </span>
                        <span
                          className={`block text-[10px] font-medium ${
                            isDiagonal
                              ? "text-emerald-700"
                              : value > 0
                                ? "text-rose-700"
                                : "text-slate-400"
                          }`}
                        >
                          {isDiagonal ? "Acerto" : "Erro"}
                        </span>
                      </div>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function MetricasModeloCard({
  titulo,
  subtitulo,
  metricas,
  testId,
}: MetricasModeloCardProps) {
  const isMatrix3x3 = metricas.matriz?.length === 3;

  const indicadores = [
    { label: "Acurácia", value: formatPercent(metricas.acuracia) },
    { label: "Precisão", value: formatPercent(metricas.precisao) },
    { label: "Recall", value: formatPercent(metricas.recall) },
    { label: "F1-Score", value: formatPercent(metricas.f1_score) },
  ];

  return (
    <section
      data-testid={testId}
      className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs"
    >
      <div className="border-b border-slate-100 pb-4">
        <h3 className="text-base font-semibold text-slate-900">{titulo}</h3>
        {subtitulo && (
          <p className="mt-0.5 text-xs text-slate-500">{subtitulo}</p>
        )}
      </div>

      {/* 4 Indicadores Principais */}
      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {indicadores.map((ind) => (
          <div
            key={ind.label}
            className="rounded-lg border border-slate-200 bg-slate-50/70 p-3"
          >
            <span className="block text-xs font-medium text-slate-500">
              {ind.label}
            </span>
            <span className="mt-1 block font-mono text-lg font-bold text-slate-900">
              {ind.value}
            </span>
          </div>
        ))}
      </div>

      {isMatrix3x3 ? (
        <Matrix3x3 matriz={metricas.matriz} />
      ) : (
        <Matrix2x2 matriz={metricas.matriz} />
      )}
    </section>
  );
}
