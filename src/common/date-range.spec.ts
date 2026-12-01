import { inDateRange, inServiceRange } from './date-range';
import { toServiceTime } from './time';

const bounds = (operator: { value: unknown }) =>
  (operator.value as { type: string; value: Date }[]).map((o) => [
    o.type,
    o.value.toISOString(),
  ]);

describe('date-range', () => {
  it('builds a half-open range so the end belongs to the next range', () => {
    expect(
      bounds(
        inDateRange(
          new Date('2026-12-08T15:00:00Z'),
          new Date('2026-12-09T15:00:00Z'),
        ),
      ),
    ).toEqual([
      ['moreThanOrEqual', '2026-12-08T15:00:00.000Z'],
      ['lessThan', '2026-12-09T15:00:00.000Z'],
    ]);
  });

  it('uses KST day, ISO week and month boundaries', () => {
    const now = toServiceTime(new Date('2026-12-08T16:30:00Z'));

    expect(bounds(inServiceRange('day', now))).toEqual([
      ['moreThanOrEqual', '2026-12-08T15:00:00.000Z'],
      ['lessThan', '2026-12-09T15:00:00.000Z'],
    ]);
    expect(bounds(inServiceRange('isoWeek', now))).toEqual([
      ['moreThanOrEqual', '2026-12-06T15:00:00.000Z'],
      ['lessThan', '2026-12-13T15:00:00.000Z'],
    ]);
    expect(bounds(inServiceRange('month', now))).toEqual([
      ['moreThanOrEqual', '2026-11-30T15:00:00.000Z'],
      ['lessThan', '2026-12-31T15:00:00.000Z'],
    ]);
    expect(now.format('YYYY-MM-DD HH:mm')).toBe('2026-12-09 01:30');
  });
});
