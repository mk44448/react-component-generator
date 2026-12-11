# 서버 작업 규칙

## Module Context

Bun API는 제공자별 키로 AI 요청을 보내고, 응답을 브라우저 미리보기에서 실행할 코드로 정리한다. 정규화와 모델 재시도는 라우트에서 호출하는 독립 함수에 둔다.

## Tech Stack & Constraints

- Bun의 `Bun.serve`, 표준 `fetch`와 `Response.json`을 사용한다. 제공자별 요청 본문과 텍스트 추출은 각 어댑터에서 관리한다. 근거 `server/index.ts:68-108`, `server/index.ts:115-139`, `server/index.ts:147-156`.

## Implementation Patterns

- 사용자 지정 키가 있으면 우선 사용하고, 비어 있으면 선택 제공자의 서버 키를 사용한다. 라우트에서 키를 결정한 뒤 선택한 어댑터에 전달한다. 근거 `server/index.ts:57-66`, `server/index.ts:159-186`.
- 생성 성공 시 `{ code }`, 실패 시 `{ error }`를 반환한다. 429와 503을 구분하고, 오류 메시지 변경 시 브라우저 표시 흐름도 확인한다. 근거 `server/index.ts:188-211`, `src/hooks/useComponentGenerator.ts:29-45`.

## Testing Strategy

- `bun run test server`로 서버 테스트를 실행한다. 폴백은 `vi.fn()`으로 모델 시도 순서와 마지막 오류를, 정규화는 문자열 입력으로 코드펜스와 렌더 호출을 확인한다. 테스트에서 `server/index.ts`를 가져오면 Bun 포트가 열리므로 테스트 대상 함수는 서버 시작과 분리한다. 근거 `server/fallback.test.ts:4-41`, `server/generator.test.ts:4-39`, `server/index.ts:138-140`.

## Local Golden Rules

- **비대칭**. Google만 설정된 모델 목록을 순서대로 시도한다. `MAX_TOKENS`로 잘린 결과는 다음 모델을 시도할 수 있도록 오류를 던진다. Anthropic은 단일 모델 호출을 사용한다. 근거 `server/index.ts:4-5`, `server/index.ts:68-95`, `server/index.ts:122-136`, `server/fallback.ts:7-19`.
- **런타임 계약 / 이중 방어**. 시스템 프롬프트는 import와 타입 구문이 없는 JavaScript/JSX 및 마지막 `render(...)` 호출을 요구한다. API는 두 제공자의 응답 모두에 `stripCodeFences` 뒤 `ensureRenderCall`을 적용한다. 이미 호출이 있는 코드는 그대로 두고, 이름이 대문자로 시작하는 컴포넌트 선언을 찾았을 때만 호출을 보완한다. 근거 `server/index.ts:7-20`, `server/index.ts:183-190`, `server/generator.ts:4-23`.
- **보안 경계**. 제공자 호출 오류를 다룰 때 클라이언트에 보낼 메시지에서 요청 URL과 인증 헤더를 제외한다. Google 요청 URL과 Anthropic 요청 헤더에 키가 들어가며 라우트는 일부 예외의 메시지를 응답에 사용한다. 근거 `server/index.ts:68-75`, `server/index.ts:98-103`, `server/index.ts:191-211`.
