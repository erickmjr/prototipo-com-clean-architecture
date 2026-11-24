import type { APIGatewayProxyEvent, APIGatewayProxyResult } from "aws-lambda";
import { criarRestaurante } from "../fabrica.js";
import { lerCorpo, sucesso, traduzirErro } from "../resposta-http.js";

export const handler = async (
  event: APIGatewayProxyEvent
): Promise<APIGatewayProxyResult> => {
  try {
    const corpo = lerCorpo(event.body);
    const restaurante = await criarRestaurante.executar({
      nome: corpo.nome,
      cnpj: corpo.cnpj,
      email: corpo.email,
      telefone: corpo.telefone
    });
    return sucesso(201, restaurante);
  } catch (erro) {
    return traduzirErro(erro);
  }
};
