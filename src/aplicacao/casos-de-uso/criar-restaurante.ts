import { Restaurante, type DadosRestaurante } from "../../domain/entidades/restaurante.js";
import { ConflitoDeEstado } from "../../domain/erros/erro-de-dominio.js";
import type { RestauranteRepositorio } from "../../domain/repositorios/restaurante-repositorio.js";
import type { GeradorDeId } from "../../domain/servicos/gerador-de-id.js";
import type { Relogio } from "../../domain/servicos/relogio.js";

export interface EntradaCriarRestaurante {
  nome: unknown;
  cnpj: unknown;
  email: unknown;
  telefone: unknown;
}

export class CriarRestaurante {
  constructor(
    private readonly repositorio: RestauranteRepositorio,
    private readonly geradorDeId: GeradorDeId,
    private readonly relogio: Relogio
  ) {}

  async executar(entrada: EntradaCriarRestaurante): Promise<DadosRestaurante> {
    const restaurante = Restaurante.criar({
      id: this.geradorDeId.gerar(),
      nome: entrada.nome,
      cnpj: entrada.cnpj,
      email: entrada.email,
      telefone: entrada.telefone,
      criadoEm: this.relogio.agora()
    });

    if (await this.repositorio.existeComCnpj(restaurante.cnpj)) {
      throw new ConflitoDeEstado(
        "CNPJ_JA_CADASTRADO",
        "Já existe um restaurante cadastrado com este CNPJ."
      );
    }

    await this.repositorio.salvar(restaurante);

    return restaurante.paraObjeto();
  }
}
