"use client";

import { useState } from "react";
import { Database, Loader2, Play, Plus, Trash2 } from "lucide-react";
import { executarTesteManual } from "@/services/api";
import type {
  LocalPartida,
  PartidaTesteManualItem,
  ResultadoPartidaCodigo,
  TesteManualResponse,
} from "@/types/sad";
import { MetricasModeloCard } from "@/components/MetricasModeloCard";
import { ApiErrorAlert } from "@/components/painel/ApiErrorAlert";

interface LinhaTesteManual {
  uid: string;
  chutes: number;
  possePercent: number;
  passes: number;
  escanteios: number;
  local: LocalPartida;
  marcouGolReal: 0 | 1;
  resPartida: ResultadoPartidaCodigo;
}

const CENARIOS_PADRAO_12: Omit<LinhaTesteManual, "uid">[] = [
  // 6 cenários com marcouGolReal: 1 (4 Vitórias, 2 Empates)
  {
    chutes: 19,
    possePercent: 66,
    passes: 540,
    escanteios: 9,
    local: "mandante",
    marcouGolReal: 1,
    resPartida: 2,
  },
  {
    chutes: 16,
    possePercent: 61,
    passes: 485,
    escanteios: 8,
    local: "mandante",
    marcouGolReal: 1,
    resPartida: 2,
  },
  {
    chutes: 14,
    possePercent: 54,
    passes: 430,
    escanteios: 7,
    local: "mandante",
    marcouGolReal: 1,
    resPartida: 1,
  },
  {
    chutes: 15,
    possePercent: 41,
    passes: 330,
    escanteios: 6,
    local: "visitante",
    marcouGolReal: 1,
    resPartida: 2,
  },
  {
    chutes: 13,
    possePercent: 48,
    passes: 390,
    escanteios: 5,
    local: "visitante",
    marcouGolReal: 1,
    resPartida: 1,
  },
  {
    chutes: 17,
    possePercent: 58,
    passes: 460,
    escanteios: 7,
    local: "visitante",
    marcouGolReal: 1,
    resPartida: 2,
  },
  // 6 cenários com marcouGolReal: 0 (4 Derrotas, 2 Empates — nunca Vitória 2)
  {
    chutes: 4,
    possePercent: 32,
    passes: 250,
    escanteios: 2,
    local: "visitante",
    marcouGolReal: 0,
    resPartida: 0,
  },
  {
    chutes: 3,
    possePercent: 28,
    passes: 215,
    escanteios: 1,
    local: "visitante",
    marcouGolReal: 0,
    resPartida: 0,
  },
  {
    chutes: 6,
    possePercent: 39,
    passes: 295,
    escanteios: 2,
    local: "mandante",
    marcouGolReal: 0,
    resPartida: 0,
  },
  {
    chutes: 5,
    possePercent: 44,
    passes: 340,
    escanteios: 3,
    local: "visitante",
    marcouGolReal: 0,
    resPartida: 1,
  },
  {
    chutes: 7,
    possePercent: 47,
    passes: 360,
    escanteios: 3,
    local: "mandante",
    marcouGolReal: 0,
    resPartida: 1,
  },
  {
    chutes: 2,
    possePercent: 25,
    passes: 190,
    escanteios: 1,
    local: "visitante",
    marcouGolReal: 0,
    resPartida: 0,
  },
];

function createRowId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function createInitialRows(): LinhaTesteManual[] {
  return [
    {
      uid: "row-init-1",
      chutes: 18,
      possePercent: 64,
      passes: 510,
      escanteios: 8,
      local: "mandante",
      marcouGolReal: 1,
      resPartida: 2,
    },
    {
      uid: "row-init-2",
      chutes: 4,
      possePercent: 30,
      passes: 230,
      escanteios: 2,
      local: "visitante",
      marcouGolReal: 0,
      resPartida: 0,
    },
  ];
}

