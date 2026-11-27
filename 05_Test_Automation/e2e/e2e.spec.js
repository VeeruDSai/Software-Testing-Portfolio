import { test, expect } from '@playwright/test';
import path from 'path';
import { fileURLToPath } from 'url';
import { resetDb, closePool } from '../setup/db.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SCREENSHOT_DIR = path.resolve(__dirname, '../../07_Screenshots');

function shot(name) {
  return path.join(SCREENSHOT_DIR, name);
}

test.describe('Bank Management System E2E Flows', () => {
  test.beforeEach(async ({ page }) => {
    await resetDb();
    const targetBaseUrl = (process.env.BASE_URL || 'http://localhost:8081').replace(/\/+$/, '');
    await page.route('**/config.js', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/javascript',
        body: `window.APP_CONFIG = { BASE_URL: "${targetBaseUrl}" };`
      });
    });
  });

  test.afterAll(async () => {
    await closePool();
  });

  test('E2E-01 to E2E-04: Landing -> Register -> Login -> Dashboard -> Create Account -> Txn -> Transfer -> Employee Approval', async ({ page }) => {
    // 1. Landing Page
    await page.goto('/index.html');
    await expect(page).toHaveTitle(/Project Bank/i);
    await page.screenshot({ path: shot('01_landing.png'), fullPage: true });

    // 2. Register Page
    await page.goto('/register.html');
    await page.fill('#fname', 'Veerendra');
    await page.fill('#lname', 'Desai');
    await page.fill('#identificationNo', 'e2e_user01');
    await page.fill('#contactno', '9876543210');
    await page.selectOption('#gender', 'Male');
    await page.fill('#birthdate', '2005-05-14');
    await page.fill('#address', 'MSRIT, Bengaluru');
    await page.fill('#homebranch', 'Main Branch');
    await page.fill('#password', 'Pass@1234');
    await page.screenshot({ path: shot('02_register_filled.png'), fullPage: true });
    await page.click('#registrationForm button[type="submit"]');
    await page.waitForTimeout(1000);
    await page.screenshot({ path: shot('03_register_result.png'), fullPage: true });

    // 3. Login Page (using seeded user123)
    await page.goto('/login.html');
    await page.fill('#identificationNo', 'user123');
    await page.fill('#password', 'password123');
    await page.screenshot({ path: shot('04_login_filled.png'), fullPage: true });
    await page.click('#loginForm button[type="submit"]');
    await page.waitForURL('**/dashboard.html', { timeout: 10000 });
    await page.waitForSelector('#accountsTable tbody tr');
    await page.screenshot({ path: shot('05_customer_dashboard.png'), fullPage: true });

    // 4. Create Account on Dashboard
    await page.selectOption('#newAccountType', 'SAVINGS');
    await page.fill('#initialDeposit', '1500');
    await page.screenshot({ path: shot('06_create_account_form.png'), fullPage: true });
    await page.click('#createAccountForm button[type="submit"]');
    await page.waitForTimeout(1000);
    await page.screenshot({ path: shot('07_account_created.png'), fullPage: true });

    // 5. Submit Maker Transaction (DEPOSIT)
    await page.selectOption('#transactionAccno', 'ACC001');
    await page.fill('#transactionAmount', '300');
    await page.selectOption('#transactionType', 'DEPOSIT');
    await page.click('#transactionForm button[type="submit"]');
    await page.waitForTimeout(1000);
    await page.screenshot({ path: shot('08_transaction_submitted.png'), fullPage: true });

    // 6. Submit Fund Transfer (ACC001 -> ACC002)
    await page.selectOption('#fromAccno', 'ACC001');
    await page.fill('#toAccno', 'ACC002');
    await page.fill('#transferAmount', '200');
    await page.click('#transferForm button[type="submit"]');
    await page.waitForTimeout(1000);
    await page.screenshot({ path: shot('09_transfer_completed.png'), fullPage: true });

    // 7. View Statement on Dashboard
    await page.selectOption('#accountSelector', 'ACC001');
    await page.click('button[onclick="loadStatement()"]');
    await page.waitForTimeout(1000);
    await page.screenshot({ path: shot('10_statement_view.png'), fullPage: true });

    // 8. Employee Login & Maker-Checker Approval
    await page.goto('/employee.html');
    await page.fill('#pfno', 'EMPIN003');
    await page.fill('#password', 'password123');
    await page.screenshot({ path: shot('11_employee_login.png'), fullPage: true });
    await page.click('#employeeLoginForm button[type="submit"]');
    await page.waitForURL('**/employee-dashboard.html', { timeout: 10000 });
    await page.waitForSelector('#pendingTransactions tbody tr');

    const approveBtn = page.locator('#pendingTransactions tbody button:has-text("Approve")').first();
    if (await approveBtn.count()) {
      await approveBtn.click();
      await page.waitForTimeout(1000);
    }
    await page.screenshot({ path: shot('12_employee_approval.png'), fullPage: true });
  });
});
