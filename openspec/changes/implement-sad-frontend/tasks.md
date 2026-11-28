# Tasks: Implement SAD Futebol Frontend (`implement-sad-frontend`)

> **Change ID:** `implement-sad-frontend`
> **Linked Proposal:** [proposal.md](./proposal.md)
> **Status:** complete
>
> All tasks must be `[x]` before this change can be archived via `sdd-spec-archive`.

---

## Implementation Tasks

- [x] Instalar `lucide-react` em `frontend/` e criar `frontend/.env.local` com `NEXT_PUBLIC_API_URL=http://localhost:8080/api`
- [x] Migrar `frontend/app/` para `frontend/src/app/` (`layout.tsx`, `page.tsx`, `globals.css`, `favicon.ico`) e atualizar `frontend/tsconfig.json` (`"@/*": ["./src/*"]`)
- [x] Criar tipagens em `frontend/src/types/sad.ts` e cliente HTTP em `frontend/src/services/api.ts` com tratamento de erros `400`/`503`/rede
- [x] Configurar tema claro Clean SaaS Analítico em `frontend/src/app/globals.css` e `Navbar.tsx` em `frontend/src/app/layout.tsx`
- [x] Implementar Homepage em `frontend/src/app/page.tsx` (Hero, CTAs, Fluxo em 3 passos, Cards dos Modelos, Arquitetura)
- [x] Implementar componente compartilhado `frontend/src/components/MetricasModeloCard.tsx` (indicadores `xx,x%` + Matriz de Confusão 2x2 `[[VN, FP], [FN, VP]]`) e `ApiErrorAlert.tsx`
- [x] Implementar rota `frontend/src/app/painel/page.tsx` (`<Suspense>`) e `PainelClient.tsx` com suporte a `?tab=simulador|teste-manual|metricas|historico`
- [x] Implementar Aba 1 (`SimuladorTab.tsx`): presets, slider + input sincronizados (`0–100%` -> `0.0–1.0`), segmented control, validação e cards de resultado SAD + modelos
- [x] Implementar Aba 2 (`TesteManualTab.tsx`): tabela editável sem JSON, "+ Adicionar Partida", "Carregar 12 Cenários Padrão" (6/6), "Executar Avaliação do Lote" e resultados com `MetricasModeloCard`
- [x] Implementar Aba 3 (`MetricasTab.tsx`) e Aba 4 (`HistoricoTab.tsx`) integradas a `GET /api/modelos/metricas` e `GET /api/simulacoes`

## Security Validation Tasks

- [x] Verificar validação de entrada client-side para todos os campos numéricos (`>= 0`, `posse` em `0–100`), `local` (`"mandante" | "visitante"`) e `marcouGolReal` (`0 | 1`)
- [x] Confirmar ausência de segredos hardcoded no código-fonte (`NEXT_PUBLIC_API_URL` somente em `.env.local` / fallback público local, sem uso de `dangerouslySetInnerHTML`)

## Shift-Left Test Suite Tasks

### Happy Path
- [x] Verificar build de produção (`npm run build` em `frontend/`) com Next.js 16 `cacheComponents: true` e rotas `/` e `/painel`
- [x] Verificar tipagem TypeScript (`npx tsc --noEmit`) e lint (`npm run lint`) sem erros ou warnings bloqueantes

### Edge Cases & Failure Modes
- [x] Verificar presença de todos os `data-testid` obrigatórios para testes E2E (Playwright) em inputs, botões, abas e cards de resultado
- [x] Verificar tratamento visual de erros `400`, `503` e indisponibilidade de rede via `ApiErrorAlert` e validação inline de formulário

## Documentation Tasks

- [x] Garantir que `openspec/changes/implement-sad-frontend/proposal.md` e `tasks.md` estejam atualizados e completos

## Review Gate

- [x] All implementation tasks complete
- [x] All security validation tasks complete
- [x] All checks passing (`npx tsc --noEmit`, `npm run lint`, `npm run build`)
- [x] Proposal acceptance criteria verified (run `sdd-spec-validate`)
- [x] Ready for `sdd-spec-archive`
