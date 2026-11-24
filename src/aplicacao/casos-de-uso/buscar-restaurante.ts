import type { DadosRestaurante } from "../../domain/entidades/restaurante.js";
import { RecursoNaoEncontrado } from "../../domain/erros/erro-de-dominio.js";
import type { RestauranteRepositorio } from "../../domain/repositorios/restaurante-repositorio.js";

export class BuscarRestaurante {
  constructor(private readonly repositorio: RestauranteRepositorio) {}

  async executar(id: string): Promise<DadosRestaurante> {
    const restaurante = await this.repositorio.buscarPorId(id);

    if (!restaurante) {
      throw new RecursoNaoEncontrado(
        "RESTAURANTE_NAO_ENCONTRADO",
        "Restaurante não encontrado."
      );
    }

    return restaurante.paraObjeto();
  }
}
