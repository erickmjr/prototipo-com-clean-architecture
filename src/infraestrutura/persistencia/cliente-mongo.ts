import { MongoClient } from "mongodb";

/**
 * Único ponto do sistema em que o cliente do banco de dados é construído.
 */
const cliente = new MongoClient(
  process.env.MONGODB_URI ?? "mongodb://localhost:27017"
);

const banco = cliente.db(process.env.MONGODB_DB ?? "crm");

export const colecaoRestaurantes = banco.collection(
  process.env.COLECAO_RESTAURANTES ?? "restaurantes"
);

export const colecaoInsumos = banco.collection(
  process.env.COLECAO_INSUMOS ?? "insumos"
);
