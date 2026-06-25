/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Expense } from '../types';

/**
 * Calculates the net balance for each participant.
 * - Payer gets credited the full amount paid.
 * - Each person in the split gets debited their specific share amount.
 * All operations are rounded to 2 decimal places to handle floating-point issues safely.
 */
export function calculateBalances(participants: string[], expenses: Expense[]): Record<string, number> {
  const balances: Record<string, number> = {};
  
  // Initialize all participants to 0 balance
  for (const name of participants) {
    balances[name] = 0;
  }

  // Apply each expense
  for (const exp of expenses) {
    // Credit the payer
    if (balances[exp.paidBy] !== undefined) {
      balances[exp.paidBy] += exp.amount;
    }
    
    // Debit each person who split it
    for (const person of exp.splitAmong) {
      const share = exp.shares[person] || 0;
      if (balances[person] !== undefined) {
        balances[person] -= share;
      }
    }
  }

  // Round everyone's final balance to 2 decimal places and clear -0
  for (const name of participants) {
    balances[name] = Math.round((balances[name] + Number.EPSILON) * 100) / 100;
    if (Object.is(balances[name], -0)) {
      balances[name] = 0;
    }
  }

  return balances;
}
