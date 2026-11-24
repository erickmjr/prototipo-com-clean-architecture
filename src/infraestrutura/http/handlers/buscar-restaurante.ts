import type { APIGatewayProxyEvent, APIGatewayProxyResult } from "aws-lambda";
import { buscarRestaurante } from "../fabrica.js";
import { falha, sucesso, traduzirErro } from "../resposta-http.js";

export const handler = async (
  event: APIGatewayProxyEvent
): Promise<APIGatewayProxyResult> => {
  const id = event.pathParameters?.id;

  if (!id) {
    return falha(
      400,
      "REQUISICAO_INVALIDA",
      "O identificador do restaurante não foi informado."
    );
  }

  try {
    return sucesso(200, await buscarRestaurante.executar(id));
  } catch (erro) {
    return traduzirErro(erro);
  }
};
