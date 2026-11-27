import { describe, it, expect, beforeEach, afterAll } from 'vitest';
import { resetDb, query, closePool } from '../setup/db.js';
import { createClient } from '../setup/http.js';

async function loginCustomer(client) {
  const res = await client.post('/api/login', { identificationNo: 'user123', password: 'password123' });
  expect(res.status).toBe(200);
}

async function loginEmployee(client, pfno) {
  const res = await client.post('/api/employee-login', { pfno, password: 'password123' });
  expect(res.status).toBe(200);
}

describe('M3: Maker-Checker Transactions (/api/transaction, /api/pending-transactions, /api/approve-transaction, /api/reject-transaction)', () => {
  beforeEach(async () => {
    await resetDb();
  });

  afterAll(async () => {
    await closePool();
  });

  it('TC-TXN-001/019: customer creates DEPOSIT and Bank Teller approves it, crediting balance', async () => {
    const { client: cust } = createClient();
    await loginCustomer(cust);

    const createRes = await cust.post('/api/transaction', {
      accno: 'ACC001',
      amount: 250.0,
      type: 'DEPOSIT'
    });
    expect(createRes.status).toBe(201);

    const pendingRows = await query('SELECT * FROM transactions WHERE accno = ? AND checkerid IS NULL', ['ACC001']);
    expect(pendingRows.length).toBe(1);
    const txnId = pendingRows[0].transactionid;

    const { client: teller } = createClient();
    await loginEmployee(teller, 'EMPIN003');

    const approveRes = await teller.post(`/api/approve-transaction?id=${txnId}`);
    expect(approveRes.status).toBe(200);

    const accRows = await query('SELECT balance FROM accounts WHERE accno = ?', ['ACC001']);
    expect(Number(accRows[0].balance)).toBe(1250.0);
  });

  it('TC-TXN-023: employee rejects pending transaction and removes it from queue', async () => {
    const { client: cust } = createClient();
    await loginCustomer(cust);
    await cust.post('/api/transaction', { accno: 'ACC001', amount: 100.0, type: 'WITHDRAWAL' });

    const [txn] = await query('SELECT transactionid FROM transactions WHERE accno = ?', ['ACC001']);

    const { client: teller } = createClient();
    await loginEmployee(teller, 'EMPIN003');

    const rejectRes = await teller.post(`/api/reject-transaction?id=${txn.transactionid}`);
    expect(rejectRes.status).toBe(200);

    const remaining = await query('SELECT * FROM transactions WHERE transactionid = ?', [txn.transactionid]);
    expect(remaining.length).toBe(0);
  });

  it('TC-TXN-015: CLERK designation is forbidden (403) from approving transactions', async () => {
    const { client: cust } = createClient();
    await loginCustomer(cust);
    await cust.post('/api/transaction', { accno: 'ACC001', amount: 50.0, type: 'DEPOSIT' });
    const [txn] = await query('SELECT transactionid FROM transactions WHERE accno = ?', ['ACC001']);

    const { client: clerk } = createClient();
    await loginEmployee(clerk, 'EMPIN004'); // CLERK

    const res = await clerk.post(`/api/approve-transaction?id=${txn.transactionid}`);
    expect(res.status).toBe(403);
  });

  it('TC-TXN-009: unauthenticated GET /api/pending-transactions should return 401 (@defect:D-03)', async () => {
    const { client } = createClient();
    const res = await client.get('/api/pending-transactions');

    expect(res.status).toBe(401);
  });

  it('TC-TXN-022: approving withdrawal exceeding balance should be rejected instead of overdraft (@defect:D-01)', async () => {
    const { client: cust } = createClient();
    await loginCustomer(cust);
    await cust.post('/api/transaction', { accno: 'ACC001', amount: 1000.01, type: 'WITHDRAWAL' });
    const [txn] = await query('SELECT transactionid FROM transactions WHERE accno = ?', ['ACC001']);

    const { client: teller } = createClient();
    await loginEmployee(teller, 'EMPIN003');

    const approveRes = await teller.post(`/api/approve-transaction?id=${txn.transactionid}`);
    expect(approveRes.status).toBe(400);

    const [acc] = await query('SELECT balance FROM accounts WHERE accno = ?', ['ACC001']);
    expect(Number(acc.balance)).toBeGreaterThanOrEqual(0);
  });
});
