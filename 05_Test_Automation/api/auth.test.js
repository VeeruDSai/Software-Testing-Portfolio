import { describe, it, expect, beforeEach, afterAll } from 'vitest';
import { resetDb, query, closePool } from '../setup/db.js';
import { createClient } from '../setup/http.js';

describe('M1: Customer Auth & Registration (/api/register, /api/login, /api/password-reset, /api/update-password)', () => {
  beforeEach(async () => {
    await resetDb();
  });

  afterAll(async () => {
    await closePool();
  });

  it('TC-AUTH-001: registers a new customer and returns 201 Created', async () => {
    const { client } = createClient();
    const res = await client.post('/api/register', {
      fname: 'Veerendra',
      lname: 'Desai',
      identificationNo: 'user_new_01',
      contactno: '9876543211',
      gender: 'Male',
      birthdate: '2005-05-14',
      address: 'MSRIT Campus, Bengaluru',
      homebranch: 'Main Branch',
      password: 'Password@123'
    });

    expect(res.status).toBe(201);
    expect(res.data.message).toMatch(/successful/i);

    const rows = await query('SELECT * FROM customer WHERE identification_no = ?', ['user_new_01']);
    expect(rows.length).toBe(1);
    expect(rows[0].password_hash).toMatch(/^\$2[aby]\$/);
  });

  it('TC-AUTH-002: rejects duplicate identificationNo with 409 Conflict', async () => {
    const { client } = createClient();
    const res = await client.post('/api/register', {
      fname: 'Dup',
      lname: 'User',
      identificationNo: 'user123',
      contactno: '9999999999',
      gender: 'Male',
      birthdate: '1999-01-01',
      address: 'Addr',
      homebranch: 'Main Branch',
      password: 'Password@123'
    });

    expect(res.status).toBe(409);
  });

  it('TC-AUTH-006: logs in valid customer and sets JSESSIONID cookie', async () => {
    const { client, jar } = createClient();
    const res = await client.post('/api/login', {
      identificationNo: 'user123',
      password: 'password123'
    });

    expect(res.status).toBe(200);
    expect(res.data.message).toMatch(/Login successful/i);

    const cookies = await jar.getCookies(client.defaults.baseURL);
    const jsession = cookies.find((c) => c.key === 'JSESSIONID');
    expect(jsession).toBeDefined();
  });

  it('TC-AUTH-007: rejects invalid customer password with 401 Unauthorized', async () => {
    const { client } = createClient();
    const res = await client.post('/api/login', {
      identificationNo: 'user123',
      password: 'wrongpassword'
    });

    expect(res.status).toBe(401);
  });

  it('TC-AUTH-014/015: updates password with valid token and rejects expired/invalid token', async () => {
    const { client } = createClient();
    const validToken = 'tok-valid-123';
    await query(
      'UPDATE customer SET reset_token = ?, token_expiry = DATE_ADD(NOW(), INTERVAL 1 HOUR) WHERE identification_no = ?',
      [validToken, 'user123']
    );

    const okRes = await client.post('/api/update-password', {
      token: validToken,
      password: 'NewPassword@123'
    });
    expect(okRes.status).toBe(200);

    const loginRes = await client.post('/api/login', {
      identificationNo: 'user123',
      password: 'NewPassword@123'
    });
    expect(loginRes.status).toBe(200);

    const badRes = await client.post('/api/update-password', {
      token: 'expired-or-unknown-token',
      password: 'AnotherPassword@123'
    });
    expect(badRes.status).toBe(400);
  });

  it('TC-AUTH-010: returns 400 Bad Request on malformed JSON instead of 500 (@defect:D-09)', async () => {
    const { client } = createClient();
    const res = await client.post('/api/login', '{malformed-json', {
      headers: { 'Content-Type': 'application/json' }
    });

    expect(res.status).toBe(400);
  });
});
