import type { TendenciaOfensiva } from "@/types/sad";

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
        badgeClass:
          "border-emerald-200 bg-emerald-50 text-emerald-800",
        panelBorderClass: "border-emerald-200",
      };
    case "TENDENCIA_POSITIVA":
      return {
        label: "Tendência Positiva",
        badgeClass:
          "border-emerald-200 bg-emerald-50 text-emerald-700",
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
