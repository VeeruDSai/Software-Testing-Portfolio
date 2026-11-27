import { describe, it, expect, beforeEach, afterAll } from 'vitest';
import { resetDb, closePool } from '../setup/db.js';
import { createClient } from '../setup/http.js';

describe('M7: Security, IDOR, Route Collisions & SQLi Probes', () => {
  beforeEach(async () => {
    await resetDb();
  });

  afterAll(async () => {
    await closePool();
  });

  it('TC-SEC-013: SQL injection payload in login identificationNo is safely rejected (401)', async () => {
    const { client } = createClient();
    const res = await client.post('/api/login', {
      identificationNo: "' OR '1'='1",
      password: 'password123'
    });
    expect(res.status).toBe(401);
  });

  it('TC-SEC-006: IDOR on /api/statement for another customer account should return 403 (@defect:D-02)', async () => {
    const { client } = createClient();
    await client.post('/api/login', { identificationNo: 'user123', password: 'password123' });

    const res = await client.get('/api/statement?accno=ACC002');
    expect(res.status).toBe(403);
  });

  it('TC-SEC-008/TC-TRF-013: unauthenticated /accounts and /transfer mock Spring routes should not bypass auth (@defect:D-07)', async () => {
    const { client } = createClient();
    const accRes = await client.get('/accounts');
    expect([401, 404]).toContain(accRes.status);

    const trfRes = await client.post('/transfer', {
      fromAccount: 'ACC002',
      toAccount: 'ACC001',
      amount: 100
    });
    expect([401, 404]).toContain(trfRes.status);
  });
});
