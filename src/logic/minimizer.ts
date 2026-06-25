/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Transaction, Expense } from '../types';

interface MemberBalance {
  name: string;
  amount: number;
}

/**
 * Implements a greedy algorithm to minimize the number of transactions
 * required to settle all balances.
 * 
 * - Creditors (balance > 0) are matched with Debtors (balance < 0).
 * - Sorts both groups so that largest creditors and largest debtors match first.
 * - Settle the maximum possible amount in each step, adjusting balances until everyone is settled.
 */
export function minimizeTransactions(balances: Record<string, number>): Transaction[] {
  const creditors: MemberBalance[] = [];
  const debtors: MemberBalance[] = [];

  // Separate participants into creditors and debtors
  for (const [name, balance] of Object.entries(balances)) {
    if (balance > 0.009) {
      creditors.push({ name, amount: balance });
    } else if (balance < -0.009) {
      debtors.push({ name, amount: Math.abs(balance) });
    }
  }

  // Sort both arrays descending by their remaining amounts
  creditors.sort((a, b) => b.amount - a.amount);
  debtors.sort((a, b) => b.amount - a.amount);

  const transactions: Transaction[] = [];
  let i = 0; // creditor index
  let j = 0; // debtor index

  while (i < creditors.length && j < debtors.length) {
    const creditor = creditors[i];
    const debtor = debtors[j];

    // If creditor is already settled
    if (creditor.amount < 0.009) {
      i++;
      continue;
    }
    // If debtor is already settled
    if (debtor.amount < 0.009) {
      j++;
      continue;
    }

    // Determine the split amount
    const amount = Math.min(creditor.amount, debtor.amount);
    const roundedAmount = Math.round((amount + Number.EPSILON) * 100) / 100;

    if (roundedAmount >= 0.01) {
      transactions.push({
        payer: debtor.name,
        receiver: creditor.name,
        amount: roundedAmount,
      });
    }

    creditor.amount -= roundedAmount;
    debtor.amount -= roundedAmount;

    // Round to avoid floating point drift
    creditor.amount = Math.round((creditor.amount + Number.EPSILON) * 100) / 100;
    debtor.amount = Math.round((debtor.amount + Number.EPSILON) * 100) / 100;

    if (creditor.amount < 0.009) {
      i++;
    }
    if (debtor.amount < 0.009) {
      j++;
    }
  }

  return transactions;
}

/**
 * Calculates the number of naive transactions (i.e. if every expense was settled individually).
 * For each expense, each person in splitAmong (except the payer) makes a direct transaction.
 */
export function calculateNaiveCount(expenses: Expense[]): number {
  let count = 0;
  for (const exp of expenses) {
    for (const person of exp.splitAmong) {
      if (person !== exp.paidBy) {
        const share = exp.shares[person] || 0;
        if (share >= 0.01) {
          count++;
        }
      }
    }
  }
  return count;
}
