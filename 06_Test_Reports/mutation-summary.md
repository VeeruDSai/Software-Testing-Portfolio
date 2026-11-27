# Mutation Testing Summary (Additional Activity)

**Tool:** `@stryker-mutator/core` + `@stryker-mutator/vitest-runner`  
**Target:** `05_Test_Automation/mutation/bankingLogic.js`  
**Raw Report:** [mutation.json](file:///C:/Projects/Software-Testing-Portfolio/03_Test_Execution/raw/mutation.json)

## Metrics

| Metric | Value |
| :--- | :--- |
| **Total Mutants** | 125 |
| **Killed** | 110 |
| **Timeout** | 0 |
| **Survived** | 15 |
| **No Coverage** | 0 |
| **Mutation Score** | **88.00%** |

## Survived Mutants

| File | Line | Mutator | Replacement |
| :--- | :--- | :--- | :--- |
| `mutation/bankingLogic.js` | L15 | `ConditionalExpression` | `false` |
| `mutation/bankingLogic.js` | L15 | `LogicalOperator` | `typeof amount !== 'number' && Number.isNaN(amount)` |
| `mutation/bankingLogic.js` | L15 | `ConditionalExpression` | `false` |
| `mutation/bankingLogic.js` | L20 | `ConditionalExpression` | `false` |
| `mutation/bankingLogic.js` | L39 | `LogicalOperator` | `typeof amount !== 'number' && Number.isNaN(amount)` |
| `mutation/bankingLogic.js` | L39 | `ConditionalExpression` | `false` |
| `mutation/bankingLogic.js` | L39 | `ConditionalExpression` | `false` |
| `mutation/bankingLogic.js` | L44 | `LogicalOperator` | `!designation && typeof designation !== 'string'` |
| `mutation/bankingLogic.js` | L44 | `ConditionalExpression` | `false` |
| `mutation/bankingLogic.js` | L51 | `ConditionalExpression` | `false` |
| `mutation/bankingLogic.js` | L51 | `LogicalOperator` | `balance <= 0 && interestRatePercent <= 0` |
| `mutation/bankingLogic.js` | L51 | `ConditionalExpression` | `false` |
| `mutation/bankingLogic.js` | L51 | `EqualityOperator` | `balance < 0` |
| `mutation/bankingLogic.js` | L51 | `ConditionalExpression` | `false` |
| `mutation/bankingLogic.js` | L51 | `EqualityOperator` | `interestRatePercent < 0` |
