# Comprehensive Test Case Catalog

**Target SUT:** `bankmanagementsystem` (`M1`–`M7`)  
**Total Test Cases:** 130 (`TC-AUTH`: 22, `TC-ACC`: 14, `TC-TXN`: 25, `TC-TRF`: 14, `TC-PDF`: 12, `TC-EMP`: 10, `TC-SEC`: 14, `TC-E2E`: 9, `TC-LNK`: 10)

## Known SUT Defect Legend

| Defect ID | Summary |
| :--- | :--- |
| **D-01** | Overdraft allowed on withdrawal approval (`TransactionDAO.approveTransaction` deducts without balance check) |
| **D-02** | IDOR on `fromAccno` in `/api/transfer`, `accno` in `/api/transaction`, and `accno` in `/api/statement` (no ownership check against session CIF) |
| **D-03** | Unauthenticated access to `/api/pending-transactions` and `/api/reports/statement` |
| **D-04** | Unauthenticated access to `/api/register-employee` (and missing required fields `PFNO`, `contactno`, `gender`, `birthdate`, `type`, `joiningdate`) |
| **D-05** | Self-transfer (`fromAccno == toAccno`) allowed on backend `/api/transfer` |
| **D-06** | SQL DDL (`Sql/Bank Management System.sql`) vs DAO table/column mismatches (`account` vs `accounts`, `transactiondate` vs `transaction_date`, missing `audit_logs`, `reset_token`, `empname`, etc.) |
| **D-07** | Duplicate `/transfer` and `/accounts` Spring `@RestController` routes (`AccountController`) bypassing auth and persistence |
| **D-08** | `302` HTML redirect instead of `401` JSON on unauthenticated `/api/dashboard`, `/api/employee-dashboard`, and `/api/reject-transaction` |
| **D-09** | Uncaught `JSONException` / `RuntimeException` returning HTTP `500` instead of `400 Bad Request` |
| **D-10** | Hardcoded DB/SMTP secrets (`DatabaseConnector`, `application.properties`, `EmailService`) & weak/missing password policy |

---

## 1. M1: Customer Auth & Registration (`TC-AUTH-001` – `TC-AUTH-022`)

