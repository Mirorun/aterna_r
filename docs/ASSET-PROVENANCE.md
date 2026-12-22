# 에셋 출처와 신규 창작 검토

## 기존 이미지

`noe.png`, `luciano.png`, `eris.png`는 사용자가 제공한 원본과 공식 배포 파일입니다. SHA-256 동일성을 확인했습니다. `preservation-audit.json` 및 `network-validation.json`을 참고하세요. 원본 파일이나 원본에 포함된 표기를 수정하지 않았습니다.

## 신규 배경

- 도구: 내장 ImageGen (`image_gen__imagegen`), 기본 도구 모드. CLI/API 결제 키 사용 없음.
- 사용 파일: `assets/images/archive-library.webp` (1672×941, 154,098바이트).
- 생성한 PNG 원본은 산출물의 `background-source.png`로 별도 보존했습니다. 웹용 배경만 WebP로 최적화했습니다.
- 생성 범위: 인물이 없는 독자적 도서관 배경. 기존 캐릭터 이미지 생성·편집에 사용하지 않았습니다.
- 문장과 책 표지는 이미지에 구워 넣지 않고 SVG와 CSS로 구현했습니다.

사용한 최종 프롬프트:

> Use case: stylized-concept. Asset type: original panoramic background artwork for the Aeterna magical academy archive website. Create a cinematic wide 1536x1024 or wider landscape matte painting of a vast empty gothic scholarly library at night, soaring ribbed vault ceilings, intricate tall pointed arched windows with soft sapphire moonlight, towering old dark wooden bookshelves to both sides, a delicate brass armillary sphere in a quiet alcove, subtle celestial etched motifs, tiny suspended dust motes. Deep midnight navy, worn warm bronze, desaturated blue moonlight, small amber candle accents. Sophisticated dark academia, richly textured painterly architecture with atmospheric depth, understated and mysterious. Main central area dark and open enough behind readable web text; architectural arches visible especially across top and edges. No people, no creatures, no books flying, no UI, no text, no logos, no crests, no franchise references. Original environment visual only. Save the generated asset as a usable local image and return its local path if supported.

## 코드로 제작한 디자인

- `assets/icons/crest.svg`: 열린 책·별·천체 눈금의 신규 문장 제안.
- 마도서: CSS 가죽 미세 질감, 금박 테두리, 책등, 페이지 단면, 모서리, 잠금쇠와 보석.
- 개별 기호: 방어 기하학, 날개/깃털을 연상시키는 장식, 태양 광륜. 캐릭터의 기존 공식 가문 문장이라고 주장하지 않습니다.
- 마법진, 관계 천체도, 밀랍 봉인, 문서 양피지: SVG/Canvas/CSS.

## 오디오

외부 음원 파일을 사용하지 않습니다. 새 배경음악 Astral Library는 이 프로젝트를 위해 합성한 96초 오리지널 음악입니다. `assets/audio/bgm/astral-library.mp3`에 포함되며 `tools/compose-bgm.py`가 자체 음원 생성 원본입니다. 효과음은 `js/audio.js`에서 직접 합성합니다. 타인의 음악·샘플을 사용하지 않았습니다.

## 사용자의 검토 대상

1. 새로운 학교 문장을 공식 문장으로 채택할지 여부.
2. 기념 문서의 환영 문구, UI의 서정적 안내 문구.
3. 인물별 시각 기호와 효과, 도서관의 공간 표현.
4. 탐색 표식이라는 인터랙션과 합성 오디오의 취향 적합성.

신규 캐릭터 대사는 0개입니다. 선택지는 질문/행동 UI 문구이며 답변은 원문을 그대로 재생합니다. 원래 조교 모집 대사와 비약 레시피는 이번 창작이 아니라 기존 HTML에 있던 콘텐츠입니다. 관계도의 연결 설명은 같은 학교 교원이라는 원문 사실을 요약한 것이며 새로운 개인 사연은 만들지 않았습니다. 기숙사 배정, 입학 규정, 금기 사건, 미등록 인물은 생성하지 않았습니다.
