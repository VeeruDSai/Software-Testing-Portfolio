# Software Testing Portfolio — Bank Management System

## Student & Academic Information

- **Institution**: Ramaiah Institute of Technology, Bengaluru
- **Department**: Information Science and Engineering
- **Subject**: Software Testing (7th Semester, Section "B")
- **Faculty Guide**: Mrs. Pushpalatha Nidagal
- **Project Team**:
  - **Veerendra Desai** ([@VeeruDSai](https://github.com/VeeruDSai) / `veerendra.desai1107@gmail.com`) — `1MS23IS146`
  - **Vinamra Tiwari** ([@Vinamra-Tiwari](https://github.com/Vinamra.Tiwari) / `vinamratiwari@gmail.com`) — `1MS23IS148`
  - **Sudhish Mazumdaar** ([@Sudhish29](https://github.com/Sudhish29) /`sudhishmazumdar@gmail.com`)-`1MS23IS128`

---

## Objectives

1. **Standards-Compliant Test Planning:** Produce an IEEE 829 Test Plan decomposing the Bank Management System into 7 testable functional and non-functional modules (`M1`–`M7`).
2. **Systematic Test Case Design:** Apply formal black-box and model-based test design techniques—Equivalence Partitioning (EP), Boundary Value Analysis (BVA), Decision Table Testing, and State Transition Testing—to derive a traceable catalog of test cases (`TC-*`).
3. **Defect Discovery & Traceability:** Identify, document, and map genuine architectural, security, validation, and schema defects (`D-01` through `D-10`) in the SUT without modifying any SUT source files.
4. **Portfolio Organization:** Maintain a clean, reproducible repository structure separating planning, design, execution logs, defect reports, automation harnesses, reports, screenshots, and CI workflows.

---

## System Under Test (SUT) Overview

The target application is a full-stack **Bank Management System** (`com.bank:BankManagementSystem:1.0-SNAPSHOT`) built with:

- **Backend Runtime:** Java 17, Spring Boot 3.1.5 (`spring-boot-starter-web`, `spring-boot-starter-data-jpa`, `spring-boot-starter-mail`), Jakarta Servlet 5.0 (`@WebServlet`, `@WebFilter`)
- **Database:** MySQL 8 (`bank_management` schema via JDBC `DatabaseConnector` and `mysql-connector-j`)
- **Security & Utilities:** `jbcrypt` (`0.4`) for password hashing, `org.json` (`20240303`) for JSON parsing, `iText` (`7.2.5`) for PDF statement generation, `AuditFilter` (`/*`) for request/response audit logging
- **Frontend:** Static HTML5, Tailwind CSS CDN, and Vanilla JavaScript (`src/main/webapp/*.html` + `config.js`)

### SUT Module Breakdown (`M1`–`M7`)

| Module | Name | Primary Endpoints / Components |
| :--- | :--- | :--- |
| **M1** | Customer Auth & Registration | `/api/register`, `/api/login`, `/api/password-reset`, `/api/update-password` |
| **M2** | Account Lifecycle & Dashboard | `/api/create-account`, `/api/dashboard`, `/accounts` |
| **M3** | Maker-Checker Transactions | `/api/transaction`, `/api/pending-transactions`, `/api/approve-transaction`, `/api/reject-transaction` |
| **M4** | Fund Transfers | `/api/transfer`, `/transfer` |
| **M5** | Statements, PDF & Interest | `/api/statement`, `/api/reports/statement`, `InterestService` |
| **M6** | Employee Portal & RBAC | `/api/employee-login`, `/api/register-employee`, `/api/employee-dashboard` |
| **M7** | Security, Audit Filter & Static Web Pages | `AuditFilter`, `src/main/webapp/*.html`, `config.js` |

---

## Repository Folder Structure

```text
Software-Testing-Portfolio/
├── README.md
├── .github/
│   └── workflows/                  # CI/CD test automation workflows
├── 01_Test_Plan/
│   ├── Test_Plan.md                # IEEE 829 Master Test Plan (M1–M7)
│   └── architecture.mmd            # SUT & test architecture Mermaid diagram
├── 02_Test_Case_Design/
│   ├── 1_Equivalence_Partitioning.md
│   ├── 2_Boundary_Value_Analysis.md
│   ├── 3_Decision_Tables.md
│   ├── 4_State_Transition.md
│   ├── state_transition.mmd
│   └── Test_Case_Catalog.md        # 135 structured test cases (TC-AUTH to TC-LNK)
├── 03_Test_Execution/
│   └── raw/                        # Raw execution logs, HTTP traces, and outputs
├── 04_Defect_Reports/              # Formal defect reports (D-01 to D-10+)
├── 05_Test_Automation/             # Automated API, UI, and security test scripts
├── 06_Test_Reports/                # Summary & coverage reports
└── 07_Screenshots/                 # Evidence screenshots
```

---

## PowerShell Execution Commands

> **Rule:** Never modify any source files inside `C:\Projects\bankmanagementsystem`. Run all test commands from `C:\Projects\Software-Testing-Portfolio` or read-only against the SUT.

```powershell
# 1. Verify portfolio repository structure
Get-ChildItem -Path C:\Projects\Software-Testing-Portfolio -Recurse -Depth 2

# 2. Build/package SUT in read-only mode (optional, requires Maven & Java 17)
mvn -f C:\Projects\bankmanagementsystem\pom.xml clean package -DskipTests

# 3. Start the SUT locally (requires MySQL 8 running on localhost:3306)
mvn -f C:\Projects\bankmanagementsystem\pom.xml spring-boot:run

# 4. Verify SUT health endpoint
Invoke-RestMethod -Uri "http://localhost:8080/test" -Method Get

# 5. Count cataloged test cases by module prefix
Select-String -Path C:\Projects\Software-Testing-Portfolio\02_Test_Case_Design\Test_Case_Catalog.md -Pattern '^\| TC-[A-Z0-9]+-[0-9]+' | Measure-Object
```
