import { Insumo, type DadosInsumo } from "../../domain/entidades/insumo.js";
import { RecursoNaoEncontrado } from "../../domain/erros/erro-de-dominio.js";
import type { InsumoRepositorio } from "../../domain/repositorios/insumo-repositorio.js";
import type { RestauranteRepositorio } from "../../domain/repositorios/restaurante-repositorio.js";
import type { GeradorDeId } from "../../domain/servicos/gerador-de-id.js";
import type { Relogio } from "../../domain/servicos/relogio.js";

export interface EntradaAdicionarInsumo {
  nome: unknown;
  unidade: unknown;
  quantidade: unknown;
  precoUnitarioCentavos: unknown;
  estoqueMinimo?: unknown;
}

export class AdicionarInsumo {
  constructor(
    private readonly restaurantes: RestauranteRepositorio,
    private readonly insumos: InsumoRepositorio,
    private readonly geradorDeId: GeradorDeId,
    private readonly relogio: Relogio
  ) {}

  async executar(
    restauranteId: string,
    entrada: EntradaAdicionarInsumo
  ): Promise<DadosInsumo> {
    const insumo = Insumo.criar({
      id: this.geradorDeId.gerar(),
      restauranteId,
      nome: entrada.nome,
      unidade: entrada.unidade,
      quantidade: entrada.quantidade,
      precoUnitarioCentavos: entrada.precoUnitarioCentavos,
      estoqueMinimo: entrada.estoqueMinimo ?? 0,
      criadoEm: this.relogio.agora()
    });

    const restaurante = await this.restaurantes.buscarPorId(restauranteId);

    if (!restaurante) {
      throw new RecursoNaoEncontrado(
        "RESTAURANTE_NAO_ENCONTRADO",
        "Restaurante não encontrado."
      );
    }

    restaurante.garantirAtivo();

    await this.insumos.salvar(insumo);

    return insumo.paraObjeto();
  }
}
