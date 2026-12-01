import { ReservationPlaceStatisticsController } from './reservation.place.statistics.controller';

describe('ReservationPlaceStatisticsController', () => {
  const count = jest.fn().mockResolvedValue(0);
  const controller = new ReservationPlaceStatisticsController({
    count,
  } as never);

  const createdAtRange = (call: number) =>
    count.mock.calls[call][0].createdAt.value.map((d: Date) => d.toISOString());

  afterEach(() => {
    jest.useRealTimers();
    jest.clearAllMocks();
  });

  it('counts today and this week by KST boundaries', async () => {
    jest.useFakeTimers({ now: new Date('2026-12-08T16:30:00Z') });

    await controller.countInfo();

    expect(createdAtRange(1)).toEqual([
      '2026-12-08T15:00:00.000Z',
      '2026-12-09T14:59:59.999Z',
    ]);
    expect(createdAtRange(2)).toEqual([
      '2026-12-06T15:00:00.000Z',
      '2026-12-13T14:59:59.999Z',
    ]);
  });

  it('splits monthly counts at KST midnight', async () => {
    await controller.getPlaceReservationCounts({
      start: '20250101',
      end: '20250301',
    });

    expect(createdAtRange(0)).toEqual([
      '2024-12-31T15:00:00.000Z',
      '2025-01-31T15:00:00.000Z',
    ]);
    expect(createdAtRange(1)).toEqual([
      '2025-01-31T15:00:00.000Z',
      '2025-02-28T15:00:00.000Z',
    ]);
  });
});
