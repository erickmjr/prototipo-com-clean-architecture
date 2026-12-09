import {
  Restaurante,
  type DadosRestaurante
} from "../../domain/entidades/restaurante.js";
import type { RestauranteRepositorio } from "../../domain/repositorios/restaurante-repositorio.js";
import { colecaoRestaurantes } from "./cliente-mongo.js";

/**
 * Adaptador de infraestrutura: implementa o contrato declarado pelo domínio
 * usando o driver do banco de dados. Substituir o banco significa escrever
 * outra implementação desta mesma interface.
 */
export class MongoRestauranteRepositorio implements RestauranteRepositorio {
  async salvar(restaurante: Restaurante): Promise<void> {
    const dados = restaurante.paraObjeto();

    await colecaoRestaurantes.replaceOne({ id: dados.id }, dados, {
      upsert: true
    });
  }

  async buscarPorId(id: string): Promise<Restaurante | null> {
    const encontrado = await colecaoRestaurantes.findOne(
      { id },
      { projection: { _id: 0 } }
    );

    if (!encontrado) {
      return null;
    }

    return Restaurante.restaurar(encontrado as unknown as DadosRestaurante);
  }

  async existeComCnpj(cnpj: string): Promise<boolean> {
    const encontrado = await colecaoRestaurantes.findOne(
      { cnpj },
      { projection: { _id: 1 } }
    );

    return encontrado !== null;
  }
}
