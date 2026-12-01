import { EventEmitter } from 'events';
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
      expect(connection.query).toHaveBeenCalledWith("SET time_zone = '+00:00'"),
    );
  });
});
