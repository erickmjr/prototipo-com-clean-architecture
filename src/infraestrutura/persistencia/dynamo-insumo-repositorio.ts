import { GetCommand, PutCommand } from "@aws-sdk/lib-dynamodb";
import { Insumo, type DadosInsumo } from "../../domain/entidades/insumo.js";
import type { InsumoRepositorio } from "../../domain/repositorios/insumo-repositorio.js";
import { documento, TABELA_INSUMOS } from "./cliente-dynamo.js";

export class DynamoInsumoRepositorio implements InsumoRepositorio {
  async salvar(insumo: Insumo): Promise<void> {
    await documento.send(
      new PutCommand({ TableName: TABELA_INSUMOS, Item: insumo.paraObjeto() })
    );
  }

  async buscarPorId(id: string): Promise<Insumo | null> {
    const resultado = await documento.send(
      new GetCommand({ TableName: TABELA_INSUMOS, Key: { id } })
    );

    if (!resultado.Item) {
      return null;
    }

    return Insumo.restaurar(resultado.Item as DadosInsumo);
  }
}