| TC ID | Module | Technique | Title | Preconditions / Input | Expected Result | Defect Tag |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `TC-AUTH-001` | M1 | EP | Valid customer registration | `POST /api/register` with all 9 valid JSON fields (`birthdate: "1998-05-14"`) | `201 Created`, `{"message":"Registration successful!"}`, BCrypt hash stored | `D-06` |
| `TC-AUTH-002` | M1 | EP | Duplicate `identificationNo` registration | `POST /api/register` with existing `identificationNo` (`"user123"`) | `409 Conflict`, duplicate entry message | - |
| `TC-AUTH-003` | M1 | EP | Invalid `birthdate` format (`DD/MM/YYYY`) | `POST /api/register` with `birthdate: "14/05/1998"` | Expected `400 Bad Request`; SUT throws `IllegalArgumentException` -> `500` | `D-09` |
| `TC-AUTH-004` | M1 | EP | Missing required JSON key (`fname`) | `POST /api/register` omitting `fname` | Expected `400 Bad Request`; SUT returns `500` (`JSONException`) | `D-09` |
| `TC-AUTH-005` | M1 | BVA | Empty `identificationNo` (`""`) on register | `POST /api/register` with `identificationNo: ""` | Expected `400 Bad Request`; SUT accepts `""` | `D-10` |
| `TC-AUTH-006` | M1 | EP | Valid customer login | `POST /api/login` with valid `identificationNo` & `password` | `200 OK`, `JSESSIONID` cookie set with `customer` attribute | - |
| `TC-AUTH-007` | M1 | EP | Login with wrong password | `POST /api/login` with valid `identificationNo` & `"wrongpass"` | `401 Unauthorized`, `"Invalid User ID or password."` | - |
| `TC-AUTH-008` | M1 | BVA | Register with empty password (`""`) | `POST /api/register` with `password: ""` | Expected `400` weak password; SUT hashes `""` and returns `201` | `D-10` |
| `TC-AUTH-009` | M1 | EP | Login with unknown `identificationNo` | `POST /api/login` with `"unknown_user_999"` | `401 Unauthorized` | - |
| `TC-AUTH-010` | M1 | EP | Login with malformed JSON body | `POST /api/login` with `"{bad json"` | Expected `400 Bad Request`; SUT returns `500` | `D-09` |
| `TC-AUTH-011` | M1 | EP | Login with empty request body | `POST /api/login` with `""` | Expected `400 Bad Request`; SUT returns `500` | `D-09` |
| `TC-AUTH-012` | M1 | BVA | `gender` exceeding 10 chars (`VARCHAR(10)`) | `POST /api/register` with `gender: "NonBinaryPerson"` (15 chars) | Expected `400`; SUT throws SQL `Data too long` -> `500` | `D-09` |
| `TC-AUTH-013` | M1 | EP | Password reset request for existing user | `POST /api/password-reset` with `{"email": "user123"}` | Stores UUID token + 1h expiry; attempts SMTP (`EmailService` fails on placeholder creds -> `500`) | `D-10` |
| `TC-AUTH-014` | M1 | EP | Update password with valid token | `POST /api/update-password` with valid `token` & `password` | `200 OK`, password updated with BCrypt, token cleared | - |
| `TC-AUTH-015` | M1 | BVA | Update password with expired token (`now - 1s`) | `POST /api/update-password` with expired `token` | `400 Bad Request` (`"Invalid or expired token"`) | - |
| `TC-AUTH-016` | M1 | EP | Update password missing `token` key | `POST /api/update-password` with `{"password": "NewPass123"}` | Uncaught `JSONException` -> `500` | `D-09` |
| `TC-AUTH-017` | M1 | BVA | `identificationNo` at 50 vs 51 chars | `POST /api/register` with 50-char (valid) and 51-char `identificationNo` | 50 chars -> `201`; 51 chars -> `500` SQL truncation | - |
| `TC-AUTH-018` | M1 | BVA | `fname` at 50 vs 51 chars | `POST /api/register` with 50-char and 51-char `fname` | 50 chars -> `201`; 51 chars -> `500` SQL truncation | - |
| `TC-AUTH-019` | M1 | BVA | `contactno` at 15 vs 16 chars | `POST /api/register` with 15-char and 16-char `contactno` | 15 chars -> `201`; 16 chars -> `500` SQL truncation | - |
| `TC-AUTH-020` | M1 | BVA | Password at 7 vs 8 chars | `POST /api/register` with 7-char and 8-char password | Expected min-8 policy rejecting 7-char; SUT accepts both | `D-10` |
| `TC-AUTH-021` | M1 | BVA | Password at 72 vs 73 bytes (BCrypt limit) | `POST /api/register` with 73-char password, login with first 72 chars | BCrypt silently truncates at 72 bytes | `D-10` |
| `TC-AUTH-022` | M1 | BVA | Reset token at `now + 1s` boundary | `POST /api/update-password` 1s before expiry | `200 OK`, password updated | - |

---

## 2. M2: Account Lifecycle & Dashboard (`TC-ACC-001` – `TC-ACC-014`)

