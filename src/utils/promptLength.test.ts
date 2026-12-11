import { describe, expect, it } from 'vitest';
import { isPromptLengthValid } from './promptLength';

describe('isPromptLengthValid', () => {
  it.each([
    [499, true],
    [500, true],
    [501, false],
  ])('%i자의 프롬프트 허용 여부는 %s이다', (length, expected) => {
    expect(isPromptLengthValid('가'.repeat(length))).toBe(expected);
  });

  it('UTF-16에서 두 코드 유닛을 쓰는 문자도 한 글자로 센다', () => {
    expect(isPromptLengthValid('가'.repeat(499) + '😀')).toBe(true);
  });
});
