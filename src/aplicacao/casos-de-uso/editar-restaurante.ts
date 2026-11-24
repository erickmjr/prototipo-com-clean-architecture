import type {
  AlteracoesRestaurante,
  DadosRestaurante
} from "../../domain/entidades/restaurante.js";
import {
  ErroDeValidacao,
  RecursoNaoEncontrado
} from "../../domain/erros/erro-de-dominio.js";
import type { RestauranteRepositorio } from "../../domain/repositorios/restaurante-repositorio.js";
import type { Relogio } from "../../domain/servicos/relogio.js";

export interface EntradaEditarRestaurante extends AlteracoesRestaurante {
  cnpj?: unknown;
}

export class EditarRestaurante {
  constructor(
    private readonly repositorio: RestauranteRepositorio,
    private readonly relogio: Relogio
  ) {}

  async executar(
    id: string,
    entrada: EntradaEditarRestaurante
  ): Promise<DadosRestaurante> {
    if (entrada.cnpj !== undefined) {
      throw new ErroDeValidacao(
        "CNPJ_NAO_EDITAVEL",
        "O CNPJ não pode ser alterado após o cadastro."
      );
    }

    const restaurante = await this.repositorio.buscarPorId(id);

    if (!restaurante) {
      throw new RecursoNaoEncontrado(
        "RESTAURANTE_NAO_ENCONTRADO",
        "Restaurante não encontrado."
      );
    }

    const atualizado = restaurante.editar(
      {
        nome: entrada.nome,
        email: entrada.email,
        telefone: entrada.telefone
      },
      this.relogio.agora()
    );

    await this.repositorio.salvar(atualizado);

    return atualizado.paraObjeto();
  }
}
