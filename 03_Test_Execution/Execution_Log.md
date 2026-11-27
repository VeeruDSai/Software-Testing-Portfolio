# Test Execution Log

**Execution Date:** 2026-11-27T22:35:24.949Z  
**Target SUT:** `bankmanagementsystem` (Tomcat 10.1 / JDK 17 + MySQL 8.0)  
**Total Automated Entries:** 33 (31 Vitest API/Security/Concurrency + 1 Playwright E2E + 1 Link Crawler)

| TC ID | Module | Technique | Suite | Status | Defect | Duration (ms) | Observation |
| :--- | :--- | :--- | :--- | :--- | :--- | ---: | :--- |
| `TC-ACC-001` | M2 | EP | `api/account.test.js` | **PASSED** | - | 796 | Assertion satisfied |
| `TC-ACC-002` | M2 | EP | `api/account.test.js` | **PASSED** | - | 667 | Assertion satisfied |
| `TC-ACC-006` | M2 | BVA | `api/account.test.js` | **PASSED** | - | 673 | Assertion satisfied |
| `TC-ACC-011` | M2 | EP | `api/account.test.js` | **PASSED** | - | 668 | Assertion satisfied |
| `TC-ACC-012` | M2 | EP | `api/account.test.js` | **DEFECT-CONFIRMED** | [D-08](file:///C:/Projects/Software-Testing-Portfolio/04_Defect_Reports/D-08.md) | 574 | AssertionError: expected 302 to be 401 // Object.is equality |
| `TC-AUTH-001` | M1 | EP | `api/auth.test.js` | **PASSED** | - | 804 | Assertion satisfied |
| `TC-AUTH-002` | M1 | EP | `api/auth.test.js` | **PASSED** | - | 672 | Assertion satisfied |
| `TC-AUTH-006` | M1 | EP | `api/auth.test.js` | **PASSED** | - | 644 | Assertion satisfied |
| `TC-AUTH-007` | M1 | EP | `api/auth.test.js` | **PASSED** | - | 648 | Assertion satisfied |
| `TC-AUTH-014` | M1 | EP | `api/auth.test.js` | **PASSED** | - | 990 | Assertion satisfied |
| `TC-AUTH-010` | M1 | EP | `api/auth.test.js` | **DEFECT-CONFIRMED** | [D-09](file:///C:/Projects/Software-Testing-Portfolio/04_Defect_Reports/D-09.md) | 595 | AssertionError: expected 500 to be 400 // Object.is equality |
| `TC-EMP-001` | M6 | EP | `api/employee.test.js` | **PASSED** | - | 825 | Assertion satisfied |
| `TC-EMP-002` | M6 | EP | `api/employee.test.js` | **PASSED** | - | 672 | Assertion satisfied |
| `TC-EMP-007` | M6 | EP | `api/employee.test.js` | **DEFECT-CONFIRMED** | [D-08](file:///C:/Projects/Software-Testing-Portfolio/04_Defect_Reports/D-08.md) | 525 | AssertionError: expected 302 to be 401 // Object.is equality |
| `TC-EMP-005` | M6 | EP | `api/employee.test.js` | **DEFECT-CONFIRMED** | [D-04](file:///C:/Projects/Software-Testing-Portfolio/04_Defect_Reports/D-04.md) | 617 | AssertionError: expected [ 401, 403 ] to include 500 |
| `TC-PDF-001` | M5 | EP | `api/statement_pdf.test.js` | **PASSED** | - | 889 | Assertion satisfied |
| `TC-PDF-005` | M5 | EP | `api/statement_pdf.test.js` | **DEFECT-CONFIRMED** | - | 927 | AssertionError: the given combination of arguments (undefined and string) is invalid for this assertion. You can use an  |
| `TC-PDF-006` | M5 | EP | `api/statement_pdf.test.js` | **DEFECT-CONFIRMED** | [D-03](file:///C:/Projects/Software-Testing-Portfolio/04_Defect_Reports/D-03.md) | 492 | AssertionError: expected 200 to be 401 // Object.is equality |
| `TC-TXN-001` | M3 | EP | `api/transaction.test.js` | **PASSED** | - | 1215 | Assertion satisfied |
| `TC-TXN-023` | M3 | ST | `api/transaction.test.js` | **PASSED** | - | 1006 | Assertion satisfied |
| `TC-TXN-015` | M3 | DT | `api/transaction.test.js` | **PASSED** | - | 919 | Assertion satisfied |
| `TC-TXN-009` | M3 | ST | `api/transaction.test.js` | **DEFECT-CONFIRMED** | [D-03](file:///C:/Projects/Software-Testing-Portfolio/04_Defect_Reports/D-03.md) | 570 | AssertionError: expected 200 to be 401 // Object.is equality |
| `TC-TXN-022` | M3 | BVA | `api/transaction.test.js` | **DEFECT-CONFIRMED** | [D-01](file:///C:/Projects/Software-Testing-Portfolio/04_Defect_Reports/D-01.md) | 977 | AssertionError: expected 200 to be 400 // Object.is equality |
| `TC-TRF-001` | M4 | DT | `api/transfer.test.js` | **PASSED** | - | 857 | Assertion satisfied |
| `TC-TRF-002` | M4 | BVA | `api/transfer.test.js` | **PASSED** | - | 759 | Assertion satisfied |
| `TC-TRF-010` | M4 | DT | `api/transfer.test.js` | **DEFECT-CONFIRMED** | [D-05](file:///C:/Projects/Software-Testing-Portfolio/04_Defect_Reports/D-05.md) | 736 | AssertionError: expected 200 to be 400 // Object.is equality |
| `TC-TRF-009` | M4 | DT | `api/transfer.test.js` | **DEFECT-CONFIRMED** | [D-02](file:///C:/Projects/Software-Testing-Portfolio/04_Defect_Reports/D-02.md) | 713 | AssertionError: expected 200 to be 403 // Object.is equality |
| `TC-CONC-001` | M4 | Concurrency | `api/transfer.test.js` | **DEFECT-CONFIRMED** | [D-05](file:///C:/Projects/Software-Testing-Portfolio/04_Defect_Reports/D-05.md) | 740 | AssertionError: expected -600 to be greater than or equal to 0 |
| `TC-SEC-013` | M7 | Security | `security/owasp_checks.test.js` | **PASSED** | - | 617 | Assertion satisfied |
| `TC-SEC-006` | M7 | Security | `security/owasp_checks.test.js` | **DEFECT-CONFIRMED** | [D-02](file:///C:/Projects/Software-Testing-Portfolio/04_Defect_Reports/D-02.md) | 706 | AssertionError: expected 200 to be 403 // Object.is equality |
| `TC-SEC-008` | M7 | Security | `security/owasp_checks.test.js` | **DEFECT-CONFIRMED** | [D-07](file:///C:/Projects/Software-Testing-Portfolio/04_Defect_Reports/D-07.md) | 478 | AssertionError: expected [ 401, 404 ] to include 200 |
| `TC-E2E-001..004` | E2E | E2E | `e2e/e2e.spec.js` | **PASSED** | - | 24427 | 12 full-page screenshots captured in 07_Screenshots/ |
| `TC-LNK-001..004` | M7 | Links | `links/crawl.mjs` | **DEFECT-CONFIRMED** | [D-12](file:///C:/Projects/Software-Testing-Portfolio/04_Defect_Reports/D-12.md) | 0 | 404 on forgot-password-employee.html; 6 Privacy Policy #; 3 accno type=number |
