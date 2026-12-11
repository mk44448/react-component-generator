import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import App from './App';

vi.mock('./components/Miniroom', () => ({ Miniroom: () => null }));

beforeEach(() => {
  const storage = new Map<string, string>();
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => storage.get(key) ?? null,
    setItem: (key: string, value: string) => storage.set(key, value),
  });
  vi.stubGlobal('fetch', vi.fn(async () => Response.json({
    envKeys: { anthropic: true, google: true },
  })));
});

afterEach(() => {
  vi.unstubAllGlobals();
});

it('마지막으로 선택한 Provider를 복원한다', async () => {
  const user = userEvent.setup();
  const { unmount } = render(<App />);
  await screen.findByText('서버 키가 연결되어 있습니다.');
  await user.selectOptions(screen.getByLabelText('Provider'), 'anthropic');
  unmount();

  render(<App />);
  await screen.findByText('서버 키가 연결되어 있습니다.');
  expect(screen.getByLabelText('Provider')).toHaveValue('anthropic');
});

it('직접 입력한 API 키를 Provider별로 복원한다', async () => {
  const user = userEvent.setup();
  const { unmount } = render(<App />);
  await screen.findByText('서버 키가 연결되어 있습니다.');
  await user.type(screen.getByLabelText('API Key'), 'test-google-key');
  await user.selectOptions(screen.getByLabelText('Provider'), 'anthropic');
  expect(screen.getByLabelText('API Key')).toHaveValue('');
  await user.type(screen.getByLabelText('API Key'), 'test-anthropic-key');
  unmount();

  render(<App />);
  await screen.findByText('서버 키가 연결되어 있습니다.');
  expect(screen.getByLabelText('API Key')).toHaveValue('test-anthropic-key');
  await user.selectOptions(screen.getByLabelText('Provider'), 'google');
  expect(screen.getByLabelText('API Key')).toHaveValue('test-google-key');
});

it('요청한 프롬프트를 다시 열어 입력란에 불러올 수 있다', async () => {
  vi.mocked(fetch).mockImplementation(async (url) => url === '/api/generate'
    ? Response.json({ error: '생성 오류' }, { status: 503 })
    : Response.json({ envKeys: { anthropic: true, google: true } }));
  const user = userEvent.setup();
  const { unmount } = render(<App />);
  await screen.findByText('서버 키가 연결되어 있습니다.');
  await user.type(screen.getByRole('textbox'), '검색상자');
  await user.click(screen.getByRole('button', { name: '컴포넌트 생성' }));
  await screen.findByText('생성 오류');
  unmount();

  render(<App />);
  await screen.findByText('서버 키가 연결되어 있습니다.');
  await user.click(screen.getByText('프롬프트 히스토리'));
  await user.click(screen.getByRole('button', { name: '검색상자' }));
  expect(screen.getByRole('textbox')).toHaveValue('검색상자');
});

it('새로 열 때 생성 결과 목록과 목록의 삭제 상태를 복원한다', async () => {
  const code = 'render(<p>샘플 코드</p>)';
  vi.mocked(fetch).mockImplementation(async (url) => url === '/api/generate'
    ? Response.json({ code })
    : Response.json({ envKeys: { anthropic: true, google: true } }));
  const user = userEvent.setup();
  let app = render(<App />);
  await screen.findByText('서버 키가 연결되어 있습니다.');
  for (const prompt of ['첫 번째 컴포넌트', '두 번째 컴포넌트']) {
    await user.clear(screen.getByRole('textbox'));
    await user.type(screen.getByRole('textbox'), prompt);
    await user.click(screen.getByRole('button', { name: '컴포넌트 생성' }));
    await within(screen.getByRole('region', { name: '생성 결과' })).findByText(prompt);
  }
  app.unmount();

  app = render(<App />);
  await screen.findByText('서버 키가 연결되어 있습니다.');
  const results = within(screen.getByRole('region', { name: '생성 결과' }));
  expect(results.getAllByText(/번째 컴포넌트/).map((item) => item.textContent)).toEqual([
    '두 번째 컴포넌트', '첫 번째 컴포넌트',
  ]);
  await user.click(results.getAllByRole('button', { name: '코드' })[0]);
  expect(results.getByText(code)).toBeInTheDocument();
  await user.click(results.getAllByRole('button', { name: '삭제' })[0]);
  app.unmount();

  app = render(<App />);
  await screen.findByText('서버 키가 연결되어 있습니다.');
  expect(screen.queryByText('두 번째 컴포넌트', { selector: '.card-prompt' })).toBeNull();
  expect(screen.getByText('첫 번째 컴포넌트', { selector: '.card-prompt' })).toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: '전체 삭제' }));
  app.unmount();

  render(<App />);
  await screen.findByText('서버 키가 연결되어 있습니다.');
  expect(screen.getByText('컴포넌트를 생성하면 여기에 표시됩니다.')).toBeInTheDocument();
});
