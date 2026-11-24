import { beforeEach, describe, expect, it } from "vitest";
import { CriarRestaurante } from "../../src/aplicacao/casos-de-uso/criar-restaurante.js";
import { ConflitoDeEstado } from "../../src/domain/erros/erro-de-dominio.js";
import { GeradorDeIdFixo, RelogioFixo, RestaurantesEmMemoria } from "../dubles.js";

let repositorio: RestaurantesEmMemoria;
let casoDeUso: CriarRestaurante;

beforeEach(() => {
  repositorio = new RestaurantesEmMemoria();
  casoDeUso = new CriarRestaurante(
    repositorio,
    new GeradorDeIdFixo("r"),
    new RelogioFixo()
  );
});

const valido = {
  nome: "Cantina do Porto",
  cnpj: "12.345.678/0001-95",
  email: "contato@cantinadoporto.com.br",
  telefone: "(75) 98888-1234"
};

describe("caso de uso criar restaurante", () => {
  it("persiste o restaurante criado", async () => {
    const resultado = await casoDeUso.executar(valido);

    expect(resultado.id).toBe("r-1");
    expect(resultado.criadoEm).toBe("2026-01-01T12:00:00.000Z");
    expect(await repositorio.buscarPorId("r-1")).not.toBeNull();
  });

  it("recusa CNPJ já cadastrado", async () => {
    await casoDeUso.executar(valido);

    await expect(casoDeUso.executar(valido)).rejects.toThrow(ConflitoDeEstado);
  });
});
