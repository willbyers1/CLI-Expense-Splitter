/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Expense {
  id: string;
  description: string;
  amount: number;
  paidBy: string;
  splitType: 'equal' | 'custom';
  splitAmong: string[]; // Names of participants included in this split
  shares: Record<string, number>; // Map of participant name -> their calculated or custom share
}

export interface Transaction {
  payer: string;
  receiver: string;
  amount: number;
}

export interface State {
  step: number;
  participants: string[];
  expenses: Expense[];
  balances: Record<string, number>;
  transactions: Transaction[];
  naiveCount: number;
}

export type Action =
  | { type: 'ADD_PARTICIPANT'; payload: string }
  | { type: 'REMOVE_PARTICIPANT'; payload: string }
  | { type: 'ADD_EXPENSE'; payload: Expense }
  | { type: 'REMOVE_EXPENSE'; payload: string }
  | { type: 'CALCULATE' }
  | { type: 'RESET' }
  | { type: 'GO_TO_STEP'; payload: number };
