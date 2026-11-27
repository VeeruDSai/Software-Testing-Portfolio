import { describe, it, expect, beforeEach, afterAll } from 'vitest';
import { resetDb, closePool } from '../setup/db.js';
import { createClient } from '../setup/http.js';

async function loginCustomer(client, identificationNo = 'user123', password = 'password123') {
  const res = await client.post('/api/login', { identificationNo, password });
  expect(res.status).toBe(200);
}

describe('M2: Account Lifecycle & Dashboard (/api/create-account, /api/dashboard)', () => {
  beforeEach(async () => {
    await resetDb();
  });

  afterAll(async () => {
    await closePool();
  });

  it('TC-ACC-001: creates SAVINGS account with 0.03 interest rate and 201 Created', async () => {
    const { client } = createClient();
    await loginCustomer(client);

    const res = await client.post('/api/create-account', {
      accountType: 'SAVINGS',
      initialDeposit: 2500.0
    });

    expect(res.status).toBe(201);
    expect(res.data.account.acctype).toBe('SAVINGS');
    expect(res.data.account.balance).toBe(2500.0);
    expect(res.data.account.interestrate).toBe(0.03);
  });

  it('TC-ACC-002: creates CURRENT account with 0.00 interest rate', async () => {
    const { client } = createClient();
    await loginCustomer(client);

    const res = await client.post('/api/create-account', {
      accountType: 'CURRENT',
      initialDeposit: 5000.0
    });

    expect(res.status).toBe(201);
    expect(res.data.account.acctype).toBe('CURRENT');
    expect(res.data.account.interestrate).toBe(0.0);
  });

  it('TC-ACC-006/007: rejects zero and negative initialDeposit with 400 Bad Request', async () => {
    const { client } = createClient();
    await loginCustomer(client);

    const zeroRes = await client.post('/api/create-account', {
      accountType: 'SAVINGS',
      initialDeposit: 0
    });
    expect(zeroRes.status).toBe(400);

    const negRes = await client.post('/api/create-account', {
      accountType: 'SAVINGS',
      initialDeposit: -100
    });
    expect(negRes.status).toBe(400);
  });

  it('TC-ACC-011: fetches customer dashboard with accounts when authenticated', async () => {
    const { client } = createClient();
    await loginCustomer(client);

    const res = await client.get('/api/dashboard');
    expect(res.status).toBe(200);
    expect(res.data.customer.identificationNo).toBe('user123');
    expect(Array.isArray(res.data.accounts)).toBe(true);
    expect(res.data.accounts.some((a) => a.accno === 'ACC001')).toBe(true);
  });

  it('TC-ACC-012: unauthenticated /api/dashboard returns 401 JSON instead of 302 HTML redirect (@defect:D-08)', async () => {
    const { client } = createClient({ maxRedirects: 0 });
    const res = await client.get('/api/dashboard');

    expect(res.status).toBe(401);
  });
});
