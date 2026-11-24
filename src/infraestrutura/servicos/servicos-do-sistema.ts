import { randomUUID } from "node:crypto";
import type { GeradorDeId } from "../../domain/servicos/gerador-de-id.js";
import type { Relogio } from "../../domain/servicos/relogio.js";

export class GeradorDeIdDoSistema implements GeradorDeId {
  gerar(): string {
    return randomUUID();
  }
}

export class RelogioDoSistema implements Relogio {
  agora(): string {
    return new Date().toISOString();
  }
}
