import { NotificationService } from './notification.service';

describe('NotificationService.checkUpcomingReservations', () => {
  const placeFind = jest.fn().mockResolvedValue([]);
  const equipFind = jest.fn().mockResolvedValue([]);
  const service = new NotificationService(
    { find: placeFind } as never,
    { find: equipFind } as never,
    {} as never,
    {} as never,
  );

  afterEach(() => {
    jest.useRealTimers();
    jest.clearAllMocks();
  });

  it('looks up reservations starting 15 minutes later in KST', async () => {
    jest.useFakeTimers({ now: new Date('2026-12-09T04:45:00Z') });

    await service.checkUpcomingReservations();

    expect(placeFind.mock.calls[0][0].where).toMatchObject({
      date: '20261209',
      startTime: '1400',
    });
    expect(equipFind.mock.calls[0][0].where).toMatchObject({
      date: '20261209',
      startTime: '1400',
    });
  });

  it('moves to the next KST day when the target crosses midnight', async () => {
    jest.useFakeTimers({ now: new Date('2026-12-09T14:50:00Z') });

    await service.checkUpcomingReservations();

    expect(placeFind.mock.calls[0][0].where).toMatchObject({
      date: '20261210',
      startTime: '0005',
    });
  });
});
