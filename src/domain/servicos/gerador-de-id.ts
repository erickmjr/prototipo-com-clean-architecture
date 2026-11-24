/**
 * Abstração para a geração de identificadores. Permite que os casos de uso
 * sejam exercitados com identificadores previsíveis.
 */
export interface GeradorDeId {
  gerar(): string;
}
