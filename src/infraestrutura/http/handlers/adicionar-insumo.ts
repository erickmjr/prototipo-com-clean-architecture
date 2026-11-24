import type { APIGatewayProxyEvent, APIGatewayProxyResult } from "aws-lambda";
import { adicionarInsumo } from "../fabrica.js";
import { falha, lerCorpo, sucesso, traduzirErro } from "../resposta-http.js";

export const handler = async (
  event: APIGatewayProxyEvent
): Promise<APIGatewayProxyResult> => {
  const restauranteId = event.pathParameters?.id;

  if (!restauranteId) {
    return falha(
      400,
      "REQUISICAO_INVALIDA",
      "O identificador do restaurante não foi informado."
    );
  }

  try {
    const corpo = lerCorpo(event.body);
    const insumo = await adicionarInsumo.executar(restauranteId, {
      nome: corpo.nome,
      unidade: corpo.unidade,
      quantidade: corpo.quantidade,
      precoUnitarioCentavos: corpo.precoUnitarioCentavos,
      estoqueMinimo: corpo.estoqueMinimo
    });
    return sucesso(201, insumo);
  } catch (erro) {
    return traduzirErro(erro);
  }
};
