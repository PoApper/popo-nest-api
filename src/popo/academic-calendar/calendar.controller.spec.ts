import { CalendarController } from './calendar.controller';

describe('CalendarController.getNextEvent', () => {
  afterEach(() => {
    jest.useRealTimers();
  });

  it('uses the KST date as today', async () => {
    jest.useFakeTimers({ now: new Date('2026-12-08T16:30:00Z') });
    const findEventAfter = jest.fn().mockResolvedValue([]);
    const controller = new CalendarController({ findEventAfter } as never);

    await controller.getNextEvent();

    expect(findEventAfter).toHaveBeenCalledWith('2026-12-09');
  });
});
