import { Insumo, type DadosInsumo } from "../../domain/entidades/insumo.js";
import type { InsumoRepositorio } from "../../domain/repositorios/insumo-repositorio.js";
import { colecaoInsumos } from "./cliente-mongo.js";

export class MongoInsumoRepositorio implements InsumoRepositorio {
  async salvar(insumo: Insumo): Promise<void> {
    const dados = insumo.paraObjeto();

    await colecaoInsumos.replaceOne({ id: dados.id }, dados, { upsert: true });
  }

  async buscarPorId(id: string): Promise<Insumo | null> {
    const encontrado = await colecaoInsumos.findOne(
      { id },
      { projection: { _id: 0 } }
    );

    if (!encontrado) {
      return null;
    }

    return Insumo.restaurar(encontrado as unknown as DadosInsumo);
  }
}