| TC ID | Module | Technique | Title | Preconditions / Input | Expected Result | Defect Tag |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `TC-ACC-001` | M2 | EP | Create `SAVINGS` account with valid deposit | Customer logged in; `POST /api/create-account` `{"accountType":"SAVINGS","initialDeposit":1000}` | `201 Created`, `interestrate=0.03`, `facility="NONE"`, UUID `accno` | `D-06` |
| `TC-ACC-002` | M2 | EP | Create `CURRENT` account | Customer logged in; `accountType:"CURRENT"`, `initialDeposit:5000` | `201 Created`, `interestrate=0.00` | `D-06` |
| `TC-ACC-003` | M2 | EP | Create other `accountType` (`"FIXED"`) | Customer logged in; `accountType:"FIXED"`, `initialDeposit:2000` | `201 Created`, `interestrate=0.01` | `D-06` |
| `TC-ACC-004` | M2 | BVA | Create account with empty `accountType` (`""`) | Customer logged in; `accountType:""`, `initialDeposit:500` | Defaults to `"SAVINGS"` (`0.03`) in `AccountDAO` | - |
| `TC-ACC-005` | M2 | BVA | `accountType` > 20 chars | Customer logged in; 21-char `accountType`, `initialDeposit:500` | `500` SQL `Data too long` | - |
| `TC-ACC-006` | M2 | BVA | Create account with `initialDeposit = 0` | Customer logged in; `initialDeposit:0` | `400 Bad Request`, `"Initial deposit must be a positive amount."` | - |
| `TC-ACC-007` | M2 | BVA | Create account with `initialDeposit = -0.01` | Customer logged in; `initialDeposit:-0.01` | `400 Bad Request` | - |
| `TC-ACC-008` | M2 | EP | Create account with non-numeric `initialDeposit` | Customer logged in; `initialDeposit:"abc"` | Uncaught `JSONException` -> `500` | `D-09` |
| `TC-ACC-009` | M2 | EP | Create account without session | No cookie; `POST /api/create-account` | `401 Unauthorized` JSON | - |
| `TC-ACC-010` | M2 | EP | Create account with employee-only session | Employee logged in; `POST /api/create-account` | `401 Unauthorized` (`customer` attribute null) | - |
| `TC-ACC-011` | M2 | EP | Fetch customer dashboard authenticated | Customer logged in; `GET /api/dashboard` | `200 OK`, JSON with `customer` and `accounts` array | `D-06` |
| `TC-ACC-012` | M2 | EP | Fetch customer dashboard unauthenticated | No cookie; `GET /api/dashboard` (no redirect follow) | Expected `401` JSON; SUT returns `302` redirect to `login.html` | `D-08` |
| `TC-ACC-013` | M2 | BVA | Create account with `initialDeposit = 0.01` | Customer logged in; `initialDeposit:0.01` | `201 Created`, `balance: 0.01` | - |
| `TC-ACC-014` | M2 | BVA | `initialDeposit` exceeding `DECIMAL(15,2)` | Customer logged in; `initialDeposit:10000000000000.00` | `500` SQL out of range | - |

---

## 3. M3: Maker-Checker Transactions (`TC-TXN-001` – `TC-TXN-025`)

