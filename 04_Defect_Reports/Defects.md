# Master Defect Register

**System Under Test (SUT):** `bankmanagementsystem`  
**Total Confirmed Defects:** 12 (`D-01` – `D-12`)

| Defect ID | Title | Severity | Priority | Module | CWE | Status | Linked TCs |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| [D-01](file:///C:/Projects/Software-Testing-Portfolio/04_Defect_Reports/D-01.md) | Overdraft Allowed on Withdrawal Approval | Critical | P0 | M3 | CWE-840 | Confirmed | `TC-TXN-022`, `TC-E2E-008` |
| [D-02](file:///C:/Projects/Software-Testing-Portfolio/04_Defect_Reports/D-02.md) | IDOR on `fromAccno` / `accno` Across Transfer, Transaction & Statement APIs | Critical | P0 | M3/M4/M5 | CWE-639 | Confirmed | `TC-TRF-009`, `TC-SEC-004..006`, `TC-PDF-012` |
| [D-03](file:///C:/Projects/Software-Testing-Portfolio/04_Defect_Reports/D-03.md) | Unauthenticated Access to `/api/pending-transactions` & `/api/reports/statement` | Critical | P0 | M3/M5 | CWE-306 | Confirmed | `TC-TXN-009`, `TC-PDF-006`, `TC-SEC-001..002` |
| [D-04](file:///C:/Projects/Software-Testing-Portfolio/04_Defect_Reports/D-04.md) | Unauthenticated `/api/register-employee` & Missing Required Fields | Critical | P0 | M6 | CWE-306 | Confirmed | `TC-EMP-005`, `TC-EMP-009`, `TC-SEC-003` |
| [D-05](file:///C:/Projects/Software-Testing-Portfolio/04_Defect_Reports/D-05.md) | Self-Transfer Allowed & Parallel Double-Spend Race Condition (`-600.00` Balance) | Critical | P0 | M4 | CWE-362 | Confirmed | `TC-TRF-010`, `TC-CONC-001` |
| [D-06](file:///C:/Projects/Software-Testing-Portfolio/04_Defect_Reports/D-06.md) | SQL DDL (`Bank Management System.sql`) vs. Java DAO Schema Mismatches | High | P1 | M1–M7 | CWE-1188 | Confirmed | `TC-LNK-007..010` |
| [D-07](file:///C:/Projects/Software-Testing-Portfolio/04_Defect_Reports/D-07.md) | Duplicate Unauthenticated Spring `/accounts` & `/transfer` Routes | Medium | P2 | M2/M4 | CWE-288 | Confirmed | `TC-TRF-013`, `TC-SEC-008` |
| [D-08](file:///C:/Projects/Software-Testing-Portfolio/04_Defect_Reports/D-08.md) | HTTP `302` HTML Redirect Instead of `401` JSON on Unauthenticated APIs | Medium | P2 | M2/M3/M6 | CWE-200 | Confirmed | `TC-ACC-012`, `TC-EMP-007`, `TC-SEC-007` |
| [D-09](file:///C:/Projects/Software-Testing-Portfolio/04_Defect_Reports/D-09.md) | Uncaught `JSONException` / `RuntimeException` Returning HTTP `500` | Medium | P2 | M1–M6 | CWE-209 | Confirmed | `TC-AUTH-003..011`, `TC-TXN-007..008` |
| [D-10](file:///C:/Projects/Software-Testing-Portfolio/04_Defect_Reports/D-10.md) | Hardcoded DB/SMTP Secrets & Missing Password Complexity Policy | High | P1 | M1/M7 | CWE-798 / CWE-521 | Confirmed | `TC-AUTH-008`, `TC-SEC-009..010` |
| [D-11](file:///C:/Projects/Software-Testing-Portfolio/04_Defect_Reports/D-11.md) | Missing `@ServletComponentScan` in `MainApplication.java` | High | P1 | M7 | CWE-1188 | Confirmed | Embedded Boot execution |
| [D-12](file:///C:/Projects/Software-Testing-Portfolio/04_Defect_Reports/D-12.md) | Broken `forgot-password-employee.html` Link, Dead `#` Anchors & Numeric UUID Inputs | Low | P3 | M7 | CWE-451 | Confirmed | `TC-LNK-001..004` |
