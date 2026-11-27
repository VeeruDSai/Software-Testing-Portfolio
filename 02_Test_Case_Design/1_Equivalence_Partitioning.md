# 1. Equivalence Partitioning (EP)

Equivalence Partitioning divides each input domain of the Bank Management System (`M1`–`M7`) into valid and invalid equivalence classes so that one representative value per class tests the entire partition.

---

## M1: Customer Auth & Registration (`/api/register`, `/api/login`, `/api/password-reset`, `/api/update-password`)

| Parameter | Valid Partition(s) | Invalid Partition(s) | Representative Test Values | Linked TCs |
| :--- | :--- | :--- | :--- | :--- |
| `identificationNo` | `EP-ID-V1`: Non-empty unique string (`<= 50` chars) | `EP-ID-I1`: Empty string `""`<br>`EP-ID-I2`: Duplicate existing ID<br>`EP-ID-I3`: Missing JSON key (`D-09`)<br>`EP-ID-I4`: `> 50` chars | `"user999"`, `""`, `"user123"`, omitted, 55-char string | `TC-AUTH-001`, `TC-AUTH-002`, `TC-AUTH-004`, `TC-AUTH-005` |
| `password` | `EP-PWD-V1`: Non-empty string | `EP-PWD-I1`: Empty string `""` (accepted by SUT due to `D-10`)<br>`EP-PWD-I2`: Wrong password on login<br>`EP-PWD-I3`: Missing key | `"Pass@123"`, `""`, `"wrongpass"`, omitted | `TC-AUTH-001`, `TC-AUTH-006`, `TC-AUTH-008`, `TC-AUTH-009` |
| `birthdate` | `EP-DOB-V1`: Valid ISO date `YYYY-MM-DD` | `EP-DOB-I1`: Non-ISO format `DD/MM/YYYY` (`500` via `Date.valueOf`)<br>`EP-DOB-I2`: Invalid calendar date `2024-02-30` | `"1998-05-14"`, `"14/05/1998"`, `"2024-02-30"` | `TC-AUTH-001`, `TC-AUTH-003` |
| `gender` | `EP-GEN-V1`: `"Male"`, `"Female"`, `"Other"` | `EP-GEN-I1`: Empty / `> 10` chars (DB `VARCHAR(10)`) | `"Female"`, `"NonBinaryPerson"` | `TC-AUTH-001`, `TC-AUTH-012` |
| `token` (`/api/update-password`) | `EP-TOK-V1`: Valid unexpired UUID in DB | `EP-TOK-I1`: Non-existent / expired token<br>`EP-TOK-I2`: Missing key (`D-09`) | valid UUID, `"invalid-tok"`, omitted | `TC-AUTH-014`, `TC-AUTH-015`, `TC-AUTH-016` |

---

## M2: Account Lifecycle (`/api/create-account`, `/api/dashboard`)

| Parameter | Valid Partition(s) | Invalid Partition(s) | Representative Test Values | Linked TCs |
| :--- | :--- | :--- | :--- | :--- |
| `accountType` | `EP-ACC-V1`: `"SAVINGS"` (`interestrate=0.03`)<br>`EP-ACC-V2`: `"CURRENT"` (`interestrate=0.00`)<br>`EP-ACC-V3`: Other non-empty string (`interestrate=0.01`) | `EP-ACC-I1`: `""` (defaults to `"SAVINGS"` in `AccountDAO`)<br>`EP-ACC-I2`: `> 20` chars (`VARCHAR(20)`)<br>`EP-ACC-I3`: Missing key (`D-09`) | `"SAVINGS"`, `"CURRENT"`, `"FIXED"`, `""`, 25-char string | `TC-ACC-001`–`TC-ACC-005` |
| `initialDeposit` | `EP-DEP-V1`: Positive decimal (`> 0`) | `EP-DEP-I1`: Zero (`0`)<br>`EP-DEP-I2`: Negative (`< 0`)<br>`EP-DEP-I3`: Non-numeric string | `1000.00`, `0`, `-50.00`, `"abc"` | `TC-ACC-001`, `TC-ACC-006`–`TC-ACC-008` |
| Customer Session | `EP-SES-V1`: Active `customer` session | `EP-SES-I1`: No session / `employee` only session | Valid cookie, no cookie (`401` on `/api/create-account`, `302` on `/api/dashboard` per `D-08`) | `TC-ACC-009`–`TC-ACC-012` |