export function TesteManualTab() {
  const [linhas, setLinhas] = useState<LinhaTesteManual[]>(createInitialRows);
  const [loading, setLoading] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [apiError, setApiError] = useState<unknown>(null);
  const [resultado, setResultado] = useState<TesteManualResponse | null>(null);

  const handleAddRow = () => {
    setValidationError(null);
    setLinhas((prev) => [
      ...prev,
      {
        uid: createRowId(),
        chutes: 10,
        possePercent: 50,
        passes: 380,
        escanteios: 4,
        local: "mandante",
        marcouGolReal: 1,
        resPartida: 1,
      },
    ]);
  };

  const handleRemoveRow = (uid: string) => {
    setValidationError(null);
    setLinhas((prev) => prev.filter((item) => item.uid !== uid));
  };

  const handleLoad12Scenarios = () => {
    setValidationError(null);
    setApiError(null);
    setLinhas(
      CENARIOS_PADRAO_12.map((cenario, idx) => ({
        ...cenario,
        uid: `preset-12-${idx + 1}`,
      }))
    );
  };

  const updateRow = <K extends keyof LinhaTesteManual>(
    uid: string,
    field: K,
    value: LinhaTesteManual[K]
  ) => {
    setValidationError(null);
    setLinhas((prev) =>
      prev.map((row) => (row.uid === uid ? { ...row, [field]: value } : row))
    );
  };

  const handleRunBatch = async () => {
    setValidationError(null);
    setApiError(null);

    if (linhas.length === 0) {
      setValidationError(
        "Adicione pelo menos uma partida na tabela antes de executar a avaliação."
      );
      return;
    }

    const invalidIndex = linhas.findIndex(
      (row) =>
        !Number.isFinite(row.chutes) ||
        row.chutes < 0 ||
        !Number.isInteger(row.chutes) ||
        !Number.isFinite(row.possePercent) ||
        row.possePercent < 0 ||
        row.possePercent > 100 ||
        !Number.isFinite(row.passes) ||
        row.passes < 0 ||
        !Number.isInteger(row.passes) ||
        !Number.isFinite(row.escanteios) ||
        row.escanteios < 0 ||
        !Number.isInteger(row.escanteios) ||
        (row.resPartida !== 0 && row.resPartida !== 1 && row.resPartida !== 2)
    );

    if (invalidIndex !== -1) {
      setValidationError(
        `Verifique os valores da linha ${invalidIndex + 1}: chutes, passes e escanteios devem ser inteiros >= 0, posse entre 0% e 100%, e resultado real válido.`
      );
      return;
    }

    const partidas: PartidaTesteManualItem[] = linhas.map((row) => ({
      chutes: row.chutes,
      posseDeBola: Number((row.possePercent / 100).toFixed(4)),
      passes: row.passes,
      escanteios: row.escanteios,
      local: row.local,
      marcouGolReal: row.marcouGolReal,
      resPartida: row.resPartida,
    }));

    setLoading(true);
    try {
      const res = await executarTesteManual({ partidas });
      setResultado(res);
    } catch (err) {
      setApiError(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex flex-col justify-between gap-4 border-b border-slate-100 pb-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Avaliação em Lote com Gabarito
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Edite as partidas diretamente na tabela abaixo e informe o
              gabarito de gol e resultado real para avaliar ambas as matrizes de
              confusão.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              data-testid="btn-carregar-12-cenarios"
              onClick={handleLoad12Scenarios}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900"
            >
              <Database className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Carregar 12 Cenários Padrão</span>
            </button>

            <button
              type="button"
              data-testid="btn-adicionar-partida"
              onClick={handleAddRow}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-100"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>+ Adicionar Partida</span>
            </button>
          </div>
        </div>

        {/* Tabela Interativa Editável */}
        <div className="mt-4 overflow-x-auto">
          <table
            data-testid="tabela-teste-manual"
            className="w-full min-w-[880px] border-collapse text-left text-sm"
          >
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <th className="px-3 py-2.5">#</th>
                <th className="px-3 py-2.5">Chutes</th>
                <th className="px-3 py-2.5">Posse (%)</th>
                <th className="px-3 py-2.5">Passes</th>
                <th className="px-3 py-2.5">Escanteios</th>
                <th className="px-3 py-2.5">Local</th>
                <th className="px-3 py-2.5">Marcou Gol?</th>
                <th className="px-3 py-2.5">Resultado Real</th>
                <th className="px-3 py-2.5 text-right">Ação</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {linhas.length === 0 ? (
                <tr>
                  <td
                    colSpan={9}
                    className="px-3 py-8 text-center text-sm text-slate-500"
                  >
                    Nenhuma partida na tabela. Clique em &quot;+ Adicionar
                    Partida&quot; ou &quot;Carregar 12 Cenários Padrão&quot;.
                  </td>
                </tr>
              ) : (
                linhas.map((row, idx) => (
                  <tr key={row.uid} className="hover:bg-slate-50/50">
                    <td className="px-3 py-2 font-mono text-xs text-slate-500">
                      {idx + 1}
                    </td>
                    <td className="px-3 py-2">
                      <input
                        type="number"
                        min={0}
                        step={1}
                        aria-label={`Chutes da partida ${idx + 1}`}
                        data-testid={`lote-input-chutes-${idx}`}
                        value={Number.isNaN(row.chutes) ? "" : row.chutes}
                        onChange={(e) =>
                          updateRow(
                            row.uid,
                            "chutes",
                            e.target.value === "" ? NaN : Number(e.target.value)
                          )
                        }
                        className="w-20 rounded-md border border-slate-300 bg-white px-2 py-1.5 font-mono text-xs text-slate-900 focus:border-slate-900 focus:outline-none"
                      />
                    </td>
                    <td className="px-3 py-2">
                      <input
                        type="number"
                        min={0}
                        max={100}
                        step="any"
                        aria-label={`Posse em porcentagem da partida ${idx + 1}`}
                        data-testid={`lote-input-posse-${idx}`}
                        value={
                          Number.isNaN(row.possePercent) ? "" : row.possePercent
                        }
                        onChange={(e) =>
                          updateRow(
                            row.uid,
                            "possePercent",
                            e.target.value === "" ? NaN : Number(e.target.value)
                          )
                        }
                        className="w-20 rounded-md border border-slate-300 bg-white px-2 py-1.5 font-mono text-xs text-slate-900 focus:border-slate-900 focus:outline-none"
                      />
                    </td>
                    <td className="px-3 py-2">
                      <input
                        type="number"
                        min={0}
                        step={1}
                        aria-label={`Passes da partida ${idx + 1}`}
                        data-testid={`lote-input-passes-${idx}`}
                        value={Number.isNaN(row.passes) ? "" : row.passes}
                        onChange={(e) =>
                          updateRow(
                            row.uid,
                            "passes",
                            e.target.value === "" ? NaN : Number(e.target.value)
                          )
                        }
                        className="w-24 rounded-md border border-slate-300 bg-white px-2 py-1.5 font-mono text-xs text-slate-900 focus:border-slate-900 focus:outline-none"
                      />
                    </td>
                    <td className="px-3 py-2">
                      <input
                        type="number"
                        min={0}
                        step={1}
                        aria-label={`Escanteios da partida ${idx + 1}`}
                        data-testid={`lote-input-escanteios-${idx}`}
                        value={
                          Number.isNaN(row.escanteios) ? "" : row.escanteios
                        }
                        onChange={(e) =>
                          updateRow(
                            row.uid,
                            "escanteios",
                            e.target.value === "" ? NaN : Number(e.target.value)
                          )
                        }
                        className="w-20 rounded-md border border-slate-300 bg-white px-2 py-1.5 font-mono text-xs text-slate-900 focus:border-slate-900 focus:outline-none"
                      />
                    </td>
                    <td className="px-3 py-2">
                      <select
                        aria-label={`Local da partida ${idx + 1}`}
                        data-testid={`lote-select-local-${idx}`}
                        value={row.local}
                        onChange={(e) =>
                          updateRow(
                            row.uid,
                            "local",
                            e.target.value as LocalPartida
                          )
                        }
                        className="rounded-md border border-slate-300 bg-white px-2 py-1.5 text-xs text-slate-900 focus:border-slate-900 focus:outline-none"
                      >
                        <option value="mandante">Mandante</option>
                        <option value="visitante">Visitante</option>
                      </select>
                    </td>
                    <td className="px-3 py-2">
                      <select
                        aria-label={`Marcou gol na partida ${idx + 1}`}
                        data-testid={`lote-select-gol-${idx}`}
                        value={row.marcouGolReal}
                        onChange={(e) =>
                          updateRow(
                            row.uid,
                            "marcouGolReal",
                            Number(e.target.value) as 0 | 1
                          )
                        }
                        className="rounded-md border border-slate-300 bg-white px-2 py-1.5 text-xs font-medium text-slate-900 focus:border-slate-900 focus:outline-none"
                      >
                        <option value={1}>Sim (1)</option>
                        <option value={0}>Não (0)</option>
                      </select>
                    </td>
                    <td className="px-3 py-2">
                      <select
                        aria-label={`Resultado real da partida ${idx + 1}`}
                        data-testid={`select-resultado-${idx}`}
                        value={row.resPartida}
                        onChange={(e) =>
                          updateRow(
                            row.uid,
                            "resPartida",
                            Number(e.target.value) as ResultadoPartidaCodigo
                          )
                        }
                        className="rounded-md border border-slate-300 bg-white px-2 py-1.5 text-xs font-medium text-slate-900 focus:border-slate-900 focus:outline-none"
                      >
                        <option value={2}>Vitória (2)</option>
                        <option value={1}>Empate (1)</option>
                        <option value={0}>Derrota (0)</option>
                      </select>
                    </td>
                    <td className="px-3 py-2 text-right">
                      <button
                        type="button"
                        aria-label={`Remover partida ${idx + 1}`}
                        data-testid={`btn-remover-partida-${idx}`}
                        onClick={() => handleRemoveRow(row.uid)}
                        className="inline-flex items-center justify-center rounded-md p-1.5 text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {validationError && (
          <p
            role="alert"
            data-testid="erro-validacao-lote"
            className="mt-4 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700"
          >
            {validationError}
          </p>
        )}

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
          <span className="text-xs text-slate-500">
            Total na tabela:{" "}
            <strong className="font-semibold text-slate-800">
              {linhas.length}
            </strong>{" "}
            {linhas.length === 1 ? "partida" : "partidas"}
          </span>

          <button
            type="button"
            data-testid="btn-executar-lote"
            disabled={loading}
            onClick={handleRunBatch}
            className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-400"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>Avaliando Lote...</span>
              </>
            ) : (
              <>
                <Play className="h-4 w-4" aria-hidden="true" />
                <span>Executar Avaliação do Lote</span>
              </>
            )}
          </button>
        </div>
      </section>

      {apiError ? <ApiErrorAlert error={apiError} /> : null}

      {resultado && (
        <div className="space-y-6">
          <div
            data-testid="resultado-total-partidas"
            className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-5 py-3.5 shadow-xs"
          >
            <span className="text-sm font-medium text-slate-700">
              Avaliação em Lote Concluída
            </span>
            <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 font-mono text-xs font-semibold text-slate-900">
              Total de partidas avaliadas: {resultado.totalPartidas}
            </span>
          </div>

          {/* Resultados: Predição de Gols (2x2) */}
          <div className="space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              1. Desempenho no Lote — Predição de Gols (Binário 2×2)
            </h3>
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <MetricasModeloCard
                titulo="Árvore de Decisão — Gols"
                subtitulo="Desempenho sobre o lote manual informado"
                metricas={resultado.predicaoGol.arvoreDecisao}
                testId="card-lote-arvore-decisao"
              />
              <MetricasModeloCard
                titulo="Regressão Logística — Gols"
                subtitulo="Desempenho sobre o lote manual informado"
                metricas={resultado.predicaoGol.regressaoLogistica}
                testId="card-lote-regressao-logistica"
              />
            </div>
          </div>

          {/* Resultados: Predição de Resultado da Partida (3x3) */}
          <div className="space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              2. Desempenho no Lote — Predição de Resultado (Multiclasse 3×3)
            </h3>
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <MetricasModeloCard
                titulo="Árvore de Decisão — Resultado"
                subtitulo="Desempenho sobre o lote manual informado (Derrota / Empate / Vitória)"
                metricas={resultado.predicaoResultado.arvoreDecisao}
                testId="card-lote-arvore-resultado"
              />
              <MetricasModeloCard
                titulo="Regressão Logística — Resultado"
                subtitulo="Desempenho sobre o lote manual informado (Derrota / Empate / Vitória)"
                metricas={resultado.predicaoResultado.regressaoLogistica}
                testId="card-lote-regressao-resultado"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
