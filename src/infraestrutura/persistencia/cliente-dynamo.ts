import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient } from "@aws-sdk/lib-dynamodb";

/**
 * Único ponto do sistema em que o cliente do provedor de nuvem é construído.
 */
export const documento = DynamoDBDocumentClient.from(new DynamoDBClient({}));

export const TABELA_RESTAURANTES =
  process.env.TABELA_RESTAURANTES ?? "restaurantes";
export const TABELA_INSUMOS = process.env.TABELA_INSUMOS ?? "insumos";