| TC ID | Module | Technique | Title | Preconditions / Input | Expected Result | Defect Tag |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `TC-TXN-001` | M3 | EP | Customer initiates `DEPOSIT` | Customer logged in; `POST /api/transaction` `{"accno":"ACC001","amount":500,"type":"DEPOSIT"}` | `201 Created`, `checkerid=NULL` in `transactions` | `D-06` |
| `TC-TXN-002` | M3 | EP | Customer initiates `WITHDRAWAL` | Customer logged in; `type:"WITHDRAWAL"`, `amount:200` | `201 Created`, `checkerid=NULL` | `D-06` |
| `TC-TXN-003` | M3 | DT | Create transaction without session | No cookie; `POST /api/transaction` | `401 Unauthorized` JSON | - |
| `TC-TXN-004` | M3 | EP | Employee initiates transaction | Employee logged in; `POST /api/transaction` | `201 Created`, `makerid = employee.PFNO` | - |
| `TC-TXN-005` | M3 | BVA | Transaction with `amount = 0` | Valid session; `amount: 0` | `400 Bad Request`, `"Amount must be positive."` | - |
| `TC-TXN-006` | M3 | BVA | Transaction with `amount = -0.01` | Valid session; `amount: -0.01` | `400 Bad Request` | - |
| `TC-TXN-007` | M3 | DT | Unsupported transaction `type` (`"BONUS"`) | Valid session; `type:"BONUS"` | Expected `400`; SUT throws SQL ENUM error -> `500` | `D-09` |
| `TC-TXN-008` | M3 | DT | Malformed JSON to `/api/transaction` | Valid session; `"{bad"` | Expected `400`; SUT returns `500` | `D-09` |
| `TC-TXN-009` | M3 | ST | List pending transactions unauthenticated | No cookie; `GET /api/pending-transactions` | Expected `401`; SUT returns `200 OK` JSON array of pending txns | `D-03` |
| `TC-TXN-010` | M3 | BVA | Transaction with minimum valid `amount = 0.01` | Valid session; `amount: 0.01` | `201 Created` | - |
| `TC-TXN-011` | M3 | DT | Approve transaction without session | No cookie; `POST /api/approve-transaction?id=T1` | `401 Unauthorized` JSON | - |
| `TC-TXN-012` | M3 | EP | Approve as `CHECKER` | Employee (`designation="CHECKER"`); `POST /api/approve-transaction?id=T1` | `200 OK`, balance updated, `checkerid` set | - |
| `TC-TXN-013` | M3 | EP | Approve as `OPERATIONS MANAGER` | Employee (`designation="Operations Manager"`) | `200 OK` (case-insensitive check passes) | - |
| `TC-TXN-014` | M3 | EP | Approve as `BANK TELLER` or `BRANCH HEAD` | Employee (`designation="Bank Teller"`) | `200 OK` | - |
| `TC-TXN-015` | M3 | DT | Approve as unauthorized `Branch Manager` | Employee (`designation="Branch Manager"`, seeded in SQL!) | `403 Forbidden` | - |
| `TC-TXN-016` | M3 | EP | Approve with customer session (not employee) | Customer logged in; `POST /api/approve-transaction?id=T1` | `401 Unauthorized` | - |
| `TC-TXN-017` | M3 | DT | Approve with missing/empty `id` param | Authorized employee; `POST /api/approve-transaction?id=` | `400 Bad Request`, `"Transaction ID is required."` | - |
| `TC-TXN-018` | M3 | ST | Approve non-existent transaction `id` | Authorized employee; `POST /api/approve-transaction?id=fake-uuid` | `500` (`Transaction not found with ID`) | - |
| `TC-TXN-019` | M3 | ST | Approve pending `DEPOSIT` | `ACC001` balance `1000.00`, pending deposit `250.00` | `200 OK`, `ACC001` balance becomes `1250.00` | - |
| `TC-TXN-020` | M3 | EP | Reject transaction with missing `id` | Employee logged in; `POST /api/reject-transaction?id=` | `400 Bad Request` | - |
| `TC-TXN-021` | M3 | BVA | Approve `WITHDRAWAL` equal to exact balance | `ACC001` balance `1000.00`, pending withdrawal `1000.00` | `200 OK`, `ACC001` balance becomes `0.00` | - |
| `TC-TXN-022` | M3 | BVA | Approve `WITHDRAWAL` of `balance + 0.01` | `ACC001` balance `1000.00`, pending withdrawal `1000.01` | Expected `400`/`409` rejection; SUT allows overdraft to `-0.01` | `D-01` |
| `TC-TXN-023` | M3 | ST | Reject pending transaction | Employee logged in; `POST /api/reject-transaction?id=T1` | `200 OK`, row deleted from `transactions` | - |
| `TC-TXN-024` | M3 | ST | Re-approve already approved transaction | Authorized employee; `POST /api/approve-transaction?id=T_APPROVED` | Expected `409`; SUT double-applies balance change! | - |
| `TC-TXN-025` | M3 | ST | Deposit into zero-balance account | `ACC001` balance `0.00`, approve deposit `100.00` | `200 OK`, balance transitions `Zero -> Active (100.00)` | - |

---

## 4. M4: Fund Transfers (`TC-TRF-001` – `TC-TRF-014`)

