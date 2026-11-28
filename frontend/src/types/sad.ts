export type LocalPartida = "mandante" | "visitante";

export type TendenciaOfensiva =
  | "ALTA_EFICIENCIA"
  | "TENDENCIA_POSITIVA"
  | "DESEMPENHO_INCONSISTENTE"
  | "BAIXA_EFETIVIDADE";

export type ResultadoPartidaCodigo = 0 | 1 | 2;

export type RotuloResultadoPartida = "DERROTA" | "EMPATE" | "VITORIA";

export interface PartidaRequest {
  chutes: number;
  posseDeBola: number;
  passes: number;
  escanteios: number;
  local: LocalPartida;
}

export interface ModeloGolResultado {
  modelo: string;
  classePredicao: number;
  probabilidadeGol: number;
}

export interface ModeloResultadoPartida {
  modelo: string;
  classePredicao: ResultadoPartidaCodigo;
  rotulo: RotuloResultadoPartida;
  probabilidadeDerrota: number;
  probabilidadeEmpate: number;
  probabilidadeVitoria: number;
}

export interface GrupoPredicaoGol {
  arvoreDecisao: ModeloGolResultado;
  regressaoLogistica: ModeloGolResultado;
}

export interface GrupoPredicaoResultado {
  arvoreDecisao: ModeloResultadoPartida;
  regressaoLogistica: ModeloResultadoPartida;
}

export interface SimulacaoResponse {
  id: number;
  dataHoraSimulacao: string;
  predicaoGol: GrupoPredicaoGol;
  predicaoResultado: GrupoPredicaoResultado;
  tendenciaOfensiva: TendenciaOfensiva;
  recomendacaoTatica: string;
  fatoresOfensivosIdentificados: string[];
}

export interface PartidaTesteManualItem extends PartidaRequest {
  marcouGolReal: 0 | 1;
  resPartida: ResultadoPartidaCodigo;
}

export interface TesteManualRequest {
  partidas: PartidaTesteManualItem[];
}

export interface MetricasModelo {
  acuracia: number;
  precisao: number;
  recall: number;
  f1_score: number;
  matriz: number[][];
}

export interface GrupoMetricasModelos {
  arvoreDecisao: MetricasModelo;
  regressaoLogistica: MetricasModelo;
}

export interface TesteManualResponse {
  totalPartidas: number;
  predicaoGol: GrupoMetricasModelos;
  predicaoResultado: GrupoMetricasModelos;
}

export interface MetricasGlobaisResponse {
  predicaoGol: GrupoMetricasModelos;
  predicaoResultado: GrupoMetricasModelos;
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
