import { describe, expect, it } from "vitest";
import { Restaurante } from "../../src/domain/entidades/restaurante.js";
import {
  ConflitoDeEstado,
  ErroDeValidacao
} from "../../src/domain/erros/erro-de-dominio.js";

const valido = {
  id: "r-1",
  nome: "Cantina do Porto",
  cnpj: "12.345.678/0001-95",
  email: "Contato@CantinaDoPorto.com.br",
  telefone: "(75) 98888-1234",
  criadoEm: "2026-01-01T12:00:00.000Z"
};

describe("entidade Restaurante", () => {
  it("normaliza CNPJ, e-mail e telefone na criação", () => {
    const restaurante = Restaurante.criar(valido).paraObjeto();

    expect(restaurante.cnpj).toBe("12345678000195");
    expect(restaurante.email).toBe("contato@cantinadoporto.com.br");
    expect(restaurante.telefone).toBe("75988881234");
    expect(restaurante.status).toBe("ATIVO");
  });

  it("recusa nome com menos de três caracteres", () => {
    expect(() => Restaurante.criar({ ...valido, nome: "Oi" })).toThrow(
      ErroDeValidacao
    );
  });

  it("recusa CNPJ com quantidade de dígitos incorreta", () => {
    expect(() => Restaurante.criar({ ...valido, cnpj: "123" })).toThrow(
      ErroDeValidacao
    );
  });

  it("recusa CNPJ formado por dígitos repetidos", () => {
    expect(() =>
      Restaurante.criar({ ...valido, cnpj: "11111111111111" })
    ).toThrow(ErroDeValidacao);
  });

  it("recusa e-mail em formato inválido", () => {
    expect(() => Restaurante.criar({ ...valido, email: "contato@" })).toThrow(
      ErroDeValidacao
    );
  });

  it("recusa telefone com menos de dez dígitos", () => {
    expect(() => Restaurante.criar({ ...valido, telefone: "9999" })).toThrow(
      ErroDeValidacao
    );
  });

  it("edita o nome e registra o momento da alteração", () => {
    const editado = Restaurante.criar(valido)
      .editar({ nome: "Cantina do Porto Novo" }, "2026-02-01T10:00:00.000Z")
      .paraObjeto();

    expect(editado.nome).toBe("Cantina do Porto Novo");
    expect(editado.atualizadoEm).toBe("2026-02-01T10:00:00.000Z");
  });

  it("recusa edição sem campos informados", () => {
    expect(() =>
      Restaurante.criar(valido).editar({}, "2026-02-01T10:00:00.000Z")
    ).toThrow(ErroDeValidacao);
  });

  it("recusa edição de restaurante inativo", () => {
    const inativo = Restaurante.restaurar({
      ...Restaurante.criar(valido).paraObjeto(),
      status: "INATIVO"
    });

    expect(() =>
      inativo.editar({ nome: "Outro Nome" }, "2026-02-01T10:00:00.000Z")
    ).toThrow(ConflitoDeEstado);
  });

  it("recusa operação quando o restaurante não está ativo", () => {
    const inativo = Restaurante.restaurar({
      ...Restaurante.criar(valido).paraObjeto(),
      status: "INATIVO"
    });

    expect(() => inativo.garantirAtivo()).toThrow(ConflitoDeEstado);
  });
});
