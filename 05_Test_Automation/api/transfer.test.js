import { describe, it, expect, beforeEach, afterAll } from 'vitest';
import { resetDb, query, closePool } from '../setup/db.js';
import { createClient } from '../setup/http.js';

async function loginCustomer(client, identificationNo = 'user123') {
  const res = await client.post('/api/login', { identificationNo, password: 'password123' });
  expect(res.status).toBe(200);
}

describe('M4: Fund Transfers & Concurrency (/api/transfer)', () => {
  beforeEach(async () => {
    await resetDb();
  });

  afterAll(async () => {
    await closePool();
  });

  it('TC-TRF-001: transfers funds atomically between accounts and records transfer', async () => {
    const { client } = createClient();
    await loginCustomer(client, 'user123');

    const res = await client.post('/api/transfer', {
      fromAccno: 'ACC001',
      toAccno: 'ACC002',
      amount: 250.0
    });

    expect(res.status).toBe(200);
    const [acc1] = await query('SELECT balance FROM accounts WHERE accno = ?', ['ACC001']);
    const [acc2] = await query('SELECT balance FROM accounts WHERE accno = ?', ['ACC002']);
    expect(Number(acc1.balance)).toBe(750.0);
    expect(Number(acc2.balance)).toBe(750.0);
  });

  it('TC-TRF-002/003/004: rejects zero, negative, and insufficient-funds transfers with 400', async () => {
    const { client } = createClient();
    await loginCustomer(client, 'user123');

    const rZero = await client.post('/api/transfer', { fromAccno: 'ACC001', toAccno: 'ACC002', amount: 0 });
    expect(rZero.status).toBe(400);

    const rNeg = await client.post('/api/transfer', { fromAccno: 'ACC001', toAccno: 'ACC002', amount: -5 });
    expect(rNeg.status).toBe(400);

    const rOver = await client.post('/api/transfer', { fromAccno: 'ACC001', toAccno: 'ACC002', amount: 1000.01 });
    expect(rOver.status).toBe(400);
  });

  it('TC-TRF-010: self-transfer (fromAccno === toAccno) should be rejected with 400 (@defect:D-05)', async () => {
    const { client } = createClient();
    await loginCustomer(client, 'user123');

    const res = await client.post('/api/transfer', {
      fromAccno: 'ACC001',
      toAccno: 'ACC001',
      amount: 100.0
    });

    expect(res.status).toBe(400);
  });

  it('TC-TRF-009: IDOR transfer from another customer account should return 403 (@defect:D-02)', async () => {
    const { client } = createClient();
    await loginCustomer(client, 'user123'); // Owns ACC001, NOT ACC002

    const res = await client.post('/api/transfer', {
      fromAccno: 'ACC002',
      toAccno: 'ACC001',
      amount: 100.0
    });

    expect(res.status).toBe(403);
  });

  it('Concurrency: parallel double-spend transfers should never drive balance negative', async () => {
    const { client } = createClient();
    await loginCustomer(client, 'user123');

    // ACC001 has 1000.00; fire two 800.00 transfers concurrently
    const [r1, r2] = await Promise.all([
      client.post('/api/transfer', { fromAccno: 'ACC001', toAccno: 'ACC002', amount: 800.0 }),
      client.post('/api/transfer', { fromAccno: 'ACC001', toAccno: 'ACC002', amount: 800.0 })
    ]);

    const statuses = [r1.status, r2.status];
    const [acc1] = await query('SELECT balance FROM accounts WHERE accno = ?', ['ACC001']);
    expect(Number(acc1.balance)).toBeGreaterThanOrEqual(0);
    expect(statuses.filter((s) => s === 200).length).toBeLessThanOrEqual(1);
  });
});
