import { beforeEach, describe, expect, it } from "vitest";
import { AdicionarInsumo } from "../../src/aplicacao/casos-de-uso/adicionar-insumo.js";
import { CriarRestaurante } from "../../src/aplicacao/casos-de-uso/criar-restaurante.js";
import { Restaurante } from "../../src/domain/entidades/restaurante.js";
import {
  ConflitoDeEstado,
  ErroDeValidacao,
  RecursoNaoEncontrado
} from "../../src/domain/erros/erro-de-dominio.js";
import {
  GeradorDeIdFixo,
  InsumosEmMemoria,
  RelogioFixo,
  RestaurantesEmMemoria
} from "../dubles.js";

let restaurantes: RestaurantesEmMemoria;
let insumos: InsumosEmMemoria;
let adicionar: AdicionarInsumo;

const valido = {
  nome: "Farinha de trigo",
  unidade: "KG",
  quantidade: 25,
  precoUnitarioCentavos: 480,
  estoqueMinimo: 10
};

beforeEach(async () => {
  restaurantes = new RestaurantesEmMemoria();
  insumos = new InsumosEmMemoria();
  adicionar = new AdicionarInsumo(
    restaurantes,
    insumos,
    new GeradorDeIdFixo("i"),
    new RelogioFixo()
  );

  await new CriarRestaurante(
    restaurantes,
    new GeradorDeIdFixo("r"),
    new RelogioFixo()
  ).executar({
    nome: "Cantina do Porto",
    cnpj: "12345678000195",
    email: "contato@cantinadoporto.com.br",
    telefone: "75988881234"
  });
});

describe("caso de uso adicionar insumo", () => {
  it("persiste o insumo vinculado ao restaurante", async () => {
    const resultado = await adicionar.executar("r-1", valido);

    expect(resultado.restauranteId).toBe("r-1");
    expect(resultado.valorTotalCentavos).toBe(12000);
    expect(await insumos.buscarPorId("i-1")).not.toBeNull();
  });

  it("recusa insumo com unidade inválida", async () => {
    await expect(
      adicionar.executar("r-1", { ...valido, unidade: "CAIXA" })
    ).rejects.toThrow(ErroDeValidacao);
  });

  it("falha quando o restaurante não existe", async () => {
    await expect(adicionar.executar("inexistente", valido)).rejects.toThrow(
      RecursoNaoEncontrado
    );
  });

  it("recusa insumo para restaurante inativo", async () => {
    const atual = await restaurantes.buscarPorId("r-1");
    await restaurantes.salvar(
      Restaurante.restaurar({ ...atual!.paraObjeto(), status: "INATIVO" })
    );

    await expect(adicionar.executar("r-1", valido)).rejects.toThrow(
      ConflitoDeEstado
    );
  });
});
