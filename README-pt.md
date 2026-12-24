# dsh-essay-rubric-check

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[中文](README.md) | [English](README-en.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-alpha.1 <0.5.0-0` · Node `>=24.9.0 <25` · Plugin local offline somente leitura
<!-- automd:compat -->

<!-- automd:npm-downloads -->
> Downloads acumulados no npm: **5,563** (2026-10-07 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-essay-rubric-check); contagem bruta do npm incl. CI/espelhos/bots)
<!-- /automd:npm-downloads -->

## Visão geral

`dsh-essay-rubric-check` é um plugin verificador offline e somente leitura para o DeepSeek Harness (DSH) voltado a especialistas curriculares, professores e bancas de correção. Ele lê uma rubrica de avaliação de redação em JSON ou YAML (cabeçalho do estudante + uma linha por critério) e executa 6 regras orientadas a dados (`ER-001` a `ER-006`) cobrindo completude de critérios/níveis, limites de pontuação, soma aritmética até o total, presença de citações de evidência, numeração única e declarações de cabeçalho.

![dsh-essay-rubric-check tool card screenshot](docs/assets/dsh-essay-rubric-check-tool-card-2026-12-13.png)

## Início rápido

### 1. Instalar o plugin

```bash
dsh plugin --profile <name> add dsh-essay-rubric-check
```

Ou instale pelo canal Git:

```bash
dsh plugin --profile <name> add github:PerryLink/dsh-essay-rubric-check
```

### 2. Executar a verificação rápida offline

Compile o pacote e execute o exemplo incluído (`samples/quickstart/input/ER-001-unsafe.json`):

```bash
pnpm install && pnpm run build
node samples/quickstart/run.mjs
```

Saída esperada: 1 `warn` (`ER-001`) e 0 `skipped`.

![Quickstart run screenshot](docs/assets/quickstart.png)

### 3. Invocar dentro de uma sessão DSH

Peça ao DeepSeek Harness para executar `essay_rubric_check` na sua rubrica:

```text
Run essay_rubric_check on samples/quickstart/input/ER-001-unsafe.json.
```

## Principais recursos

- **6 regras de autoconsistência (`ER-001`–`ER-006`)**: Verifica presença de critério/descrição de nível, limite de pontuação (`score <= maxScore`), soma dos itens contra `totalScore` do cabeçalho (tolerância `0.01`), presença de citação de evidência nos itens pontuados, `criterionNo` único e cabeçalhos de estudante/versão.
- **Pacote de regras orientado a dados**: Regras e parâmetros ficam em `rules/essay-rubric-check.yaml` com validação de citações e limites de severidade (`derived-from-principle` limitado a `warn`).
- **Registro transparente de ignorados**: Quando faltam linhas `score` analisáveis ou `totalScore`, `ER-003` se registra em `skipped[]` com motivo explícito.
- **Entrada flexível e preservação de cabeçalhos**: Aceita `file` ou `material` inline e corresponde aliases bilíngues.

## Como funciona

![dsh-essay-rubric-check workflow diagram](docs/assets/dsh-essay-rubric-check-flow-v5-light.svg)

1. Carrega a rubrica JSON ou YAML de `file` ou `material` dentro do limite `maxBytes`.
2. Normaliza campos de cabeçalho e linha preservando rótulos e índices originais.
3. Avalia `ER-001`–`ER-006`, somando `score` contra `totalScore` e separando `issues[]` e `skipped[]`.
4. Retorna relatório `markdown` estruturado, `reportJson` e contagens `summary`.

## Comandos, ferramentas e interface

O plugin registra 1 ferramenta somente leitura (`R0`) no DeepSeek Harness:

| Ferramenta | Nível de permissão | Finalidade |
| --- | --- | --- |
| `essay_rubric_check` | `R0` (somente leitura) | Lê uma rubrica local JSON/YAML de redação e retorna achados por linha e contagens |

Para parâmetros completos, mapeamento de campos e todas as 6 definições de regras, consulte [docs/configuration.md](docs/configuration.md).

## Configuração

As principais opções de configuração do plugin estão resumidas abaixo:

| Opção | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `rulesFile` | `string` | `rules/essay-rubric-check.yaml` | Caminho para o pacote de regras YAML relativo à raiz do plugin |
| `disabledRules` | `string[]` | `[]` | IDs de regras a desativar (listadas em `skipped`) |
| `onlyRules` | `string[]` | `[]` | Lista permitida de IDs de regras; vazia executa todas |
| `skipNotes` | `string` | `""` | Nota opcional anexada a cada motivo em `skipped` |
| `maxBytes` | `number` | `20971520` | Tamanho máximo em bytes para materiais e regras (20 MiB) |

Consulte [docs/configuration.md](docs/configuration.md) para opções por regra (`leftField`/`rightField`, `field`/`headerField`/`tolerance`, `conditionField`).

## Limites de segurança, permissões e limitações conhecidas

- **Somente leitura e offline**: Lê apenas arquivos ou texto fornecidos; nunca modifica originais, acessa a rede ou coleta telemetria.
- **Sem julgamento de qualidade da redação**: Verifica aritmética, completude e presença de citações; não lê a redação nem avalia justiça da nota.
- **Não verifica autenticidade das citações**: `ER-004` verifica apenas se `evidenceQuote` está preenchido quando há `score`.
- **IDs distintos para critérios multifaixa**: Atribua valores `criterionNo` distintos ao dividir uma dimensão em várias linhas ou desative `ER-005`.

## Compatibilidade

- **DeepSeek Harness**: `>=0.4.0-alpha.1 <0.5.0-0`
- **Node.js**: `>=24.9.0 <25` (ESM puro)
- **Base de referência**: *Padrões Curriculares de Língua Chinesa do Ensino Médio* e disposições de correção de exames

## Extensões e uso avançado

- **Exigir campos adicionais no cabeçalho**: Adicione `markedAt` a `ER-006` `fields` via `rulesFile`.
- **Escopo por chamada**: Passe `only` nos argumentos da ferramenta (ex.: `["ER-002", "ER-003"]`).
- **Desinstalação**: Execute `dsh plugin --profile <name> remove dsh-essay-rubric-check`.

## Perguntas frequentes

**1. Como o `ER-003` verifica a pontuação total?**  
Soma `score` em todas as linhas de critérios e compara a soma com `totalScore` do cabeçalho dentro de uma tolerância de `0.01`.

**2. O `ER-004` consegue detectar uma citação inventada?**  
Não. Como não lê o texto da redação, apenas verifica se o campo de citação está preenchido.

**3. As rubricas são enviadas para servidores externos?**  
Não. Tudo é analisado localmente em memória sem acesso à rede.

## Ecossistema e interoperabilidade

Pertence à família de plugins DSH da PerryLink e combina com `dsh-learning-gap-check` e `dsh-review-reply-check`. Navegue pelos 99 plugins em [docs/family.md](docs/family.md).

## Desenvolvimento e licença

### Desenvolvimento local e verificação

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` executa `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained` e `check:lockfile`.

### Licença

Licenciado sob [Apache-2.0](LICENSE).

<!-- automd:footer -->
