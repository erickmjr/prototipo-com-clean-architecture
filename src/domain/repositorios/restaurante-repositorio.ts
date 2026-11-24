import type { Restaurante } from "../entidades/restaurante.js";

/**
 * Contrato de persistência declarado pelo próprio domínio. A implementação
 * concreta vive na camada de infraestrutura e é injetada no caso de uso,
 * de modo que o domínio desconheça o provedor de nuvem.
 */
export interface RestauranteRepositorio {
  salvar(restaurante: Restaurante): Promise<void>;
  buscarPorId(id: string): Promise<Restaurante | null>;
  existeComCnpj(cnpj: string): Promise<boolean>;
}
