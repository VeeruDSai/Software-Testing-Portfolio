# Test Execution & Quality Summary Report

**Project:** Software Testing Portfolio — Bank Management System  
**Author:** Veerendra Pandurang Desai (MSRIT, Dept. of CSE, 2027 Batch)  
**Raw Evidence:** [vitest.json](file:///C:/Projects/Software-Testing-Portfolio/03_Test_Execution/raw/vitest.json) | [playwright.json](file:///C:/Projects/Software-Testing-Portfolio/03_Test_Execution/raw/playwright.json) | [links.json](file:///C:/Projects/Software-Testing-Portfolio/03_Test_Execution/raw/links.json) | [mutation.json](file:///C:/Projects/Software-Testing-Portfolio/03_Test_Execution/raw/mutation.json)

## 1. Executive Summary

| Metric | Result |
| :--- | :--- |
| **Automated Checks Executed** | **33** (31 Vitest + 1 Playwright E2E + 1 Link Crawler) |
| **Passed** | **19** |
| **Defect-Confirmed** | **14** |
| **Cataloged Test Cases** | **130** (`Test_Case_Catalog.md`) |
| **Confirmed Unique Defects** | **12** (`D-01` through `D-12`) |
| **Stryker Mutation Score** | **88.00%** (110/125 killed, 15 survived) |
| **E2E Screenshots Captured** | **12** (`01_landing.png` – `12_employee_approval.png`) |

## 2. Breakdown by Module

| Module | Total | Passed | Defect-Confirmed | Pass Rate |
| :--- | ---: | ---: | ---: | ---: |
| M2 | 5 | 4 | 1 | 80.0% |
| M1 | 6 | 5 | 1 | 83.3% |
| M6 | 4 | 2 | 2 | 50.0% |
| M5 | 3 | 1 | 2 | 33.3% |
| M3 | 5 | 3 | 2 | 60.0% |
| M4 | 5 | 2 | 3 | 40.0% |
| M7 | 4 | 1 | 3 | 25.0% |
| E2E | 1 | 1 | 0 | 100.0% |

## 3. Breakdown by Testing Technique

| Technique | Total | Passed | Defect-Confirmed | Pass Rate |
| :--- | ---: | ---: | ---: | ---: |
| EP | 18 | 12 | 6 | 66.7% |
| BVA | 3 | 2 | 1 | 66.7% |
| ST | 2 | 1 | 1 | 50.0% |
| DT | 4 | 2 | 2 | 50.0% |
| Concurrency | 1 | 0 | 1 | 0.0% |
| Security | 3 | 1 | 2 | 33.3% |
| E2E | 1 | 1 | 0 | 100.0% |
| Links | 1 | 0 | 1 | 0.0% |

## 4. Defect Severity Distribution (`D-01` – `D-12`)

| Severity | Count | Defect IDs |
| :--- | ---: | :--- |
| **Critical** | 5 | `D-01`, `D-02`, `D-03`, `D-04`, `D-05` |
| **High** | 3 | `D-06`, `D-10`, `D-11` |
| **Medium** | 3 | `D-07`, `D-08`, `D-09` |
| **Low** | 1 | `D-12` |

## 5. Mutation Testing Score (Additional Activity)

- **Tool:** `@stryker-mutator/core` + `@stryker-mutator/vitest-runner`
- **Mutants Killed:** **110 / 125** (**88.00%**) — 0 timeout, 15 survived, 0 no-coverage
- **Detailed Report:** [mutation-summary.md](file:///C:/Projects/Software-Testing-Portfolio/06_Test_Reports/mutation-summary.md)
