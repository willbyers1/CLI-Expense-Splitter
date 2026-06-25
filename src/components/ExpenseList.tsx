/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Trash2, ShoppingBag, CreditCard, Users, ArrowRight } from 'lucide-react';
import { Expense } from '../types';

interface ExpenseListProps {
  expenses: Expense[];
  onRemoveExpense: (id: string) => void;
}

export default function ExpenseList({ expenses, onRemoveExpense }: ExpenseListProps) {
  const totalExpensesAmount = React.useMemo(() => {
    return expenses.reduce((sum, exp) => sum + exp.amount, 0);
  }, [expenses]);

  if (expenses.length === 0) {
    return (
      <div className="bg-[#111625] rounded-2xl p-8 md:p-12 text-center border border-slate-800 shadow-lg" id="expense-list-empty">
        <div className="mx-auto w-16 h-16 bg-[#151c2f] text-slate-500 rounded-full flex items-center justify-center mb-4" id="empty-icon-container">
          <ShoppingBag className="w-8 h-8" />
        </div>
        <h3 className="text-lg font-semibold text-slate-100 mb-1">No expenses yet</h3>
        <p className="text-slate-400 text-sm max-w-sm mx-auto">
          Add your first expense above (like dinner, transportation, or grocery costs) to start splitting them!
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4" id="expense-list-container">
      <div className="flex items-center justify-between px-1">
        <h3 className="font-semibold text-slate-100 text-lg">Expense Summary ({expenses.length})</h3>
        <span className="text-sm font-bold text-indigo-400 bg-indigo-950/50 border border-indigo-900/60 px-3 py-1 rounded-full font-mono">
          Total: ${totalExpensesAmount.toFixed(2)}
        </span>
      </div>

      {/* Desktop view (Table layout) */}
      <div className="hidden md:block bg-[#111625] rounded-2xl border border-slate-800 shadow-md overflow-hidden" id="desktop-expenses-table-wrapper">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse" id="desktop-expenses-table">
            <thead>
              <tr className="bg-[#0c101b] border-b border-slate-800 text-slate-400 font-bold text-xs uppercase tracking-wider">
                <th className="py-4 px-5 w-12 text-center">#</th>
                <th className="py-4 px-4">Description</th>
                <th className="py-4 px-4 w-32 text-right">Amount</th>
                <th className="py-4 px-4 w-36">Paid By</th>
                <th className="py-4 px-4">Split Among</th>
                <th className="py-4 px-4 w-24 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-850 text-sm text-slate-300 font-medium">
              <AnimatePresence initial={false}>
                {expenses.map((exp, idx) => (
                  <motion.tr
                    key={exp.id}
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.2 }}
                    className="hover:bg-[#151c2f]/40 transition-colors"
                    id={`expense-row-${exp.id}`}
                  >
                    <td className="py-4 px-5 text-center font-mono text-xs text-slate-500">
                      {idx + 1}
                    </td>
                    <td className="py-4 px-4 text-slate-100 font-semibold max-w-[200px] truncate">
                      {exp.description}
                    </td>
                    <td className="py-4 px-4 text-right font-mono font-bold text-slate-100">
                      ${exp.amount.toFixed(2)}
                    </td>
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-1.5">
                        <div className="w-5 h-5 bg-indigo-950/80 text-indigo-300 text-[10px] rounded-full flex items-center justify-center font-bold font-sans uppercase border border-indigo-900/50">
                          {exp.paidBy.substring(0, 2)}
                        </div>
                        <span className="truncate max-w-[110px] text-slate-200">{exp.paidBy}</span>
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <div className="flex flex-wrap gap-1 max-w-[250px]">
                        {exp.splitAmong.map(p => (
                          <span
                            key={p}
                            className="text-[10px] bg-[#0c101b] text-slate-400 font-bold px-2 py-0.5 rounded-full border border-slate-800"
                          >
                            {p}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="py-4 px-4 text-center">
                      <button
                        type="button"
                        id={`delete-expense-desktop-${exp.id}`}
                        onClick={() => onRemoveExpense(exp.id)}
                        className="p-1.5 text-slate-500 hover:text-rose-400 hover:bg-rose-950/30 rounded-lg transition-all cursor-pointer focus:outline-hidden"
                        aria-label={`Delete ${exp.description}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </motion.tr>
                ))}
              </AnimatePresence>
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile view (Card layouts) */}
      <div className="md:hidden space-y-3" id="mobile-expenses-cards-wrapper">
        <AnimatePresence initial={false}>
          {expenses.map((exp, idx) => (
            <motion.div
              key={exp.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.2 }}
              className="bg-[#111625] p-4 rounded-xl border border-slate-800 shadow-md space-y-3"
              id={`expense-card-${exp.id}`}
            >
              <div className="flex justify-between items-start gap-2">
                <div>
                  <span className="text-[10px] font-mono font-bold bg-[#0c101b] text-slate-400 px-2 py-0.5 rounded-md">
                    Expense #{idx + 1}
                  </span>
                  <h4 className="text-slate-100 font-bold mt-1.5">{exp.description}</h4>
                </div>
                <button
                  type="button"
                  id={`delete-expense-mobile-${exp.id}`}
                  onClick={() => onRemoveExpense(exp.id)}
                  className="p-1.5 text-slate-500 hover:text-rose-400 hover:bg-rose-950/30 rounded-lg transition-all cursor-pointer"
                  aria-label={`Delete ${exp.description}`}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              <div className="flex justify-between items-center bg-[#0c101b] px-3 py-2.5 rounded-lg border border-slate-800">
                <div className="flex items-center gap-1.5 text-xs text-slate-400 font-semibold">
                  <CreditCard className="w-3.5 h-3.5 text-slate-500" />
                  Paid by: <span className="text-slate-200">{exp.paidBy}</span>
                </div>
                <span className="font-mono font-bold text-slate-100 text-base">
                  ${exp.amount.toFixed(2)}
                </span>
              </div>

              <div className="space-y-1.5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1">
                  <Users className="w-3 h-3" />
                  Split Among
                </span>
                <div className="flex flex-wrap gap-1">
                  {exp.splitAmong.map(p => (
                    <span
                      key={p}
                      className="text-[10px] bg-[#151c2f] text-slate-300 font-bold px-2 py-0.5 rounded-md border border-slate-800"
                    >
                      {p} {exp.shares[p] ? `($${exp.shares[p].toFixed(2)})` : ''}
                    </span>
                  ))}
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
