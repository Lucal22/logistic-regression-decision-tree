import type {
  ModeloResultadoPartida,
  TendenciaOfensiva,
} from "@/types/sad";

export function formatPercent(value: number): string {
  const safe = Number.isFinite(value) ? value : 0;
  return `${(safe * 100).toLocaleString("pt-BR", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  })}%`;
}

export function formatDateTimePtBr(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) {
    return isoString;
  }
  return new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
  }).format(date);
}

export interface TendenciaStyle {
  label: string;
  badgeClass: string;
  panelBorderClass: string;
}

export function getTendenciaStyle(
  tendencia: TendenciaOfensiva
): TendenciaStyle {
  switch (tendencia) {
    case "ALTA_EFICIENCIA":
      return {
        label: "Alta Eficiência",
        badgeClass: "border-emerald-200 bg-emerald-50 text-emerald-800",
        panelBorderClass: "border-emerald-200",
      };
    case "TENDENCIA_POSITIVA":
      return {
        label: "Tendência Positiva",
        badgeClass: "border-emerald-200 bg-emerald-50 text-emerald-700",
        panelBorderClass: "border-emerald-200",
      };
    case "DESEMPENHO_INCONSISTENTE":
      return {
        label: "Desempenho Inconsistente",
        badgeClass: "border-amber-200 bg-amber-50 text-amber-800",
        panelBorderClass: "border-amber-200",
      };
    case "BAIXA_EFETIVIDADE":
    default:
      return {
        label: "Baixa Efetividade",
        badgeClass: "border-rose-200 bg-rose-50 text-rose-700",
        panelBorderClass: "border-slate-200",
      };
  }
}

export interface ResultadoPartidaStyle {
  label: string;
  shortLabel: string;
  badgeClass: string;
  panelBorderClass: string;
  barClass: string;
}

export function getResultadoPartidaStyle(
  rotulo?: string | null,
  classePredicao?: number
): ResultadoPartidaStyle {
  const normalized = rotulo?.toUpperCase();

  if (normalized === "VITORIA" || (!normalized && classePredicao === 2)) {
    return {
      label: "VITÓRIA",
      shortLabel: "Vitória",
      badgeClass: "border-emerald-200 bg-emerald-50 text-emerald-700",
      panelBorderClass: "border-emerald-200",
      barClass: "bg-emerald-500",
    };
  }

  if (normalized === "EMPATE" || (!normalized && classePredicao === 1)) {
    return {
      label: "EMPATE",
      shortLabel: "Empate",
      badgeClass: "border-amber-200 bg-amber-50 text-amber-800",
      panelBorderClass: "border-amber-200",
      barClass: "bg-amber-500",
    };
  }

  if (normalized === "DERROTA" || (!normalized && classePredicao === 0)) {
    return {
      label: "DERROTA",
      shortLabel: "Derrota",
      badgeClass: "border-rose-200 bg-rose-50 text-rose-700",
      panelBorderClass: "border-slate-200",
      barClass: "bg-rose-500",
    };
  }

  return {
    label: "DESCONHECIDO",
    shortLabel: "Desconhecido",
    badgeClass: "border-slate-200 bg-slate-100 text-slate-600",
    panelBorderClass: "border-slate-200",
    barClass: "bg-slate-400",
  };
}

export function getResultadoPrincipalProb(
  predicao: ModeloResultadoPartida
): number {
  const normalized = predicao.rotulo?.toUpperCase();
  if (normalized === "VITORIA" || predicao.classePredicao === 2) {
    return predicao.probabilidadeVitoria;
  }
  if (normalized === "EMPATE" || predicao.classePredicao === 1) {
    return predicao.probabilidadeEmpate;
  }
  if (normalized === "DERROTA" || predicao.classePredicao === 0) {
    return predicao.probabilidadeDerrota;
  }
  return Math.max(
    predicao.probabilidadeVitoria ?? 0,
    predicao.probabilidadeEmpate ?? 0,
    predicao.probabilidadeDerrota ?? 0
  );
}
