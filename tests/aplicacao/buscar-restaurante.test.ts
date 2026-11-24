import { beforeEach, describe, expect, it } from "vitest";
import { BuscarRestaurante } from "../../src/aplicacao/casos-de-uso/buscar-restaurante.js";
import { CriarRestaurante } from "../../src/aplicacao/casos-de-uso/criar-restaurante.js";
import { RecursoNaoEncontrado } from "../../src/domain/erros/erro-de-dominio.js";
import { GeradorDeIdFixo, RelogioFixo, RestaurantesEmMemoria } from "../dubles.js";

let repositorio: RestaurantesEmMemoria;
let buscar: BuscarRestaurante;

beforeEach(async () => {
  repositorio = new RestaurantesEmMemoria();
  buscar = new BuscarRestaurante(repositorio);

  await new CriarRestaurante(
    repositorio,
    new GeradorDeIdFixo("r"),
    new RelogioFixo()
  ).executar({
    nome: "Cantina do Porto",
    cnpj: "12345678000195",
    email: "contato@cantinadoporto.com.br",
    telefone: "75988881234"
  });
});

describe("caso de uso buscar restaurante", () => {
  it("devolve o restaurante quando ele existe", async () => {
    const resultado = await buscar.executar("r-1");

    expect(resultado.nome).toBe("Cantina do Porto");
  });

  it("falha quando o restaurante não existe", async () => {
    await expect(buscar.executar("inexistente")).rejects.toThrow(
      RecursoNaoEncontrado
    );
  });
});