| TC ID | Module | Technique | Title | Preconditions / Input | Expected Result | Defect Tag |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `TC-TRF-001` | M4 | DT | Valid fund transfer between two accounts | Customer owns `ACC001` (`1000.00`); `toAccno:"ACC002"` (`500.00`), `amount:250.00` | `200 OK`, `ACC001=750.00`, `ACC002=750.00`, row in `transfers` | `D-06` |
| `TC-TRF-002` | M4 | BVA | Transfer with `amount = 0` | Customer logged in; `amount: 0` | `400 Bad Request`, `"Transfer amount must be positive."` | - |
| `TC-TRF-003` | M4 | BVA | Transfer with `amount = -0.01` | Customer logged in; `amount: -0.01` | `400 Bad Request` | - |
| `TC-TRF-004` | M4 | BVA | Transfer `balance + 0.01` (`1000.01`) | `ACC001` balance `1000.00`; `amount: 1000.01` | `400 Bad Request`, `"Insufficient funds in source account."` | - |
| `TC-TRF-005` | M4 | EP | Transfer with malformed JSON | Customer logged in; `"{bad"` | Expected `400`; SUT returns `500` | `D-09` |
| `TC-TRF-006` | M4 | DT | Transfer from non-existent `fromAccno` | Customer logged in; `fromAccno:"NOPE"` | `400 Bad Request`, `"Source account not found or invalid."` | - |
| `TC-TRF-007` | M4 | DT | Transfer to non-existent `toAccno` | Customer logged in; `toAccno:"NOPE"` | `400 Bad Request`, `"Destination account not found or invalid."` | - |
| `TC-TRF-008` | M4 | DT | Transfer without customer session | No cookie; `POST /api/transfer` | `401 Unauthorized` JSON | - |
| `TC-TRF-009` | M4 | DT | IDOR: transfer from another customer's account | Customer A logged in; `fromAccno` belongs to Customer B | Expected `403 Forbidden`; SUT executes transfer (`200 OK`) | `D-02` |
| `TC-TRF-010` | M4 | DT | Self-transfer (`fromAccno == toAccno`) | Customer logged in; `fromAccno:"ACC001"`, `toAccno:"ACC001"`, `amount:100` | Expected `400`; SUT returns `200 OK` and logs transfer | `D-05` |
| `TC-TRF-011` | M4 | BVA | Transfer minimum valid `amount = 0.01` | `ACC001` balance `1000.00`; `amount: 0.01` | `200 OK`, `ACC001=999.99` | - |
| `TC-TRF-012` | M4 | BVA | Transfer exact full balance (`1000.00`) | `ACC001` balance `1000.00`; `amount: 1000.00` | `200 OK`, `ACC001=0.00` | - |
| `TC-TRF-013` | M4 | EP | Duplicate Spring `/transfer` endpoint bypass | Unauthenticated `POST /transfer` with `{"fromAccount":"A","toAccount":"B","amount":-99}` | Returns `200 OK` `"Transfer successful: ..."` with no auth or DB write | `D-07` |
| `TC-TRF-014` | M4 | ST | Transfer from zero-balance account | `ACC001` balance `0.00`; `amount: 0.01` | `400 Bad Request` (`"Insufficient funds"`) | - |

---

## 5. M5: Statements, PDF & Interest (`TC-PDF-001` – `TC-PDF-012`)

