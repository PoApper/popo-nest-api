export const RESERVATION_LIST_MAX_TAKE = 500;
export const PLACE_CALENDAR_MAX_TAKE = 1000;

export type ReservationPagination = { skip: number; take: number };

export function normalizeReservationPagination(
  pagination: { skip?: unknown; take?: unknown } = {},
): ReservationPagination {
  const take = Math.floor(Number(pagination.take));
  const skip = Math.floor(Number(pagination.skip));

  return {
    skip: Number.isFinite(skip) && skip > 0 ? skip : 0,
    take:
      Number.isFinite(take) && take > 0
        ? Math.min(take, RESERVATION_LIST_MAX_TAKE)
        : RESERVATION_LIST_MAX_TAKE,
  };
}
