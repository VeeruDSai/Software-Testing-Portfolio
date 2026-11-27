import { describe, it, expect, beforeEach, afterAll } from 'vitest';
import { resetDb, closePool } from '../setup/db.js';
import { createClient } from '../setup/http.js';

describe('M6: Employee Portal & RBAC (/api/employee-login, /api/employee-dashboard, /api/register-employee)', () => {
  beforeEach(async () => {
    await resetDb();
  });

  afterAll(async () => {
    await closePool();
  });

  it('TC-EMP-001/006: employee logs in and fetches /api/employee-dashboard', async () => {
    const { client } = createClient();
    const loginRes = await client.post('/api/employee-login', {
      pfno: 'EMPIN003',
      password: 'password123'
    });
    expect(loginRes.status).toBe(200);

    const dashRes = await client.get('/api/employee-dashboard');
    expect(dashRes.status).toBe(200);
    expect(dashRes.data.empname).toBe('Anjali Gupta');
    expect(dashRes.data.designation).toBe('Bank Teller');
  });

  it('TC-EMP-002: rejects invalid employee password with 401', async () => {
    const { client } = createClient();
    const res = await client.post('/api/employee-login', {
      pfno: 'EMPIN003',
      password: 'wrong'
    });
    expect(res.status).toBe(401);
  });

  it('TC-EMP-007: unauthenticated /api/employee-dashboard should return 401 instead of 302 (@defect:D-08)', async () => {
    const { client } = createClient({ maxRedirects: 0 });
    const res = await client.get('/api/employee-dashboard');
    expect(res.status).toBe(401);
  });

  it('TC-EMP-005: unauthenticated POST /api/register-employee should return 401/403 (@defect:D-04)', async () => {
    const { client } = createClient();
    const res = await client.post('/api/register-employee', {
      empname: 'Rogue Admin',
      designation: 'CHECKER',
      password: 'password123',
      address: 'Unknown'
    });
    expect([401, 403]).toContain(res.status);
  });
});
