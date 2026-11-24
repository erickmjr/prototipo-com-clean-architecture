/**
 * Abstração para a passagem do tempo. Mantê-la como contrato do domínio torna
 * os casos de uso determinísticos nos testes, sem recorrer a simulação de
 * funções globais.
 */
export interface Relogio {
  agora(): string;
}
