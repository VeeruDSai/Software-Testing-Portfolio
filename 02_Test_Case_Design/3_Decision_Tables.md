# 3. Decision Table Testing

Decision tables model multi-condition business rules across `TransferServlet` (`/api/transfer`), `ApproveTransactionServlet` (`/api/approve-transaction`), and `TransactionServlet` (`/api/transaction`).

---

## 3.1 Decision Table: Fund Transfer (`/api/transfer`)

**Conditions (`TransferServlet.java`):**
- **C1:** Customer session exists (`session != null && customer != null`)
- **C2:** `amount > 0`
- **C3:** `fromAccno` exists (`getBalance(fromAccno) != -1`)
- **C4:** `fromBalance >= amount`
- **C5:** `toAccno` exists (`getBalance(toAccno) != -1`)
- **C6:** `fromAccno != toAccno` *(expected business rule; currently unguarded in SUT -> `D-05`)*
- **C7:** `fromAccno` owned by session customer *(expected security rule; currently unguarded in SUT -> `D-02`)*

| Rule | R1 | R2 | R3 | R4 | R5 | R6 | R7 (D-05) | R8 (D-02) |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **C1: Customer Session** | F | T | T | T | T | T | T | T |
| **C2: `amount > 0`** | - | F | T | T | T | T | T | T |
| **C3: `fromAccno` exists** | - | - | F | T | T | T | T | T |
| **C4: `fromBalance >= amount`** | - | - | - | F | T | T | T | T |
| **C5: `toAccno` exists** | - | - | - | - | F | T | T | T |
| **C6: `fromAccno != toAccno`** | - | - | - | - | - | T | **F** | T |
| **C7: Owner matches session** | - | - | - | - | - | T | T | **F** |
| **Expected HTTP Status** | `401` | `400` | `400` | `400` | `400` | `200` | `400` *(SUT: `200`)* | `403` *(SUT: `200`)* |
| **Expected Action** | Deny | Reject amt | Reject src | Reject funds | Reject dst | Atomic transfer | Reject self-transfer | Block IDOR |
| **Linked TC** | `TC-TRF-008` | `TC-TRF-002` | `TC-TRF-006` | `TC-TRF-004` | `TC-TRF-007` | `TC-TRF-001` | `TC-TRF-010` | `TC-TRF-009` |

---

## 3.2 Decision Table: Approve Transaction RBAC (`/api/approve-transaction`)

**Conditions (`ApproveTransactionServlet.java` & `TransactionDAO.java`):**
- **C1:** Employee session exists (`session != null && employee != null`)
- **C2:** `employee.designation.toUpperCase()` in `{"CHECKER", "OPERATIONS MANAGER", "BRANCH HEAD", "BANK TELLER"}`
- **C3:** Query parameter `id` is non-null & non-empty
- **C4:** Transaction `id` exists in `transactions` table
- **C5:** If `WITHDRAWAL`, `account.balance >= transaction.amount` *(expected business rule; missing in SUT -> `D-01`)*

| Rule | R1 | R2 | R3 | R4 | R5 | R6 | R7 (D-01) |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **C1: Employee Session** | F | T | T | T | T | T | T |
| **C2: Authorized Designation** | - | F | T | T | T | T | T |
| **C3: `id` Present** | - | - | F | T | T | T | T |
| **C4: `id` Exists in DB** | - | - | - | F | T | T | T |
| **C5: Sufficient Balance (if Withdrawal)** | - | - | - | - | - (Deposit) | T (Withdrawal) | **F (Withdrawal)** |
| **Expected HTTP Status** | `401` | `403` | `400` | `500` | `200` | `200` | `400/409` *(SUT: `200`)* |
| **Expected Action** | Deny | Forbidden | Bad Request | Not Found Err | Credit & set `checkerid` | Debit & set `checkerid` | Reject overdraft |
| **Linked TC** | `TC-TXN-011` | `TC-TXN-015` | `TC-TXN-017` | `TC-TXN-018` | `TC-TXN-019` | `TC-TXN-021` | `TC-TXN-022` |

---

## 3.3 Decision Table: Create Transaction (`/api/transaction`)

**Conditions (`TransactionServlet.java`):**
- **C1:** Valid `customer` or `employee` session
- **C2:** Valid JSON with `accno`, `amount`, `type`
- **C3:** `amount > 0`
- **C4:** `type` in `{"DEPOSIT", "WITHDRAWAL"}`

| Rule | R1 | R2 | R3 | R4 | R5 | R6 |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **C1: Customer or Employee Session** | F | T | T | T | T | T |
| **C2: Valid JSON & Required Keys** | - | F | T | T | T | T |
| **C3: `amount > 0`** | - | - | F | T | T | T |
| **C4: Valid `type` Enum** | - | - | - | F | T (`DEPOSIT`) | T (`WITHDRAWAL`) |
| **Expected HTTP Status** | `401` | `400` *(SUT: `500` D-09)* | `400` | `400` *(SUT: `500` SQL)* | `201` | `201` |
| **Linked TC** | `TC-TXN-003` | `TC-TXN-008` | `TC-TXN-005` | `TC-TXN-007` | `TC-TXN-001` | `TC-TXN-002` |
