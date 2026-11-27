-- Test Schema aligned with Java DAOs (CustomerDAO, AccountDAO, EmployeeDAO, TransactionDAO, TransferDAO, AuditDAO)
-- Resolves D-06 schema mismatches in a clean test-only DDL without modifying SUT source files.

CREATE DATABASE IF NOT EXISTS bank_management;
USE bank_management;

SET FOREIGN_KEY_CHECKS = 0;

DROP TABLE IF EXISTS audit_logs;
DROP TABLE IF EXISTS transfers;
DROP TABLE IF EXISTS transactions;
DROP TABLE IF EXISTS accounts;
DROP TABLE IF EXISTS account;
DROP TABLE IF EXISTS customer;
DROP TABLE IF EXISTS employee;

SET FOREIGN_KEY_CHECKS = 1;

CREATE TABLE employee (
    PFNO VARCHAR(20) PRIMARY KEY,
    empname VARCHAR(100) NOT NULL,
    designation VARCHAR(50) NOT NULL,
    address VARCHAR(255),
    contactno VARCHAR(15),
    gender VARCHAR(10),
    birthdate DATE,
    type VARCHAR(30),
    joiningdate DATE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    reset_token VARCHAR(100),
    token_expiry TIMESTAMP NULL
);

CREATE TABLE customer (
    CIF VARCHAR(20) PRIMARY KEY,
    fname VARCHAR(50) NOT NULL,
    lname VARCHAR(50) NOT NULL,
    contactno VARCHAR(15),
    identification_no VARCHAR(50) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    opening_date DATE NOT NULL,
    gender VARCHAR(10),
    birthdate DATE,
    address VARCHAR(255),
    homebranch VARCHAR(100),
    reset_token VARCHAR(100),
    token_expiry TIMESTAMP NULL
);

CREATE TABLE accounts (
    accno VARCHAR(50) PRIMARY KEY,
    CIF VARCHAR(20) NOT NULL,
    acctype VARCHAR(20) NOT NULL,
    opening_date DATE NOT NULL,
    balance DECIMAL(15, 2) DEFAULT 0.00,
    interestrate DECIMAL(5, 4) DEFAULT 0.0300,
    facility VARCHAR(30) DEFAULT 'NONE',
    FOREIGN KEY (CIF) REFERENCES customer(CIF) ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE TABLE transactions (
    transactionid VARCHAR(50) PRIMARY KEY,
    accno VARCHAR(50) NOT NULL,
    amount DECIMAL(15, 2) NOT NULL,
    transactiontype ENUM('DEPOSIT', 'WITHDRAWAL') NOT NULL,
    transaction_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    makerid VARCHAR(50) NOT NULL,
    checkerid VARCHAR(50) NULL,
    FOREIGN KEY (accno) REFERENCES accounts(accno) ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE TABLE transfers (
    transfer_id VARCHAR(50) PRIMARY KEY,
    from_accno VARCHAR(50) NOT NULL,
    to_accno VARCHAR(50) NOT NULL,
    amount DECIMAL(15, 2) NOT NULL,
    transfer_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (from_accno) REFERENCES accounts(accno) ON DELETE CASCADE ON UPDATE CASCADE,
    FOREIGN KEY (to_accno) REFERENCES accounts(accno) ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE TABLE audit_logs (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id VARCHAR(50),
    user_type VARCHAR(20),
    action VARCHAR(255),
    ip_address VARCHAR(64),
    status_code INT,
    user_agent VARCHAR(512),
    details TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
