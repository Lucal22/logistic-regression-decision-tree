import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  BrainCircuit,
  ClipboardList,
  Database,
  GitBranch,
  Layers,
  TrendingUp,
} from "lucide-react";

const PROCESS_STEPS = [
  {
    step: "1. Entrada Estatística",
    description:
      "Informe as 5 estatísticas da partida (chutes, posse de bola, passes, escanteios e mando de campo).",
    icon: ClipboardList,
  },
  {
    step: "2. Inferência Dupla (ML)",
    description:
      "Árvore de Decisão e Regressão Logística avaliam em paralelo a chance de gol e o desfecho da partida (Vitória, Empate ou Derrota).",
    icon: BrainCircuit,
  },
  {
    step: "3. Consolidação Tática (SAD)",
    description:
      "O motor Spring Boot cruza os vereditos de gol e resultado, classifica a tendência ofensiva e gera recomendações táticas.",
    icon: Layers,
  },
];

const ARCHITECTURE_ITEMS = [
  {
    title: "Frontend Analítico",
    detail: "Next.js (App Router), TypeScript e Tailwind CSS",
    icon: Layers,
  },
  {
    title: "Orquestração SAD",
    detail: "Java Spring Boot REST API + Análise Tática",
    icon: Database,
  },
  {
    title: "Persistência",
    detail: "PostgreSQL para histórico auditável de simulações",
    icon: Database,
  },
  {
    title: "Serviço de ML",
    detail: "Python FastAPI + scikit-learn (Árvore & Logística)",
    icon: BrainCircuit,
  },
];

export default function HomePage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Hero Section */}
      <section className="rounded-2xl border border-slate-200 bg-white p-8 shadow-xs sm:p-10">
        <div className="max-w-3xl">
          <span className="inline-flex items-center rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-600">
            Sistema de Apoio à Decisão • Análise Preditiva no Futebol
          </span>
          <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Predição de Gols e Resultados com Machine Learning Comparativo
          </h1>
          <p className="mt-3 text-base leading-relaxed text-slate-600 sm:text-lg">
            A partir das 5 estatísticas da partida — chutes, posse de bola,
            passes, escanteios e local — os modelos{" "}
            <strong className="font-semibold text-slate-900">
              Árvore de Decisão
            </strong>{" "}
            e{" "}
            <strong className="font-semibold text-slate-900">
              Regressão Logística
            </strong>{" "}
            avaliam simultaneamente a probabilidade de{" "}
            <strong className="font-semibold text-slate-900">marcar gol</strong>{" "}
            e o{" "}
            <strong className="font-semibold text-slate-900">
              desfecho da partida (Vitória, Empate ou Derrota)
            </strong>
            .
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Link
              href="/painel"
              data-testid="btn-acessar-painel"
              className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-slate-800"
            >
              <span>Acessar Painel SAD</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>

            <Link
              href="/painel?tab=metricas"
              data-testid="btn-ver-metricas-home"
              className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900"
            >
              <BarChart3 className="h-4 w-4" aria-hidden="true" />
              <span>Ver Desempenho dos Modelos</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Fluxo em 3 Passos */}
      <section className="mt-8">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-500">
          Fluxo de Decisão
        </h2>
        <div className="mt-3 grid grid-cols-1 gap-4 md:grid-cols-3">
          {PROCESS_STEPS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.step}
                className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs"
              >
                <div className="flex items-center gap-2.5">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-700">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <h3 className="text-sm font-semibold text-slate-900">
                    {item.step}
                  </h3>
                </div>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Cards Explicativos dos Modelos */}
      <section className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2">
        <article className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-800">
              <TrendingUp className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <h3 className="text-base font-semibold text-slate-900">
                Regressão Logística
              </h3>
              <p className="text-xs text-slate-500">
                Classificação binária e multiclasse calibrada
              </p>
            </div>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-slate-600">
            Realiza a ponderação linear das 5 estatísticas normalizadas (chutes,
            posse de bola, passes, escanteios e local) para estimar a chance de
            gol e a distribuição de probabilidades entre Vitória, Empate e
            Derrota.
          </p>
        </article>

        <article className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-800">
              <GitBranch className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <h3 className="text-base font-semibold text-slate-900">
                Árvore de Decisão
              </h3>
              <p className="text-xs text-slate-500">
                Regras não lineares para gol e desfecho
              </p>
            </div>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-slate-600">
            Segmenta o desempenho da equipe por limiares ofensivos e combinações
            das 5 variáveis de jogo para prever tanto a ocorrência de gol quanto
            o resultado final (Vitória, Empate ou Derrota).
          </p>
        </article>
      </section>

      {/* Arquitetura e Qualidade */}
      <section className="mt-8 rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Arquitetura e Qualidade
            </h2>
            <p className="text-sm text-slate-600">
              Pipeline integrado ponta a ponta para inferência, persistência e
              auditoria de desempenho.
            </p>
          </div>
          <span className="inline-flex w-fit items-center rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 font-mono text-xs text-slate-600">
            REST JSON • E2E Ready
          </span>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {ARCHITECTURE_ITEMS.map((arch) => (
            <div
              key={arch.title}
              className="rounded-lg border border-slate-200 bg-slate-50/70 p-3.5"
            >
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                {arch.title}
              </p>
              <p className="mt-1 text-sm font-medium text-slate-800">
                {arch.detail}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
