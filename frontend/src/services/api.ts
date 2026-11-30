import type {
  ApiErrorPayload,
  ErrorDetails,
  MetricasGlobaisResponse,
  PartidaRequest,
  SimulacaoResponse,
  TesteManualRequest,
  TesteManualResponse,
} from "@/types/sad";

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || process.env.API_URL || "http://localhost:8080/api"
).replace(/\/$/, "");

export class SadApiError extends Error {
  status: number;
  detalhes?: ErrorDetails;

  constructor(status: number, message: string, detalhes?: ErrorDetails) {
    super(message);
    this.name = "SadApiError";
    this.status = status;
    this.detalhes = detalhes;
  }
}

function parseApiError(status: number, rawBody: string): SadApiError {
  let payload: ApiErrorPayload | null = null;

  if (rawBody) {
    try {
      payload = JSON.parse(rawBody) as ApiErrorPayload;
    } catch {
      payload = null;
    }
  }

  const defaultMessage =
    status === 400
      ? "Dados inválidos enviados para a simulação."
      : status === 503
        ? "Serviço de Machine Learning temporariamente indisponível."
        : `Erro na requisição HTTP (${status}).`;

  const message =
    payload?.erro ||
    payload?.mensagem ||
    payload?.detail ||
    payload?.message ||
    payload?.error ||
    defaultMessage;

  return new SadApiError(status, message, payload?.detalhes);
}

async function requestJson<T>(path: string, init?: RequestInit): Promise<T> {
  const url = `${API_BASE_URL}${path}`;
  let response: Response;

  try {
    response = await fetch(url, {
      ...init,
      headers: {
        "Content-Type": "application/json",
        ...init?.headers,
      },
    });
  } catch {
    throw new SadApiError(
      0,
      `Não foi possível conectar ao servidor backend em ${API_BASE_URL}. Verifique se a API Spring Boot está em execução.`
    );
  }

  const rawText = await response.text();

  if (!response.ok) {
    throw parseApiError(response.status, rawText);
  }

  if (!rawText) {
    throw new SadApiError(
      response.status,
      "O servidor retornou uma resposta vazia inesperada."
    );
  }

  return JSON.parse(rawText) as T;
}

export function simularPartida(
  payload: PartidaRequest
): Promise<SimulacaoResponse> {
  return requestJson<SimulacaoResponse>("/simulacoes", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function listarSimulacoes(): Promise<SimulacaoResponse[]> {
  return requestJson<SimulacaoResponse[]>("/simulacoes", {
    method: "GET",
    cache: "no-store",
  });
}

export function executarTesteManual(
  payload: TesteManualRequest
): Promise<TesteManualResponse> {
  return requestJson<TesteManualResponse>("/simulacoes/test-manual", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function buscarMetricasGlobais(): Promise<MetricasGlobaisResponse> {
  return requestJson<MetricasGlobaisResponse>("/modelos/metricas", {
    method: "GET",
    cache: "no-store",
  });
}
