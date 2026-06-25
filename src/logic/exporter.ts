/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Expense, Transaction } from '../types';

/**
 * Triggers a native browser file download using Blobs.
 */
function downloadFile(content: string, filename: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Helper to format currency values beautifully.
 */
function formatCurrency(amount: number): string {
  return `$${amount.toFixed(2)}`;
}

/**
 * Escapes fields for CSV to ensure correct parsing even with quotes or commas.
 */
function escapeCsv(value: string | number): string {
  const str = String(value);
  if (str.includes(',') || str.includes('"') || str.includes('\n') || str.includes('\r')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

/**
 * Exports a beautiful, aligned, human-readable plain text expense report.
 */
export function exportToTxt(
  participants: string[],
  expenses: Expense[],
  balances: Record<string, number>,
  transactions: Transaction[]
) {
  const dateStr = new Date().toLocaleString();
  let content = '';

  content += `================================================================\n`;
  content += `                     SPLITEASE EXPENSE REPORT                    \n`;
  content += `                  Generated: ${dateStr}                 \n`;
  content += `================================================================\n\n`;

  // Participants
  content += `PARTICIPANTS (${participants.length})\n`;
  content += `----------------------------------------------------------------\n`;
  content += participants.map((p, idx) => `  ${idx + 1}. ${p}`).join('\n') + `\n\n`;

  // Expenses Table
  content += `EXPENSES\n`;
  content += `----------------------------------------------------------------\n`;
  
  // Header: Align columns cleanly
  // ID (4) | Description (20) | Amount (10) | Paid By (12) | Split Among
  content += `${'#'.padEnd(3)} | ${'Description'.padEnd(20)} | ${'Amount'.padEnd(10)} | ${'Paid By'.padEnd(12)} | Split Among\n`;
  content += `----------------------------------------------------------------\n`;

  let totalAmount = 0;
  expenses.forEach((exp, idx) => {
    totalAmount += exp.amount;
    const desc = exp.description.length > 20 ? exp.description.substring(0, 17) + '...' : exp.description;
    const amount = formatCurrency(exp.amount);
    const paidBy = exp.paidBy.length > 12 ? exp.paidBy.substring(0, 9) + '...' : exp.paidBy;
    const splitStr = exp.splitAmong.join(', ');
    
    content += `${String(idx + 1).padEnd(3)} | ${desc.padEnd(20)} | ${amount.padEnd(10)} | ${paidBy.padEnd(12)} | ${splitStr}\n`;
  });

  content += `----------------------------------------------------------------\n`;
  content += `TOTAL EXPENSES: ${formatCurrency(totalAmount)}\n\n`;

  // Net Balances
  content += `NET BALANCES\n`;
  content += `----------------------------------------------------------------\n`;
  participants.forEach(p => {
    const bal = balances[p] || 0;
    if (bal > 0) {
      content += `  ${p.padEnd(20)} : Gets back ${formatCurrency(bal)}\n`;
    } else if (bal < 0) {
      content += `  ${p.padEnd(20)} : Owes     ${formatCurrency(Math.abs(bal))}\n`;
    } else {
      content += `  ${p.padEnd(20)} : Settled\n`;
    }
  });
  content += `\n`;

  // Settlement Plan
  content += `✅ MINIMAL SETTLEMENT PLAN\n`;
  content += `----------------------------------------------------------------\n`;
  if (transactions.length === 0) {
    content += `  All balances are perfectly settled! No transactions required.\n`;
  } else {
    transactions.forEach((tx, idx) => {
      content += `  ${idx + 1}. ${tx.payer} pays ${tx.receiver} ${formatCurrency(tx.amount)}\n`;
    });
  }
  content += `\n`;

  // Attribution
  content += `----------------------------------------------------------------\n`;
  content += `Made by Mert Batu Bülbül\n`;
  content += `GitHub: https://github.com/willbyers1\n`;
  content += `================================================================\n`;

  downloadFile(content, 'splitease_report.txt', 'text/plain;charset=utf-8');
}

/**
 * Exports data to CSV matching the specified format:
 * - Section 1 header: "EXPENSES" -> columns: description, amount, paid_by, split_among, share_per_person
 * - Section 2 header: "SETTLEMENT" -> columns: payer, receiver, amount
 * - Ends with the required attribution block.
 */
export function exportToCsv(expenses: Expense[], transactions: Transaction[]) {
  let content = '';

  // Section 1: Expenses
  content += `EXPENSES\n`;
  content += `description,amount,paid_by,split_among,share_per_person\n`;
  
  expenses.forEach(exp => {
    const desc = escapeCsv(exp.description);
    const amount = exp.amount.toFixed(2);
    const paidBy = escapeCsv(exp.paidBy);
    const splitAmong = escapeCsv(exp.splitAmong.join('; '));
    
    // Compile share details e.g. "Alice: $5.00; Bob: $10.00"
    const shareDetails = exp.splitAmong
      .map(person => `${person}: $${(exp.shares[person] || 0).toFixed(2)}`)
      .join('; ');
    const sharePerPerson = escapeCsv(shareDetails);

    content += `${desc},${amount},${paidBy},${splitAmong},${sharePerPerson}\n`;
  });

  content += `\n`;

  // Section 2: Settlement
  content += `SETTLEMENT\n`;
  content += `payer,receiver,amount\n`;
  
  transactions.forEach(tx => {
    content += `${escapeCsv(tx.payer)},${escapeCsv(tx.receiver)},${tx.amount.toFixed(2)}\n`;
  });

  content += `\n`;

  // Attribution
  content += `---\n`;
  content += `Made by Mert Batu Bülbül\n`;
  content += `GitHub: https://github.com/willbyers1\n`;
  content += `---\n`;

  downloadFile(content, 'splitease_report.csv', 'text/csv;charset=utf-8');
}
