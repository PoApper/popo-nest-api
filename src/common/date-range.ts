import { And, FindOperator, LessThan, MoreThanOrEqual } from 'typeorm';

import { Moment } from './time';

export type ServiceRangeUnit = 'day' | 'isoWeek' | 'month';

// 끝은 다음 구간의 시작이고 포함하지 않는다. datetime(6)의 마이크로초도 빠짐없이 한 구간에만 들어간다.
export function inDateRange(start: Date, end: Date): FindOperator<Date> {
  return And(MoreThanOrEqual(start), LessThan(end));
}

export function inServiceRange(
  unit: ServiceRangeUnit,
  now: Moment,
): FindOperator<Date> {
  const start = now.clone().startOf(unit);
  const end = start.clone().add(1, unit === 'isoWeek' ? 'week' : unit);
  return inDateRange(start.toDate(), end.toDate());
}
