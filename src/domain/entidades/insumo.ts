import { ErroDeValidacao } from "../erros/erro-de-dominio.js";

export const UNIDADES_PERMITIDAS = ["KG", "L", "UN"] as const;
export type UnidadeMedida = (typeof UNIDADES_PERMITIDAS)[number];

export interface DadosInsumo {
  id: string;
  restauranteId: string;
  nome: string;
  unidade: UnidadeMedida;
  quantidade: number;
  precoUnitarioCentavos: number;
  estoqueMinimo: number;
  abaixoDoMinimo: boolean;
  valorTotalCentavos: number;
  criadoEm: string;
  atualizadoEm?: string;
}

export interface AlteracoesInsumo {
  nome?: unknown;
  quantidade?: unknown;
  precoUnitarioCentavos?: unknown;
  estoqueMinimo?: unknown;
}

/**
 * Entidade Insumo. Além das validações de entrada, concentra os dois valores
 * derivados do domínio: o valor total em estoque e a sinalização de estoque
 * abaixo do mínimo, recalculados a cada alteração.
 */
export class Insumo {
  private constructor(private readonly dados: DadosInsumo) {}

  static criar(entrada: {
    id: string;
    restauranteId: string;
    nome: unknown;
    unidade: unknown;
    quantidade: unknown;
    precoUnitarioCentavos: unknown;
    estoqueMinimo: unknown;
    criadoEm: string;
  }): Insumo {
    const unidade = Insumo.validarUnidade(entrada.unidade);
    const quantidade = Insumo.validarQuantidade(entrada.quantidade, unidade);
    const preco = Insumo.validarPreco(entrada.precoUnitarioCentavos);
    const estoqueMinimo = Insumo.validarEstoqueMinimo(entrada.estoqueMinimo);

    return new Insumo({
      id: entrada.id,
      restauranteId: entrada.restauranteId,
      nome: Insumo.validarNome(entrada.nome),
      unidade,
      quantidade,
      precoUnitarioCentavos: preco,
      estoqueMinimo,
      abaixoDoMinimo: quantidade < estoqueMinimo,
      valorTotalCentavos: Math.round(quantidade * preco),
      criadoEm: entrada.criadoEm
    });
  }

  static restaurar(dados: DadosInsumo): Insumo {
    return new Insumo({ ...dados });
  }

  editar(alteracoes: AlteracoesInsumo, momento: string): Insumo {
    const campos: Partial<DadosInsumo> = {};

    if (alteracoes.nome !== undefined) {
      campos.nome = Insumo.validarNome(alteracoes.nome);
    }
    if (alteracoes.quantidade !== undefined) {
      campos.quantidade = Insumo.validarQuantidade(
        alteracoes.quantidade,
        this.dados.unidade
      );
    }
    if (alteracoes.precoUnitarioCentavos !== undefined) {
      campos.precoUnitarioCentavos = Insumo.validarPreco(
        alteracoes.precoUnitarioCentavos
      );
    }
    if (alteracoes.estoqueMinimo !== undefined) {
      campos.estoqueMinimo = Insumo.validarEstoqueMinimo(
        alteracoes.estoqueMinimo
      );
    }

    if (Object.keys(campos).length === 0) {
      throw new ErroDeValidacao(
        "NENHUMA_ALTERACAO",
        "Nenhum campo editável foi informado."
      );
    }

    const quantidade = campos.quantidade ?? this.dados.quantidade;
    const preco = campos.precoUnitarioCentavos ?? this.dados.precoUnitarioCentavos;
    const estoqueMinimo = campos.estoqueMinimo ?? this.dados.estoqueMinimo;

    return new Insumo({
      ...this.dados,
      ...campos,
      abaixoDoMinimo: quantidade < estoqueMinimo,
      valorTotalCentavos: Math.round(quantidade * preco),
      atualizadoEm: momento
    });
  }

  get id(): string {
    return this.dados.id;
  }

  paraObjeto(): DadosInsumo {
    return { ...this.dados };
  }

  private static validarNome(valor: unknown): string {
    const nome = typeof valor === "string" ? valor.trim() : "";
    if (nome.length < 2 || nome.length > 80) {
      throw new ErroDeValidacao(
        "NOME_INVALIDO",
        "O nome do insumo deve ter entre 2 e 80 caracteres."
      );
    }
    return nome;
  }

  private static validarUnidade(valor: unknown): UnidadeMedida {
    const unidade = typeof valor === "string" ? valor.toUpperCase() : "";
    if (!UNIDADES_PERMITIDAS.includes(unidade as UnidadeMedida)) {
      throw new ErroDeValidacao(
        "UNIDADE_INVALIDA",
        "A unidade deve ser KG, L ou UN."
      );
    }
    return unidade as UnidadeMedida;
  }

  private static validarQuantidade(
    valor: unknown,
    unidade: UnidadeMedida
  ): number {
    const quantidade = Number(valor);
    if (!Number.isFinite(quantidade) || quantidade < 0) {
      throw new ErroDeValidacao(
        "QUANTIDADE_INVALIDA",
        "A quantidade deve ser um número maior ou igual a zero."
      );
    }
    if (unidade === "UN" && !Number.isInteger(quantidade)) {
      throw new ErroDeValidacao(
        "QUANTIDADE_INVALIDA",
        "Insumos medidos em unidade não aceitam quantidade fracionada."
      );
    }
    return quantidade;
  }

  private static validarPreco(valor: unknown): number {
    const preco = Number(valor);
    if (!Number.isInteger(preco) || preco <= 0) {
      throw new ErroDeValidacao(
        "PRECO_INVALIDO",
        "O preço unitário deve ser um inteiro de centavos maior que zero."
      );
    }
    return preco;
  }

  private static validarEstoqueMinimo(valor: unknown): number {
    const estoqueMinimo = Number(valor ?? 0);
    if (!Number.isFinite(estoqueMinimo) || estoqueMinimo < 0) {
      throw new ErroDeValidacao(
        "ESTOQUE_MINIMO_INVALIDO",
        "O estoque mínimo deve ser um número maior ou igual a zero."
      );
    }
    return estoqueMinimo;
  }
}
