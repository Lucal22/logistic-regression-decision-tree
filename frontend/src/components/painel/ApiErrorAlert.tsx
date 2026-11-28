"use client";

import { AlertCircle } from "lucide-react";
import { SadApiError } from "@/services/api";

interface ApiErrorAlertProps {
  error: unknown;
}

export function ApiErrorAlert({ error }: ApiErrorAlertProps) {
  if (!error) return null;

  let statusLabel = "Erro";
  let message = "Ocorreu um erro inesperado ao comunicar com a API.";
  let detailItems: string[] = [];

  if (error instanceof SadApiError) {
    statusLabel = error.status > 0 ? `HTTP ${error.status}` : "Conexão";
    message = error.message;

    if (Array.isArray(error.detalhes)) {
      detailItems = error.detalhes;
    } else if (
      error.detalhes &&
      typeof error.detalhes === "object"
    ) {
      detailItems = Object.entries(error.detalhes).map(
        ([campo, msg]) => `${campo}: ${msg}`
      );
    } else if (typeof error.detalhes === "string" && error.detalhes.trim()) {
      detailItems = [error.detalhes];
    }
  } else if (error instanceof Error) {
    message = error.message;
  } else if (typeof error === "string") {
    message = error;
  }

  return (
    <div
      role="alert"
      data-testid="alert-erro-api"
      className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-rose-900"
    >
      <div className="flex items-start gap-3">
        <AlertCircle
          className="mt-0.5 h-5 w-5 shrink-0 text-rose-600"
          aria-hidden="true"
        />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center rounded-md border border-rose-300 bg-white px-2 py-0.5 font-mono text-xs font-semibold text-rose-700">
              {statusLabel}
            </span>
            <p className="text-sm font-semibold">{message}</p>
          </div>
          {detailItems.length > 0 && (
            <ul className="mt-2 list-disc space-y-1 pl-5 text-xs text-rose-800">
              {detailItems.map((item, idx) => (
                <li key={idx}>{item}</li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
