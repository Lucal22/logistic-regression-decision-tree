# Delta Spec: Branding & Homepage

> **Change ID:** `update-sad-frontend-dual-prediction`
> **Files:** `frontend/src/app/layout.tsx`, `frontend/src/components/Navbar.tsx`, `frontend/src/app/page.tsx`
> **Change Type:** Modify

## Changes Description
- Atualizar `metadata` em `layout.tsx` e marca principal em `Navbar.tsx` para **"SAD Futebol — Predição de Gols e Resultados"**.
- Atualizar Hero Section, `PROCESS_STEPS` e cards de **Árvore de Decisão** e **Regressão Logística** em `page.tsx` para explicar a predição simultânea de gol (binária) e desfecho da partida (`Vitória`, `Empate`, `Derrota`) a partir de `chutes`, `posseDeBola`, `passes`, `escanteios` e `local`.
- Preservar todos os `data-testid` existentes (`navbar`, `navbar-brand`, `nav-visao-geral`, `nav-painel`, `btn-acessar-painel`, `btn-ver-metricas-home`).
