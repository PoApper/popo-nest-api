import * as moment from 'moment-timezone';

export type Moment = moment.Moment;

// 예약 날짜·시간처럼 시간대 없이 저장된 값은 모두 이 시간대 기준이다.
// 서버 프로세스의 TZ와 무관하게 동작하도록 시간 계산은 이 파일을 거친다.
export const SERVICE_TIME_ZONE = 'Asia/Seoul';

export function serviceNow(): Moment {
  return moment.tz(SERVICE_TIME_ZONE);
}

// 오프셋 없는 ISO 형식 문자열은 SERVICE_TIME_ZONE 기준으로 해석하고,
// Date·Moment는 같은 순간을 SERVICE_TIME_ZONE으로 옮긴다.
export function toServiceTime(input: moment.MomentInput): Moment {
  return moment.tz(input, SERVICE_TIME_ZONE);
}

export function parseServiceTime(
  input: string,
  format: string | string[],
): Moment {
  return moment.tz(input, format, true, SERVICE_TIME_ZONE);
}

// 쿼리 문자열로 받는 날짜. 형식 밖의 값은 invalid가 된다(moment의 UTC 대체 해석을 막는다).
export function parseServiceDate(input: string): Moment {
  return parseServiceTime(input, [
    'YYYYMM',
    'YYYY-MM',
    'YYYYMMDD',
    'YYYY-MM-DD',
  ]);
}
