import { beforeEach, describe, expect, it } from "vitest";
import { CriarRestaurante } from "../../src/aplicacao/casos-de-uso/criar-restaurante.js";
import { EditarRestaurante } from "../../src/aplicacao/casos-de-uso/editar-restaurante.js";
import { Restaurante } from "../../src/domain/entidades/restaurante.js";
import {
  ConflitoDeEstado,
  ErroDeValidacao,
  RecursoNaoEncontrado
} from "../../src/domain/erros/erro-de-dominio.js";
import { GeradorDeIdFixo, RelogioFixo, RestaurantesEmMemoria } from "../dubles.js";

let repositorio: RestaurantesEmMemoria;
let editar: EditarRestaurante;

beforeEach(async () => {
  repositorio = new RestaurantesEmMemoria();
  editar = new EditarRestaurante(
    repositorio,
    new RelogioFixo("2026-02-01T10:00:00.000Z")
  );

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

describe("caso de uso editar restaurante", () => {
  it("atualiza o nome e persiste a alteração", async () => {
    const resultado = await editar.executar("r-1", {
      nome: "Cantina do Porto Novo"
    });

    expect(resultado.nome).toBe("Cantina do Porto Novo");
    expect(resultado.atualizadoEm).toBe("2026-02-01T10:00:00.000Z");
  });

  it("recusa alteração de CNPJ", async () => {
    await expect(
      editar.executar("r-1", { cnpj: "99999999000199" })
    ).rejects.toThrow(ErroDeValidacao);
  });

  it("falha quando o restaurante não existe", async () => {
    await expect(
      editar.executar("inexistente", { nome: "Qualquer Nome" })
    ).rejects.toThrow(RecursoNaoEncontrado);
  });

  it("recusa edição de restaurante inativo", async () => {
    const atual = await repositorio.buscarPorId("r-1");
    await repositorio.salvar(
      Restaurante.restaurar({ ...atual!.paraObjeto(), status: "INATIVO" })
    );

    await expect(
      editar.executar("r-1", { nome: "Qualquer Nome" })
    ).rejects.toThrow(ConflitoDeEstado);
  });
});
