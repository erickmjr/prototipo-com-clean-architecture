/**
 * Configuração usada para medir o atributo "desacoplamento de infraestrutura".
 *
 * As regras abaixo traduzem a Dependency Rule em verificação automatizada:
 * nenhum módulo das camadas de domínio e aplicação pode importar o SDK do
 * provedor de nuvem, nem qualquer módulo da camada de infraestrutura.
 *
 * O número de violações reportadas é um dos dados coletados pela pesquisa.
 */
module.exports = {
  forbidden: [
    {
      name: "dominio-sem-driver",
      comment:
        "A camada de domínio não deve importar o driver do banco de dados.",
      severity: "error",
      from: { path: "^src/domain" },
      to: { path: "^node_modules/mongodb" }
    },
    {
      name: "aplicacao-sem-driver",
      comment:
        "A camada de aplicação não deve importar o driver do banco de dados.",
      severity: "error",
      from: { path: "^src/aplicacao" },
      to: { path: "^node_modules/mongodb" }
    },
    {
      name: "dominio-nao-conhece-camadas-externas",
      comment:
        "Dependency Rule: o domínio não pode depender de aplicação nem de infraestrutura.",
      severity: "error",
      from: { path: "^src/domain" },
      to: { path: "^src/(aplicacao|infraestrutura)" }
    },
    {
      name: "aplicacao-nao-conhece-infraestrutura",
      comment:
        "Dependency Rule: a aplicação não pode depender da camada de infraestrutura.",
      severity: "error",
      from: { path: "^src/aplicacao" },
      to: { path: "^src/infraestrutura" }
    },
    {
      name: "sem-dependencia-circular",
      severity: "error",
      from: {},
      to: { circular: true }
    }
  ],
  options: {
    doNotFollow: { path: "node_modules" },
    tsConfig: { fileName: "tsconfig.json" },
    reporterOptions: {
      dot: { collapsePattern: "node_modules/(@[^/]+/[^/]+|[^/]+)" }
    }
  }
};
