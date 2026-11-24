import { GetCommand, PutCommand, QueryCommand } from "@aws-sdk/lib-dynamodb";
import {
  Restaurante,
  type DadosRestaurante
} from "../../domain/entidades/restaurante.js";
import type { RestauranteRepositorio } from "../../domain/repositorios/restaurante-repositorio.js";
import { documento, TABELA_RESTAURANTES } from "./cliente-dynamo.js";

/**
 * Adaptador de infraestrutura: implementa o contrato declarado pelo domínio
 * usando o SDK do provedor de nuvem. Substituir o banco de dados significa
 * escrever outra implementação desta mesma interface.
 */
export class DynamoRestauranteRepositorio implements RestauranteRepositorio {
  async salvar(restaurante: Restaurante): Promise<void> {
    await documento.send(
      new PutCommand({
        TableName: TABELA_RESTAURANTES,
        Item: restaurante.paraObjeto()
      })
    );
  }

  async buscarPorId(id: string): Promise<Restaurante | null> {
    const resultado = await documento.send(
      new GetCommand({ TableName: TABELA_RESTAURANTES, Key: { id } })
    );

    if (!resultado.Item) {
      return null;
    }

    return Restaurante.restaurar(resultado.Item as DadosRestaurante);
  }

  async existeComCnpj(cnpj: string): Promise<boolean> {
    const resultado = await documento.send(
      new QueryCommand({
        TableName: TABELA_RESTAURANTES,
        IndexName: "cnpj-index",
        KeyConditionExpression: "cnpj = :cnpj",
        ExpressionAttributeValues: { ":cnpj": cnpj },
        Limit: 1
      })
    );

    return (resultado.Items ?? []).length > 0;
  }
}
