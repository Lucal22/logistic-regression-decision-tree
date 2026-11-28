"use client";

import { useEffect, useState } from "react";
import { Info, Loader2, RefreshCw } from "lucide-react";
import { buscarMetricasGlobais } from "@/services/api";
import type { MetricasGlobaisResponse } from "@/types/sad";
import { MetricasModeloCard } from "@/components/MetricasModeloCard";
import { ApiErrorAlert } from "@/components/painel/ApiErrorAlert";

export function MetricasTab() {
  const [data, setData] = useState<MetricasGlobaisResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState<unknown>(null);

  const handleRefresh = async () => {
    setLoading(true);
    setApiError(null);
    try {
      const response = await buscarMetricasGlobais();
      setData(response);
    } catch (err) {
      setApiError(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;

    buscarMetricasGlobais()
      .then((response) => {
        if (active) {
          setData(response);
          setApiError(null);
        }
      })
      .catch((err) => {
        if (active) {
          setApiError(err);
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-white p-5 shadow-xs sm:flex-row sm:items-center">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Desempenho Global dos Dados Coletados
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Comparativo técnico oficial entre Regressão Logística e Árvore de
            Decisão para Predição de Gols (binária) e Resultado da Partida
            (multiclasse).
          </p>
        </div>

        <button
          type="button"
          data-testid="btn-atualizar-metricas"
          disabled={loading}
          onClick={handleRefresh}
          className="inline-flex w-fit items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900 disabled:opacity-50"
        >
          <RefreshCw
            className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
            aria-hidden="true"
          />
          <span>Atualizar Métricas</span>
        </button>
      </div>

      {apiError ? <ApiErrorAlert error={apiError} /> : null}

      {loading && !data ? (
        <div
          data-testid="loading-metricas"
          className="flex min-h-[260px] items-center justify-center rounded-xl border border-slate-200 bg-white p-8"
        >
          <div className="flex items-center gap-2.5 text-sm text-slate-600">
            <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
            <span>Carregando métricas da base histórica...</span>
          </div>
        </div>
      ) : data ? (
        <div className="space-y-8">
          {/* Seção 1: Métricas — Predição de Gols (Binário) */}
          <section className="space-y-3">
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                1. Métricas — Predição de Gols (Binário)
              </h3>
              <p className="mt-0.5 text-xs text-slate-500">
                Classificação binária entre Não Marca Gol (0) e Marca Gol (1).
              </p>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <MetricasModeloCard
                titulo="Regressão Logística — Gols"
                subtitulo="Base histórica oficial (dados coletados)"
                metricas={data.predicaoGol.regressaoLogistica}
                testId="card-global-regressao-logistica"
              />
              <MetricasModeloCard
                titulo="Árvore de Decisão — Gols"
                subtitulo="Base histórica oficial (dados coletados)"
                metricas={data.predicaoGol.arvoreDecisao}
                testId="card-global-arvore-decisao"
              />
            </div>
          </section>

          {/* Seção 2: Métricas — Predição de Resultado (Multiclasse) */}
          <section className="space-y-3">
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                2. Métricas — Predição de Resultado: Vitória / Empate / Derrota
                (Multiclasse)
              </h3>
              <p className="mt-0.5 text-xs text-slate-500">
                Classificação multiclasse avaliada com matriz de confusão 3×3.
              </p>
            </div>

            <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50/70 p-4 text-xs leading-relaxed text-amber-900">
              <Info
                className="mt-0.5 h-4 w-4 shrink-0 text-amber-700"
                aria-hidden="true"
              />
              <div>
                <span className="font-semibold">
                  Nota sobre a classe Empate (1) na base histórica:
                </span>{" "}
                Empates possuem menor representatividade amostral e exibem
                estatísticas intermediárias próximas às fronteiras de Vitória e
                Derrota, o que naturalmente gera maior confusão com as classes
                extremas na matriz 3×3.
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <MetricasModeloCard
                titulo="Regressão Logística — Resultado"
                subtitulo="Base histórica oficial (Derrota / Empate / Vitória)"
                metricas={data.predicaoResultado.regressaoLogistica}
                testId="card-global-regressao-resultado"
              />
              <MetricasModeloCard
                titulo="Árvore de Decisão — Resultado"
                subtitulo="Base histórica oficial (Derrota / Empate / Vitória)"
                metricas={data.predicaoResultado.arvoreDecisao}
                testId="card-global-arvore-resultado"
              />
            </div>
          </section>
        </div>
      ) : null}
    </div>
  );
}
