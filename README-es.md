# dsh-essay-rubric-check

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[中文](README.md) | [English](README-en.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-alpha.1 <0.5.0-0` · Node `>=24.9.0 <25` · Complemento local de solo lectura sin conexión
<!-- automd:compat -->

<!-- automd:npm-downloads -->
> Descargas acumuladas en npm: **5,563** (2026-10-07 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-essay-rubric-check); conteo bruto de npm incl. CI/espejos/bots)
<!-- /automd:npm-downloads -->

## Descripción general

`dsh-essay-rubric-check` es un complemento verificador sin conexión y de solo lectura para DeepSeek Harness (DSH) dirigido a especialistas curriculares, docentes y comités de calificación. Lee una rúbrica de calificación de ensayos en JSON o YAML (encabezado de estudiante + una fila por criterio) y ejecuta 6 reglas basadas en datos (`ER-001` a `ER-006`) que cubren integridad de criterios/niveles, topes de puntuación, suma aritmética al total, presencia de citas de evidencia, numeración única de criterios y declaraciones de encabezado.

![dsh-essay-rubric-check tool card screenshot](docs/assets/dsh-essay-rubric-check-tool-card-2026-12-13.png)

## Inicio rápido

### 1. Instalar el complemento

```bash
dsh plugin --profile <name> add dsh-essay-rubric-check
```

O instálelo desde el canal Git:

```bash
dsh plugin --profile <name> add github:PerryLink/dsh-essay-rubric-check
```

### 2. Ejecutar la verificación rápida sin conexión

Compile el paquete y ejecute el ejemplo incluido (`samples/quickstart/input/ER-001-unsafe.json`):

```bash
pnpm install && pnpm run build
node samples/quickstart/run.mjs
```

Salida esperada: 1 `warn` (`ER-001`) y 0 `skipped`.

![Quickstart run screenshot](docs/assets/quickstart.png)

### 3. Invocar dentro de una sesión DSH

Pida a DeepSeek Harness que ejecute `essay_rubric_check` en su rúbrica:

```text
Run essay_rubric_check on samples/quickstart/input/ER-001-unsafe.json.
```

## Capacidades principales

- **6 reglas de autoconsistencia (`ER-001`–`ER-006`)**: Verifica presencia de criterio/descripción de nivel, límite de puntuación (`score <= maxScore`), suma de ítems frente a `totalScore` del encabezado (tolerancia `0.01`), presencia de cita de evidencia en ítems puntuados, `criterionNo` único y encabezados de estudiante/versión de rúbrica.
- **Paquete de reglas basado en datos**: Las reglas y parámetros residen en `rules/essay-rubric-check.yaml` con validación de citas y límites de severidad (`derived-from-principle` limitado a `warn`).
- **Contabilidad transparente de omitidos**: Cuando faltan filas `score` analizables o `totalScore` en el encabezado, `ER-003` se registra en `skipped[]` con motivo explícito.
- **Entrada flexible y preservación de encabezados**: Acepta `file` o `material` en línea y reconoce alias de columna bilingües.

## Cómo funciona

![dsh-essay-rubric-check workflow diagram](docs/assets/dsh-essay-rubric-check-flow-v5-light.svg)

1. Carga la rúbrica JSON o YAML desde `file` o `material` dentro del límite `maxBytes`.
2. Normaliza los campos de encabezado y fila preservando etiquetas e índices originales.
3. Evalúa `ER-001`–`ER-006`, sumando `score` frente a `totalScore` y separando `issues[]` y `skipped[]`.
4. Devuelve un informe `markdown` estructurado, `reportJson` y recuentos `summary`.

## Comandos, herramientas e interfaz

El complemento registra 1 herramienta de solo lectura (`R0`) en DeepSeek Harness:

| Herramienta | Nivel de permiso | Propósito |
| --- | --- | --- |
| `essay_rubric_check` | `R0` (solo lectura) | Lee una rúbrica local JSON/YAML de ensayo y devuelve hallazgos por fila y recuentos |

Para parámetros completos, mapeo de campos y las 6 definiciones de reglas, consulte [docs/configuration.md](docs/configuration.md).

## Configuración

Las principales opciones de configuración del complemento se resumen a continuación:

| Opción | Tipo | Predeterminado | Descripción |
| --- | --- | --- | --- |
| `rulesFile` | `string` | `rules/essay-rubric-check.yaml` | Ruta al paquete de reglas YAML relativa a la raíz del complemento |
| `disabledRules` | `string[]` | `[]` | IDs de reglas a desactivar (incluidas en `skipped`) |
| `onlyRules` | `string[]` | `[]` | Lista permitida de IDs de reglas; vacía ejecuta todas |
| `skipNotes` | `string` | `""` | Nota opcional añadida a cada motivo en `skipped` |
| `maxBytes` | `number` | `20971520` | Tamaño máximo en bytes para materiales y reglas (20 MiB) |

Consulte [docs/configuration.md](docs/configuration.md) para opciones por regla (`leftField`/`rightField`, `field`/`headerField`/`tolerance`, `conditionField`).

## Límites de seguridad, permisos y limitaciones conocidas

- **Solo lectura y sin conexión**: Solo lee archivos o texto proporcionados; nunca modifica originales, accede a la red ni recopila telemetría.
- **Sin juicio de calidad del ensayo**: Verifica aritmética, integridad y presencia de citas; no lee el ensayo ni juzga si una nota es justa.
- **No verifica autenticidad de citas**: `ER-004` solo comprueba que `evidenceQuote` no esté vacío cuando hay `score`.
- **IDs distintos para criterios multibanda**: Asigne valores `criterionNo` distintos al dividir una dimensión en varias filas o desactive `ER-005`.

## Compatibilidad

- **DeepSeek Harness**: `>=0.4.0-alpha.1 <0.5.0-0`
- **Node.js**: `>=24.9.0 <25` (ESM puro)
- **Base de referencia**: *Estándares Curriculares de Lengua China de Secundaria Superior* y disposiciones de calificación de exámenes

## Extensiones y uso avanzado

- **Exigir campos adicionales en el encabezado**: Añada `markedAt` a `ER-006` `fields` mediante `rulesFile`.
- **Alcance por llamada**: Pase `only` en los argumentos de la herramienta (p. ej., `["ER-002", "ER-003"]`).
- **Desinstalación**: Ejecute `dsh plugin --profile <name> remove dsh-essay-rubric-check`.

## Preguntas frecuentes

**1. ¿Cómo verifica `ER-003` la puntuación total?**  
Suma `score` en todas las filas de criterios y compara la suma con `totalScore` del encabezado dentro de una tolerancia de `0.01`.

**2. ¿Puede `ER-004` detectar una cita inventada?**  
No. Como no lee el texto del ensayo, solo verifica que el campo de cita tenga contenido.

**3. ¿Se suben las rúbricas a servidores externos?**  
No. Todo se analiza localmente en memoria sin acceso a la red.

## Ecosistema e interoperabilidad

Pertenece a la familia de complementos DSH de PerryLink y se combina con `dsh-learning-gap-check` y `dsh-review-reply-check`. Explore los 99 complementos en [docs/family.md](docs/family.md).

## Desarrollo y licencia

### Desarrollo local y verificación

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` ejecuta `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained` y `check:lockfile`.

### Licencia

Bajo licencia [Apache-2.0](LICENSE).

<!-- automd:footer -->
