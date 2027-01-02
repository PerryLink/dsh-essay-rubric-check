# dsh-essay-rubric-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adaptado ao modo padrão PTC `0.4.1-alpha.1`) · Node `^24.22.3 || >=26.13.1` · Plugin local offline somente leitura
<!-- /automd:compat -->

## Visão geral

`dsh-essay-rubric-check` é um plugin offline e somente leitura para DeepSeek Harness (DSH) voltado a especialistas pedagógicos, professores e bancas de correção. Ele lê uma planilha de rubrica de redação em JSON ou YAML (cabeçalho do aluno mais uma linha por critério) e executa 6 regras orientadas a dados (`ER-001` a `ER-006`) verificando completude de critérios/níveis, teto de pontuação por item, soma aritmética frente ao total do cabeçalho, presença de citação de evidência em itens pontuados, unicidade do número do critério e declarações de cabeçalho.

![Captura do cartão da ferramenta dsh-essay-rubric-check](docs/assets/dsh-essay-rubric-check-tool-card-2026-12-13.png)

## Início rápido

### 1. Instalar o plugin

```bash
dsh plugin --profile <name> add dsh-essay-rubric-check
```

### Experimente primeiro após instalar

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

*(Amostra incluída: `samples/quickstart/input/ER-001-unsafe.json`)*

### 2. Executar a verificação rápida offline

Compile o pacote e execute o exemplo incluído (`samples/quickstart/input/ER-001-unsafe.json`):

```bash
pnpm install && pnpm run build
node samples/quickstart/run.mjs
```

Saída esperada: 1 `warn` (`ER-001`) e 0 `skipped`.

![Captura de início rápido](docs/assets/quickstart.png)

### 3. Invocar em uma sessão do DSH

```text
Run essay_rubric_check on samples/quickstart/input/ER-001-unsafe.json.
```

## Capacidades principais

- **6 regras de consistência de rubrica (`ER-001`–`ER-006`)**: Verifica descrição de critério/nível, limite de nota (`score <= maxScore`), soma das notas contra `totalScore` do cabeçalho (tolerância `0.01`), presença de `evidenceQuote` nos itens pontuados, `criterionNo` único e cabeçalhos de aluno/versão.
- **Pacote de regras orientado a dados**: Todas as regras vivem em `rules/essay-rubric-check.yaml` com validação em carga de citações e teto de severidade (`derived-from-principle` limitado a `warn`).
- **Contabilização transparente de omissões**: Quando faltam linhas `score` analisáveis ou `totalScore`, `ER-003` registra o motivo em `skipped[]` em vez de aprovar silenciosamente.
- **Entrada flexível e preservação de cabeçalhos**: Aceita caminho `file` ou texto `material` e reconhece aliases bilíngues ignorando maiúsculas e pontuação.

## Como funciona

![Fluxo de trabalho dsh-essay-rubric-check](docs/assets/dsh-essay-rubric-check-flow-v5-light.svg)

1. Carrega a rubrica JSON ou YAML de `file` ou `material` dentro do limite `maxBytes`.
2. Normaliza cabeçalho e linhas de critérios preservando rótulos de coluna e índices originais.
3. Avalia `ER-001`–`ER-006`, enviando achados para `issues[]` e regras não executáveis para `skipped[]`.
4. Retorna relatório `markdown`, `reportJson` e contagens `summary`.

## Comandos, ferramentas e interface

O plugin registra 1 ferramenta somente leitura (`R0`) no DeepSeek Harness:

| Ferramenta | Nível de permissão | Finalidade |
| --- | --- | --- |
| `essay_rubric_check` | `R0` (somente leitura) | Lê uma rubrica local JSON/YAML e retorna divergências por linha e resumo |

Consulte [docs/configuration.md](docs/configuration.md) para parâmetros completos, mapeamento de campos e as 6 regras.

## Configuração

Principais opções de configuração do plugin:

| Opção | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `rulesFile` | `string` | `rules/essay-rubric-check.yaml` | Caminho do pacote YAML de regras relativo à raiz do plugin |
| `disabledRules` | `string[]` | `[]` | IDs de regras desativadas (listadas em `skipped`) |
| `onlyRules` | `string[]` | `[]` | Lista permitida de IDs de regras; vazio executa todas |
| `skipNotes` | `string` | `""` | Nota opcional anexada a cada motivo em `skipped` |
| `maxBytes` | `number` | `20971520` | Tamanho máximo em bytes para arquivos de material e regras (padrão 20 MiB) |

Consulte [docs/configuration.md](docs/configuration.md) para parâmetros de regra e exemplos de sobrescrita.

## Limites de segurança, permissões e limitações conhecidas

- **Somente leitura e offline**: Lê apenas arquivos ou textos fornecidos; nunca modifica originais, faz chamadas de rede, chama modelos externos ou coleta telemetria.
- **Sem julgamento da qualidade da redação**: Verifica apenas aritmética, completude e presença de citação na rubrica; não lê o texto do aluno nem avalia justiça da nota.
- **Não valida autenticidade das citações**: `ER-004` verifica apenas se `evidenceQuote` está preenchido quando há `score`; a veracidade depende da revisão humana.
- **IDs distintos para critérios multifaiixa**: Atribua valores distintos de `criterionNo` ao dividir uma dimensão em várias linhas, ou desative `ER-005`.

## Compatibilidade

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (adaptado ao modo padrão PTC `0.4.1-alpha.1`)
- **Node.js**: `^24.22.3 || >=26.13.1` (ESM puro)
- **Base de referência**: *Padrões Curriculares de Língua Chinesa do Ensino Médio* e *Disposições de Correção do Exame Nacional de Ingresso Universitário*

## Extensões e uso avançado

- **Exigir campos adicionais no cabeçalho**: Adicione `markedAt` em `fields` de `ER-006` em um pacote YAML personalizado via `rulesFile`.
- **Escopo por chamada**: Passe `only` nos argumentos da ferramenta (ex.: `["ER-002", "ER-003"]`).
- **Desinstalar**: Execute `dsh plugin --profile <name> remove dsh-essay-rubric-check` ou remova a entrada do profile patch.

## Perguntas frequentes

**1. Como `ER-003` verifica a pontuação total?**
Soma `score` de todas as linhas de critério e compara com `totalScore` do cabeçalho dentro da tolerância `0.01`; se algum valor faltar, registra em `skipped[]`.

**2. `ER-004` consegue detectar uma citação inventada?**
Não. Como o plugin não lê o texto da redação, apenas verifica se o campo de citação está preenchido.

**3. As planilhas de rubrica são enviadas ou armazenadas externamente?**
Não. Todo processamento ocorre localmente em memória sem acesso à rede ou gravação em disco.

## Ecossistema e interoperabilidade

Este plugin faz parte da família PerryLink DSH e combina com `dsh-learning-gap-check` e `dsh-review-reply-check`. Veja os 99 plugins em [docs/family.md](docs/family.md).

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
<!-- /automd:footer -->
