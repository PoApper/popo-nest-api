import {
  toPublicReservation,
  toPublicReservations,
} from './reservation.response';

describe('toPublicReservation', () => {
  it('keeps only the booker name and drops bookerId', () => {
    const result = toPublicReservation({
      uuid: 'r1',
      bookerId: 'user-1',
      phone: '010-1234-5678',
      booker: { name: '홍길동', email: 'user@example.com', uuid: 'user-1' },
    });

    expect(result).toEqual({ uuid: 'r1', booker: { name: '홍길동' } });
    expect(JSON.stringify(result)).not.toContain('010-1234-5678');
    expect(JSON.stringify(result)).not.toContain('user-1');
    expect(JSON.stringify(result)).not.toContain('user@example.com');
  });

  it('keeps a null booker as null', () => {
    expect(
      toPublicReservation({ uuid: 'r1', bookerId: 'user-1', booker: null }),
    ).toEqual({ uuid: 'r1', booker: null });
  });

  it('does not add a booker when none was loaded', () => {
    const result = toPublicReservation({ uuid: 'r1', bookerId: 'user-1' });

    expect(result).toEqual({ uuid: 'r1' });
    expect('booker' in result).toBe(false);
  });

  it('maps a list', () => {
    expect(
      toPublicReservations([
        { uuid: 'a', bookerId: 'x', booker: { name: 'A' } },
        { uuid: 'b', bookerId: 'y', booker: { name: 'B' } },
      ]),
    ).toEqual([
      { uuid: 'a', booker: { name: 'A' } },
      { uuid: 'b', booker: { name: 'B' } },
    ]);
  });
});