| TC ID | Module | Technique | Title | Preconditions / Input | Expected Result | Defect Tag |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `TC-PDF-001` | M5 | EP | JSON statement for valid account | Customer logged in; `GET /api/statement?accno=ACC001` | `200 OK`, JSON array of account transactions | `D-06` |
| `TC-PDF-002` | M5 | EP | JSON statement unauthenticated | No cookie; `GET /api/statement?accno=ACC001` | `401 Unauthorized` | - |
| `TC-PDF-003` | M5 | EP | JSON statement missing `accno` | Customer logged in; `GET /api/statement` | `400 Bad Request` (`"Account number is required."`) | - |
| `TC-PDF-004` | M5 | EP | JSON statement for account with 0 txns | Customer logged in; `GET /api/statement?accno=ACC_EMPTY` | `200 OK`, `[]` | - |
| `TC-PDF-005` | M5 | EP | PDF statement download authenticated | Customer logged in; `GET /api/reports/statement?accno=ACC001` | `200 OK`, `Content-Type: application/pdf`, `%PDF-` header | `D-06` |
| `TC-PDF-006` | M5 | EP | PDF statement unauthenticated access | No cookie; `GET /api/reports/statement?accno=ACC001` | Expected `401`; SUT returns `200 OK` PDF | `D-03` |
| `TC-PDF-007` | M5 | EP | PDF statement missing `accno` param | `GET /api/reports/statement` | `400 Bad Request` (Spring `@RequestParam` missing) | - |
| `TC-PDF-008` | M5 | EP | PDF `Content-Disposition` filename check | `GET /api/reports/statement?accno=ACC001` | Header `attachment; filename=statement_ACC001.pdf` | - |
| `TC-PDF-009` | M5 | BVA | Monthly interest applied on last day of month | `today == lengthOfMonth()`, `SAVINGS` account balance `1000.00`, `interestrate=3.0` | Balance updated via `balance * (1 + interestrate/100)` | - |
| `TC-PDF-010` | M5 | BVA | Monthly interest skipped on non-last day | `today.getDayOfMonth() < today.lengthOfMonth()` | `applyInterestToAllAccounts()` not invoked; balance unchanged | - |
| `TC-PDF-011` | M5 | EP | Interest NOT applied to `CURRENT` accounts | `acctype='CURRENT'` on last day of month | SQL `WHERE acctype = 'SAVINGS'` excludes `CURRENT` | - |
| `TC-PDF-012` | M5 | EP | JSON statement IDOR (other customer's `accno`) | Customer A logged in; `GET /api/statement?accno=ACC_B` | Expected `403`; SUT returns Customer B's transactions | `D-02` |

---

## 6. M6: Employee Portal & RBAC (`TC-EMP-001` – `TC-EMP-010`)

| TC ID | Module | Technique | Title | Preconditions / Input | Expected Result | Defect Tag |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `TC-EMP-001` | M6 | EP | Valid employee login | `POST /api/employee-login` with valid `pfno` & `password` | `200 OK`, `employee` stored in `HttpSession` | `D-06` |
| `TC-EMP-002` | M6 | EP | Employee login with invalid password | `POST /api/employee-login` with valid `pfno` & wrong password | `401 Unauthorized` | - |
| `TC-EMP-003` | M6 | BVA | Employee login with empty `pfno` (`""`) | `POST /api/employee-login` with `pfno:""` | `401 Unauthorized` | - |
| `TC-EMP-004` | M6 | EP | Employee login malformed JSON | `POST /api/employee-login` with `"{bad"` | Uncaught `JSONException` -> `500` | `D-09` |
| `TC-EMP-005` | M6 | EP | Unauthenticated employee registration | No session; `POST /api/register-employee` | Expected `401`/`403`; SUT has no auth check (fails on missing `PFNO` -> `500`) | `D-04` |
| `TC-EMP-006` | M6 | EP | Employee dashboard authenticated | Employee logged in; `GET /api/employee-dashboard` | `200 OK`, JSON (`empname`, `designation`, `joiningDate`, `address`) | - |
| `TC-EMP-007` | M6 | EP | Employee dashboard unauthenticated | No session; `GET /api/employee-dashboard` | Expected `401` JSON; SUT sends `302` redirect to `employee.html` | `D-08` |
| `TC-EMP-008` | M6 | BVA | Employee `PFNO` > 20 chars | `POST /api/employee-login` with 21-char `pfno` | `401 Unauthorized` (no match) | - |
| `TC-EMP-009` | M6 | EP | Employee `RegisterEmployeeServlet` missing `PFNO` | `POST /api/register-employee` with `empname`, `designation`, `password`, `address` | Fails with `500` because `PFNO` is `NOT NULL` PK and never set | `D-04` |
| `TC-EMP-010` | M6 | EP | Seeded `Branch Manager` cannot approve txns | Login as `EMPIN001` (`Branch Manager`); call `/api/approve-transaction` | `403 Forbidden` (not in `APPROVED_ROLES`) | - |

---

## 7. M7: Security, Audit Filter & Static Analysis (`TC-SEC-001` – `TC-SEC-014`)

| TC ID | Module | Technique | Title | Preconditions / Input | Expected Result | Defect Tag |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `TC-SEC-001` | M7 | Security | Unauthenticated `/api/pending-transactions` | No session; `GET /api/pending-transactions` | Should return `401`; exposes all pending txns (`200`) | `D-03` |
| `TC-SEC-002` | M7 | Security | Unauthenticated `/api/reports/statement` | No session; `GET /api/reports/statement?accno=ACC001` | Should return `401`; exposes PDF statement (`200`) | `D-03` |
| `TC-SEC-003` | M7 | Security | Unauthenticated `/api/register-employee` | No session; `POST /api/register-employee` | Should return `401`/`403`; no auth check exists | `D-04` |
| `TC-SEC-004` | M7 | Security | IDOR on `/api/transfer` `fromAccno` | Customer A transfers from Customer B's `ACC002` | Should return `403`; SUT debits `ACC002` | `D-02` |
| `TC-SEC-005` | M7 | Security | IDOR on `/api/transaction` `accno` | Customer A submits withdrawal on Customer B's `ACC002` | Should return `403`; SUT creates pending txn | `D-02` |
| `TC-SEC-006` | M7 | Security | IDOR on `/api/statement` `accno` | Customer A queries `GET /api/statement?accno=ACC002` | Should return `403`; SUT returns Customer B's txns | `D-02` |
| `TC-SEC-007` | M7 | Security | Unauthenticated `/api/reject-transaction` | No session; `POST /api/reject-transaction?id=T1` | Returns `302` redirect instead of `401` JSON | `D-08` |
| `TC-SEC-008` | M7 | Security | Mock `/accounts` endpoint exposed unauthenticated | No session; `GET /accounts` | Returns `200 OK` `"Accounts endpoint works!"` | `D-07` |
| `TC-SEC-009` | M7 | Security | Hardcoded DB password in `DatabaseConnector.java` | Static inspection of `DatabaseConnector.java` & `application.properties` | Plaintext password `J7ZgR$n1^` present in VCS | `D-10` |
| `TC-SEC-010` | M7 | Security | Placeholder SMTP creds in `EmailService.java` | Static inspection of `EmailService.java` | Hardcoded `"your@email.com"` / `"your-email-password"` | `D-10` |
| `TC-SEC-011` | M7 | Security | `AuditFilter` logs `GUEST` on unauth request | Request `/test` without session | `AuditDAO.logActivity()` logs `userId="GUEST"`, `userType="GUEST"` (fails if `audit_logs` missing) | `D-06` |
| `TC-SEC-012` | M7 | Security | `AuditFilter` logs `CUSTOMER` / `EMPLOYEE` ID | Authenticated request to `/api/dashboard` | `AuditLog.userId` records CIF/PFNO and status code | `D-06` |
| `TC-SEC-013` | M7 | Security | SQL Injection probe in `login` `identificationNo` | `identificationNo: "' OR '1'='1"` | `PreparedStatement` parameterizes input -> `401` (safe) | - |
| `TC-SEC-014` | M7 | Security | Error message info disclosure on `500` | Trigger `SQLException` on `/api/register` or `/api/transfer` | Raw `e.getMessage()` returned in JSON response | `D-09` |

---

## 8. End-to-End Journeys (`TC-E2E-001` – `TC-E2E-009`)

| TC ID | Module | Technique | Title | Flow Summary | Expected Result | Defect Tag |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `TC-E2E-001` | E2E | Scenario | Full Customer Onboarding & Account Creation | Register -> Login -> Create `SAVINGS` (`1000.00`) -> Dashboard | Customer & account visible on dashboard with `1000.00` | `D-06` |
| `TC-E2E-002` | E2E | Scenario | Maker-Checker Deposit Flow | Customer deposits `500.00` -> Employee views pending -> Teller approves -> Dashboard | Balance updates from `1000.00` to `1500.00` | `D-06` |
| `TC-E2E-003` | E2E | Scenario | Maker-Checker Withdrawal Rejection Flow | Customer requests withdrawal `200.00` -> Employee rejects -> Statement | Balance remains `1500.00`; txn deleted | `D-06` |
| `TC-E2E-004` | E2E | Scenario | Peer-to-Peer Fund Transfer & Statement | Customer transfers `300.00` to `ACC002` -> Download PDF statement | `ACC001` debited `300.00`, `ACC002` credited `300.00`, PDF valid | `D-06` |
| `TC-E2E-005` | E2E | Scenario | Password Reset & Re-Login | Request reset -> Use token in `/api/update-password` -> Login with new password | Old password fails (`401`), new password succeeds (`200`) | `D-10` |
| `TC-E2E-006` | E2E | Scenario | Unauthorized Employee Approval Blocked | Login as `Branch Manager` -> Attempt approve -> Login as `Bank Teller` -> Approve | First attempt `403`, second `200` | - |
| `TC-E2E-007` | E2E | Scenario | Zero-Balance Drain & Recovery | Transfer entire balance (`0.00`) -> Attempt transfer `0.01` (`400`) -> Deposit `100.00` -> Approve | Account recovers from `Zero` to `100.00` | - |
| `TC-E2E-008` | E2E | Scenario | Overdraft Exploit via Maker-Checker | Balance `100.00` -> Submit withdrawal `500.00` -> Teller approves | Balance becomes `-400.00` (demonstrates `D-01`) | `D-01` |
| `TC-E2E-009` | E2E | Scenario | Cross-Account IDOR Transfer Exploit | Customer A logs in -> Transfers from Customer B's `ACC002` to `ACC001` | Succeeds with `200 OK` (demonstrates `D-02`) | `D-02` |

---

## 9. UI Links, Static HTML & Schema Integrity (`TC-LNK-001` – `TC-LNK-010`)

| TC ID | Module | Technique | Title | Target File / Element | Expected Result | Defect Tag |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `TC-LNK-001` | M7 | Static/UI | Missing `forgot-password-employee.html` link | `employee.html` L298 `<a href="forgot-password-employee.html">` | Target file missing in `webapp/` -> `404 Not Found` | - |
| `TC-LNK-002` | M7 | Static/UI | Placeholder Privacy Policy `#` links | `index.html`, `login.html`, `register.html`, `dashboard.html`, `employee-dashboard.html` | `<a href="#">Privacy Policy</a>` is a dead anchor | - |
| `TC-LNK-003` | M7 | Static/UI | `transfer.html` `input type="number"` blocks UUID `accno` | `transfer.html` L19, L23 (`fromAccno`, `toAccno`) | `AccountDAO` generates UUID strings, but HTML `type="number"` rejects UUIDs | - |
| `TC-LNK-004` | M7 | Static/UI | `transaction.html` `input type="number"` blocks UUID `accno` | `transaction.html` L19 (`accno`) | HTML `type="number"` rejects UUID account numbers | - |
| `TC-LNK-005` | M7 | Static/UI | `config.js` `BASE_URL` context-path mismatch | `config.js` sets `http://localhost:8080/BankManagementSystem` | Embedded Spring Boot serves at root `/` unless deployed as WAR under `/BankManagementSystem` | - |
| `TC-LNK-006` | M7 | Static/UI | `dashboard.html` error key mismatch (`result.error` vs `result.message`) | `transaction.html` L62 reads `result.error` while `TransactionServlet` returns `message` | Displays `undefined` on API error | - |
| `TC-LNK-007` | M7 | Schema | `account` vs `accounts` table name mismatch | `Sql/Bank Management System.sql` vs `AccountDAO.java` | DDL creates `account`; DAO queries `accounts` -> `SQLSyntaxErrorException` | `D-06` |
| `TC-LNK-008` | M7 | Schema | `audit_logs` table missing from SQL DDL | `Sql/Bank Management System.sql` vs `AuditDAO.java` | `AuditDAO` inserts into `audit_logs`, which is absent from DDL | `D-06` |
| `TC-LNK-009` | M7 | Schema | `transactions.transactiondate` vs `transaction_date` | `Sql/Bank Management System.sql` vs `TransactionDAO.java` | DDL defines `transactiondate`; DAO queries `transaction_date` | `D-06` |
| `TC-LNK-010` | M7 | Schema | `customer` & `employee` column mismatches | `Sql/Bank Management System.sql` vs `CustomerDAO` / `EmployeeDAO` | `PasswordHash` vs `password_hash`, `Fname`/`Lname` vs `empname`, missing `reset_token` | `D-06` |
