import { Suspense } from "react";
import { PainelClient } from "@/components/painel/PainelClient";

export default function PainelPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="rounded-xl border border-slate-200 bg-white p-8 text-sm text-slate-600">
            Carregando Painel SAD...
          </div>
        </div>
      }
    >
      <PainelClient />
    </Suspense>
  );
}
