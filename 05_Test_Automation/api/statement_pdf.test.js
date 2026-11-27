import { describe, it, expect, beforeEach, afterAll } from 'vitest';
import { resetDb, closePool } from '../setup/db.js';
import { createClient } from '../setup/http.js';

async function loginCustomer(client) {
  const res = await client.post('/api/login', { identificationNo: 'user123', password: 'password123' });
  expect(res.status).toBe(200);
}

describe('M5: Statements & PDF Reports (/api/statement, /api/reports/statement)', () => {
  beforeEach(async () => {
    await resetDb();
  });

  afterAll(async () => {
    await closePool();
  });

  it('TC-PDF-001: fetches JSON statement for authenticated customer', async () => {
    const { client } = createClient();
    await loginCustomer(client);
    await client.post('/api/transaction', { accno: 'ACC001', amount: 150.0, type: 'DEPOSIT' });

    const res = await client.get('/api/statement?accno=ACC001');
    expect(res.status).toBe(200);
    expect(Array.isArray(res.data)).toBe(true);
    expect(res.data.length).toBe(1);
    expect(res.data[0].amount).toBe(150.0);
  });

  it('TC-PDF-005/008: downloads valid PDF binary with %PDF- header', async () => {
    const { client } = createClient();
    await loginCustomer(client);

    const res = await client.get('/api/reports/statement?accno=ACC001', {
      responseType: 'arraybuffer'
    });

    expect(res.status).toBe(200);
    expect(res.headers['content-type']).toContain('application/pdf');
    const prefix = Buffer.from(res.data).subarray(0, 5).toString('ascii');
    expect(prefix).toBe('%PDF-');
  });

  it('TC-PDF-006: unauthenticated PDF statement download should return 401 (@defect:D-03)', async () => {
    const { client } = createClient();
    const res = await client.get('/api/reports/statement?accno=ACC001', {
      responseType: 'arraybuffer'
    });

    expect(res.status).toBe(401);
  });
});
