"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Activity, LayoutDashboard, Home } from "lucide-react";

export function Navbar() {
  const pathname = usePathname();

  const isHome = pathname === "/";
  const isPainel = pathname.startsWith("/painel");

  return (
    <header
      data-testid="navbar"
      className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur"
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          data-testid="navbar-brand"
          className="flex items-center gap-2.5 text-slate-900 transition-opacity hover:opacity-85"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-slate-900 text-white">
            <Activity className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className="leading-tight">
            <span className="block text-sm font-semibold tracking-tight text-slate-900 sm:text-base">
              SAD Futebol — Predição de Gols e Resultados
            </span>
            <span className="hidden text-xs text-slate-500 sm:block">
              Árvore de Decisão &amp; Regressão Logística
            </span>
          </div>
        </Link>

        <nav aria-label="Navegação principal" className="flex items-center gap-2">
          <Link
            href="/"
            data-testid="nav-visao-geral"
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
              isHome
                ? "bg-slate-900 text-white"
                : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
            }`}
          >
            <Home className="h-4 w-4" aria-hidden="true" />
            <span>Visão Geral</span>
          </Link>

          <Link
            href="/painel"
            data-testid="nav-painel"
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
              isPainel
                ? "bg-slate-900 text-white"
                : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
            }`}
          >
            <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
            <span>Painel SAD</span>
          </Link>
        </nav>
      </div>
    </header>
  );
}
