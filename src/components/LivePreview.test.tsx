import { render, screen } from '@testing-library/react';
import { expect, it } from 'vitest';
import { LivePreview } from './LivePreview';

it('생성 코드를 앱의 저장소에 접근할 수 없는 프레임에서 실행한다', () => {
  render(<LivePreview code="render(<p>미리보기 예시</p>)" />);

  expect(screen.getByTitle('컴포넌트 미리보기')).toHaveAttribute('sandbox', 'allow-scripts');
});
