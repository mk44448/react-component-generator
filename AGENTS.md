# AGENTS.md

## Operational Commands

- 루트에서 Bun과 저장소의 `bun.lock`을 사용한다. 잠금 파일을 유지하며 의존성을 설치할 때는 `bun install --frozen-lockfile`을 실행한다.
- 개발 서버는 `bun run dev`, 번들은 `bun run build`, 정적 검사는 `bun run lint`로 실행한다. 실행 환경 설정은 [README](./README.md#실행-방법)를 참고한다.
- 전체 테스트는 `bun run test`, 파일 감시는 `bun run test:watch`로 실행한다. 두 명령은 Vite 설정을 읽는 Vitest를 실행한다.
- `bun run build`의 TypeScript 검사 범위는 프론트엔드와 Vite 설정이다. API 변경은 서버 테스트와 변경한 라우트의 동작으로 확인한다. 근거 `package.json:6-13`, `tsconfig.json:2-6`, `tsconfig.app.json:27`, `tsconfig.node.json:25`.

## Golden Rules

- **Immutable / 보안 경계**. 서버 환경 키의 실제 값은 Bun에만 두고 `GET /api/config`는 제공자별 키 존재 여부만 반환한다. `.env`를 Git에서 제외하고, 공급자 요청의 키가 클라이언트 응답이나 로그에 섞이지 않게 한다. 근거 `server/index.ts:57-74`, `server/index.ts:98-102`, `server/index.ts:147-156`, `.gitignore:32`.
- **Immutable / 런타임 계약**. 생성 API 주소는 브라우저의 상대 경로 `/api`와 Vite 프록시를 통해 연결한다. 개발용 API 포트를 바꾸면 Bun 리스너와 Vite 대상을 함께 수정한다. 근거 `src/App.tsx:25-29`, `src/hooks/useComponentGenerator.ts:22-27`, `vite.config.ts:8-14`, `server/index.ts:138-140`.
- **비대칭**. UI는 Google을 기본 선택하고 모든 생성 요청에 선택 값을 명시한다. API의 `provider` 생략 시 기본값은 Anthropic이다. 한쪽 기본값을 수정할 때 각 호출 경로의 의도를 확인한다. 근거 `src/App.tsx:14-21`, `src/hooks/useComponentGenerator.ts:22-27`, `server/index.ts:159-165`.
- **이중 방어**. UI는 선택한 제공자의 키 존재 여부를 확인해 사용자에게 안내하고, 서버는 직접 요청에도 키와 프롬프트의 누락을 검사한다. UI 변경과 함께 서버 검증을 유지한다. 근거 `src/App.tsx:32-39`, `server/index.ts:167-180`.
- **테스트 경계**. 모델 폴백과 출력 정규화는 모델 호출 없이 서버 단위 테스트에서 확인하고, 입력 UI는 Vitest의 jsdom 환경에서 확인한다. 브라우저 미리보기의 렌더 계약을 바꿀 때는 실제 브라우저에서도 확인한다. 근거 `server/fallback.test.ts:4-41`, `server/generator.test.ts:4-39`, `src/components/PromptInput.test.tsx:6-28`, `vite.config.ts:16-20`, `src/components/LivePreview.tsx:13-19`.

## TDD Rule

> **이 규칙은 Rigid — 상황에 맞게 변형하지 마라**

### 적용 기준

- **필수**: 비즈니스 로직, API, 유틸리티 함수, 버그 수정.
- **불필요**: 타입 정의, 설정 파일, 순수 UI(스타일·레이아웃만 변경), SQL 자체 변경.
- 한 작업에 두 범위가 섞여 있으면 **동작 변경과 버그 수정에 TDD를 적용한다.**

### RED–GREEN–REFACTOR

1. **RED** — **동작 하나에 테스트 하나**를 먼저 작성한다. 반드시 실행해 실패를 확인한다. 실패 원인은 **기대 동작이 아직 구현되지 않았기 때문**이어야 한다. 테스트나 환경 설정 오류는 고친 뒤 다시 실행한다. 버그 수정에서는 테스트가 기존 버그를 재현해야 한다.
2. **GREEN** — 테스트를 통과시키는 **최소한의 프로덕션 코드**만 작성한다. **YAGNI**에 따라 현재 동작에 필요하지 않은 기능과 추상화를 추가하지 않는다. 신규 테스트와 기존 테스트를 모두 실행해 통과를 확인한다.
3. **REFACTOR** — 중복 제거, 이름 개선, 헬퍼 추출을 수행한다. 변경 후 테스트를 다시 실행해 **GREEN을 유지한다. 새 동작은 추가하지 않는다.**
4. **반복** — 다음 동작의 **RED**로 돌아간다.

### 삭제 강제 규칙

TDD 적용 대상에서 RED를 확인하기 전에 프로덕션 코드를 먼저 작성했다면, **이번 작업에서 먼저 작성한 구현을 삭제하고 RED부터 다시 시작한다.** 해당 구현을 주석, 임시 파일, 스태시 등 **참고용으로 남기는 것도 금지한다.**

### 변명 차단표

| 변명 | 규칙 |
| --- | --- |
| 너무 단순해서 테스트 불필요 | 적용 대상이면 가장 작은 동작부터 테스트한다. |
| 나중에 추가하겠다 | 구현 전에 실패를 실행으로 확인해야 RED가 성립한다. |
| 시간이 없다 | 동작 범위를 줄여도 RED–GREEN–REFACTOR 순서는 지킨다. |
| 삭제하면 낭비 | 먼저 작성한 구현을 삭제하고 실패 테스트가 이끄는 최소 구현으로 다시 시작한다. |
| 프로토타입이다 | 프로토타입도 위 적용 기준에 따라 판단한다. |

### 하위 규칙 우선

이 섹션은 **전역 기본값(fallback)**이다. 해당 경로의 하위 `AGENTS.md`에 별도 TDD 규칙이 있으면 **하위 규칙을 우선 적용한다.**

## Project Context

제품 목적과 지원 기술은 [README](./README.md)에 있다. 공급자와 UI를 각각 수정할 때도 생성 결과가 브라우저에서 실행되고 코드로 확인되는 흐름을 기준으로 검증한다.

## Standards & References

- [TypeScript 설정](./tsconfig.app.json)과 [ESLint 설정](./eslint.config.js)을 기준으로 타입 전용 import와 React Hooks 검사 규칙을 따른다.
- 요청받은 커밋은 [커밋 스킬](./.agents/skills/commit/SKILL.md)을 따른다. 한 목적을 한 커밋에 담고 제목은 `feat:`, `fix:`, `refactor:`, `chore:` 뒤에 한국어로 요약한다.
- 규칙과 코드가 달라지면 실제 동작을 확인하고, 영향받는 규칙과 근거 위치의 수정을 제안한다.

## Context Map

- **[UI, 생성 상태, 미리보기 변경](./src/AGENTS.md)** — 사용자가 입력한 뒤 브라우저에서 결과를 확인하는 흐름을 수정할 때 읽는다.
- **[Bun 라우트, 공급자, 응답 정규화 변경](./server/AGENTS.md)** — 요청 처리나 모델 응답의 변환을 수정할 때 읽는다.
