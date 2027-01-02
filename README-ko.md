# dsh-essay-rubric-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (`0.4.1-alpha.1` PTC 기본 모드 지원) · Node `^24.22.3 || >=26.13.1` · 오프라인 로컬 읽기 전용 플러그인
<!-- /automd:compat -->

## 개요

`dsh-essay-rubric-check`는 교육과정 연구원, 국어 교사 및 채점 위원회를 위한 오프라인 읽기 전용 DeepSeek Harness(DSH) 플러그인입니다. JSON 또는 YAML 형식의 작문 루브릭 채점표(학생 헤더 + 평가 기준별 행)를 읽어 `rules/essay-rubric-check.yaml`(`ER-001`–`ER-006`) 규칙에 따라 항목·등급 설명 완비성, 항목별 만점 상한, 행 합계와 헤더 총점의 산술 일치, 채점 항목의 원문 인용 유무, 기준 번호 중복 여부 및 헤더 선언을 점검합니다.

![dsh-essay-rubric-check 도구 카드](docs/assets/dsh-essay-rubric-check-tool-card-2026-12-13.png)

## 빠른 시작

### 1. 플러그인 설치

```bash
dsh plugin --profile <name> add dsh-essay-rubric-check
```

### 설치 후 첫 질문 예시

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

*(내장 샘플: `samples/quickstart/input/ER-001-unsafe.json`)*

### 2. 오프라인 빠른 검증 실행

패키지를 빌드한 뒤 내장 샘플(`samples/quickstart/input/ER-001-unsafe.json`)을 실행합니다.

```bash
pnpm install && pnpm run build
node samples/quickstart/run.mjs
```

예상 출력은 `warn` 1건(`ER-001`), `skipped` 0건입니다.

![빠른 시작 실행 화면](docs/assets/quickstart.png)

### 3. DSH 세션에서 호출

```text
Run essay_rubric_check on samples/quickstart/input/ER-001-unsafe.json.
```

## 핵심 기능

- **6개 루브릭 정합성 규칙(`ER-001`–`ER-006`)**: 평가 항목/등급 설명 누락, 점수 상한(`score <= maxScore`), 세부 점수 합계와 헤더 `totalScore` 대조(허용오차 `0.01`), 채점 항목의 `evidenceQuote` 기재, 고유한 `criterionNo`, 학생 및 루브릭 버전 헤더를 점검합니다.
- **데이터 기반 규칙 팩**: 모든 규칙이 `rules/essay-rubric-check.yaml`에 분리되어 있으며 로드 시 인용 및 심각도 상한(`derived-from-principle`은 `warn` 상한)을 검증합니다.
- **투명한 건너뛰기 기록**: 파싱 가능한 `score` 열이나 헤더 `totalScore`가 없으면 `ER-003`은 조용히 통과시키지 않고 사유와 함께 `skipped[]`에 기록합니다.
- **유연한 입력 및 원본 열 이름 보존**: `file` 경로 또는 인라인 `material`을 지원하며 대소문자와 구분 기호를 무시하고 중·영문 열 별칭을 매칭합니다.

## 동작 방식

![dsh-essay-rubric-check 워크플로](docs/assets/dsh-essay-rubric-check-flow-v5-light.svg)

1. 설정된 `maxBytes` 한도 내에서 `file` 또는 `material`로부터 JSON/YAML 채점표를 로드합니다.
2. 원본 열 이름과 행 번호를 유지하면서 헤더와 평가 항목 행을 정규화합니다.
3. `ER-001`–`ER-006`을 순차 실행해 지적 사항을 `issues[]`, 실행 불가 항목을 `skipped[]`에 출력합니다.
4. `markdown` 보고서, `reportJson`, `summary` 집계를 반환합니다.

## 명령어, 도구 및 UI

이 플러그인은 DeepSeek Harness에 읽기 전용(`R0`) 도구 1개를 등록합니다.

| 도구 이름 | 권한 수준 | 주요 용도 |
| --- | --- | --- |
| `essay_rubric_check` | `R0` (읽기 전용) | 로컬 JSON/YAML 작문 채점표를 읽어 행별 차이 보고서 및 요약 집계 반환 |