---

## M3: Maker-Checker Transactions (`/api/transaction`, `/api/approve-transaction`, `/api/reject-transaction`)

| Parameter | Valid Partition(s) | Invalid Partition(s) | Representative Test Values | Linked TCs |
| :--- | :--- | :--- | :--- | :--- |
| `type` | `EP-TXN-V1`: `"DEPOSIT"`<br>`EP-TXN-V2`: `"WITHDRAWAL"` | `EP-TXN-I1`: Unsupported enum e.g. `"TRANSFER"` (MySQL ENUM error)<br>`EP-TXN-I2`: Lowercase / empty | `"DEPOSIT"`, `"WITHDRAWAL"`, `"BONUS"`, `""` | `TC-TXN-001`, `TC-TXN-002`, `TC-TXN-007` |
| `amount` | `EP-AMT-V1`: Positive decimal (`> 0`) | `EP-AMT-I1`: Zero (`0`)<br>`EP-AMT-I2`: Negative (`< 0`) | `500.00`, `0`, `-100.00` | `TC-TXN-001`, `TC-TXN-005`, `TC-TXN-006` |
| `Employee.designation` | `EP-ROLE-V1`: `"CHECKER"`, `"OPERATIONS MANAGER"`, `"BRANCH HEAD"`, `"BANK TELLER"` (case-insensitive) | `EP-ROLE-I1`: Other designations e.g. `"Branch Manager"` (`403`)<br>`EP-ROLE-I2`: Unauthenticated (`401`) | `"Bank Teller"`, `"Branch Manager"`, no session | `TC-TXN-011`–`TC-TXN-016` |
| `id` (transactionId) | `EP-TXID-V1`: Existing pending `transactionid` | `EP-TXID-I1`: Empty / missing (`400`)<br>`EP-TXID-I2`: Non-existent UUID (`500` in approve) | valid UUID, `""`, `"nonexistent-id"` | `TC-TXN-017`–`TC-TXN-020` |

---

## M4: Fund Transfers (`/api/transfer`)

| Parameter | Valid Partition(s) | Invalid Partition(s) | Representative Test Values | Linked TCs |
| :--- | :--- | :--- | :--- | :--- |
| `fromAccno` | `EP-FRM-V1`: Existing account owned by session customer | `EP-FRM-I1`: Existing account owned by *another* customer (IDOR `D-02`)<br>`EP-FRM-I2`: Non-existent `accno` (`getBalance == -1`) | `"ACC001"`, `"ACC002"`, `"ACC-INVALID"` | `TC-TRF-001`, `TC-TRF-006`, `TC-TRF-009` |
| `toAccno` | `EP-TO-V1`: Existing destination account (`!= fromAccno`) | `EP-TO-I1`: Same as `fromAccno` (self-transfer allowed `D-05`)<br>`EP-TO-I2`: Non-existent `accno` | `"ACC002"`, `"ACC001"`, `"ACC-INVALID"` | `TC-TRF-001`, `TC-TRF-007`, `TC-TRF-010` |
| `amount` | `EP-TAMT-V1`: `0 < amount <= fromBalance` | `EP-TAMT-I1`: `amount <= 0`<br>`EP-TAMT-I2`: `amount > fromBalance` | `250.00`, `0`, `-10.00`, `999999.00` | `TC-TRF-001`–`TC-TRF-005` |

---

## M5 & M6: Statements, PDF & Employee Portal

| Parameter | Valid Partition(s) | Invalid Partition(s) | Representative Test Values | Linked TCs |
| :--- | :--- | :--- | :--- | :--- |
| `accno` (`/api/statement`, `/api/reports/statement`) | `EP-ST-V1`: Existing `accno` with transactions<br>`EP-ST-V2`: Existing `accno` with 0 transactions | `EP-ST-I1`: Missing/empty `accno` (`400` on `/api/statement`)<br>`EP-ST-I2`: Other customer's `accno` (IDOR) | `"ACC001"`, `"ACC-EMPTY"`, `""` | `TC-PDF-001`–`TC-PDF-006` |
| `pfno` (`/api/employee-login`) | `EP-PF-V1`: Existing `PFNO` (`EMPIN001`) | `EP-PF-I1`: Unknown `PFNO`<br>`EP-PF-I2`: Empty `""` | `"EMPIN001"`, `"EMP999"`, `""` | `TC-EMP-001`–`TC-EMP-003` |
