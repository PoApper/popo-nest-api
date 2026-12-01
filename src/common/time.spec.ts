import {
  parseServiceDate,
  parseServiceTime,
  serviceNow,
  toServiceTime,
} from './time';

describe('time', () => {
  afterEach(() => {
    jest.useRealTimers();
  });

  it('runs tests in a time zone other than UTC and KST', () => {
    expect(new Date('2026-01-15T00:00:00Z').getTimezoneOffset()).not.toBe(0);
    expect(new Date('2026-01-15T00:00:00Z').getTimezoneOffset()).not.toBe(-540);
  });

  it('reports the current time in KST regardless of process TZ', () => {
    jest.useFakeTimers({ now: new Date('2026-12-08T16:30:00Z') });

    expect(serviceNow().format('YYYY-MM-DD HH:mm')).toBe('2026-12-09 01:30');
    expect(serviceNow().startOf('day').toISOString()).toBe(
      '2026-12-08T15:00:00.000Z',
    );
  });

  it('reads offset-less strings as KST and keeps instants as instants', () => {
    expect(toServiceTime('2026-12-09').toISOString()).toBe(
      '2026-12-08T15:00:00.000Z',
    );
    expect(toServiceTime(new Date('2026-12-08T16:30:00Z')).format('HHmm')).toBe(
      '0130',
    );
    expect(toServiceTime('202612').toISOString()).toBe(
      '2026-11-30T15:00:00.000Z',
    );
    const elsewhere = toServiceTime(new Date('2026-12-08T16:30:00Z')).tz(
      'America/New_York',
    );
    const converted = toServiceTime(elsewhere);
    expect(converted.valueOf()).toBe(elsewhere.valueOf());
    expect(converted.format('HH:mm')).toBe('01:30');
    expect(elsewhere.format('HH:mm')).toBe('11:30');
    expect(parseServiceTime('20261209', 'YYYYMMDD').toISOString()).toBe(
      '2026-12-08T15:00:00.000Z',
    );
    expect(parseServiceTime('2026-12-09', 'YYYYMMDD').isValid()).toBe(false);
  });

  it('parses query dates strictly as KST midnight', () => {
    for (const input of ['202601', '2026-01', '20260101', '2026-01-01']) {
      expect(parseServiceDate(input).toISOString()).toBe(
        '2025-12-31T15:00:00.000Z',
      );
    }
    for (const input of ['2026/01/01', '2026-1', 'Jan 1 2026', '']) {
      expect(parseServiceDate(input).isValid()).toBe(false);
    }
  });
});