전체 매개변수, 필드 매핑 및 6개 규칙 정의는 [docs/configuration.md](docs/configuration.md)를 확인하세요.

## 설정

주요 플러그인 설정 옵션은 다음과 같습니다.

| 옵션 | 타입 | 기본값 | 설명 |
| --- | --- | --- | --- |
| `rulesFile` | `string` | `rules/essay-rubric-check.yaml` | 플러그인 루트 기준 YAML 규칙 파일 경로 |
| `disabledRules` | `string[]` | `[]` | 비활성화할 규칙 ID 목록(`skipped`에 기록) |
| `onlyRules` | `string[]` | `[]` | 실행할 규칙 ID 허용 목록(비어 있으면 전체 실행) |
| `skipNotes` | `string` | `""` | 각 `skipped` 사유 뒤에 추가되는 메모 |
| `maxBytes` | `number` | `20971520` | 재료 및 규칙 파일 최대 바이트 수(기본 20 MiB) |

규칙별 세부 옵션과 재정의 예시는 [docs/configuration.md](docs/configuration.md)에 있습니다.

## 보안 경계, 권한 및 알려진 제한 사항

- **읽기 전용 및 오프라인**: 지정된 채점표 파일이나 텍스트만 읽으며 원본 수정, 네트워크 요청, 외부 모델 호출, 원격 측정을 수행하지 않습니다.
- **작문 품질 및 점수 공정성 미판단**: 채점표의 산술, 기재 완전성, 인용란 유무만 점검하며 작문 원문은 읽지 않습니다.
- **인용문 진위 미검증**: `ER-004`는 점수가 있는 행에 `evidenceQuote`가 채워졌는지만 확인하며 실제 원문 발췌 여부는 검증하지 않습니다.
- **다단계 분할 항목은 고유 번호 필요**: 동일 영역을 여러 행으로 나눌 경우 서로 다른 `criterionNo`를 부여하거나 `ER-005`를 비활성화하세요.

## 호환성

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (`0.4.1-alpha.1` PTC 기본 모드 지원)
- **Node.js**: `^24.22.3 || >=26.13.1` (순수 ESM)
- **참고 기준**: 《보통고등학교 어문 과정 표준》 및 《보통고등학교 입학 전국 통일시험 채점 업무 규정》

## 확장 및 고급 사용법

- **필수 헤더 항목 추가**: 사용자 지정 YAML의 `ER-006` `fields`에 `markedAt`을 추가하고 `rulesFile`로 참조하세요.
- **단일 호출 규칙 필터링**: 도구 인수 `only`에 특정 규칙(예: `["ER-002", "ER-003"]`)만 지정할 수 있습니다.
- **제거**: `dsh plugin --profile <name> remove dsh-essay-rubric-check`를 실행하거나 profile patch에서 항목을 삭제하세요.

## FAQ

**1. `ER-003`은 총점을 어떻게 검증하나요?**
모든 평가 항목 행의 `score`를 합산해 헤더 `totalScore`와 `0.01` 허용오차 내에서 비교하며, 파싱 불가 시 `skipped[]`에 기록합니다.

**2. 누군가 가짜 인용문을 적으면 `ER-004`가 잡아내나요?**
아니요. 작문 원문을 읽지 않으므로 인용란 기재 여부만 확인하며, 진위 여부는 채점 검토자가 확인해야 합니다.

**3. 채점표 데이터가 외부로 업로드되거나 디스크에 캐시되나요?**
아니요. 모든 처리는 로컬 메모리에서 수행되며 외부 전송이나 별도 저장이 없습니다.

## 생태계 및 상호운용성

이 플러그인은 PerryLink DSH 플러그인 패밀리에 속하며 `dsh-learning-gap-check`, `dsh-review-reply-check` 등과 함께 활용할 수 있습니다. 전체 99개 플러그인은 [docs/family.md](docs/family.md)에서 확인하세요.

## 개발 및 라이선스

### 로컬 개발 및 검증

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check`는 `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained`, `check:lockfile`을 순차 실행합니다.

### 라이선스

[Apache-2.0](LICENSE) 라이선스로 배포됩니다.

<!-- automd:footer -->
<!-- /automd:footer -->
