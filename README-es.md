# dsh-essay-rubric-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adaptado al modo predeterminado PTC `0.4.1-alpha.1`) · Node `^24.22.3 || >=26.13.1` · Complemento local sin conexión y de solo lectura
<!-- /automd:compat -->

## Descripción general

`dsh-essay-rubric-check` es un complemento local de solo lectura y sin conexión para DeepSeek Harness (DSH) diseñado para especialistas curriculares, docentes y tribunales de corrección. Lee hojas de rúbrica de ensayos en JSON o YAML (encabezado del estudiante más una fila por criterio) y ejecuta 6 reglas basadas en datos (`ER-001` a `ER-006`) que verifican integridad de criterios y niveles, topes de puntuación por ítem, suma aritmética frente al total del encabezado, presencia de citas de evidencia en ítems puntuados, unicidad del número de criterio y declaración de estudiante y versión de rúbrica.

![Captura de tarjeta de herramienta dsh-essay-rubric-check](docs/assets/dsh-essay-rubric-check-tool-card-2026-12-13.png)

## Inicio rápido

### 1. Instalar el complemento

```bash
dsh plugin --profile <name> add dsh-essay-rubric-check
```

### Prueba esto primero tras instalar

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

*(Muestra incluida: `samples/quickstart/input/ER-001-unsafe.json`)*

### 2. Ejecutar la comprobación rápida sin conexión

Compila el paquete y ejecuta el ejemplo incluido (`samples/quickstart/input/ER-001-unsafe.json`):

```bash
pnpm install && pnpm run build
node samples/quickstart/run.mjs
```

Salida esperada: 1 `warn` (`ER-001`) y 0 `skipped`.

![Captura de inicio rápido](docs/assets/quickstart.png)

### 3. Invocar en una sesión de DSH

```text
Run essay_rubric_check on samples/quickstart/input/ER-001-unsafe.json.
```

## Capacidades principales

- **6 reglas de coherencia de rúbrica (`ER-001`–`ER-006`)**: Comprueba presencia de criterio/nivel, techo de puntuación (`score <= maxScore`), suma de puntuaciones frente a `totalScore` (tolerancia `0.01`), cita `evidenceQuote` en ítems puntuados, `criterionNo` único y encabezados de estudiante/versión.
- **Paquete de reglas basado en datos**: Todas las reglas residen en `rules/essay-rubric-check.yaml` con validación en carga de citas y tope de severidad (`derived-from-principle` limitado a `warn`).
- **Registro transparente de omisiones**: Si faltan filas `score` analizables o `totalScore`, `ER-003` se registra en `skipped[]` con motivo en lugar de aprobar silenciosamente.
- **Entrada flexible y preservación de encabezados**: Acepta ruta `file` o texto en línea `material` y reconoce alias de columnas bilingües sin distinguir mayúsculas ni puntuación.

## Cómo funciona

![Diagrama de flujo dsh-essay-rubric-check](docs/assets/dsh-essay-rubric-check-flow-v5-light.svg)

1. Carga la rúbrica JSON o YAML desde `file` o `material` respetando el límite `maxBytes`.
2. Normaliza encabezado y filas de criterios conservando etiquetas de columna e índices originales.
3. Evalúa `ER-001`–`ER-006`, enviando hallazgos a `issues[]` y reglas no ejecutables a `skipped[]`.
4. Devuelve informe `markdown`, `reportJson` y conteos `summary`.

## Comandos, herramientas e interfaz

El complemento registra 1 herramienta de solo lectura (`R0`) en DeepSeek Harness:

| Herramienta | Nivel de permiso | Propósito |
| --- | --- | --- |
| `essay_rubric_check` | `R0` (solo lectura) | Lee una rúbrica local JSON/YAML y devuelve hallazgos por fila y conteos resumen |

Consulta [docs/configuration.md](docs/configuration.md) para parámetros completos, mapeo de campos y las 6 reglas.

## Configuración

Principales opciones de configuración del complemento:

| Opción | Tipo | Predeterminado | Descripción |
| --- | --- | --- | --- |
| `rulesFile` | `string` | `rules/essay-rubric-check.yaml` | Ruta al archivo YAML de reglas relativa a la raíz del complemento |
| `disabledRules` | `string[]` | `[]` | IDs de reglas desactivadas (registradas en `skipped`) |
| `onlyRules` | `string[]` | `[]` | Lista blanca de IDs de reglas; vacío ejecuta todas |
| `skipNotes` | `string` | `""` | Nota opcional añadida a cada motivo en `skipped` |
| `maxBytes` | `number` | `20971520` | Tamaño máximo en bytes para archivos de material y reglas (20 MiB por defecto) |

Consulta [docs/configuration.md](docs/configuration.md) para parámetros de regla y ejemplos de personalización.

## Límites de seguridad, permisos y limitaciones conocidas

- **Solo lectura y sin conexión**: Solo lee los archivos o textos proporcionados; nunca modifica originales, realiza llamadas de red, invoca modelos externos ni recopila telemetría.
- **No evalúa la calidad del ensayo**: Solo audita aritmética, completitud y presencia de citas en la rúbrica; no lee el texto del estudiante ni juzga si la nota es justa.
- **No verifica la autenticidad de las citas**: `ER-004` solo comprueba que `evidenceQuote` no esté vacío cuando hay `score`; la veracidad debe confirmarla un revisor humano.
- **Números distintos para criterios divididos**: Asigna un `criterionNo` distinto a cada fila si divides una dimensión en varias bandas, o desactiva `ER-005`.

## Compatibilidad

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (adaptado al modo predeterminado PTC `0.4.1-alpha.1`)
- **Node.js**: `^24.22.3 || >=26.13.1` (ESM puro)
- **Base de referencia**: *Estándares Curriculares de Lengua China de Secundaria Superior* y *Disposiciones de Corrección del Examen Nacional de Acceso Universitario*

## Extensiones y uso avanzado

- **Exigir campos de encabezado adicionales**: Añade `markedAt` a `fields` de `ER-006` en un paquete YAML personalizado vía `rulesFile`.
- **Ámbito de reglas por llamada**: Pasa `only` en los argumentos (p. ej., `["ER-002", "ER-003"]`).
- **Desinstalar**: Ejecuta `dsh plugin --profile <name> remove dsh-essay-rubric-check` o elimina la entrada del profile patch.

## Preguntas frecuentes

**1. ¿Cómo verifica `ER-003` la puntuación total?**
Suma `score` de todas las filas de criterio y lo compara con `totalScore` del encabezado con tolerancia `0.01`; si falta algún valor analizable, se registra en `skipped[]`.

**2. ¿Puede `ER-004` detectar una cita inventada?**
No. Como el complemento no lee el ensayo original, solo verifica que el campo de cita esté relleno.

**3. ¿Se suben o guardan en caché las hojas de rúbrica?**
No. Todo se procesa localmente en memoria sin red ni almacenamiento externo.

## Ecosistema e interoperabilidad

Este complemento pertenece a la familia PerryLink DSH y combina con `dsh-learning-gap-check` y `dsh-review-reply-check`. Consulta los 99 complementos en [docs/family.md](docs/family.md).

## Desarrollo y licencia

### Desarrollo local y verificación

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` ejecuta `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained` y `check:lockfile`.

### Licencia

Licenciado bajo [Apache-2.0](LICENSE).

<!-- automd:footer -->
<!-- /automd:footer -->
