import { computeStreak } from './streaks';

const days = (...keys: string[]) => new Set(keys);

describe('computeStreak', () => {
  it('is 0 with no logged days', () => {
    expect(computeStreak(days(), '2026-07-24')).toBe(0);
  });

  it('counts consecutive days ending today', () => {
    expect(
      computeStreak(days('2026-07-22', '2026-07-23', '2026-07-24'), '2026-07-24'),
    ).toBe(3);
  });

  it('does not break when today is still empty', () => {
    expect(computeStreak(days('2026-07-22', '2026-07-23'), '2026-07-24')).toBe(2);
  });

  it('stops at a gap', () => {
    expect(
      computeStreak(days('2026-07-20', '2026-07-23', '2026-07-24'), '2026-07-24'),
    ).toBe(2);
  });

  it('handles month boundaries', () => {
    expect(
      computeStreak(days('2026-06-29', '2026-06-30', '2026-07-01'), '2026-07-01'),
    ).toBe(3);
  });
});
