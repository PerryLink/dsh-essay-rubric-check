# dsh-essay-rubric-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adapté au mode par défaut PTC `0.4.1-alpha.1`) · Node `^24.22.3 || >=26.13.1` · Plugin local hors ligne en lecture seule
<!-- /automd:compat -->

## Présentation

`dsh-essay-rubric-check` est un plugin DeepSeek Harness (DSH) hors ligne et en lecture seule conçu pour les conseillers pédagogiques, enseignants et jurys de correction. Il lit une grille d'évaluation de dissertation au format JSON ou YAML (en-tête élève + une ligne par critère) et applique 6 règles pilotées par données (`ER-001` à `ER-006`) vérifiant la complétude des critères et niveaux, les plafonds de note par item, la somme arithmétique face au total d'en-tête, la présence d'une citation probante sur les items notés, l'unicité des numéros de critères et les métadonnées d'en-tête.

![Capture carte d'outil dsh-essay-rubric-check](docs/assets/dsh-essay-rubric-check-tool-card-2026-12-13.png)

## Démarrage rapide

### 1. Installer le plugin

```bash
dsh plugin --profile <name> add dsh-essay-rubric-check
```

### À essayer juste après l'installation

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

*(Exemple inclus : `samples/quickstart/input/ER-001-unsafe.json`)*

### 2. Exécuter la vérification rapide hors ligne

Compilez le paquet puis exécutez l'exemple inclus (`samples/quickstart/input/ER-001-unsafe.json`) :

```bash
pnpm install && pnpm run build
node samples/quickstart/run.mjs
```

Sortie attendue : 1 `warn` (`ER-001`) et 0 `skipped`.

![Capture de démarrage rapide](docs/assets/quickstart.png)

### 3. Appeler dans une session DSH

```text
Run essay_rubric_check on samples/quickstart/input/ER-001-unsafe.json.
```

## Fonctionnalités clés

- **6 règles de cohérence de grille (`ER-001`–`ER-006`)** : Vérifie la présence des critères/niveaux, le plafond (`score <= maxScore`), la somme des notes face à `totalScore` (tolérance `0.01`), la présence de `evidenceQuote` pour les lignes notées, l'unicité de `criterionNo` et les en-têtes élève/version.
- **Jeu de règles piloté par données** : Toutes les règles résident dans `rules/essay-rubric-check.yaml` avec contrôle au chargement des citations et du plafond de gravité (`derived-from-principle` plafonné à `warn`).
- **Suivi transparent des règles ignorées** : En l'absence de `score` analysable ou de `totalScore`, `ER-003` s'inscrit dans `skipped[]` avec motif au lieu de réussir silencieusement.
- **Entrée souple et préservation des colonnes** : Accepte un chemin `file` ou un texte `material` et reconnaît les alias bilingues sans tenir compte de la casse ni de la ponctuation.

## Fonctionnement

![Diagramme de flux dsh-essay-rubric-check](docs/assets/dsh-essay-rubric-check-flow-v5-light.svg)

1. Charge la grille JSON ou YAML depuis `file` ou `material` dans la limite `maxBytes`.
2. Normalise l'en-tête et les lignes de critères tout en conservant les libellés et indices d'origine.
3. Évalue `ER-001`–`ER-006`, en envoyant les constats dans `issues[]` et les contrôles inapplicables dans `skipped[]`.
4. Retourne un rapport `markdown`, `reportJson` et les compteurs `summary`.

## Commandes, outils et interface

Le plugin enregistre 1 outil en lecture seule (`R0`) dans DeepSeek Harness :

| Outil | Niveau de permission | Rôle |
| --- | --- | --- |
| `essay_rubric_check` | `R0` (lecture seule) | Lit une grille locale JSON/YAML et renvoie les écarts ligne par ligne ainsi que les totaux |

Consultez [docs/configuration.md](docs/configuration.md) pour les paramètres complets, le mappage de champs et les 6 règles.

## Configuration

Principales options de configuration du plugin :

| Option | Type | Défaut | Description |
| --- | --- | --- | --- |
| `rulesFile` | `string` | `rules/essay-rubric-check.yaml` | Chemin du fichier YAML de règles relatif à la racine du plugin |
| `disabledRules` | `string[]` | `[]` | Identifiants de règles désactivées (listées dans `skipped`) |
| `onlyRules` | `string[]` | `[]` | Liste blanche des règles à exécuter ; vide exécute tout |
| `skipNotes` | `string` | `""` | Note facultative ajoutée à chaque motif `skipped` |
| `maxBytes` | `number` | `20971520` | Taille maximale en octets des fichiers d'entrée et de règles (20 Mio par défaut) |

Voir [docs/configuration.md](docs/configuration.md) pour les options par règle et les exemples de surcharge.

## Limites de sécurité, permissions et restrictions connues

- **Lecture seule et hors ligne** : Lit uniquement les fichiers ou textes fournis ; ne modifie jamais les originaux, n'effectue aucun appel réseau et ne collecte aucune télémétrie.
- **Aucun jugement sur la qualité de la copie** : Vérifie uniquement l'arithmétique, la complétude et la présence de citations dans la grille sans lire la dissertation.
- **Ne vérifie pas l'authenticité des citations** : `ER-004` vérifie seulement que `evidenceQuote` est renseigné lorsqu'un `score` existe ; la véracité relève du correcteur humain.
- **Identifiants distincts pour critères multi-paliers** : Attribuez un `criterionNo` distinct par ligne si un critère est découpé en plusieurs niveaux, ou désactivez `ER-005`.

## Compatibilité

- **DeepSeek Harness** : `>=0.4.0-rc.1 <0.5.0-0` (adapté au mode par défaut PTC `0.4.1-alpha.1`)
- **Node.js** : `^24.22.3 || >=26.13.1` (ESM pur)
- **Références** : *Normes du programme de chinois au lycée* et *Règlement de correction de l'examen national d'entrée à l'université*

## Extensions et usage avancé

- **Exiger des champs d'en-tête supplémentaires** : Ajoutez `markedAt` dans `fields` de `ER-006` dans un fichier YAML personnalisé via `rulesFile`.
- **Filtrage par appel** : Passez `only` dans les arguments de l'outil (par ex. `["ER-002", "ER-003"]`).
- **Désinstallation** : Exécutez `dsh plugin --profile <name> remove dsh-essay-rubric-check` ou retirez l'entrée du profile patch.

## FAQ

**1. Comment `ER-003` vérifie-t-elle la note totale ?**
Elle additionne `score` sur toutes les lignes de critères et compare la somme à `totalScore` dans une tolérance de `0.01` ; en cas de valeur manquante, la règle est placée dans `skipped[]`.

**2. `ER-004` peut-elle détecter une citation inventée ?**
Non. Le plugin ne lisant pas le texte de l'élève, il contrôle uniquement que le champ de citation est rempli.

**3. Les grilles sont-elles téléversées ou stockées sur disque ?**
Non. Tout s'exécute en mémoire locale sans accès réseau ni stockage externe.

## Écosystème et interopérabilité

Ce plugin appartient à la famille PerryLink DSH et complète `dsh-learning-gap-check` et `dsh-review-reply-check`. Consultez les 99 plugins dans [docs/family.md](docs/family.md).

## Développement et licence

### Développement local et vérification

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` exécute `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained` et `check:lockfile`.

### Licence

Distribué sous licence [Apache-2.0](LICENSE).

<!-- automd:footer -->
<!-- /automd:footer -->
