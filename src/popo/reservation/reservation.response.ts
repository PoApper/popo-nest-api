type BookerName = { name: string };

type ReservationWithBooker = {
  bookerId?: string;
  phone?: string;
  booker?: { name: string } | null;
};

export type PublicReservation<T extends ReservationWithBooker> = Omit<
  T,
  'bookerId' | 'phone' | 'booker'
> & { booker?: BookerName | null };

export function toPublicReservation<T extends ReservationWithBooker>(
  reservation: T,
): PublicReservation<T> {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { bookerId, phone, booker, ...rest } = reservation;
  if (booker === undefined) {
    return rest;
  }
  return { ...rest, booker: booker ? { name: booker.name } : booker };
}

export function toPublicReservations<T extends ReservationWithBooker>(
  reservations: T[],
): PublicReservation<T>[] {
  return reservations.map(toPublicReservation);
}
