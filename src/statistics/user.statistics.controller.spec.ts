import { UserStatisticsController } from './user.statistics.controller';

describe('UserStatisticsController.countInfo', () => {
  afterEach(() => {
    jest.useRealTimers();
  });

  it('uses one KST "now" for every range even across midnight', async () => {
    jest.useFakeTimers({ now: new Date('2026-12-09T14:59:59.999Z') });
    const ranges: string[][] = [];
    const count = jest.fn(
      async (where?: Record<string, { value: unknown }>) => {
        if (where) {
          const [field] = Object.keys(where);
          ranges.push([
            field,
            ...(where[field].value as { value: Date }[]).map((o) =>
              o.value.toISOString(),
            ),
          ]);
        }
        jest.advanceTimersByTime(1);
        return 0;
      },
    );
    const controller = new UserStatisticsController({ count } as never);

    await controller.countInfo();

    expect(ranges).toEqual([
      ['createdAt', '2026-12-08T15:00:00.000Z', '2026-12-09T15:00:00.000Z'],
      ['lastLoginAt', '2026-12-08T15:00:00.000Z', '2026-12-09T15:00:00.000Z'],
      ['createdAt', '2026-12-06T15:00:00.000Z', '2026-12-13T15:00:00.000Z'],
      ['lastLoginAt', '2026-12-06T15:00:00.000Z', '2026-12-13T15:00:00.000Z'],
    ]);
  });
});
