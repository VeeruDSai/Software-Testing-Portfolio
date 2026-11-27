# IEEE 829 Master Test Plan — Bank Management System

**Document ID:** `TP-BMS-2026-01`  
**Version:** `1.0`  
**Author:** Veerendra Pandurang Desai (Dept. of CSE, MSRIT, 2027 Batch)  
**System Under Test (SUT):** `bankmanagementsystem` (`com.bank:BankManagementSystem:1.0-SNAPSHOT`)  

---

## 1. Test Plan Identifier
`TP-BMS-2026-01` — Master Test Plan for the Bank Management System web application (Java 17, Spring Boot 3.1.5, Jakarta Servlet 5.0, MySQL 8, static HTML/JS frontend).

## 2. Introduction & Objectives
This test plan defines the scope, strategy, modules, test items, risks, entry/exit criteria, and deliverables for verifying the functional correctness, data integrity, role-based access control (RBAC), and security posture of the Bank Management System.

**Key Objectives:**
- Verify end-to-end banking workflows: customer onboarding, account creation, maker-checker deposits/withdrawals, fund transfers, PDF/JSON statements, and employee approvals.
- Validate boundary conditions, invalid payloads, and multi-condition business rules using formal black-box techniques.
- Surface and document architectural, authorization, and schema defects (`D-01` to `D-10`) without altering SUT source files.

## 3. Test Items (SUT Modules `M1`–`M7`)

| Module ID | Module Name | Endpoints / Classes Covered |
| :--- | :--- | :--- |
| **M1** | Customer Auth & Registration | `RegisterServlet` (`/api/register`), `LoginServlet` (`/api/login`), `PasswordResetServlet` (`/api/password-reset`), `PasswordUpdateServlet` (`/api/update-password`), `CustomerDAO` |
| **M2** | Account Lifecycle & Dashboard | `CreateAccountServlet` (`/api/create-account`), `DashboardServlet` (`/api/dashboard`), `AccountController` (`/accounts`), `AccountDAO` |
| **M3** | Maker-Checker Transactions | `TransactionServlet` (`/api/transaction`), `PendingTransactionsServlet` (`/api/pending-transactions`), `ApproveTransactionServlet` (`/api/approve-transaction`), `RejectTransactionServlet` (`/api/reject-transaction`), `TransactionDAO` |
| **M4** | Fund Transfers | `TransferServlet` (`/api/transfer`), `AccountController` (`/transfer`), `TransferDAO`, `AccountDAO.transferFunds()` |
| **M5** | Statements, PDF & Interest | `StatementServlet` (`/api/statement`), `PdfController` (`/api/reports/statement`), `InterestService.calculateMonthlyInterest()`, `AccountDAO.applyInterestToAllAccounts()` |
| **M6** | Employee Portal & RBAC | `EmployeeLoginServlet` (`/api/employee-login`), `RegisterEmployeeServlet` (`/api/register-employee`), `EmployeeDashboardServlet` (`/api/employee-dashboard`), `EmployeeDAO` |
| **M7** | Security, Audit Filter & Static Web Pages | `AuditFilter` (`/*`), `AuditDAO`, `DatabaseConnector`, `EmailService`, `src/main/webapp/*.html`, `config.js` |

