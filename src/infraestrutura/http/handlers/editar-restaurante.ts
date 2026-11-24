import type { APIGatewayProxyEvent, APIGatewayProxyResult } from "aws-lambda";
import { editarRestaurante } from "../fabrica.js";
import { falha, lerCorpo, sucesso, traduzirErro } from "../resposta-http.js";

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
    const corpo = lerCorpo(event.body);
    return sucesso(200, await editarRestaurante.executar(id, corpo));
  } catch (erro) {
    return traduzirErro(erro);
  }
};
