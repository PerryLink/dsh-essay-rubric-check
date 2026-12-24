# dsh-essay-rubric-check

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[中文](README.md) | [English](README-en.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-alpha.1 <0.5.0-0` · Node `>=24.9.0 <25` · ऑफ़लाइन स्थानीय केवल-पढ़ने वाला प्लगइन
<!-- automd:compat -->

<!-- automd:npm-downloads -->
> npm कुल डाउनलोड: **5,563** (2026-10-07 से 2026-12-21, [आधिकारिक API](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-essay-rubric-check); npm आधिकारिक गणना, CI/मिरर/बॉट सहित)
<!-- /automd:npm-downloads -->

## अवलोकन

`dsh-essay-rubric-check` पाठ्यक्रम विशेषज्ञों, शिक्षकों और ग्रेडिंग पैनलों के लिए DeepSeek Harness (DSH) का एक ऑफ़लाइन, केवल-पढ़ने वाला चेकिंग प्लगइन है। यह JSON या YAML निबंध ग्रेडिंग रूब्रिक शीट पढ़ता है और 6 डेटा-संचालित नियम (`ER-001` से `ER-006`) चलाता है।

![dsh-essay-rubric-check tool card screenshot](docs/assets/dsh-essay-rubric-check-tool-card-2026-12-13.png)

## त्वरित शुरुआत

### 1. प्लगइन इंस्टॉल करें

```bash
dsh plugin --profile <name> add dsh-essay-rubric-check
```

या Git चैनल से इंस्टॉल करें:

```bash
dsh plugin --profile <name> add github:PerryLink/dsh-essay-rubric-check
```

### 2. ऑफ़लाइन त्वरित जांच चलाएँ

पैकेज बनाएँ और बंडल किया गया नमूना (`samples/quickstart/input/ER-001-unsafe.json`) चलाएँ:

```bash
pnpm install && pnpm run build
node samples/quickstart/run.mjs
```

अपेक्षित आउटपुट: 1 `warn` (`ER-001`) और 0 `skipped`.

![Quickstart run screenshot](docs/assets/quickstart.png)

### 3. DSH सत्र के अंदर चलाएँ

अपनी रूब्रिक शीट पर `essay_rubric_check` चलाने के लिए DeepSeek Harness से कहें:

```text
Run essay_rubric_check on samples/quickstart/input/ER-001-unsafe.json.
```

## मुख्य क्षमताएँ

- **6 आत्म-संगति रूब्रिक नियम (`ER-001`–`ER-006`)**: मानदंड/स्तर विवरण, स्कोर सीमा (`score <= maxScore`), `totalScore` के विरुद्ध योग (सहिष्णुता `0.01`), साक्ष्य उद्धरण उपस्थिति, अद्वितीय `criterionNo` और छात्र/रूब्रिक संस्करण हेडर जांचता है।
- **डेटा-संचालित नियम पैक**: नियम `rules/essay-rubric-check.yaml` में उद्धरण और गंभीरता सीमा (`warn`) सत्यापन के साथ रहते हैं।
- **पारदर्शी `skipped` रिपोर्टिंग**: `score` या `totalScore` अनुपलब्ध होने पर `ER-003` स्पष्ट कारण के साथ `skipped[]` में दर्ज होता है।
- **लचीला इनपुट और मूल हेडर संरक्षण**: `file` या इनलाइन `material` स्वीकार करता है और द्विभाषी कॉलम उपनामों का मिलान करता है।

## यह कैसे काम करता है

![dsh-essay-rubric-check workflow diagram](docs/assets/dsh-essay-rubric-check-flow-v5-light.svg)

1. `maxBytes` सीमा के भीतर `file` या इनलाइन `material` से रूब्रिक लोड करता है।
2. मूल लेबल व इंडेक्स सुरक्षित रखते हुए हेडर और पंक्ति फ़ील्ड सामान्यीकृत करता है।
3. `ER-001`–`ER-006` का मूल्यांकन करता है और `issues[]` व `skipped[]` अलग करता है।
4. संरचित `markdown` रिपोर्ट, `reportJson` और `summary` लौटाता है।

## कमांड, टूल और UI

प्लगइन DeepSeek Harness में 1 केवल-पढ़ने वाला (`R0`) टूल पंजीकृत करता है:

| टूल नाम | अनुमति स्तर | उद्देश्य |
| --- | --- | --- |
| `essay_rubric_check` | `R0` (केवल-पढ़ने के लिए) | स्थानीय JSON/YAML निबंध ग्रेडिंग रूब्रिक पढ़ता है और पंक्ति-स्तरीय निष्कर्ष लौटाता है |

पूर्ण पैरामीटर और सभी 6 नियम परिभाषाओं के लिए [docs/configuration.md](docs/configuration.md) देखें।

## कॉन्फ़िगरेशन

मुख्य प्लगइन कॉन्फ़िगरेशन विकल्प नीचे सारांशित हैं:

| कुंजी | प्रकार | डिफ़ॉल्ट | विवरण |
| --- | --- | --- | --- |
| `rulesFile` | `string` | `rules/essay-rubric-check.yaml` | प्लगइन रूट के सापेक्ष YAML नियम पैक का पथ |
| `disabledRules` | `string[]` | `[]` | अक्षम किए जाने वाले नियम ID (`skipped` में सूचीबद्ध) |
| `onlyRules` | `string[]` | `[]` | चलाने वाले नियम ID की अनुमति सूची; खाली होने पर सभी चलते हैं |
| `skipNotes` | `string` | `""` | प्रत्येक `skipped` कारण में जोड़ा गया वैकल्पिक नोट |
| `maxBytes` | `number` | `20971520` | सामग्री और नियम फ़ाइलों के लिए अधिकतम बाइट आकार (20 MiB) |

नियम-स्तरीय विकल्पों के लिए [docs/configuration.md](docs/configuration.md) देखें।

## सुरक्षा सीमाएँ, अनुमतियाँ और ज्ञात सीमाएँ

- **केवल-पढ़ने के लिए और ऑफ़लाइन**: मूल फ़ाइलों को नहीं बदलता, नेटवर्क कॉल नहीं करता और टेलीमेट्री एकत्र नहीं करता।
- **निबंध गुणवत्ता का निर्णय नहीं**: केवल अंकगणित, पूर्णता और उद्धरण उपस्थिति जांचता है; निबंध नहीं पढ़ता।
- **उद्धरण प्रामाणिकता सत्यापित नहीं करता**: `ER-004` केवल जांचता है कि `evidenceQuote` खाली न हो।
- **बहु-बैंड मानदंडों के लिए भिन्न ID**: एक आयाम को कई पंक्तियों में विभाजित करते समय भिन्न `criterionNo` मान दें।

## संगतता

- **DeepSeek Harness**: `>=0.4.0-alpha.1 <0.5.0-0`
- **Node.js**: `>=24.9.0 <25` (शुद्ध ESM)
- **संदर्भ आधार**: *हाई स्कूल चीनी पाठ्यक्रम मानक* और परीक्षा ग्रेडिंग प्रावधान

## विस्तार और उन्नत उपयोग

- **अतिरिक्त हेडर फ़ील्ड आवश्यक करें**: `rulesFile` के माध्यम से `ER-006` `fields` में `markedAt` जोड़ें।
- **प्रति-कॉल नियम चयन**: टूल तर्कों में `only` पास करें (जैसे `["ER-002", "ER-003"]`)।
- **अनइंस्टॉल**: `dsh plugin --profile <name> remove dsh-essay-rubric-check` चलाएँ।

## सामान्य प्रश्न

**1. `ER-003` कुल स्कोर कैसे सत्यापित करता है?**  
सभी मानदंड पंक्तियों के `score` का योग कर `0.01` सहिष्णुता के भीतर हेडर `totalScore` से तुलना करता है।

**2. क्या `ER-004` गढ़े हुए उद्धरण का पता लगा सकता है?**  
नहीं। क्योंकि यह निबंध पाठ नहीं पढ़ता, केवल यह जांचता है कि उद्धरण फ़ील्ड भरा है।

**3. क्या रूब्रिक शीट बाहरी रूप से अपलोड होती हैं?**  
नहीं। सभी पार्सिंग स्थानीय रूप से मेमोरी में चलती है।

## पारिस्थितिकी तंत्र और अंतरसंचालनीयता

यह प्लगइन PerryLink DSH प्लगइन परिवार का हिस्सा है और `dsh-learning-gap-check` व `dsh-review-reply-check` के साथ जुड़ता है। [docs/family.md](docs/family.md) में सभी 99 प्लगइन देखें।

## विकास और लाइसेंस

### स्थानीय विकास और सत्यापन

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained` और `check:lockfile` चलाता है।

### लाइसेंस

[Apache-2.0](LICENSE) लाइसेंस के तहत।

<!-- automd:footer -->
