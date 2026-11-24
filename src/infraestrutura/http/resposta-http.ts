import type { APIGatewayProxyResult } from "aws-lambda";
import {
  ConflitoDeEstado,
  ErroDeDominio,
  ErroDeValidacao,
  RecursoNaoEncontrado
} from "../../domain/erros/erro-de-dominio.js";

/**
 * Traduz resultados e erros de domínio em respostas HTTP. Esta é a única
 * parte do sistema que conhece códigos de status.
 */
export function sucesso(
  statusCode: number,
  corpo: unknown
): APIGatewayProxyResult {
  return { statusCode, body: JSON.stringify(corpo) };
}

export function falha(
  statusCode: number,
  codigo: string,
  mensagem: string
): APIGatewayProxyResult {
  return { statusCode, body: JSON.stringify({ codigo, mensagem }) };
}

export function traduzirErro(erro: unknown): APIGatewayProxyResult {
  if (erro instanceof ErroDeValidacao) {
    return falha(422, erro.codigo, erro.message);
  }
  if (erro instanceof RecursoNaoEncontrado) {
    return falha(404, erro.codigo, erro.message);
  }
  if (erro instanceof ConflitoDeEstado) {
    return falha(409, erro.codigo, erro.message);
  }
  if (erro instanceof ErroDeDominio) {
    return falha(422, erro.codigo, erro.message);
  }
  throw erro;
}

export function lerCorpo(body: string | null): Record<string, unknown> {
  try {
    const corpo = JSON.parse(body ?? "");
    if (corpo === null || typeof corpo !== "object" || Array.isArray(corpo)) {
      throw new Error("corpo inválido");
    }
    return corpo as Record<string, unknown>;
  } catch {
    throw new ErroDeValidacao(
      "REQUISICAO_INVALIDA",
      "Corpo da requisição não é um JSON válido."
    );
  }
}
