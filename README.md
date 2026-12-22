# Archivum Aeternae — 에테르나 통합 기록보관소

교원 및 학생 기록부, 네 기숙사, 천체도 인물 관계, 입학 허가서와 열람증을 갖춘 정적 웹사이트입니다.

- 기존 운영 주소: https://mirorun.github.io/aterna_r/
- 로컬 미리보기: Windows의 `START_PREVIEW.bat` 또는 `node tools/preview.cjs`
- 상세 유지보수 안내: [RENEWAL-GUIDE.md](docs/RENEWAL-GUIDE.md)
- 최신 검증: [ARCHIVUM-RELEASE.md](docs/ARCHIVUM-RELEASE.md)

## 기록 추가 및 수정
- 교원 원문: `js/characters.js`, 추가 교원: `js/new-faculty.js`
- 학생 원문: `js/students.js`, 열람용 기록: `js/student-summaries.js`
- 기숙사: `js/houses.js`, 관계: `js/relationships.js`
- 봉인 기록: `js/confidential.js`. 봉인 연출은 실제 보안이 아니므로 공개할 수 없는 내용을 배포용 코드에 포함하지 마세요.
- 초상화, 기숙사 문장 및 배경음악은 `assets/`의 로컬 리소스로 관리합니다.

## 배포
기존 Pages 설정과 Git 이력을 유지하고, 정적 파일을 main의 기존 게시 위치에 반영합니다. 서버 프레임워크나 별도의 빌드가 필요하지 않습니다.

아래는 이전 버전의 문서로, 과거의 구현 및 검증 이력을 보존하기 위해 남겨 두었습니다.

---

# Archivum Aeternae — 리뉴얼 검토본 (2026-12-23)

**실행·변경사항·캐릭터 등록 방법:** [새 검토본 안내](docs/RENEWAL-GUIDE.md) · [검증 결과](docs/RENEWAL-TEST-REPORT.md).

원본 사이트는 수정하거나 배포하지 않았습니다. 아래는 이전 버전의 문서이며, 이번 변경의 정확한 내용은 위 안내를 확인하세요.

---

# Aeterna — Codex Magistrorum

에테르나 마법학교 교원 통합 기록보관소의 정적 웹사이트 리뉴얼입니다. 가죽 마도서, 달빛 도서관, 금박 천체 문장과 인물별 마법 효과로 기록 열람 경험을 구성했습니다.

