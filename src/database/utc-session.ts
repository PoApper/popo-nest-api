import { Logger } from '@nestjs/common';

type Connection = {
  query(sql: string, callback: (error: Error | null) => void): unknown;
};
type Pool = {
  on(event: 'connection', listener: (connection: Connection) => void): unknown;
};
type Driver = { createPool(config: unknown): Pool };

const logger = new Logger('Database');

// created_at·updated_at 기본값(CURRENT_TIMESTAMP)은 DB 세션 time_zone으로 채워진다.
// DB 서버 설정에 기대지 않도록 새 연결마다 세션을 UTC로 고정한다.
// mysql2는 'connection'을 콜백보다 먼저 내보내므로 이 쿼리가 첫 쿼리보다 앞선다.
export function withUtcSession<D extends Driver>(driver: D): D {
  return {
    ...driver,
    createPool(config: unknown) {
      const pool = driver.createPool(config);
      pool.on('connection', (connection) => {
        connection.query("SET time_zone = '+00:00'", (error) => {
          if (error) logger.error('Failed to pin DB session time zone', error);
        });
      });
      return pool;
    },
  };
}
