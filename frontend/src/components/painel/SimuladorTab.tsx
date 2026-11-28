"use client";

import { useState, type FormEvent } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  GitBranch,
  Loader2,
  Play,
  Sparkles,
  TrendingUp,
  Trophy,
  XCircle,
} from "lucide-react";
import { simularPartida } from "@/services/api";
import type {
  LocalPartida,
  ModeloGolResultado,
  ModeloResultadoPartida,
  SimulacaoResponse,
} from "@/types/sad";
import {
  formatPercent,
  getResultadoPartidaStyle,
  getTendenciaStyle,
} from "@/lib/sad-ui";
import { ApiErrorAlert } from "@/components/painel/ApiErrorAlert";

interface PresetConfig {
  id: string;
  label: string;
  testId: string;
  chutes: number;
  possePercent: number;
  passes: number;
  escanteios: number;
  local: LocalPartida;
}

const PRESETS: PresetConfig[] = [
  {
    id: "pressao-mandante",
    label: "Pressão Mandante",
    testId: "preset-pressao-mandante",
    chutes: 18,
    possePercent: 65,
    passes: 520,
    escanteios: 9,
    local: "mandante",
  },
  {
    id: "contra-ataque",
    label: "Contra-ataque Visitante",
    testId: "preset-contra-ataque",
    chutes: 15,
    possePercent: 38,
    passes: 310,
    escanteios: 6,
    local: "visitante",
  },
  {
    id: "retranca",
    label: "Retranca",
    testId: "preset-retranca",
    chutes: 3,
    possePercent: 28,
    passes: 220,
    escanteios: 1,
    local: "visitante",
  },
];

interface FieldErrors {
  chutes?: string;
  posse?: string;
  passes?: string;
  escanteios?: string;
}

function clampPercent(prob: number): number {
  if (!Number.isFinite(prob)) return 0;
  return Math.max(0, Math.min(100, prob * 100));
}