검토용 **[Draft PR #1](https://github.com/Mirorun/Aterna/pull/1)**을 생성했습니다. 작업 브랜치만 업로드했으며 main 병합·Pages 설정 변경·운영 배포는 수행하지 않았습니다.

## 실행하기

Node.js가 있는 환경에서 프로젝트 폴더의 터미널을 열고 다음 명령을 실행합니다.

```sh
node tools/preview.cjs
```

브라우저에서 `http://127.0.0.1:4173/Aterna/`를 여세요. 개발용 서버일 뿐이며, 배포에는 Node.js나 백엔드가 필요하지 않습니다. ES 모듈을 사용하므로 `index.html`을 `file://`로 직접 여는 방법은 지원하지 않습니다. VS Code Live Server 등의 정적 HTTP 서버도 사용할 수 있습니다.

## 보존한 원본

- 기준 커밋: `c2523b2b9dfe32f8d29718970fddcb0715ef440e`.
- 로컬 원본: `C:\Users\user\Downloads\aterna\`. 이 폴더는 변경하지 않았습니다.
- 작업본: 별도로 복제한 이 프로젝트의 `feature/aeterna-archive-renewal` 브랜치.
- 로컬 HTML과 저장소 HTML은 줄바꿈을 정규화하면 동일합니다.
- 노에·루치아노·에리스의 원문 이름, 인적사항, 대표 대사, 경력, 평가, 성격, 기밀 기록, 모든 아카이브 대사를 객체 값 단위로 보존했습니다.
- `noe.png`, `luciano.png`, `eris.png`는 SHA-256까지 원본과 같습니다. 자르기, 색 변경, 배경 제거, AI 재생성을 하지 않았습니다. 본문 및 확대 뷰는 이미지 전체를 보여주며 탐색용 작은 썸네일만 CSS로 프레이밍합니다.
- 기존 보석 3상태, 모노클 3구역, 주문 반전 3종, 비약·비행 술식 3종, 태양의 낙인 15–100과 원래의 임계값 45·80, 조교 지원/취소, 초상화 개인 저장을 보존했습니다.

원문 스냅샷은 [docs/original-characters.json](docs/original-characters.json), 비교 결과는 [docs/preservation-audit.json](docs/preservation-audit.json)에 있습니다. 원본 테마 데이터도 `characters` 안에 그대로 남기고, 새 UI의 절제된 색조는 `catalog`에 분리했습니다.

## 구현한 기능

- 봉인 발광·룬 확산·3D 표지·책장 넘김·열람 화면 전환, 덮기, 인트로 생략 및 다음 방문 생략.
- 독자적인 도서관 배경, SVG 천체 문장, 인물별 프레임·패럴랙스·입자·짧은 전환.
- 데이터에서 자동 생성하는 인물 선택, 이름 검색, 유형·소속 필터, 비어 있는 분류 안내.
- 원문 4개 상세 탭, 경력, 수업, 역량 지표, 공식/기밀 기록과 밀랍 봉인 연출.
- 보석과 방어막, 모노클과 구역, 주문 반전, 비약 조제/비행 조율, 빛 마력과 광륜을 연결한 시뮬레이터.
- 초상화 확대와 선택형 브라우저 개인 초상화. 공식 배포 이미지가 우선이며 실패하거나 4초 내 로드되지 않으면 동봉한 동일 원본으로 복구합니다.
- 인물 노드·관계선 설명·인물 필터·상세 이동을 갖춘 관계 천체도.
- 이름을 반영하는 입학 허가서·열람증, 1600×2100 PNG 다운로드, 인쇄 전용 스타일.
- 원문 대사를 사용하는 정적 선택지 대화와 전체 대사 아카이브.
- 여백의 룬 및 네 상세 탭을 읽는 탐색 표식. 미등록 확장 슬롯.
- 사용자 활성화 후에만 재생되는 Web Audio 오리지널 효과음과 합성 앰비언트, 음량/무음.
- 키보드 탭 탐색, 화살표/Home/End 상세 탭, Escape 모달 닫기, 포커스 표시, OS 및 사이트 동작 줄이기.

관계도에는 원문 경력에서 확인되는 **같은 학교 교원**이라는 관계만 넣었습니다. 개인 친밀도·연애·갈등·과거사는 `null`/미등록이며, 새로운 학생이나 어둠 마법 인물을 추가하지 않았습니다.

## 파일 구조와 역할

```text
index.html                       문서 구조, 인트로, 모달
noe.png / luciano.png / eris.png   변경하지 않은 원본
assets/images/archive-library.webp 독자적 도서관 배경 (약 154KB)
assets/icons/crest.svg            신규 SVG 천체 문장
css/base.css                     타이포그래피, 공통 요소, 모달
css/layout.css                   아카이브와 콘텐츠 레이아웃
css/themes.css                   인물별 문양 및 테마
css/animations.css               마도서, 봉인, 전환, 동작 줄이기
css/responsive.css               모바일, 태블릿, 인쇄
js/characters.js                 변경하지 않은 원문 + 표시 메타데이터
js/original-simulations.js        기존 입력, 상태, 조건, 결과 문구
js/app.js                        탐색, 상세 렌더링, 이벤트 연결
js/simulators.js                 아티팩트 및 시뮬레이터 레지스트리
js/relationships.js              출처가 있는 관계 데이터와 천체도
js/dialogues.js                  원문 참조 선택지와 대화 UI
js/documents.js                  브라우저 내부 기념 문서와 PNG 출력
js/animations.js / particles.js   전환, 설정, 단일 Canvas 루프
js/audio.js                      합성 효과음과 앰비언트
js/utils.js                      저장, 이미지 복구, 모달, 안전한 텍스트
tools/preview.cjs                 개발용 정적 서버
tests/acceptance.cjs              Playwright 기능·화면 회귀 검증
docs/                            분석·보존·검증·에셋·작업 보고서
```

런타임 프레임워크, Tailwind CDN, 외부 폰트 CDN, 유료 API, DB, 추적 스크립트를 사용하지 않습니다. 한국어 바탕체·맑은 고딕과 시스템 대체 폰트를 사용하므로 운영체제별 글꼴 모양에는 차이가 있습니다.

## 신규 캐릭터 추가

1. `js/characters.js`의 `characters`에 고유 ID를 가진 객체를 추가합니다. 기존 인물의 필드 구조(`englishName`, `koreanName`, `subtitle`, `quote`, `specs`, `careers`, `overview`, `personality`, `dialogues`, `subTabs`)를 따르세요. `subTabs`는 현재 지원하는 네 상세 영역 순서를 유지합니다. 확정된 설정만 입력합니다.
2. 같은 파일의 `catalog`에 동일 ID로 표시 정보를 추가합니다.

```js
// 아래는 구조 설명용이며 실제 미등록 인물을 생성하는 코드가 아닙니다.
// catalog[새_ID] = {
//   type: 'faculty', // faculty / student / dark / other
//   affiliation: '확정된 소속',
//   subject: '표시할 과목 또는 직책',
//   image: '추가한-원본.png',
//   symbol: 'ward', // ward / feather / sun, 미등록이면 기본 기호
//   color: '#7bbbc8', secondary: '#729c99',
//   motif: 'hexagon', // hexagon / feather / sun
//   relic: null, simulator: null, features: []
// };
```

3. 파일명 대소문자가 일치하는 원본 이미지를 프로젝트에 추가합니다. 공식 사이트에도 같은 상대 경로로 배포하세요. 공식 이미지가 아직 없으면 동봉된 이미지로 자동 복구합니다.
4. 선택 탭·유형·소속 필터·이름 검색·상세 UI·관계도 노드는 자동 생성됩니다. `app.js`에 캐릭터별 분기를 복사할 필요가 없습니다.
5. 추가 고유 기능이 있다면 `Simulators.relics`/`Simulators.views`에 핸들러를 등록하고 `catalog`에서 해당 키를 사용합니다. `features: ['assistant']`는 에리스의 기존 조교 모집을 선택적으로 활성화합니다. 다른 인물에게 자동 부여하지 마세요.
6. 새로운 시각 효과가 필요할 때만 테마 CSS/Particles의 새로운 motif 처리를 추가합니다. 현재 세 테마를 재사용할 때는 핵심 UI 수정이 필요하지 않습니다.
7. 관계가 확인되면 `relationships`에 `from`, `to`, `type`, `label`, `description`, `source`, `personal`을 추가합니다. 근거가 없으면 관계선을 추가하지 마세요. 노드 배치는 인물 수에 따라 자동으로 원 위에 배치됩니다. 많은 인물을 추가한 뒤에는 밀집도와 모바일 레이아웃을 다시 검사하세요.
8. 원문 대사는 `dialogues` 배열만으로 선택지가 생성됩니다. 신규 창작 대사가 필요하면 원문과 분리해 `reviewRequired: true`로 기록하고 사용자 검토 후 반영하세요. 이번 버전의 새 캐릭터 대사는 **0개**입니다.

## 저장·오디오·기밀 기록

이름 입력은 DOM과 Canvas에서만 처리하며 저장하거나 외부로 보내지 않습니다. 브라우저에는 인트로/시각 효과 선호, 발견한 탐색 표식, 사용자가 선택한 개인 초상화만 `aeterna_*` 키로 저장합니다. 이전 사이트의 `aeterna_fixed_portrait_v2_*`를 유지하되 개인 초상화 사용을 명시적으로 켠 경우에만 적용합니다. 용량 초과 시 안내하며 원본은 덮어쓰지 않습니다.

오디오는 재방문해도 기본적으로 무음입니다. 사용자가 효과음/BGM을 켜기 전에는 AudioContext를 만들지 않습니다. 비활성 탭에서는 오디오를 suspend하며, 파티클은 RAF를 중단하고 CSS 효과도 멈춥니다. 모바일 입자는 13개, 데스크톱 35개, 총 최대 60개이며 Canvas는 최대 30fps로 그립니다. 렌더링 배율은 1.5까지 제한합니다.

기밀 해제는 세계관 연출입니다. 정적 소스는 공개적으로 읽을 수 있으며 실제 접근 제어나 비공개 저장 기능이 아닙니다. 새 개인정보를 넣지 마세요.

## 테스트

실제 검증 결과는 [docs/TEST-REPORT.md](docs/TEST-REPORT.md)와 [docs/test-results.json](docs/test-results.json)에 있습니다. Playwright는 개발 검증 환경에서만 필요합니다.

```sh
node tests/acceptance.cjs
```

Playwright의 Chromium 또는 환경변수 `BROWSER_EXECUTABLE`로 지정한 Chrome을 사용합니다. `QA_OUTPUT`으로 출력 폴더를 정할 수 있으며 기본은 `test-results/`입니다. 검증 스크립트는 임시 로컬 서버를 시작하고 종료합니다. 로컬의 동일 원본을 공식 이미지 URL 요청에 응답시키는 검증과, 실제 배포 이미지 HTTP·해시 검증을 구분했습니다. 전자는 외부 네트워크 지연이 UI 검증에 영향을 주지 않게 합니다.

## GitHub Pages 업데이트

현재 배포 주소 `https://mirorun.github.io/Aterna/`를 유지하는 구조입니다. 모든 CSS·모듈·에셋은 상대 경로이며 해시 탐색을 사용합니다. `.nojekyll`을 포함했습니다. 이번 작업에서는 main 병합, Pages 설정 변경, 운영 배포를 실행하지 않았습니다.

1. 변경 사항을 `feature/aeterna-archive-renewal`에서 검토합니다. 동봉한 diff와 보고서를 확인합니다.
2. GitHub 인증이 된 환경에서 작업 브랜치를 push하고 main 대상 Pull Request를 만듭니다.
3. 사용자가 변경 내용을 승인한 후에만 main에 병합합니다.
4. 기존 Pages가 main의 루트 폴더를 발행하는 설정이라면 동일 주소에 자동 반영됩니다. 이 폴더의 `index.html`, `css`, `js`, `assets`와 원본 PNG 3장을 포함해야 합니다.
5. 다른 폴더나 기존 Actions 기반이라면 현재 저장소 설정을 먼저 확인하고 기존 방식에 맞게 파일만 반영합니다. 설정을 임의로 바꾸지 마세요.
6. 배포 완료 후 기존 주소에서 새로고침하고 캐시가 남으면 강력 새로고침합니다. 실제 운영 배포 이후 확인은 아직 수행하지 않았습니다.

## 복구

- `Downloads\aterna`의 기존 원본은 그대로 남아 있습니다.
- 산출물에 포함된 `aeterna-original-local.zip`은 원본 HTML과 PNG 3장을 담고 있습니다. **새 폴더에 먼저 압축을 풀어 확인**한 뒤 교체하세요.
- 저장소의 기존 main 및 기준 커밋 `c2523b2...`도 보존되어 있습니다. 검토용 복구 브랜치를 `git switch -c restore/aeterna-original c2523b2b9dfe32f8d29718970fddcb0715ef440e`로 만들어 이전 파일을 확인할 수 있습니다.
- 추후 main 병합 이후 되돌릴 때에는 해당 병합/변경 커밋을 `git revert`하는 새 PR로 복구합니다. `reset --hard`나 강제 push로 기존 기록을 지우지 마세요.
- UI만 초기화하려면 환경 설정에서 개인 초상화를 삭제하고, 필요하면 개발자 도구에서 이 사이트의 `aeterna_*` 키만 삭제합니다.

## 검토가 필요한 창작과 남은 검증

이번 신규 창작은 도서관 배경, 학교용 천체 문장/개인 기호, UI 안내 문구, 기념 문서의 환영 문구, 탐색 표식, 합성 오디오입니다. 이들은 디자인 및 체험 요소이며 정식 세계관 역사나 규정으로 확정하지 않았습니다. [docs/ASSET-PROVENANCE.md](docs/ASSET-PROVENANCE.md)에 생성 방식과 프롬프트가 있습니다.

실제 iOS Safari/Android 기기, Firefox, 보조공학 사용자의 스크린리더, 물리 프린터 및 스피커 청취는 아직 검사하지 않았습니다. 모바일 검증은 실제 Chrome의 모바일 뷰포트와 터치 에뮬레이션입니다. GitHub 인증을 통한 PR 생성과 운영 배포 상태는 작업 보고서를 확인하세요.
