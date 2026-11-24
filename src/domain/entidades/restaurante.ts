import { ConflitoDeEstado, ErroDeValidacao } from "../erros/erro-de-dominio.js";

export type StatusRestaurante = "ATIVO" | "INATIVO";

export interface DadosRestaurante {
  id: string;
  nome: string;
  cnpj: string;
  email: string;
  telefone: string;
  status: StatusRestaurante;
  criadoEm: string;
  atualizadoEm?: string;
}

export interface AlteracoesRestaurante {
  nome?: string;
  email?: string;
  telefone?: string;
}

/**
 * Entidade Restaurante. Concentra as invariantes do cadastro e protege o
 * estado interno: toda construção e toda alteração passam pelas validações
 * declaradas aqui.
 */
export class Restaurante {
  private constructor(private readonly dados: DadosRestaurante) {}

  static criar(entrada: {
    id: string;
    nome: unknown;
    cnpj: unknown;
    email: unknown;
    telefone: unknown;
    criadoEm: string;
  }): Restaurante {
    return new Restaurante({
      id: entrada.id,
      nome: Restaurante.validarNome(entrada.nome),
      cnpj: Restaurante.validarCnpj(entrada.cnpj),
      email: Restaurante.validarEmail(entrada.email),
      telefone: Restaurante.validarTelefone(entrada.telefone),
      status: "ATIVO",
      criadoEm: entrada.criadoEm
    });
  }

  static restaurar(dados: DadosRestaurante): Restaurante {
    return new Restaurante({ ...dados });
  }

  editar(alteracoes: AlteracoesRestaurante, momento: string): Restaurante {
    if (this.dados.status !== "ATIVO") {
      throw new ConflitoDeEstado(
        "RESTAURANTE_INATIVO",
        "Não é possível editar um restaurante inativo."
      );
    }

    const campos: Partial<DadosRestaurante> = {};

    if (alteracoes.nome !== undefined) {
      campos.nome = Restaurante.validarNome(alteracoes.nome);
    }
    if (alteracoes.email !== undefined) {
      campos.email = Restaurante.validarEmail(alteracoes.email);
    }
    if (alteracoes.telefone !== undefined) {
      campos.telefone = Restaurante.validarTelefone(alteracoes.telefone);
    }

    if (Object.keys(campos).length === 0) {
      throw new ErroDeValidacao(
        "NENHUMA_ALTERACAO",
        "Nenhum campo editável foi informado."
      );
    }

    return new Restaurante({ ...this.dados, ...campos, atualizadoEm: momento });
  }

  garantirAtivo(): void {
    if (this.dados.status !== "ATIVO") {
      throw new ConflitoDeEstado(
        "RESTAURANTE_INATIVO",
        "O restaurante está inativo."
      );
    }
  }

  get id(): string {
    return this.dados.id;
  }

  get cnpj(): string {
    return this.dados.cnpj;
  }

  get status(): StatusRestaurante {
    return this.dados.status;
  }

  paraObjeto(): DadosRestaurante {
    return { ...this.dados };
  }

  private static validarNome(valor: unknown): string {
    const nome = typeof valor === "string" ? valor.trim() : "";
    if (nome.length < 3 || nome.length > 120) {
      throw new ErroDeValidacao(
        "NOME_INVALIDO",
        "O nome do restaurante deve ter entre 3 e 120 caracteres."
      );
    }
    return nome;
  }

  private static validarCnpj(valor: unknown): string {
    const cnpj = (typeof valor === "string" ? valor : "").replace(/\D/g, "");
    if (cnpj.length !== 14 || /^(\d)\1{13}$/.test(cnpj)) {
      throw new ErroDeValidacao(
        "CNPJ_INVALIDO",
        "O CNPJ deve conter 14 dígitos e não pode ser uma sequência repetida."
      );
    }
    return cnpj;
  }

  private static validarEmail(valor: unknown): string {
    const email = typeof valor === "string" ? valor.trim().toLowerCase() : "";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      throw new ErroDeValidacao(
        "EMAIL_INVALIDO",
        "O e-mail informado não é válido."
      );
    }
    return email;
  }

  private static validarTelefone(valor: unknown): string {
    const telefone = (typeof valor === "string" ? valor : "").replace(/\D/g, "");
    if (telefone.length < 10 || telefone.length > 11) {
      throw new ErroDeValidacao(
        "TELEFONE_INVALIDO",
        "O telefone deve conter 10 ou 11 dígitos."
      );
    }
    return telefone;
  }
}
