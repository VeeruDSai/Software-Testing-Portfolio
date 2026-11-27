import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rawPath = path.resolve(__dirname, '../../03_Test_Execution/raw/mutation.json');
const outPath = path.resolve(__dirname, '../../06_Test_Reports/mutation-summary.md');

if (!fs.existsSync(rawPath)) {
  console.error('mutation.json not found. Run `npm run test:mutation` first.');
  process.exit(1);
}

const data = JSON.parse(fs.readFileSync(rawPath, 'utf8'));
const files = data.files || {};

let total = 0;
let killed = 0;
let survived = 0;
let noCoverage = 0;
let timeout = 0;
const survivedRows = [];

for (const [fileName, fileData] of Object.entries(files)) {
  for (const m of fileData.mutants || []) {
    total++;
    if (m.status === 'Killed') killed++;
    else if (m.status === 'Survived') {
      survived++;
      survivedRows.push(`| \`${fileName}\` | L${m.location?.start?.line ?? '?'} | \`${m.mutatorName}\` | \`${(m.replacement || '').replace(/\|/g, '\\|')}\` |`);
    } else if (m.status === 'NoCoverage') noCoverage++;
    else if (m.status === 'Timeout') timeout++;
  }
}

const detected = killed + timeout;
const score = total > 0 ? ((detected / total) * 100).toFixed(2) : '0.00';

const md = `# Mutation Testing Summary (Additional Activity)

**Tool:** \`@stryker-mutator/core\` + \`@stryker-mutator/vitest-runner\`  
**Target:** \`05_Test_Automation/mutation/bankingLogic.js\`  
**Raw Report:** [mutation.json](file:///C:/Projects/Software-Testing-Portfolio/03_Test_Execution/raw/mutation.json)

## Metrics

| Metric | Value |
| :--- | :--- |
| **Total Mutants** | ${total} |
| **Killed** | ${killed} |
| **Timeout** | ${timeout} |
| **Survived** | ${survived} |
| **No Coverage** | ${noCoverage} |
| **Mutation Score** | **${score}%** |

## Survived Mutants

${survivedRows.length > 0 ? '| File | Line | Mutator | Replacement |\n| :--- | :--- | :--- | :--- |\n' + survivedRows.join('\n') : '_None — 100% of covered mutants were killed!_'}
`;

fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, md);
console.log(`Mutation summary written to ${outPath} (Score: ${score}%, ${detected}/${total})`);
