"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { BarChart3, History, PlayCircle, TableProperties } from "lucide-react";
import { SimuladorTab } from "@/components/painel/SimuladorTab";
import { TesteManualTab } from "@/components/painel/TesteManualTab";
import { MetricasTab } from "@/components/painel/MetricasTab";
import { HistoricoTab } from "@/components/painel/HistoricoTab";

export type PainelTabId =
  | "simulador"
  | "teste-manual"
  | "metricas"
  | "historico";

const TABS: {
  id: PainelTabId;
  label: string;
  testId: string;
  icon: typeof PlayCircle;
}[] = [
  {
    id: "simulador",
    label: "Simulador de Partida",
    testId: "tab-simulador",
    icon: PlayCircle,
  },
  {
    id: "teste-manual",
    label: "Teste Manual em Lote",
    testId: "tab-teste-manual",
    icon: TableProperties,
  },
  {
    id: "metricas",
    label: "Métricas dos Dados Coletados",
    testId: "tab-metricas",
    icon: BarChart3,
  },
  {
    id: "historico",
    label: "Histórico de Simulações",
    testId: "tab-historico",
    icon: History,
  },
];

function isValidTab(value: string | null): value is PainelTabId {
  return (
    value === "simulador" ||
    value === "teste-manual" ||
    value === "metricas" ||
    value === "historico"
  );
}

export function PainelClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const tabParam = searchParams.get("tab");
  const activeTab: PainelTabId = isValidTab(tabParam) ? tabParam : "simulador";

  const handleSelectTab = (tabId: PainelTabId) => {
    router.replace(`/painel?tab=${tabId}`, { scroll: false });
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Painel Analítico SAD
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Simule partidas individuais, avalie lotes com gabarito, consulte as
          métricas oficiais dos modelos e audite o histórico salvo.
        </p>
      </div>

      {/* Navegação por Abas */}
      <div
        role="tablist"
        aria-label="Funcionalidades do Painel SAD"
        className="mb-6 flex flex-wrap gap-2 rounded-xl border border-slate-200 bg-white p-1.5 shadow-xs"
      >
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              data-testid={tab.testId}
              onClick={() => handleSelectTab(tab.id)}
              className={`inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium transition-colors ${
                isActive
                  ? "bg-slate-900 text-white"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              }`}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Conteúdo da Aba Ativa */}
      <div>
        {activeTab === "simulador" && <SimuladorTab />}
        {activeTab === "teste-manual" && <TesteManualTab />}
        {activeTab === "metricas" && <MetricasTab />}
        {activeTab === "historico" && <HistoricoTab />}
      </div>
    </div>
  );
}
