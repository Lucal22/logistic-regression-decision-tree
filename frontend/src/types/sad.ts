export type LocalPartida = "mandante" | "visitante";

export type TendenciaOfensiva =
  | "ALTA_EFICIENCIA"
  | "TENDENCIA_POSITIVA"
  | "DESEMPENHO_INCONSISTENTE"
  | "BAIXA_EFETIVIDADE";

export interface PartidaRequest {
  chutes: number;
  posseDeBola: number;
  passes: number;
  escanteios: number;
  local: LocalPartida;
}

export interface ModeloPredicao {
  modelo: string;
  classePredita: 0 | 1;
  probabilidadeGol: number;
}

export interface SimulacaoResponse {
  id: number;
  dataHoraSimulacao: string;
  arvoreDecisao: ModeloPredicao;
  regressaoLogistica: ModeloPredicao;
  tendenciaOfensiva: TendenciaOfensiva;
  recomendacaoTatica: string;
  fatoresOfensivosIdentificados: string[];
}

export interface PartidaTesteManualItem extends PartidaRequest {
  marcouGolReal: 0 | 1;
}

export interface TesteManualRequest {
  partidas: PartidaTesteManualItem[];
}

export type MatrizConfusao = [[number, number], [number, number]];

export interface MetricasModelo {
  acuracia: number;
  precisao: number;
  recall: number;
  f1_score: number;
  matriz: MatrizConfusao;
}

export interface TesteManualResponse {
  totalPartidas: number;
  arvoreDecisao: MetricasModelo;
  regressaoLogistica: MetricasModelo;
}

export interface MetricasGlobaisResponse {
  arvoreDecisao: MetricasModelo;
  regressaoLogistica: MetricasModelo;
}

export type ErrorDetails = string[] | Record<string, string> | string;

export interface ApiErrorPayload {
  erro?: string;
  detalhes?: ErrorDetails;
  mensagem?: string;
  message?: string;
  error?: string;
  detail?: string;
  status?: number;
}
