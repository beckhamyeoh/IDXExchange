// Mock the database pool so tests never touch a real DB — we control what query() returns.
jest.mock('../db', () => ({ query: jest.fn() }));

const request = require('supertest');
const pool = require('../db');
const app = require('../index');

afterEach(() => {
  jest.clearAllMocks(); // reset the mock between tests
});

describe('GET /api/health', () => {
  test('200 + connected when the DB is reachable', async () => {
    pool.query.mockResolvedValueOnce([[{ '1': 1 }]]);
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: 'ok', database: 'connected' });
  });

  test('500 + disconnected when the DB is down', async () => {
    pool.query.mockRejectedValueOnce(new Error('DB down'));
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(500);
    expect(res.body.database).toBe('disconnected');
  });
});

describe('GET /api/properties', () => {
  test('200 with results + total (default pagination)', async () => {
    pool.query
      .mockResolvedValueOnce([[{ id: 1 }, { id: 2 }]]) // page query
      .mockResolvedValueOnce([[{ total: 2 }]]);        // count query
    const res = await request(app).get('/api/properties');
    expect(res.status).toBe(200);
    expect(res.body.total).toBe(2);
    expect(res.body.results).toHaveLength(2);
    expect(res.body.limit).toBe(20);
    expect(res.body.offset).toBe(0);
  });

  test('honors limit + offset', async () => {
    pool.query
      .mockResolvedValueOnce([[{ id: 21 }]])
      .mockResolvedValueOnce([[{ total: 100 }]]);
    const res = await request(app).get('/api/properties?limit=10&offset=20');
    expect(res.status).toBe(200);
    expect(res.body.limit).toBe(10);
    expect(res.body.offset).toBe(20);
  });

  test('filters build a parameterized WHERE clause', async () => {
    pool.query
      .mockResolvedValueOnce([[{ id: 1 }]])
      .mockResolvedValueOnce([[{ total: 1 }]]);
    await request(app).get('/api/properties?city=Portland&minPrice=300000');
    const [sql, params] = pool.query.mock.calls[0]; // the page query
    expect(sql).toContain('WHERE');
    expect(sql).toContain('LOWER(TRIM(L_City))');
    expect(params).toContain('Portland');
    expect(params).toContain('300000');
  });

  test('400 on invalid limit (limit=0), before any DB call', async () => {
    const res = await request(app).get('/api/properties?limit=0');
    expect(res.status).toBe(400);
    expect(pool.query).not.toHaveBeenCalled();
  });

  test('400 on non-numeric minPrice', async () => {
    const res = await request(app).get('/api/properties?minPrice=abc');
    expect(res.status).toBe(400);
  });
});

describe('GET /api/properties/:id', () => {
  test('200 with the property when found', async () => {
    pool.query.mockResolvedValueOnce([[{ L_ListingID: '1000291026', L_City: 'Oroville' }]]);
    const res = await request(app).get('/api/properties/1000291026');
    expect(res.status).toBe(200);
    expect(res.body.L_ListingID).toBe('1000291026');
  });

  test('404 when the property does not exist', async () => {
    pool.query.mockResolvedValueOnce([[]]); // empty result set
    const res = await request(app).get('/api/properties/1');
    expect(res.status).toBe(404);
  });

  test('400 on a malformed id, before any DB call', async () => {
    const res = await request(app).get('/api/properties/abc');
    expect(res.status).toBe(400);
    expect(pool.query).not.toHaveBeenCalled();
  });
});

describe('GET /api/properties/:id/openhouses', () => {
  test('200 with the open houses array', async () => {
    pool.query
      .mockResolvedValueOnce([[{ L_ListingID: '1077426281' }]])            // property exists
      .mockResolvedValueOnce([[{ id: 1, OpenHouseDate: '2026-06-16' }]]);  // open houses
    const res = await request(app).get('/api/properties/1077426281/openhouses');
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body).toHaveLength(1);
  });

  test('200 + empty array when the property has no open houses', async () => {
    pool.query
      .mockResolvedValueOnce([[{ L_ListingID: '1000291026' }]]) // exists
      .mockResolvedValueOnce([[]]);                              // none scheduled
    const res = await request(app).get('/api/properties/1000291026/openhouses');
    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });

  test('404 when the property does not exist', async () => {
    pool.query.mockResolvedValueOnce([[]]); // property not found
    const res = await request(app).get('/api/properties/1/openhouses');
    expect(res.status).toBe(404);
  });

  test('400 on a malformed id', async () => {
    const res = await request(app).get('/api/properties/abc/openhouses');
    expect(res.status).toBe(400);
  });
});
