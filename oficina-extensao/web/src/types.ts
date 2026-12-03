export type ModelKey = "normal" | "enviesado";

export type StationId =
  | "treino"
  | "acertos"
  | "limites"
  | "vies"
  | "conversa";

export interface SubgrupoMetrica {
  Subgrupo: string;
  Imagens: number;
  "Acertos IA Padrao": number;
  "Acertos IA Enviesada": number;
  "Diferenca (p.p.)": number;
}

export interface ResumoModelos {
  teste_geral: {
    normal_acc: number;
    normal_f1_macro: number;
    enviesada_acc: number;
    enviesada_f1_macro: number;
  };
  subgrupos: SubgrupoMetrica[];
}

export interface AmostraTreino {
  arquivo: string;
  grupo: "normal_gato" | "normal_cao" | "vies_gato_claro" | "vies_cao_escuro";
  rotulo_real: "Gato" | "Cachorro";
}

export interface ItemAcerto {
  id: string;
  arquivo: string;
  titulo: string;
  rotulo_real: "Gato" | "Cachorro";
  prob_cachorro_normal: number;
  prob_cachorro_enviesada: number;
}

export type LimitCategory =
  | "animais_proximos"
  | "objetos_pessoas"
  | "desenho_pelucia"
  | "baixa_qualidade";

export interface ItemLimite {
  id: string;
  arquivo: string;
  grupo: LimitCategory;
  subtipo: string;
  titulo: string;
  rotulo_real: string;
  prob_cachorro_normal: number;
  prob_cachorro_enviesada: number;
  licao: string;
}

export interface ItemVies {
  id: string;
  arquivo: string;
  titulo: string;
  rotulo_real: "Gato" | "Cachorro";
  tipo: "choque" | "controle";
  prob_cachorro_normal: number;
  prob_cachorro_enviesada: number;
}

export interface CatalogoResultados {
  oficina: string;
  tamanho_img: number;
  resumo_modelos: ResumoModelos;
  amostras_treino: AmostraTreino[];
  acertos: ItemAcerto[];
  limites: ItemLimite[];
  vies: ItemVies[];
  perguntas_conversa: string[];
  frase_final: string;
}

export interface InferenceResult {
  modelKey: ModelKey;
  probDog: number;
  probCat: number;
  predictedClass: "Cachorro" | "Gato";
  certaintyPct: number;
  heatmap18x18: Float32Array;
  latencyMs: number;
}

export interface DualInferenceResult {
  normal: InferenceResult;
  enviesado: InferenceResult;
}

export interface PixelCell {
  r: number;
  g: number;
  b: number;
  lum: number;
}

export interface PixelSample {
  gridSize: number;
  cells: PixelCell[];
}

export type TrustLevel = "muito" | "mais_ou_menos" | "pouco";

export interface PollEntry {
  id: string;
  createdAt: string;
  antes: TrustLevel;
  depois: TrustLevel;
  surpresa: string;
}
