import { useRef, useState } from 'react';
import { isPromptLengthValid, MAX_PROMPT_LENGTH } from '../utils/promptLength';

interface PromptInputProps {
  onGenerate: (prompt: string) => void;
  isLoading: boolean;
  history?: string[];
}

const EXAMPLES = [
  ['KPI 대시보드', 'SaaS 관리자용 KPI 카드 3개. 매출, 활성 사용자, 전환율을 비교 가능한 형태로 표시'],
  ['알림 설정 패널', '설정 페이지의 알림 토글 패널. 이메일, 슬랙, 주간 리포트 옵션 포함'],
  ['검색 필터 바', '검색 필터 바. 상태, 담당자, 날짜 범위를 선택하고 결과 수를 보여주는 UI'],
  ['온보딩 체크리스트', '온보딩 체크리스트. 5단계 진행률과 완료/대기 상태를 보여주는 카드'],
  ['요금제 비교 카드', '요금제 비교 카드 3개. 추천 플랜을 강조하고 CTA 버튼 포함'],
  ['고객 상세 패널', '테이블 행 상세보기 패널. 선택한 고객의 기본 정보와 최근 활동 표시'],
];

export function PromptInput({ onGenerate, isLoading, history = [] }: PromptInputProps) {
  const [prompt, setPrompt] = useState('');
  const promptField = useRef<HTMLTextAreaElement>(null);
  const trimmedPrompt = prompt.trim();
  const isLengthValid = isPromptLengthValid(prompt);
  const canSubmit = Boolean(trimmedPrompt) && !isLoading && isLengthValid;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (canSubmit) {
      onGenerate(trimmedPrompt);
    }
  };

  const loadPrompt = (value: string) => {
    setPrompt(value);
    promptField.current?.focus();
  };

  return (
    <div className="prompt-section">
      <form onSubmit={handleSubmit} className="prompt-form">
        <div className="prompt-heading window-title">
          <h2><label htmlFor="component-prompt"><span aria-hidden="true">▶</span> 무엇을 만들까요?</label></h2>
        </div>
        <textarea
          id="component-prompt"
          ref={promptField}
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="예: 고객 목록 테이블 위에 들어갈 검색 필터 바를 만들어줘. 상태, 담당자, 날짜 범위 필터가 필요해."
          className="prompt-textarea"
          rows={3}
          aria-invalid={!isLengthValid}
          aria-describedby={!isLengthValid ? 'prompt-length-error' : undefined}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && (e.metaKey || e.ctrlKey) && !e.nativeEvent.isComposing) {
              handleSubmit(e);
            }
          }}
        />
        {!isLengthValid && (
          <p className="prompt-length-error" id="prompt-length-error" role="alert">
            프롬프트를 {MAX_PROMPT_LENGTH}자 이하로 줄여주세요.
          </p>
        )}
        <div className="prompt-toolbar">
          <span className="prompt-shortcut"><kbd>Ctrl</kbd> 또는 <kbd>⌘</kbd> + <kbd>Enter</kbd></span>
          <button
            type="submit"
            className="btn-generate"
            disabled={!canSubmit}
            aria-keyshortcuts="Control+Enter Meta+Enter"
          >
            {isLoading ? '생성 중...' : '컴포넌트 생성'}
          </button>
        </div>
      </form>
      <div className="prompt-examples">
        <span className="examples-label">예시 프롬프트</span>
        {EXAMPLES.map(([label, example]) => (
          <button
            key={label}
            className="example-chip"
            title={example}
            onClick={() => loadPrompt(example)}
            type="button"
          >
            <span className="example-icon" aria-hidden="true" />
            {label}
          </button>
        ))}
      </div>
      {history.length > 0 && (
        <details className="prompt-history">
          <summary className="examples-label">프롬프트 히스토리</summary>
          <ul>
            {history.map((entry) => (
              <li key={entry}>
                <button className="example-chip" type="button" onClick={() => loadPrompt(entry)}>
                  {entry}
                </button>
              </li>
            ))}
          </ul>
        </details>
      )}
    </div>
  );
}
