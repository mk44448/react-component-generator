import { useState, useEffect } from 'react';
import { PromptInput } from './components/PromptInput';
import { ComponentCard } from './components/ComponentCard';
import { Miniroom } from './components/Miniroom';
import { useComponentGenerator } from './hooks/useComponentGenerator';
import { useLocalStorage } from './hooks/useLocalStorage';
import type { Provider } from './types';
import './App.css';

const PROVIDER_CONFIG = {
  anthropic: { label: 'Anthropic', placeholder: 'sk-ant-...' },
  google: { label: 'Google', placeholder: 'AIza...' },
} as const;

const decodeApiKey = (value: unknown) => typeof value === 'string' ? value : '';

function App() {
  const [showKey, setShowKey] = useState(false);
  const [provider, setProvider] = useLocalStorage<Provider>(
    'provider', 'google', (value) => value === 'anthropic' ? 'anthropic' : 'google',
  );
  const [anthropicKey, setAnthropicKey] = useLocalStorage('api-key:anthropic', '', decodeApiKey);
  const [googleKey, setGoogleKey] = useLocalStorage('api-key:google', '', decodeApiKey);
  const [promptHistory, setPromptHistory] = useLocalStorage<string[]>(
    'prompt-history', [],
    (value) => Array.isArray(value) ? value.filter((prompt) => typeof prompt === 'string') : [],
  );
  const apiKey = provider === 'anthropic' ? anthropicKey : googleKey;
  const setApiKey = provider === 'anthropic' ? setAnthropicKey : setGoogleKey;
  const [envKeys, setEnvKeys] = useState<Record<Provider, boolean>>({
    anthropic: false,
    google: false,
  });
  const { components, isLoading, error, generate, removeComponent, clearAll } =
    useComponentGenerator();

  useEffect(() => {
    fetch('/api/config')
      .then((res) => res.json())
      .then((data) => setEnvKeys(data.envKeys))
      .catch(() => {});
  }, []);

  const hasEnvKey = envKeys[provider];

  const handleGenerate = (prompt: string) => {
    if (!apiKey.trim() && !hasEnvKey) {
      alert(`${PROVIDER_CONFIG[provider].label} API 키를 입력하거나 .env에 설정해주세요.`);
      return;
    }
    setPromptHistory((previous) => [prompt, ...previous.filter((entry) => entry !== prompt)]);
    generate(prompt, apiKey || undefined, provider);
  };

  const handleProviderChange = (newProvider: Provider) => {
    setProvider(newProvider);
    setShowKey(false);
  };

  return (
    <div className="app">
      <header className="home-header">
        <div className="workspace-brand">
          <span className="brand-mark" aria-hidden="true">&gt;_</span>
          <span>픽셀 작업실<small>React 컴포넌트 생성기</small></span>
        </div>
        <nav className="workspace-nav" aria-label="작업 이동">
          <a className="nav-compose" href="#component-prompt">
            작업대
          </a>
          <a href="#results">
            보관함
            <span className="nav-count">{components.length}</span>
          </a>
          <a href="#settings-heading">설정</a>
        </nav>
      </header>

      <figure className="miniroom">
        <figcaption className="window-title"><span aria-hidden="true">✦</span> 미니룸</figcaption>
        <Miniroom />
      </figure>

      <main className="workspace">
        <div className="workspace-document">
          <header className="document-heading">
            <h1>컴포넌트 작업대</h1>
            <p>만들고 싶은 UI를 적으면 React 코드와 미리보기가 완성돼요.</p>
          </header>

          <PromptInput onGenerate={handleGenerate} isLoading={isLoading} history={promptHistory} />

          {error && <p className="error-banner" role="alert">{error}</p>}

          <section className="results-section" id="results" aria-labelledby="results-heading">
            <div className="results-header">
              <h2 id="results-heading"><span className="block-icon" aria-hidden="true" /> 생성 결과</h2>
              {components.length > 0 && (
                <button className="btn-clear" onClick={clearAll}>전체 삭제</button>
              )}
            </div>
            {components.length === 0 && !isLoading && (
              <div className="empty-state">
                <span className="block-icon" aria-hidden="true" />
                <p>컴포넌트를 생성하면 여기에 표시됩니다.</p>
              </div>
            )}
            {isLoading && (
              <div className="loading-card" role="status">
                <span className="loading-pulse" aria-hidden="true" />
                <p>컴포넌트를 생성하고 있습니다...</p>
              </div>
            )}
            {components.length > 0 && (
              <div className="results-grid">
                {components.map((component) => (
                  <ComponentCard
                    key={component.id}
                    component={component}
                    onRemove={removeComponent}
                    onRegenerate={handleGenerate}
                    isLoading={isLoading}
                  />
                ))}
              </div>
            )}
          </section>
        </div>
      </main>

      <aside className="settings-panel" aria-labelledby="settings-heading">
        <h2 className="window-title" id="settings-heading"><span aria-hidden="true">⌘</span> 실행 설정</h2>
        <div className="settings-fields">
          <div className="provider-select">
            <label htmlFor="provider">Provider</label>
            <select
              id="provider"
              value={provider}
              onChange={(e) => handleProviderChange(e.target.value as Provider)}
            >
              {Object.entries(PROVIDER_CONFIG).map(([key, { label }]) => (
                <option key={key} value={key}>
                  {label}
                </option>
              ))}
            </select>
          </div>
          <div className="api-key-input">
            <label htmlFor="api-key">
              API Key
            </label>
            <div className="api-key-field">
              <input
                id="api-key"
                type={showKey ? 'text' : 'password'}
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder={
                  hasEnvKey
                    ? '서버 키 사용 중'
                    : PROVIDER_CONFIG[provider].placeholder
                }
              />
              <button
                className="btn-toggle-key"
                onClick={() => setShowKey(!showKey)}
                type="button"
              >
                {showKey ? '숨기기' : '보기'}
              </button>
            </div>
            <p className={`key-status ${hasEnvKey ? 'key-status--ready' : ''}`}>
              {hasEnvKey ? '서버 키가 연결되어 있습니다.' : 'API 키를 입력하거나 .env에 설정하세요.'}
            </p>
          </div>
        </div>
      </aside>
    </div>
  );
}

export default App;
