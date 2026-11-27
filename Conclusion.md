# Conclusion & Academic Attestation

## 1. Project Evaluation
This Software Testing Portfolio systematically verified the **Bank Management System** (`bankmanagementsystem`) across **7 functional and non-functional modules (`M1`–`M7`)** using IEEE 829 planning, formal black-box design (Equivalence Partitioning, Boundary Value Analysis, Decision Tables, State Transition), automated API/Security/Concurrency testing (Vitest + Axios + MySQL), browser E2E testing (Playwright), link crawling, and mutation testing (Stryker).

- **Catalog Coverage:** 130 structured test cases designed in [Test_Case_Catalog.md](file:///C:/Projects/Software-Testing-Portfolio/02_Test_Case_Design/Test_Case_Catalog.md).
- **Automated Execution:** 31 Vitest API/security/concurrency checks (**18 passed, 13 defect-confirmed**), 1 full-journey Playwright E2E suite (**1 passed**, 12 screenshots), 8-page link crawler, and **110 / 125 (88.00%)** Stryker mutation score.

## 2. Key Architectural Risk Themes
1. **Broken Access Control & IDOR (`D-02`, `D-03`, `D-04`, `D-07`):** Missing session checks on `/api/pending-transactions`, `/api/reports/statement`, `/api/register-employee`, and `/accounts`+`/transfer`, combined with missing CIF ownership checks on `/api/transfer` and `/api/statement`.
2. **Financial Integrity & Concurrency (`D-01`, `D-05`):** Overdrafts allowed on withdrawal approval and a parallel double-spend race condition on `/api/transfer` that drove `ACC001` from `1000.00` to `-600.00`.
3. **Deployment & Schema Drift (`D-06`, `D-11`):** `Sql/Bank Management System.sql` diverges from all DAOs, and `MainApplication.java` omits `@ServletComponentScan`, breaking `@WebServlet` registration under embedded Spring Boot.

## 3. Production Remediation Roadmap
1. **Immediate (P0):** Enforce CIF ownership checks (`403`), require authentication on all admin/report endpoints (`401`), and wrap withdrawals/transfers in row-locked (`FOR UPDATE` / `WHERE balance >= ?`) atomic SQL transactions.
2. **Short-Term (P1):** Add `@ServletComponentScan` to `MainApplication.java`, synchronize the SQL DDL, externalize DB/SMTP secrets to environment variables, and enforce password complexity.
3. **Medium-Term (P2–P3):** Remove mock `AccountController`, return consistent `401`/`400` JSON errors, and fix broken/mismatched HTML links and `input[type="text"]` account fields.

## 4. Academic Attestation
- **Student:** Veerendra Pandurang Desai (`VeeruDSai`)
- **Institution:** Ramaiah Institute of Technology (MSRIT), Bengaluru — Department of Computer Science and Engineering (2027 Batch)
- **Subject:** Software Testing
- **Integrity Statement:** All test artifacts, execution logs, and screenshots were generated against the unmodified SUT (`C:\Projects\bankmanagementsystem`).
