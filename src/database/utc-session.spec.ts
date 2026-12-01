import { EventEmitter } from 'events';
import { Logger } from '@nestjs/common';
import { withUtcSession } from './utc-session';

describe('withUtcSession', () => {
  it('pins the session time zone on every new pooled connection', () => {
    const pool = new EventEmitter();
    const createPool = jest.fn().mockReturnValue(pool);
    const mysql = { createPool, escape: jest.fn() };
    const driver = withUtcSession(mysql);

    expect(driver.createPool({ host: 'db' })).toBe(pool);
    expect(createPool).toHaveBeenCalledWith({ host: 'db' });
    expect(driver.escape).toBe(mysql.escape);

    const connections = [{ query: jest.fn() }, { query: jest.fn() }];
    connections.forEach((connection) => pool.emit('connection', connection));

    connections.forEach((connection) =>
      expect(connection.query).toHaveBeenCalledWith(
        "SET time_zone = '+00:00'",
        expect.any(Function),
      ),
    );
  });

  it('logs when pinning the session time zone fails', () => {
    const pool = new EventEmitter();
    const driver = withUtcSession({
      createPool: jest.fn().mockReturnValue(pool),
    });
    const error = jest.spyOn(Logger.prototype, 'error').mockImplementation();
    driver.createPool({});

    const query = jest.fn((sql: string, cb: (e: Error) => void) =>
      cb(new Error(`failed: ${sql}`)),
    );
    pool.emit('connection', { query });

    expect(error).toHaveBeenCalledWith(
      'Failed to pin DB session time zone',
      expect.any(Error),
    );
    error.mockRestore();
  });
});
