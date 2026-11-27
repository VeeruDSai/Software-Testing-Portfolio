import mysql from 'mysql2/promise';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || 'J7ZgR$n1^',
  multipleStatements: true
};

let pool;

export function getPool() {
  if (!pool) {
    pool = mysql.createPool({
      ...dbConfig,
      database: process.env.DB_NAME || 'bank_management',
      waitForConnections: true,
      connectionLimit: 10
    });
  }
  return pool;
}

export async function initSchema() {
  const schemaPath = path.join(__dirname, 'test_schema.sql');
  const sql = fs.readFileSync(schemaPath, 'utf8');
  const conn = await mysql.createConnection(dbConfig);
  try {
    await conn.query(sql);
  } finally {
    await conn.end();
  }
}

export async function resetDb() {
  const p = getPool();
  const passwordHash = bcrypt.hashSync('password123', 10);

  await p.query('SET FOREIGN_KEY_CHECKS = 0');
  await p.query('TRUNCATE TABLE audit_logs');
  await p.query('TRUNCATE TABLE transfers');
  await p.query('TRUNCATE TABLE transactions');
  await p.query('TRUNCATE TABLE accounts');
  await p.query('TRUNCATE TABLE customer');
  await p.query('TRUNCATE TABLE employee');
  await p.query('SET FOREIGN_KEY_CHECKS = 1');

  // Seed customers (CUST001: user123, CUST002: user456 for IDOR tests)
  await p.query(
    `INSERT INTO customer (CIF, fname, lname, contactno, identification_no, password_hash, opening_date, gender, birthdate, address, homebranch)
     VALUES
     ('CUST001', 'Alice', 'Smith', '9988776655', 'user123', ?, '2023-01-01', 'Female', '1990-05-10', '101 Elm St, Bengaluru', 'Main Branch'),
     ('CUST002', 'Bob', 'Verma', '9876501234', 'user456', ?, '2023-02-15', 'Male', '1992-08-20', '202 MG Road, Bengaluru', 'Main Branch')`,
    [passwordHash, passwordHash]
  );

  // Seed accounts (ACC001: 1000.00 for CUST001, ACC002: 500.00 for CUST002)
  await p.query(
    `INSERT INTO accounts (accno, CIF, acctype, opening_date, balance, interestrate, facility)
     VALUES
     ('ACC001', 'CUST001', 'SAVINGS', '2023-01-01', 1000.00, 0.0300, 'NONE'),
     ('ACC002', 'CUST002', 'SAVINGS', '2023-02-15', 500.00, 0.0300, 'NONE')`
  );

  // Seed employees: EMPIN001 (Branch Manager - unauthorized for approve), EMPIN003 (Bank Teller - authorized), EMPIN004 (CLERK - unauthorized)
  await p.query(
    `INSERT INTO employee (PFNO, empname, designation, address, contactno, gender, birthdate, type, joiningdate, password_hash)
     VALUES
     ('EMPIN001', 'John Doe', 'Branch Manager', '123 Main St', '9876543210', 'Male', '1985-04-12', 'FULL_TIME', '2020-01-15', ?),
     ('EMPIN003', 'Anjali Gupta', 'Bank Teller', '789 Pine Rd', '7654321098', 'Female', '1994-11-05', 'FULL_TIME', '2022-07-01', ?),
     ('EMPIN004', 'Kiran Rao', 'CLERK', '456 Oak Ave', '8765432109', 'Male', '1996-03-22', 'FULL_TIME', '2023-06-01', ?)`,
    [passwordHash, passwordHash, passwordHash]
  );
}

export async function query(sql, params = []) {
  const [rows] = await getPool().query(sql, params);
  return rows;
}

export async function closePool() {
  if (pool) {
    await pool.end();
    pool = undefined;
  }
}
