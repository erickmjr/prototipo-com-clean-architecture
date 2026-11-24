import type { Insumo } from "../entidades/insumo.js";

/**
 * Contrato de persistência de insumos declarado pelo próprio domínio.
 */
export interface InsumoRepositorio {
  salvar(insumo: Insumo): Promise<void>;
  buscarPorId(id: string): Promise<Insumo | null>;
}
