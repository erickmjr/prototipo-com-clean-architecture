import { beforeEach, describe, expect, it } from "vitest";
import { EditarInsumo } from "../../src/aplicacao/casos-de-uso/editar-insumo.js";
import { Insumo } from "../../src/domain/entidades/insumo.js";
import {
  ErroDeValidacao,
  RecursoNaoEncontrado
} from "../../src/domain/erros/erro-de-dominio.js";
import { InsumosEmMemoria, RelogioFixo } from "../dubles.js";

let repositorio: InsumosEmMemoria;
let editar: EditarInsumo;

beforeEach(async () => {
  repositorio = new InsumosEmMemoria();
  editar = new EditarInsumo(
    repositorio,
    new RelogioFixo("2026-02-01T10:00:00.000Z")
  );

  await repositorio.salvar(
    Insumo.criar({
      id: "i-1",
      restauranteId: "r-1",
      nome: "Farinha de trigo",
      unidade: "KG",
      quantidade: 25,
      precoUnitarioCentavos: 480,
      estoqueMinimo: 10,
      criadoEm: "2026-01-01T12:00:00.000Z"
    })
  );
});

describe("caso de uso editar insumo", () => {
  it("recalcula o valor total ao alterar a quantidade", async () => {
    const resultado = await editar.executar("i-1", { quantidade: 30 });

    expect(resultado.valorTotalCentavos).toBe(14400);
    expect(resultado.atualizadoEm).toBe("2026-02-01T10:00:00.000Z");
  });

  it("recalcula a sinalização de estoque mínimo", async () => {
    const resultado = await editar.executar("i-1", { quantidade: 3 });

    expect(resultado.abaixoDoMinimo).toBe(true);
  });

  it("falha quando o insumo não existe", async () => {
    await expect(
      editar.executar("inexistente", { quantidade: 1 })
    ).rejects.toThrow(RecursoNaoEncontrado);
  });

  it("recusa preço unitário negativo", async () => {
    await expect(
      editar.executar("i-1", { precoUnitarioCentavos: -10 })
    ).rejects.toThrow(ErroDeValidacao);
  });
});
