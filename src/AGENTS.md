# 프론트엔드 작업 규칙

## Module Context

폼과 결과 카드에서 발생하는 생성 요청은 `App`의 제공자 설정을 거쳐 `useComponentGenerator`로 전달된다. 미리보기와 코드 탭은 동일한 결과의 `code`를 사용한다.

## Tech Stack & Constraints

- React 19, TypeScript, `react-live` 4.x. UI 테스트는 Testing Library, Vitest, jsdom으로 실행한다. 버전은 [package.json](../package.json), 테스트 설정은 [vite.config.ts](../vite.config.ts)를 확인한다.

## Implementation Patterns

- 최초 생성과 재생성은 같은 `handleGenerate`로 연결한다. 훅에서 요청 상태와 결과 목록을 관리하며 성공한 새 결과는 목록 앞에 추가한다. 사용자에게 표시할 실패는 훅의 `error`를 통해 알린다. 근거 `src/App.tsx:34-39`, `src/App.tsx:78-80`, `src/App.tsx:101-110`, `src/hooks/useComponentGenerator.ts:18-47`.
- 화면 바로가기의 해시와 대상 ID를 함께 바꾼다. 레이아웃을 수정할 때 데스크톱과 모바일의 `grid-template-areas`를 함께 확인한다. 근거 `src/App.tsx:54-63`, `src/App.tsx:82-84`, `src/App.tsx:118-119`, `src/components/PromptInput.tsx:35-41`, `src/App.css:31-34`, `src/App.css:596-605`.

## Testing Strategy

- 프롬프트 변경은 `bun run test src/components/PromptInput.test.tsx`로 검증한다. 기존 패턴대로 역할 기반 선택자, `userEvent.setup()`, `vi.fn()`으로 버튼 상태와 콜백 값을 확인한다. 공통 설정에서 테스트마다 DOM을 정리한다. 근거 `src/components/PromptInput.test.tsx:1-28`, `src/test/setup.ts:1-8`.
- 미리보기 변경은 브라우저에서 `render(<Component />)`를 포함한 예제로 렌더링, 오류 표시, 새로고침, 코드 탭을 확인한다. 근거 `src/components/LivePreview.tsx:13-19`, `src/components/ComponentCard.tsx:30-42`, `src/components/ComponentCard.tsx:54-75`.

## Local Golden Rules

- **이중 방어**. 생성 버튼을 비활성화하는 조건과 제출 함수의 공백·로딩 검사를 함께 유지한다. 클릭과 Ctrl/⌘+Enter는 같은 제출 함수를 사용하고, 한글 등 IME 조합 중에는 단축키 제출을 건너뛴다. 근거 `src/components/PromptInput.tsx:21-26`, `src/components/PromptInput.tsx:47-59`.
- **런타임 계약**. 격리된 미리보기 프레임에서 `LiveProvider`의 `noInline` 설정과 생성 코드의 명시적 `render(...)` 호출을 함께 유지한다. 미리보기 새로고침은 `previewKey`로 다시 마운트하고, 재생성은 원래 프롬프트를 전달한다. 근거 `src/components/previewFrame.tsx:7-12`, `src/components/ComponentCard.tsx:30-42`, `src/components/ComponentCard.tsx:71-75`, `server/generator.ts:12-23`.
- **자격 증명 경계**. 직접 입력한 키는 앱의 `localStorage`에 제공자별로 저장한다. 키를 전송할 때는 선택한 제공자와 함께 생성 요청 본문에만 넣는다. 생성 코드가 앱 저장소에 접근할 수 없도록 미리보기 프레임에는 `allow-scripts`만 허용한다. 근거 `src/App.tsx:19-29`, `src/App.tsx:46-58`, `src/hooks/useComponentGenerator.ts:40-44`, `src/components/LivePreview.tsx:47-54`.
