import type { Insumo } from "../src/domain/entidades/insumo.js";
import type { Restaurante } from "../src/domain/entidades/restaurante.js";
import type { InsumoRepositorio } from "../src/domain/repositorios/insumo-repositorio.js";
import type { RestauranteRepositorio } from "../src/domain/repositorios/restaurante-repositorio.js";
import type { GeradorDeId } from "../src/domain/servicos/gerador-de-id.js";
import type { Relogio } from "../src/domain/servicos/relogio.js";

/**
 * Implementações controladas das interfaces declaradas pelo domínio.
 * Nenhuma delas conhece o SDK do provedor de nuvem: são apenas outras
 * implementações dos mesmos contratos que a camada de infraestrutura cumpre.
 */

export class RestaurantesEmMemoria implements RestauranteRepositorio {
  private readonly registros = new Map<string, Restaurante>();

  async salvar(restaurante: Restaurante): Promise<void> {
    this.registros.set(restaurante.id, restaurante);
  }

  async buscarPorId(id: string): Promise<Restaurante | null> {
    return this.registros.get(id) ?? null;
  }

  async existeComCnpj(cnpj: string): Promise<boolean> {
    return [...this.registros.values()].some((r) => r.cnpj === cnpj);
  }
}

export class InsumosEmMemoria implements InsumoRepositorio {
  private readonly registros = new Map<string, Insumo>();

  async salvar(insumo: Insumo): Promise<void> {
    this.registros.set(insumo.id, insumo);
  }

  async buscarPorId(id: string): Promise<Insumo | null> {
    return this.registros.get(id) ?? null;
  }
}

export class GeradorDeIdFixo implements GeradorDeId {
  private contador = 0;

  constructor(private readonly prefixo = "id") {}

  gerar(): string {
    this.contador += 1;
    return `${this.prefixo}-${this.contador}`;
  }
}

export class RelogioFixo implements Relogio {
  constructor(private readonly instante = "2026-01-01T12:00:00.000Z") {}

  agora(): string {
    return this.instante;
  }
}
