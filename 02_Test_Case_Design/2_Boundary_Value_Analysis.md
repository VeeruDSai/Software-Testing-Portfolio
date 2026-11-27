# 2. Boundary Value Analysis (BVA)

Boundary Value Analysis targets exact edge values (`min - 1`, `min`, `min + 1`, `nominal`, `max - 1`, `max`, `max + 1`) for numeric amounts, account balances, string/column lengths, and date boundaries.

---

## 2.1 Monetary Amount Boundaries (Deposit, Withdrawal, Transfer, Initial Deposit)

Assuming `Account.balance = 1000.00` (`DECIMAL(15, 2)`):

| Boundary Condition | Test Value | `/api/create-account` (`initialDeposit`) | `/api/transaction` (`amount`) | `/api/transfer` (`amount`) | Expected Outcome | Linked TCs |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| Below Minimum (Negative) | `-0.01` | `400 Bad Request` | `400 Bad Request` | `400 Bad Request` | Rejected (`<= 0` check) | `TC-ACC-007`, `TC-TXN-006`, `TC-TRF-003` |
| Minimum Invalid (Zero) | `0.00` | `400 Bad Request` | `400 Bad Request` | `400 Bad Request` | Rejected (`<= 0` check) | `TC-ACC-006`, `TC-TXN-005`, `TC-TRF-002` |
| Minimum Valid (`min + 0.01`) | `0.01` | `201 Created` | `201 Created` | `200 OK` | Accepted; balance changes by `0.01` | `TC-ACC-013`, `TC-TXN-010`, `TC-TRF-011` |
| Exact Balance (`max`) | `1000.00` | `201 Created` | `201 Created` -> Approve `200 OK` (Balance `0.00`) | `200 OK` (From `0.00`) | Allowed; source balance becomes `0.00` | `TC-TXN-021`, `TC-TRF-012` |
| Balance + `0.01` (`max + 0.01`) | `1000.01` | `201 Created` | `201 Created` -> Approve: **SUT Defect `D-01`** (allows overdraft to `-0.01`) | `400 Bad Request` ("Insufficient funds") | Transfer rejects; Withdrawal approval should reject but fails (`D-01`) | `TC-TXN-022`, `TC-TRF-004` |
| `DECIMAL(15,2)` Upper Limit | `9999999999999.99` | `201` / DB limit | `201` / DB limit | `400` if `> balance` | Within 13 integer + 2 decimal digits | `TC-TRF-013` |
| `DECIMAL(15,2)` Overflow | `10000000000000.00` | `500` (SQL Data truncation) | `500` (SQL Data truncation) | `400` (if `> balance`) | DB `Out of range value` | `TC-ACC-014` |

---

## 2.2 String & Column Length Boundaries (`Sql/Bank Management System.sql`)

| Field | Column Definition | `min` / `min - 1` | `max` (Valid) | `max + 1` (Invalid) | Linked TCs |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `customer.Identification_No` | `VARCHAR(50) UNIQUE NOT NULL` | `""` (0 chars — accepted by servlet, `D-10`), `"a"` (1 char) | 50 chars | 51 chars (`500` SQL `Data too long`) | `TC-AUTH-005`, `TC-AUTH-017` |
| `customer.Fname` / `Lname` | `VARCHAR(50) NOT NULL` | `"A"` (1 char) | 50 chars | 51 chars (`500` SQL `Data too long`) | `TC-AUTH-018` |
| `customer.Contact_No` | `VARCHAR(15)` | `"1"` (1 char) | 15 chars | 16 chars (`500` SQL `Data too long`) | `TC-AUTH-019` |
| `customer.Gender` | `VARCHAR(10)` | `"M"` (1 char) | 10 chars | 11 chars (`500` SQL `Data too long`) | `TC-AUTH-012` |
| `account.AccType` | `VARCHAR(20) NOT NULL` | `""` (defaults to `SAVINGS`) | 20 chars | 21 chars (`500` SQL `Data too long`) | `TC-ACC-004`, `TC-ACC-005` |
| `employee.PFNO` | `VARCHAR(20) PRIMARY KEY` | `""` (0 chars -> `401`) | 20 chars | 21 chars | `TC-EMP-003`, `TC-EMP-008` |

---

## 2.3 Password & Date Boundaries

| Domain | Boundary Values | Expected Behavior | Linked TCs |
| :--- | :--- | :--- | :--- |
| **Password Length** (`/api/register`, `/api/update-password`) | `0` chars (`""`), `1` char (`"a"`), `7` chars, `8` chars, `72` chars (BCrypt truncation limit), `73` chars | **Defect `D-10`:** SUT accepts `0`-char and `1`-char passwords without validation; BCrypt silently truncates `> 72` bytes | `TC-AUTH-008`, `TC-AUTH-020`, `TC-AUTH-021` |
| **Reset Token Expiry** (`CustomerDAO.isValidToken`) | `now - 1s` (expired), `now` (boundary), `now + 1s` (valid), `now + 1h` (fresh) | `token_expiry > NOW()` returns `false` at `<= now`, `true` at `> now` | `TC-AUTH-015`, `TC-AUTH-022` |
| **Interest Scheduler** (`InterestService`) | Day `27`/`28` (Feb non-leap), `29` (Feb leap), `30` (Apr/Jun/Sep/Nov), `31` (Jan/Mar/etc.) | `today.getDayOfMonth() == today.lengthOfMonth()` triggers `applyInterestToAllAccounts()` only on last day | `TC-PDF-009`, `TC-PDF-010` |
