# 4. State Transition Testing

State Transition Testing verifies valid and invalid state changes across the **Transaction Maker-Checker Lifecycle** and the **Account Balance Lifecycle**. See [state_transition.mmd](file:///C:/Projects/Software-Testing-Portfolio/02_Test_Case_Design/state_transition.mmd) for the state diagram.

---

## 4.1 Transaction Lifecycle State Transition Table

**States:**
- `S0`: Non-existent / Initiated
- `S1`: Pending Approval (`transactions` row inserted with `checkerid = NULL`)
- `S2`: Approved (`checkerid = employee.PFNO`, `account.balance` updated)
- `S3`: Rejected (row deleted via `DELETE FROM transactions WHERE transactionid = ?`)

| Current State | Event / Trigger | Guard Condition | Next State | Expected Result | Linked TC |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `S0` (Initiated) | `POST /api/transaction` | Valid session, `amount > 0`, valid `type` | `S1` (Pending) | `201 Created`; `checkerid` is `NULL` | `TC-TXN-001` |
| `S0` (Initiated) | `POST /api/transaction` | `amount <= 0` | `S0` (No row) | `400 Bad Request`; no DB insert | `TC-TXN-005` |
| `S1` (Pending) | `GET /api/pending-transactions` | Any request (`D-03`: no auth) | `S1` (Pending) | `200 OK`; transaction appears in JSON array | `TC-TXN-009` |
| `S1` (Pending) | `POST /api/approve-transaction` | Authorized employee (`CHECKER`, `OPERATIONS MANAGER`, `BRANCH HEAD`, `BANK TELLER`) | `S2` (Approved) | `200 OK`; `checkerid` set; balance updated | `TC-TXN-019` |
| `S1` (Pending) | `POST /api/approve-transaction` | Unauthorized designation (e.g. `Branch Manager`) | `S1` (Pending) | `403 Forbidden`; remains pending | `TC-TXN-015` |
| `S1` (Pending) | `POST /api/reject-transaction` | Employee session | `S3` (Rejected) | `200 OK`; row deleted from `transactions` | `TC-TXN-023` |
| `S2` (Approved) | `POST /api/approve-transaction` | Re-approval of already approved `id` | `S2` *(SUT Defect)* | Should return `409 Conflict` / `400`; SUT `approveTransaction` has no `checkerid IS NULL` guard and double-credits/debits! | `TC-TXN-024` |
| `S3` (Rejected) | `POST /api/approve-transaction` | Approval of deleted `id` | `S3` | `500` (`Transaction not found with ID`) | `TC-TXN-018` |

---

## 4.2 Account Balance Lifecycle State Transition Table

**States:**
- `A0`: Uncreated
- `A1`: Active Positive (`balance > 0`)
- `A2`: Zero Balance (`balance == 0.00`)
- `A3`: Overdrawn (`balance < 0.00` — reachable only via Defect `D-01`)

| Current State | Event / Trigger | Guard Condition | Next State | Expected Result | Linked TC |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `A0` | `POST /api/create-account` | Valid customer session & `initialDeposit > 0` | `A1` | `201 Created`; UUID `accno` generated | `TC-ACC-001` |
| `A1` | `POST /api/transfer` | `amount == balance` | `A2` | `200 OK`; source balance becomes `0.00` | `TC-TRF-012` |
| `A1` | `POST /api/transfer` | `amount > balance` | `A1` | `400 Bad Request`; balance unchanged | `TC-TRF-004` |
| `A1` | Approve `WITHDRAWAL` | `amount > balance` | `A3` *(SUT Defect `D-01`)* | Expected: reject overdraft; Actual: balance becomes negative | `TC-TXN-022` |
| `A2` | `POST /api/transfer` | `amount = 0.01` | `A2` | `400 Bad Request` ("Insufficient funds") | `TC-TRF-014` |
| `A2` | Approve `DEPOSIT` | `amount > 0` | `A1` | `200 OK`; balance becomes `> 0` | `TC-TXN-025` |
| `A1` | `InterestService.calculateMonthlyInterest()` | Last day of month & `acctype == 'SAVINGS'` | `A1` | `balance = balance * (1 + interestrate/100)` | `TC-PDF-009` |