See [architecture.mmd](file:///C:/Projects/Software-Testing-Portfolio/01_Test_Plan/architecture.mmd) for the component interaction diagram.

## 4. Features to be Tested
- Customer registration, duplicate `identificationNo` conflict handling (`409`), BCrypt login (`200`/`401`), password reset token generation, and password update.
- Authenticated account creation (`SAVINGS`, `CURRENT`, default interest rates `0.03`/`0.00`/`0.01`), positive initial deposit validation, and customer dashboard aggregation.
- Maker-checker transaction submission (`DEPOSIT`/`WITHDRAWAL`), pending queue retrieval, employee designation RBAC (`CHECKER`, `OPERATIONS MANAGER`, `BRANCH HEAD`, `BANK TELLER` vs unauthorized designations such as `Branch Manager`), approval balance updates, and rejection deletion.
- Fund transfer balance checks, atomic debit/credit commit/rollback, transfer history recording, and route behavior (`/api/transfer` vs `/transfer`).
- JSON statement retrieval, iText PDF generation (`Content-Type: application/pdf`, `Content-Disposition`), and end-of-month savings interest calculation.
- Employee login (`PFNO` + BCrypt), employee registration, employee dashboard data, `AuditFilter` logging, and static HTML/JS navigation & form integrity.

## 5. Features Not to be Tested
- Third-party CDN availability (Tailwind CSS, Font Awesome, Google Fonts).
- Live external Gmail SMTP delivery (`EmailService` uses placeholder credentials `your@email.com`).
- Spring Boot / Tomcat container internals beyond servlet/filter behavior.

## 6. Approach (Test Levels & Techniques)
1. **Static & Schema Analysis:** Cross-check `Sql/Bank Management System.sql` against all DAO SQL queries and `webapp/*.html` against backend endpoints.
2. **Black-Box Functional & Negative Testing:**
   - **Equivalence Partitioning (EP)** for input domains (account types, transaction types, roles, credentials, amounts).
   - **Boundary Value Analysis (BVA)** for monetary amounts (`0`, `0.01`, `balance`, `balance + 0.01`, negatives), string lengths, and date boundaries.
   - **Decision Table Testing** for `/api/transfer`, `/api/approve-transaction` RBAC, and `/api/transaction`.
   - **State Transition Testing** for Transaction lifecycle (`Initiated -> Pending Approval -> Approved / Rejected`) and Account lifecycle (`Created -> Active -> Zero / Overdrawn`).
3. **Security & Authorization Testing:** Unauthenticated access checks, IDOR (`fromAccno`, `accno`), role bypass, error disclosure (`500` stack/exception messages), and hardcoded secret inspection.
4. **End-to-End & UI Link Verification:** Customer/Employee user journeys and static HTML link/input-type checks.

## 7. Item Pass/Fail Criteria
- **Pass:** Actual HTTP status, JSON/PDF payload, session state, and database balance match the expected specification in `Test_Case_Catalog.md`.
- **Fail:** Any deviation from expected status/behavior, unhandled `500` exception on invalid client input, missing auth/RBAC enforcement, data corruption/overdraft, or broken UI link/input mismatch. All failures map to `D-01`–`D-10` in `04_Defect_Reports/`.

## 8. Suspension Criteria and Resumption Requirements
- **Suspension:** Testing of live execution halts if MySQL 8 is unreachable or if `D-06` (DDL vs DAO schema mismatch) prevents table inserts until the test DB schema is documented.
- **Resumption:** Resumes once the SUT server is healthy on port `8080` (`GET /test` returns `"Server is working!"`) and test data fixtures are seeded.

## 9. Test Deliverables
- `01_Test_Plan/Test_Plan.md` & `architecture.mmd`
- `02_Test_Case_Design/` (`1_Equivalence_Partitioning.md`, `2_Boundary_Value_Analysis.md`, `3_Decision_Tables.md`, `4_State_Transition.md`, `state_transition.mmd`, `Test_Case_Catalog.md`)
- `03_Test_Execution/raw/` (execution logs)
- `04_Defect_Reports/` (defect logs)
- `05_Test_Automation/`, `06_Test_Reports/`, `07_Screenshots/`

## 10. Test Environment & Tools
- **OS:** Windows 11 / PowerShell (`pwsh`)
- **Runtime:** Java 17, Maven, Spring Boot 3.1.5, MySQL 8.x (`localhost:3306/bank_management`)
- **Frontend Target:** `http://localhost:8080/BankManagementSystem` (per `config.js`)

## 11. Responsibilities, Schedule & Risks

| Risk ID | Risk Description | Impact | Mitigation |
| :--- | :--- | :--- | :--- |
| **R-01** | Schema mismatch (`D-06`) between `Bank Management System.sql` and DAOs (`account` vs `accounts`, `transactiondate` vs `transaction_date`, missing `audit_logs`) blocks runtime SQL | High | Document exact DDL vs DAO discrepancies and test both static contract and runtime behavior |
| **R-02** | Missing authentication on `/api/pending-transactions`, `/api/reports/statement`, `/api/register-employee` (`D-03`, `D-04`) | Critical | Explicitly test unauthenticated access as negative security cases |
| **R-03** | HTML `input type="number"` in `transaction.html`/`transfer.html` rejects UUID account numbers | High | Verify via UI/link test cases (`TC-LNK-*`) |
| **R-04** | Hardcoded credentials in `DatabaseConnector.java` & `EmailService.java` (`D-10`) | High | Flag in security review; never commit real credentials in portfolio |