function ModeloGolCard({
  titulo,
  predicao,
  testId,
  divergente,
}: {
  titulo: string;
  predicao: ModeloGolResultado;
  testId: string;
  divergente: boolean;
}) {
  const marcaGol = predicao.classePredicao === 1;
  const pct = clampPercent(predicao.probabilidadeGol);
  const Icon = titulo.includes("Árvore") ? GitBranch : TrendingUp;

  return (
    <div
      data-testid={testId}
      className={`rounded-xl border bg-white p-5 shadow-xs ${
        divergente
          ? "border-amber-200"
          : marcaGol
            ? "border-emerald-200"
            : "border-slate-200"
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-700">
            <Icon className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <h4 className="text-sm font-semibold text-slate-900">{titulo}</h4>
            <p className="text-xs text-slate-500">{predicao.modelo}</p>
          </div>
        </div>
      </div>

      <div className="mt-4">
        <span
          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold tracking-wide ${
            marcaGol
              ? "border-emerald-200 bg-emerald-50 text-emerald-700"
              : "border-rose-200 bg-rose-50 text-rose-700"
          }`}
        >
          {marcaGol ? (
            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          {marcaGol ? "MARCA GOL" : "NÃO MARCA GOL"}
        </span>
      </div>

      <div className="mt-4">
        <div className="flex items-center justify-between text-xs">
          <span className="font-medium text-slate-600">
            Probabilidade de Gol
          </span>
          <span className="font-mono font-bold text-slate-900">
            {formatPercent(predicao.probabilidadeGol)}
          </span>
        </div>
        <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
          <div
            className={`h-full rounded-full transition-all duration-300 ${
              marcaGol ? "bg-emerald-500" : "bg-slate-400"
            }`}
            style={{ width: `${pct.toFixed(1)}%` }}
          />
        </div>
      </div>
    </div>
  );
}

function ModeloResultadoPartidaCard({
  titulo,
  predicao,
  testId,
  divergente,
}: {
  titulo: string;
  predicao: ModeloResultadoPartida;
  testId: string;
  divergente: boolean;
}) {
  const Icon = titulo.includes("Árvore") ? GitBranch : TrendingUp;
  const style = getResultadoPartidaStyle(
    predicao.rotulo,
    predicao.classePredicao
  );

  const distribuicao = [
    {
      key: "vitoria",
      label: "Vitória",
      prob: predicao.probabilidadeVitoria,
      barClass: "bg-emerald-500",
    },
    {
      key: "empate",
      label: "Empate",
      prob: predicao.probabilidadeEmpate,
      barClass: "bg-amber-500",
    },
    {
      key: "derrota",
      label: "Derrota",
      prob: predicao.probabilidadeDerrota,
      barClass: "bg-rose-500",
    },
  ];

  return (
    <div
      data-testid={testId}
      className={`rounded-xl border bg-white p-5 shadow-xs ${
        divergente ? "border-amber-200" : style.panelBorderClass
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-700">
            <Icon className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <h4 className="text-sm font-semibold text-slate-900">{titulo}</h4>
            <p className="text-xs text-slate-500">{predicao.modelo}</p>
          </div>
        </div>
      </div>

      <div className="mt-4">
        <span
          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold tracking-wide ${style.badgeClass}`}
        >
          <Trophy className="h-3.5 w-3.5" aria-hidden="true" />
          {style.label}
        </span>
      </div>

      <div className="mt-4 space-y-2.5">
        {distribuicao.map((item) => {
          const pct = clampPercent(item.prob);
          return (
            <div key={item.key}>
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-slate-600">{item.label}</span>
                <span className="font-mono font-bold text-slate-900">
                  {formatPercent(item.prob)}
                </span>
              </div>
              <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${item.barClass}`}
                  style={{ width: `${pct.toFixed(1)}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function SimuladorTab() {
  const [chutes, setChutes] = useState<string>("16");
  const [possePercent, setPossePercent] = useState<string>("62");
  const [passes, setPasses] = useState<string>("490");
  const [escanteios, setEscanteios] = useState<string>("8");
  const [local, setLocal] = useState<LocalPartida>("mandante");

  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState<unknown>(null);
  const [resultado, setResultado] = useState<SimulacaoResponse | null>(null);

  const validateFields = (): FieldErrors => {
    const errors: FieldErrors = {};

    const chutesNum = Number(chutes);
    if (
      chutes.trim() === "" ||
      !Number.isFinite(chutesNum) ||
      chutesNum < 0 ||
      !Number.isInteger(chutesNum)
    ) {
      errors.chutes = "Informe um número inteiro maior ou igual a 0.";
    }

    const posseNum = Number(possePercent);
    if (
      possePercent.trim() === "" ||
      !Number.isFinite(posseNum) ||
      posseNum < 0 ||
      posseNum > 100
    ) {
      errors.posse = "A posse de bola deve estar entre 0% e 100%.";
    }

    const passesNum = Number(passes);
    if (
      passes.trim() === "" ||
      !Number.isFinite(passesNum) ||
      passesNum < 0 ||
      !Number.isInteger(passesNum)
    ) {
      errors.passes = "Informe um número inteiro maior ou igual a 0.";
    }

    const escanteiosNum = Number(escanteios);
    if (
      escanteios.trim() === "" ||
      !Number.isFinite(escanteiosNum) ||
      escanteiosNum < 0 ||
      !Number.isInteger(escanteiosNum)
    ) {
      errors.escanteios = "Informe um número inteiro maior ou igual a 0.";
    }

    return errors;
  };

  const fieldErrors = validateFields();
  const hasValidationErrors = Object.keys(fieldErrors).length > 0;

  const applyPreset = (preset: PresetConfig) => {
    setChutes(String(preset.chutes));
    setPossePercent(String(preset.possePercent));
    setPasses(String(preset.passes));
    setEscanteios(String(preset.escanteios));
    setLocal(preset.local);
    setApiError(null);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setApiError(null);

    if (hasValidationErrors) {
      return;
    }

    setLoading(true);
    try {
      const response = await simularPartida({
        chutes: Number(chutes),
        posseDeBola: Number((Number(possePercent) / 100).toFixed(4)),
        passes: Number(passes),
        escanteios: Number(escanteios),
        local,
      });
      setResultado(response);
    } catch (err) {
      setApiError(err);
    } finally {
      setLoading(false);
    }
  };

  const sliderValue = (() => {
    const num = Number(possePercent);
    if (!Number.isFinite(num)) return 50;
    return Math.min(100, Math.max(0, num));
  })();

  const golDiverge =
    resultado !== null &&
    resultado.predicaoGol.arvoreDecisao.classePredicao !==
      resultado.predicaoGol.regressaoLogistica.classePredicao;

  const resultadoDiverge =
    resultado !== null &&
    resultado.predicaoResultado.arvoreDecisao.classePredicao !==
      resultado.predicaoResultado.regressaoLogistica.classePredicao;

  const modelosDivergem = golDiverge || resultadoDiverge;

  const tendenciaStyle = resultado
    ? getTendenciaStyle(resultado.tendenciaOfensiva)
    : null;

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Coluna Esquerda: Formulário */}
      <div className="lg:col-span-5">
        <form
          onSubmit={handleSubmit}
          noValidate
          className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs"
        >
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Parâmetros da Partida
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Preencha as estatísticas ou aplique um cenário pré-definido.
            </p>
          </div>

          {/* Presets */}
          <div className="mt-4">
            <span className="block text-xs font-medium text-slate-600">
              Preenchimento Rápido
            </span>
            <div className="mt-2 flex flex-wrap gap-2">
              {PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  data-testid={preset.testId}
                  onClick={() => applyPreset(preset)}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-100 hover:text-slate-900"
                >
                  <Sparkles
                    className="h-3 w-3 text-slate-500"
                    aria-hidden="true"
                  />
                  <span>{preset.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="mt-5 space-y-4">
            {/* Chutes */}
            <div>
              <label
                htmlFor="input-chutes"
                className="block text-sm font-medium text-slate-700"
              >
                Chutes
              </label>
              <input
                id="input-chutes"
                data-testid="input-chutes"
                type="number"
                min={0}
                step={1}
                value={chutes}
                onChange={(e) => setChutes(e.target.value)}
                className={`mt-1 w-full rounded-lg border px-3 py-2 text-sm text-slate-900 outline-none transition-colors ${
                  fieldErrors.chutes
                    ? "border-rose-400 bg-rose-50/40 focus:border-rose-500"
                    : "border-slate-300 bg-white focus:border-slate-900"
                }`}
              />
              {fieldErrors.chutes && (
                <p className="mt-1 text-xs text-rose-600">
                  {fieldErrors.chutes}
                </p>
              )}
            </div>

            {/* Posse de Bola (%) — Slider + Input sincronizados */}
            <div>
              <div className="flex items-center justify-between">
                <label
                  htmlFor="input-posse"
                  className="block text-sm font-medium text-slate-700"
                >
                  Posse de Bola (%)
                </label>
                <span className="font-mono text-xs text-slate-500">
                  API:{" "}
                  {Number.isFinite(Number(possePercent))
                    ? (Number(possePercent) / 100).toFixed(2)
                    : "—"}
                </span>
              </div>

              <div className="mt-1.5 flex items-center gap-3">
                <input
                  type="range"
                  aria-label="Controle deslizante de posse de bola"
                  data-testid="slider-posse"
                  min={0}
                  max={100}
                  step={1}
                  value={sliderValue}
                  onChange={(e) => setPossePercent(e.target.value)}
                  className="h-2 flex-1 cursor-pointer appearance-none rounded-lg bg-slate-200 accent-slate-900"
                />
                <div className="relative w-24 shrink-0">
                  <input
                    id="input-posse"
                    data-testid="input-posse"
                    type="number"
                    min={0}
                    max={100}
                    step="any"
                    value={possePercent}
                    onChange={(e) => setPossePercent(e.target.value)}
                    className={`w-full rounded-lg border px-2.5 py-1.5 pr-6 text-right font-mono text-sm text-slate-900 outline-none transition-colors ${
                      fieldErrors.posse
                        ? "border-rose-400 bg-rose-50/40 focus:border-rose-500"
                        : "border-slate-300 bg-white focus:border-slate-900"
                    }`}
                  />
                  <span className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-xs text-slate-400">
                    %
                  </span>
                </div>
              </div>
              {fieldErrors.posse && (
                <p className="mt-1 text-xs text-rose-600">{fieldErrors.posse}</p>
              )}
            </div>

            {/* Passes e Escanteios */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="input-passes"
                  className="block text-sm font-medium text-slate-700"
                >
                  Passes
                </label>
                <input
                  id="input-passes"
                  data-testid="input-passes"
                  type="number"
                  min={0}
                  step={1}
                  value={passes}
                  onChange={(e) => setPasses(e.target.value)}
                  className={`mt-1 w-full rounded-lg border px-3 py-2 text-sm text-slate-900 outline-none transition-colors ${
                    fieldErrors.passes
                      ? "border-rose-400 bg-rose-50/40 focus:border-rose-500"
                      : "border-slate-300 bg-white focus:border-slate-900"
                  }`}
                />
                {fieldErrors.passes && (
                  <p className="mt-1 text-xs text-rose-600">
                    {fieldErrors.passes}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="input-escanteios"
                  className="block text-sm font-medium text-slate-700"
                >
                  Escanteios
                </label>
                <input
                  id="input-escanteios"
                  data-testid="input-escanteios"
                  type="number"
                  min={0}
                  step={1}
                  value={escanteios}
                  onChange={(e) => setEscanteios(e.target.value)}
                  className={`mt-1 w-full rounded-lg border px-3 py-2 text-sm text-slate-900 outline-none transition-colors ${
                    fieldErrors.escanteios
                      ? "border-rose-400 bg-rose-50/40 focus:border-rose-500"
                      : "border-slate-300 bg-white focus:border-slate-900"
                  }`}
                />
                {fieldErrors.escanteios && (
                  <p className="mt-1 text-xs text-rose-600">
                    {fieldErrors.escanteios}
                  </p>
                )}
              </div>
            </div>

            {/* Local da Partida: Segmented Control */}
            <div>
              <span className="block text-sm font-medium text-slate-700">
                Local da Partida
              </span>
              <div className="mt-1.5 grid grid-cols-2 gap-2 rounded-lg border border-slate-200 bg-slate-100 p-1">
                <button
                  type="button"
                  data-testid="btn-local-mandante"
                  onClick={() => setLocal("mandante")}
                  aria-pressed={local === "mandante"}
                  className={`rounded-md px-3 py-2.5 text-sm font-semibold transition-all ${
                    local === "mandante"
                      ? "bg-white text-slate-900 shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  Mandante (Casa)
                </button>
                <button
                  type="button"
                  data-testid="btn-local-visitante"
                  onClick={() => setLocal("visitante")}
                  aria-pressed={local === "visitante"}
                  className={`rounded-md px-3 py-2.5 text-sm font-semibold transition-all ${
                    local === "visitante"
                      ? "bg-white text-slate-900 shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  Visitante (Fora)
                </button>
              </div>
            </div>
          </div>

          <button
            type="submit"
            data-testid="btn-simular"
            disabled={loading || hasValidationErrors}
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-400"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>Simulando Partida...</span>
              </>
            ) : (
              <>
                <Play className="h-4 w-4" aria-hidden="true" />
                <span>Simular Partida</span>
              </>
            )}
          </button>
        </form>
      </div>

      {/* Coluna Direita: Veredito SAD + Predição de Gol + Predição de Resultado */}
      <div className="space-y-5 lg:col-span-7">
        {apiError ? <ApiErrorAlert error={apiError} /> : null}

        {!resultado ? (
          <div
            data-testid="estado-vazio-simulador"
            className="flex min-h-[340px] flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-full border border-slate-200 bg-slate-50 text-slate-500">
              <Play className="h-5 w-5" aria-hidden="true" />
            </div>
            <h3 className="mt-4 text-base font-semibold text-slate-900">
              Nenhuma simulação executada ainda
            </h3>
            <p className="mt-1.5 max-w-md text-sm text-slate-600">
              Configure os parâmetros da partida ao lado (ou escolha um dos
              presets) e clique em <strong>Simular Partida</strong> para
              comparar os vereditos de gol e resultado da partida.
            </p>
          </div>
        ) : (
          <>
            {/* Veredito Consolidado SAD */}
            <section
              data-testid="card-veredito-sad"
              className={`rounded-xl border bg-white p-6 shadow-xs ${
                tendenciaStyle?.panelBorderClass ?? "border-slate-200"
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Veredito Consolidado SAD • Simulação #{resultado.id}
                  </span>
                  <div className="mt-1.5 flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-bold ${tendenciaStyle?.badgeClass}`}
                    >
                      {tendenciaStyle?.label} ({resultado.tendenciaOfensiva})
                    </span>

                    {modelosDivergem && (
                      <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-800">
                        <AlertTriangle
                          className="h-3.5 w-3.5"
                          aria-hidden="true"
                        />
                        {golDiverge && resultadoDiverge
                          ? "Divergência em gol e resultado"
                          : golDiverge
                            ? "Divergência na predição de gol"
                            : "Divergência no resultado da partida"}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Cruzamento Gol + Resultado por Modelo */}
              <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <div className="rounded-lg border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-xs">
                  <span className="font-semibold text-slate-500">
                    Síntese Árvore de Decisão
                  </span>
                  <p className="mt-1 font-medium text-slate-900">
                    {resultado.predicaoGol.arvoreDecisao.classePredicao === 1
                      ? "Marca Gol"
                      : "Não Marca Gol"}{" "}
                    •{" "}
                    {
                      getResultadoPartidaStyle(
                        resultado.predicaoResultado.arvoreDecisao.rotulo,
                        resultado.predicaoResultado.arvoreDecisao.classePredicao
                      ).shortLabel
                    }
                  </p>
                </div>
                <div className="rounded-lg border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-xs">
                  <span className="font-semibold text-slate-500">
                    Síntese Regressão Logística
                  </span>
                  <p className="mt-1 font-medium text-slate-900">
                    {resultado.predicaoGol.regressaoLogistica
                      .classePredicao === 1
                      ? "Marca Gol"
                      : "Não Marca Gol"}{" "}
                    •{" "}
                    {
                      getResultadoPartidaStyle(
                        resultado.predicaoResultado.regressaoLogistica.rotulo,
                        resultado.predicaoResultado.regressaoLogistica
                          .classePredicao
                      ).shortLabel
                    }
                  </p>
                </div>
              </div>

              <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50/80 p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Recomendação Tática
                </p>
                <p className="mt-1 text-sm leading-relaxed text-slate-800">
                  {resultado.recomendacaoTatica}
                </p>
              </div>

              {resultado.fatoresOfensivosIdentificados.length > 0 && (
                <div className="mt-4">
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Fatores Ofensivos Identificados
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {resultado.fatoresOfensivosIdentificados.map(
                      (fator, idx) => (
                        <span
                          key={idx}
                          className="inline-flex items-center rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700"
                        >
                          {fator}
                        </span>
                      )
                    )}
                  </div>
                </div>
              )}
            </section>

            {/* Seção 1: Predição de Gol (Binária) */}
            <div className="space-y-2.5">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                1. Predição de Gol (Binária)
              </h3>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <ModeloGolCard
                  titulo="Árvore de Decisão"
                  predicao={resultado.predicaoGol.arvoreDecisao}
                  testId="card-arvore-decisao"
                  divergente={golDiverge}
                />
                <ModeloGolCard
                  titulo="Regressão Logística"
                  predicao={resultado.predicaoGol.regressaoLogistica}
                  testId="card-regressao-logistica"
                  divergente={golDiverge}
                />
              </div>
            </div>

            {/* Seção 2: Predição de Resultado da Partida (Multiclasse) */}
            <div className="space-y-2.5">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                2. Predição de Resultado da Partida (Multiclasse)
              </h3>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <ModeloResultadoPartidaCard
                  titulo="Árvore de Decisão"
                  predicao={resultado.predicaoResultado.arvoreDecisao}
                  testId="card-arvore-resultado"
                  divergente={resultadoDiverge}
                />
                <ModeloResultadoPartidaCard
                  titulo="Regressão Logística"
                  predicao={resultado.predicaoResultado.regressaoLogistica}
                  testId="card-regressao-resultado"
                  divergente={resultadoDiverge}
                />
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
