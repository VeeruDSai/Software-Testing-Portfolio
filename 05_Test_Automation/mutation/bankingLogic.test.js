import { describe, it, expect } from 'vitest';
import {
  validateInitialDeposit,
  validateTransactionAmount,
  canTransfer,
  canApproveWithdrawal,
  isAuthorizedChecker,
  calculateMonthlySavingsInterest
} from './bankingLogic.js';

describe('Mutation Suite: Banking Boundary & Business Logic', () => {
  it('validates initialDeposit boundaries (-0.01, 0, 0.01, NaN)', () => {
    expect(validateInitialDeposit(-0.01)).toBe(false);
    expect(validateInitialDeposit(0)).toBe(false);
    expect(validateInitialDeposit(0.01)).toBe(true);
    expect(validateInitialDeposit(NaN)).toBe(false);
    expect(validateInitialDeposit('100')).toBe(false);
  });

  it('validates transaction amount boundaries (-0.01, 0, 0.01, NaN)', () => {
    expect(validateTransactionAmount(-0.01)).toBe(false);
    expect(validateTransactionAmount(0)).toBe(false);
    expect(validateTransactionAmount(0.01)).toBe(true);
    expect(validateTransactionAmount(NaN)).toBe(false);
    expect(validateTransactionAmount(null)).toBe(false);
  });

  it('evaluates transfer boundary conditions and self-transfer guard', () => {
    expect(canTransfer(1000, true, 'A1', 'A2', 0)).toEqual({ ok: false, reason: 'Transfer amount must be positive.' });
    expect(canTransfer(1000, true, 'A1', 'A2', -1)).toEqual({ ok: false, reason: 'Transfer amount must be positive.' });
    expect(canTransfer(1000, true, 'A1', 'A2', NaN)).toEqual({ ok: false, reason: 'Transfer amount must be positive.' });
    expect(canTransfer(-1, true, 'A1', 'A2', 10)).toEqual({ ok: false, reason: 'Source account not found or invalid.' });
    expect(canTransfer(1000, false, 'A1', 'A2', 10)).toEqual({ ok: false, reason: 'Destination account not found or invalid.' });
    expect(canTransfer(1000, true, 'A1', 'A1', 10)).toEqual({ ok: false, reason: 'Self-transfer is not allowed.' });
    expect(canTransfer(1000, true, 'A1', 'A2', 1000.01)).toEqual({ ok: false, reason: 'Insufficient funds in source account.' });
    expect(canTransfer(1000, true, 'A1', 'A2', 1000)).toEqual({ ok: true, newFromBalance: 0 });
    expect(canTransfer(1000, true, 'A1', 'A2', 0.01)).toEqual({ ok: true, newFromBalance: 999.99 });
  });

  it('prevents overdraft on withdrawal approval at exact boundary', () => {
    expect(canApproveWithdrawal(1000, 1000)).toBe(true);
    expect(canApproveWithdrawal(1000, 1000.01)).toBe(false);
    expect(canApproveWithdrawal(1000, 0)).toBe(false);
    expect(canApproveWithdrawal(1000, -5)).toBe(false);
    expect(canApproveWithdrawal(1000, NaN)).toBe(false);
  });

  it('enforces checker RBAC designations case-insensitively', () => {
    expect(isAuthorizedChecker('Bank Teller')).toBe(true);
    expect(isAuthorizedChecker('CHECKER')).toBe(true);
    expect(isAuthorizedChecker('Operations Manager')).toBe(true);
    expect(isAuthorizedChecker('Branch Head')).toBe(true);
    expect(isAuthorizedChecker('Branch Manager')).toBe(false);
    expect(isAuthorizedChecker('')).toBe(false);
    expect(isAuthorizedChecker(null)).toBe(false);
  });

  it('applies monthly interest only on last day of month for positive SAVINGS balance', () => {
    expect(calculateMonthlySavingsInterest(1000, 3, 'SAVINGS', 31, 31)).toBe(1030);
    expect(calculateMonthlySavingsInterest(1000, 3, 'SAVINGS', 30, 31)).toBe(1000);
    expect(calculateMonthlySavingsInterest(1000, 3, 'CURRENT', 31, 31)).toBe(1000);
    expect(calculateMonthlySavingsInterest(0, 3, 'SAVINGS', 31, 31)).toBe(0);
    expect(calculateMonthlySavingsInterest(1000, 0, 'SAVINGS', 31, 31)).toBe(1000);
  });
});
