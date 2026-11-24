import { AdicionarInsumo } from "../../aplicacao/casos-de-uso/adicionar-insumo.js";
import { BuscarRestaurante } from "../../aplicacao/casos-de-uso/buscar-restaurante.js";
import { CriarRestaurante } from "../../aplicacao/casos-de-uso/criar-restaurante.js";
import { EditarInsumo } from "../../aplicacao/casos-de-uso/editar-insumo.js";
import { EditarRestaurante } from "../../aplicacao/casos-de-uso/editar-restaurante.js";
import { DynamoInsumoRepositorio } from "../persistencia/dynamo-insumo-repositorio.js";
import { DynamoRestauranteRepositorio } from "../persistencia/dynamo-restaurante-repositorio.js";
import {
  GeradorDeIdDoSistema,
  RelogioDoSistema
} from "../servicos/servicos-do-sistema.js";

/**
 * Montagem manual das dependências. A opção por não usar um container de
 * injeção é deliberada: um container acrescentaria uma biblioteca à contagem
 * de dependências e uma variável à comparação entre os protótipos.
 */
const restaurantes = new DynamoRestauranteRepositorio();
const insumos = new DynamoInsumoRepositorio();
const geradorDeId = new GeradorDeIdDoSistema();
const relogio = new RelogioDoSistema();

export const criarRestaurante = new CriarRestaurante(
  restaurantes,
  geradorDeId,
  relogio
);
export const buscarRestaurante = new BuscarRestaurante(restaurantes);
export const editarRestaurante = new EditarRestaurante(restaurantes, relogio);
export const adicionarInsumo = new AdicionarInsumo(
  restaurantes,
  insumos,
  geradorDeId,
  relogio
);
export const editarInsumo = new EditarInsumo(insumos, relogio);
