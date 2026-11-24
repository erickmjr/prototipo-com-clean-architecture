/**
 * Erros expressos na linguagem do domínio. Nenhum deles conhece HTTP, banco de
 * dados ou provedor de nuvem: a tradução para códigos de resposta é
 * responsabilidade da camada de infraestrutura.
 */
export class ErroDeDominio extends Error {
  constructor(
    readonly codigo: string,
    mensagem: string
  ) {
    super(mensagem);
    this.name = "ErroDeDominio";
  }
}

export class ErroDeValidacao extends ErroDeDominio {
  constructor(codigo: string, mensagem: string) {
    super(codigo, mensagem);
    this.name = "ErroDeValidacao";
  }
}

export class RecursoNaoEncontrado extends ErroDeDominio {
  constructor(codigo: string, mensagem: string) {
    super(codigo, mensagem);
    this.name = "RecursoNaoEncontrado";
  }
}

export class ConflitoDeEstado extends ErroDeDominio {
  constructor(codigo: string, mensagem: string) {
    super(codigo, mensagem);
    this.name = "ConflitoDeEstado";
  }
}
