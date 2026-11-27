/**
 * Pure JavaScript specification & boundary logic extracted from Bank Management System
 * (CreateAccountServlet, TransactionServlet, TransferServlet, ApproveTransactionServlet, InterestService)
 * Used for Stryker Mutation Testing (Additional Activity).
 */

export const APPROVED_ROLES = ['CHECKER', 'OPERATIONS MANAGER', 'BRANCH HEAD', 'BANK TELLER'];

export function validateInitialDeposit(amount) {
  if (typeof amount !== 'number' || Number.isNaN(amount)) return false;
  return amount > 0;
}

export function validateTransactionAmount(amount) {
  if (typeof amount !== 'number' || Number.isNaN(amount)) return false;
  return amount > 0;
}

export function canTransfer(fromBalance, toExists, fromAccno, toAccno, amount) {
  if (typeof amount !== 'number' || Number.isNaN(amount) || amount <= 0) {
    return { ok: false, reason: 'Transfer amount must be positive.' };
  }
  if (fromBalance === -1) {
    return { ok: false, reason: 'Source account not found or invalid.' };
  }
  if (!toExists) {
    return { ok: false, reason: 'Destination account not found or invalid.' };
  }
  if (fromAccno === toAccno) {
    return { ok: false, reason: 'Self-transfer is not allowed.' };
  }
  if (fromBalance < amount) {
    return { ok: false, reason: 'Insufficient funds in source account.' };
  }
  return { ok: true, newFromBalance: Number((fromBalance - amount).toFixed(2)) };
}

export function canApproveWithdrawal(balance, amount) {
  if (typeof amount !== 'number' || Number.isNaN(amount) || amount <= 0) return false;
  return balance >= amount;
}

export function isAuthorizedChecker(designation) {
  if (!designation || typeof designation !== 'string') return false;
  return APPROVED_ROLES.includes(designation.toUpperCase());
}

export function calculateMonthlySavingsInterest(balance, interestRatePercent, acctype, dayOfMonth, monthLength) {
  if (acctype !== 'SAVINGS') return balance;
  if (dayOfMonth !== monthLength) return balance;
  if (balance <= 0 || interestRatePercent <= 0) return balance;
  return Number((balance * (1 + interestRatePercent / 100)).toFixed(2));
}
