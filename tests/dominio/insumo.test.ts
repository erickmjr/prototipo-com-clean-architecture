import { describe, expect, it } from "vitest";
import { Insumo } from "../../src/domain/entidades/insumo.js";
import { ErroDeValidacao } from "../../src/domain/erros/erro-de-dominio.js";

const valido = {
  id: "i-1",
  restauranteId: "r-1",
  nome: "Farinha de trigo",
  unidade: "KG",
  quantidade: 25,
  precoUnitarioCentavos: 480,
  estoqueMinimo: 10,
  criadoEm: "2026-01-01T12:00:00.000Z"
};

describe("entidade Insumo", () => {
  it("deriva o valor total e a sinalização de estoque na criação", () => {
    const insumo = Insumo.criar(valido).paraObjeto();

    expect(insumo.valorTotalCentavos).toBe(12000);
    expect(insumo.abaixoDoMinimo).toBe(false);
  });

  it("sinaliza estoque abaixo do mínimo", () => {
    const insumo = Insumo.criar({ ...valido, quantidade: 5 }).paraObjeto();

    expect(insumo.abaixoDoMinimo).toBe(true);
  });

  it("recusa unidade fora do conjunto permitido", () => {
    expect(() => Insumo.criar({ ...valido, unidade: "CAIXA" })).toThrow(
      ErroDeValidacao
    );
  });

  it("recusa quantidade negativa", () => {
    expect(() => Insumo.criar({ ...valido, quantidade: -1 })).toThrow(
      ErroDeValidacao
    );
  });

  it("recusa quantidade fracionada para unidade UN", () => {
    expect(() =>
      Insumo.criar({ ...valido, unidade: "UN", quantidade: 2.5 })
    ).toThrow(ErroDeValidacao);
  });

  it("recusa preço unitário igual a zero", () => {
    expect(() =>
      Insumo.criar({ ...valido, precoUnitarioCentavos: 0 })
    ).toThrow(ErroDeValidacao);
  });

  it("recusa preço unitário fracionado", () => {
    expect(() =>
      Insumo.criar({ ...valido, precoUnitarioCentavos: 4.5 })
    ).toThrow(ErroDeValidacao);
  });

  it("recusa estoque mínimo negativo", () => {
    expect(() => Insumo.criar({ ...valido, estoqueMinimo: -5 })).toThrow(
      ErroDeValidacao
    );
  });

  it("recalcula o valor total ao alterar a quantidade", () => {
    const editado = Insumo.criar(valido)
      .editar({ quantidade: 30 }, "2026-02-01T10:00:00.000Z")
      .paraObjeto();

    expect(editado.valorTotalCentavos).toBe(14400);
    expect(editado.atualizadoEm).toBe("2026-02-01T10:00:00.000Z");
  });

  it("recalcula a sinalização de estoque ao alterar a quantidade", () => {
    const editado = Insumo.criar(valido)
      .editar({ quantidade: 3 }, "2026-02-01T10:00:00.000Z")
      .paraObjeto();

    expect(editado.abaixoDoMinimo).toBe(true);
  });

  it("recalcula o valor total ao alterar o preço", () => {
    const editado = Insumo.criar(valido)
      .editar({ precoUnitarioCentavos: 500 }, "2026-02-01T10:00:00.000Z")
      .paraObjeto();

    expect(editado.valorTotalCentavos).toBe(12500);
  });

  it("recusa edição sem campos informados", () => {
    expect(() =>
      Insumo.criar(valido).editar({}, "2026-02-01T10:00:00.000Z")
    ).toThrow(ErroDeValidacao);
  });

  it("recusa quantidade fracionada na edição de insumo em unidade", () => {
    const emUnidade = Insumo.criar({
      ...valido,
      unidade: "UN",
      quantidade: 10
    });

    expect(() =>
      emUnidade.editar({ quantidade: 1.5 }, "2026-02-01T10:00:00.000Z")
    ).toThrow(ErroDeValidacao);
  });
});
