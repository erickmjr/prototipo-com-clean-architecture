import type { APIGatewayProxyEvent, APIGatewayProxyResult } from "aws-lambda";
import { editarInsumo } from "../fabrica.js";
import { falha, lerCorpo, sucesso, traduzirErro } from "../resposta-http.js";

export const handler = async (
  event: APIGatewayProxyEvent
): Promise<APIGatewayProxyResult> => {
  const insumoId = event.pathParameters?.insumoId;

  if (!insumoId) {
    return falha(
      400,
      "REQUISICAO_INVALIDA",
      "O identificador do insumo não foi informado."
    );
  }

  try {
    const corpo = lerCorpo(event.body);
    return sucesso(200, await editarInsumo.executar(insumoId, corpo));
  } catch (erro) {
    return traduzirErro(erro);
  }
};
