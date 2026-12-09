# Protótipo B — Clean Architecture

Protótipo de referência do Trabalho de Conclusão de Curso II de Érick Mello
Junior, no curso de Bacharelado em Sistemas de Informação do IFBA, Campus
Feira de Santana.

Este repositório implementa um CRM simples de restaurantes e insumos em
funções FaaS, estruturado segundo os princípios da Clean Architecture. É
funcionalmente equivalente ao
[prototipo-acoplado](https://github.com/erickmjr/prototipo-acoplado), do qual
se diferencia exclusivamente pela organização interna do código.

Os dois protótipos são instrumento de medida da pesquisa, e não seu objeto. A
complexidade do domínio foi mantida no mínimo necessário para que as métricas
tenham onde incidir.

## Organização em camadas

A camada de domínio, em `src/domain`, contém as entidades Restaurante e
Insumo, os erros de domínio e as interfaces que o próprio domínio declara
precisar. Nenhum arquivo dessa camada importa o SDK do provedor de nuvem, o
tipo do evento do gateway ou qualquer biblioteca de terceiros.

A camada de aplicação, em `src/aplicacao`, contém os cinco casos de uso. Cada
um recebe suas dependências por construtor, declaradas apenas como interfaces
do domínio.

A camada de infraestrutura, em `src/infraestrutura`, contém os adaptadores que
implementam aquelas interfaces usando o SDK, a montagem manual das
dependências e os handlers. Cada handler converte o evento do gatilho em
entrada do caso de uso, delega a execução e traduz o resultado ou o erro de
domínio em resposta HTTP.

A montagem das dependências é manual, sem container de injeção. A opção é
deliberada: um container acrescentaria uma biblioteca à contagem de
dependências e uma variável à comparação entre os protótipos.

## Casos de uso

| Método | Rota | Descrição |
| --- | --- | --- |
| POST | `/restaurantes` | Cria um restaurante |
| GET | `/restaurantes/{id}` | Consulta um restaurante |
| PATCH | `/restaurantes/{id}` | Edita dados cadastrais do restaurante |
| POST | `/restaurantes/{id}/insumos` | Adiciona um insumo ao restaurante |
| PATCH | `/insumos/{insumoId}` | Edita um insumo |

## Regras de negócio

As regras são idênticas às do protótipo acoplado, condição necessária para que
os dois sejam funcionalmente equivalentes.

O nome do restaurante deve ter entre 3 e 120 caracteres. O CNPJ deve conter 14
dígitos e não pode ser uma sequência de dígitos repetidos, e não é editável
após o cadastro. O e-mail é normalizado para caixa baixa. O telefone deve ter
10 ou 11 dígitos. Um restaurante inativo não pode ser editado nem receber
insumos.

Os insumos aceitam as unidades KG, L e UN, sendo que a unidade UN não admite
quantidade fracionada. O preço unitário é representado em centavos, como
inteiro, e deve ser maior que zero. A entidade deriva o valor total em estoque
e a sinalização de estoque abaixo do mínimo, recalculando ambos a cada
alteração.

## Execução

```bash
npm install
npm run build          # verificação de tipos
npm test               # testes unitários
npm run test:cov       # testes com relatório de cobertura
npm run metrica:acoplamento   # violações da regra de dependência
npm run metricas       # coleta consolidada das métricas da pesquisa
```

## Métricas coletadas

O arquivo `.dependency-cruiser.cjs` traduz a Dependency Rule em verificação
automatizada. Quatro regras são declaradas: o domínio não pode importar o SDK
do provedor, a aplicação também não, o domínio não pode depender das camadas
de aplicação e infraestrutura, e a aplicação não pode depender da
infraestrutura. A conformidade arquitetural é, assim, medida e não afirmada.

O script `scripts/coletar-metricas.mjs` consolida os três indicadores: a
cobertura da lógica de negócio alcançada por testes que não simulam serviços
externos, a quantidade de linhas dedicadas a essa simulação e o número de
violações da regra de dependência.

Os testes em `tests/` exercitam entidades e casos de uso substituindo as
dependências externas por implementações em memória das interfaces do domínio,
sem recorrer a simulação de bibliotecas proprietárias.

## Cenário de portabilidade

O branch `portabilidade/mongodb` substitui o DynamoDB pelo MongoDB, mantendo o
modelo FaaS e o comportamento observável das cinco rotas. O commit congelado
antes da troca está na tag `baseline-portabilidade`, que é também a ponta de
`main`, e a medição é reproduzida com `npm run metrica:portabilidade`.

A troca ficou contida na camada de infraestrutura. Domínio e aplicação não
foram tocados, e nenhum dos sete arquivos de teste precisou ser alterado,
porque os testes substituem as dependências por implementações em memória das
interfaces do domínio, e não por simulações da biblioteca do fornecedor.

| Categoria | Arquivos | Linhas |
| --- | --- | --- |
| Domínio | 0 | 0 |
| Aplicação | 0 | 0 |
| Infraestrutura | 7 | 177 |
| Testes | 0 | 0 |
| Configuração | 3 | 24 |
| Total | 10 | 201 |

Os sete arquivos de infraestrutura incluem a remoção dos três adaptadores
antigos e a escrita dos três novos. O Git não os registra como renomeação
porque o conteúdo foi reescrito, então a contagem de linhas soma o que saiu e
o que entrou.
