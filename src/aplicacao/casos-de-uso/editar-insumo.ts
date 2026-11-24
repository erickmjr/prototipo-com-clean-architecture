import type { AlteracoesInsumo, DadosInsumo } from "../../domain/entidades/insumo.js";
import { RecursoNaoEncontrado } from "../../domain/erros/erro-de-dominio.js";
import type { InsumoRepositorio } from "../../domain/repositorios/insumo-repositorio.js";
import type { Relogio } from "../../domain/servicos/relogio.js";

export class EditarInsumo {
  constructor(
    private readonly repositorio: InsumoRepositorio,
    private readonly relogio: Relogio
  ) {}

  async executar(id: string, entrada: AlteracoesInsumo): Promise<DadosInsumo> {
    const insumo = await this.repositorio.buscarPorId(id);

    if (!insumo) {
      throw new RecursoNaoEncontrado(
        "INSUMO_NAO_ENCONTRADO",
        "Insumo não encontrado."
      );
    }

    const atualizado = insumo.editar(entrada, this.relogio.agora());

    await this.repositorio.salvar(atualizado);

    return atualizado.paraObjeto();
  }
}
