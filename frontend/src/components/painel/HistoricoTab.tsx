"use client";

import { useEffect, useState } from "react";
import { Loader2, RefreshCw } from "lucide-react";
import { listarSimulacoes } from "@/services/api";
import type {
  ModeloGolResultado,
  ModeloResultadoPartida,
  SimulacaoResponse,
} from "@/types/sad";
import {
  formatDateTimePtBr,
  formatPercent,
  getResultadoPartidaStyle,
  getResultadoPrincipalProb,
  getTendenciaStyle,
} from "@/lib/sad-ui";
import { ApiErrorAlert } from "@/components/painel/ApiErrorAlert";

function PredicaoDuplaCell({
  gol,
  resultado,
}: {
  gol: ModeloGolResultado;
  resultado: ModeloResultadoPartida;
}) {
  const marcaGol = gol.classePredicao === 1;
  const resultadoStyle = getResultadoPartidaStyle(
    resultado.rotulo,
    resultado.classePredicao
  );
  const probPrincipal = getResultadoPrincipalProb(resultado);

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-1.5">
        <span
          className={`inline-flex w-fit items-center rounded-full border px-2 py-0.5 text-xs font-semibold ${
            marcaGol
              ? "border-emerald-200 bg-emerald-50 text-emerald-700"
              : "border-rose-200 bg-rose-50 text-rose-700"
          }`}
        >
          {marcaGol ? "Gol (1)" : "Não Gol (0)"}
        </span>
        <span className="font-mono text-xs text-slate-500">
          {formatPercent(gol.probabilidadeGol)}
        </span>
      </div>

      <div className="flex items-center gap-1.5">
        <span
          className={`inline-flex w-fit items-center rounded-full border px-2 py-0.5 text-xs font-semibold ${resultadoStyle.badgeClass}`}
        >
          {resultadoStyle.label}
        </span>
        <span className="font-mono text-xs text-slate-500">
          {formatPercent(probPrincipal)}
        </span>
      </div>
    </div>
  );
}

export function HistoricoTab() {
  const [simulacoes, setSimulacoes] = useState<SimulacaoResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState<unknown>(null);

  const handleRefresh = async () => {
    setLoading(true);
    setApiError(null);
    try {
      const response = await listarSimulacoes();
      setSimulacoes(response);
    } catch (err) {
      setApiError(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;

    listarSimulacoes()
      .then((response) => {
        if (active) {
          setSimulacoes(response);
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
    <div className="space-y-4">
      <div className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-white p-5 shadow-xs sm:flex-row sm:items-center">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Histórico de Simulações Salvas
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Registros persistidos no PostgreSQL com predições de gol e resultado
            da partida para ambos os modelos.
          </p>
        </div>

        <button
          type="button"
          data-testid="btn-atualizar-historico"
          disabled={loading}
          onClick={handleRefresh}
          className="inline-flex w-fit items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900 disabled:opacity-50"
        >
          <RefreshCw
            className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
            aria-hidden="true"
          />
          <span>Atualizar Histórico</span>
        </button>
      </div>

      {apiError ? <ApiErrorAlert error={apiError} /> : null}

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
        {loading && simulacoes.length === 0 ? (
          <div
            data-testid="loading-historico"
            className="flex min-h-[240px] items-center justify-center p-8"
          >
            <div className="flex items-center gap-2.5 text-sm text-slate-600">
              <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
              <span>Carregando histórico de simulações...</span>
            </div>
          </div>
        ) : simulacoes.length === 0 ? (
          <div
            data-testid="estado-vazio-historico"
            className="p-10 text-center text-sm text-slate-500"
          >
            Nenhuma simulação encontrada no histórico até o momento.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table
              data-testid="tabela-historico"
              className="w-full min-w-[920px] border-collapse text-left text-sm"
            >
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <th className="px-4 py-3">ID</th>
                  <th className="px-4 py-3">Data / Hora</th>
                  <th className="px-4 py-3">Árvore de Decisão (Gol / Res.)</th>
                  <th className="px-4 py-3">
                    Regressão Logística (Gol / Res.)
                  </th>
                  <th className="px-4 py-3">Tendência Ofensiva</th>
                  <th className="px-4 py-3">Recomendação Tática</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {simulacoes.map((item) => {
                  const tendenciaStyle = getTendenciaStyle(
                    item.tendenciaOfensiva
                  );
                  return (
                    <tr
                      key={item.id}
                      data-testid={`historico-row-${item.id}`}
                      className="align-top hover:bg-slate-50/60"
                    >
                      <td className="px-4 py-3.5 font-mono text-xs font-semibold text-slate-700">
                        #{item.id}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-xs text-slate-600">
                        {formatDateTimePtBr(item.dataHoraSimulacao)}
                      </td>
                      <td className="px-4 py-3.5">
                        <PredicaoDuplaCell
                          gol={item.predicaoGol.arvoreDecisao}
                          resultado={item.predicaoResultado.arvoreDecisao}
                        />
                      </td>
                      <td className="px-4 py-3.5">
                        <PredicaoDuplaCell
                          gol={item.predicaoGol.regressaoLogistica}
                          resultado={item.predicaoResultado.regressaoLogistica}
                        />
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${tendenciaStyle.badgeClass}`}
                        >
                          {item.tendenciaOfensiva}
                        </span>
                      </td>
                      <td className="max-w-md px-4 py-3.5 text-xs leading-relaxed text-slate-700">
                        {item.recomendacaoTatica}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
