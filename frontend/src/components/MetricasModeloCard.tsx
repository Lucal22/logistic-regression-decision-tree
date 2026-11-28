"use client";

import type { MetricasModelo } from "@/types/sad";
import { formatPercent } from "@/lib/sad-ui";

interface MetricasModeloCardProps {
  titulo: string;
  subtitulo?: string;
  metricas: MetricasModelo;
  testId?: string;
}

export function MetricasModeloCard({
  titulo,
  subtitulo,
  metricas,
  testId,
}: MetricasModeloCardProps) {
  const vn = metricas.matriz?.[0]?.[0] ?? 0;
  const fp = metricas.matriz?.[0]?.[1] ?? 0;
  const fn = metricas.matriz?.[1]?.[0] ?? 0;
  const vp = metricas.matriz?.[1]?.[1] ?? 0;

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

      {/* Matriz de Confusão 2x2 */}
      <div className="mt-5">
        <div className="mb-2 flex items-center justify-between">
          <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Matriz de Confusão
          </h4>
          <span className="text-xs text-slate-400">
            Total: {vn + fp + fn + vp} amostras
          </span>
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {/* matriz[0][0]: Verdadeiro Negativo (VN) */}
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

          {/* matriz[0][1]: Falso Positivo (FP) */}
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

          {/* matriz[1][0]: Falso Negativo (FN) */}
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

          {/* matriz[1][1]: Verdadeiro Positivo (VP) */}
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
    </section>
  );
}
