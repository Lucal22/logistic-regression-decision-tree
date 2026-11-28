# Delta Spec: Frontend Migration & Base Config

> **Change ID:** `implement-sad-frontend`
> **File:** `frontend/tsconfig.json`, `frontend/.env.local`, `frontend/package.json`, `frontend/src/app/layout.tsx`, `frontend/src/app/globals.css`, `frontend/src/components/Navbar.tsx`
> **Change Type:** Modify / Create / Migrate

## Changes Description
- Install `lucide-react` in `frontend/package.json`.
- Create `frontend/.env.local` with `NEXT_PUBLIC_API_URL=http://localhost:8080/api`.
- Migrate `frontend/app/{layout.tsx,page.tsx,globals.css,favicon.ico}` to `frontend/src/app/` and delete the legacy `frontend/app/` folder.
- Update `frontend/tsconfig.json` `compilerOptions.paths` from `"@/*": ["./*"]` to `"@/*": ["./src/*"]`.
- Configure Clean SaaS Analítico light theme tokens in `globals.css` (`bg-slate-50`, `text-slate-900`) and render global `Navbar` in `layout.tsx` (`lang="pt-BR"`).
