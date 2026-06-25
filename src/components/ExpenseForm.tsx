/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Plus, ArrowLeft, ArrowRight, DollarSign, Split, Info, AlertTriangle, Check, CheckSquare, Square } from 'lucide-react';
import { Expense } from '../types';

interface ExpenseFormProps {
  participants: string[];
  onAddExpense: (expense: Expense) => void;
  expensesCount: number;
  expensesTotal: number;
  onPrevStep: () => void;
  onNextStep: () => void;
}

export default function ExpenseForm({
  participants,
  onAddExpense,
  expensesCount,
  expensesTotal,
  onPrevStep,
  onNextStep,
}: ExpenseFormProps) {
  // Form fields
  const [description, setDescription] = useState('');
  const [amountInput, setAmountInput] = useState('');
  const [paidBy, setPaidBy] = useState(participants[0] || '');
  const [splitType, setSplitType] = useState<'equal' | 'custom'>('equal');

  // Equal split tracking
  const [checkedParticipants, setCheckedParticipants] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    for (const p of participants) {
      initial[p] = true;
    }
    return initial;
  });

  // Custom split tracking (as raw strings for typing decimals)
  const [customShares, setCustomShares] = useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {};
    for (const p of participants) {
      initial[p] = '';
    }
    return initial;
  });

  // Validation / errors
  const [formError, setFormError] = useState('');
  const descRef = useRef<HTMLInputElement>(null);

  // Re-sync state if participants changes (e.g. reset or edge cases)
  useEffect(() => {
    if (participants.length > 0) {
      if (!participants.includes(paidBy)) {
        setPaidBy(participants[0]);
      }
      
      setCheckedParticipants(prev => {
        const updated = { ...prev };
        participants.forEach(p => {
          if (updated[p] === undefined) updated[p] = true;
        });
        return updated;
      });

      setCustomShares(prev => {
        const updated = { ...prev };
        participants.forEach(p => {
          if (updated[p] === undefined) updated[p] = '';
        });
        return updated;
      });
    }
  }, [participants]);

  const parsedAmount = parseFloat(amountInput) || 0;

  // Equal split calculation with penny distribution
  const calculatedEqualShares = React.useMemo(() => {
    const activePeople = participants.filter(p => checkedParticipants[p]);
    const numActive = activePeople.length;
    const shares: Record<string, number> = {};
    
    // Initialize everyone to 0
    participants.forEach(p => {
      shares[p] = 0;
    });

    if (numActive === 0 || parsedAmount <= 0) {
      return shares;
    }

    const totalCents = Math.round(parsedAmount * 100);
    const baseCents = Math.floor(totalCents / numActive);
    let remainderCents = totalCents % numActive;

    activePeople.forEach((p, idx) => {
      let cents = baseCents;
      if (remainderCents > 0) {
        cents += 1;
        remainderCents -= 1;
      }
      shares[p] = cents / 100;
    });

    return shares;
  }, [participants, checkedParticipants, parsedAmount]);

  // Custom split values (parsed to float)
  const parsedCustomShares = React.useMemo(() => {
    const shares: Record<string, number> = {};
    participants.forEach(p => {
      shares[p] = parseFloat(customShares[p]) || 0;
    });
    return shares;
  }, [participants, customShares]);

  const customTotalAssigned = React.useMemo(() => {
    return Object.values(parsedCustomShares).reduce((sum: number, val: number) => sum + val, 0);
  }, [parsedCustomShares]);

  const customUnassigned = React.useMemo(() => {
    return Math.round((parsedAmount - customTotalAssigned) * 100) / 100;
  }, [parsedAmount, customTotalAssigned]);

  const isFormValid = React.useMemo(() => {
    if (!description.trim()) return false;
    if (parsedAmount <= 0) return false;

    if (splitType === 'equal') {
      const activePeople = participants.filter(p => checkedParticipants[p]);
      return activePeople.length > 0;
    } else {
      // Must balance perfectly within $0.01
      return Math.abs(customUnassigned) < 0.009;
    }
  }, [description, parsedAmount, splitType, checkedParticipants, customUnassigned, participants]);

  const handleToggleParticipant = (name: string) => {
    setCheckedParticipants(prev => ({
      ...prev,
      [name]: !prev[name],
    }));
  };

  const handleCustomShareChange = (name: string, val: string) => {
    // Only allow valid float decimal formats or empty
    if (val === '' || /^\d*\.?\d*$/.test(val)) {
      setCustomShares(prev => ({
        ...prev,
        [name]: val,
      }));
    }
  };

  const handleQuickFillCustom = () => {
    // Fill custom shares with equal split as a helpful starting point
    const activeCount = participants.length;
    if (activeCount === 0 || parsedAmount <= 0) return;

    const totalCents = Math.round(parsedAmount * 100);
    const baseCents = Math.floor(totalCents / activeCount);
    let remainderCents = totalCents % activeCount;

    const updated: Record<string, string> = {};
    participants.forEach((p) => {
      let cents = baseCents;
      if (remainderCents > 0) {
        cents += 1;
        remainderCents -= 1;
      }
      updated[p] = (cents / 100).toFixed(2);
    });
    setCustomShares(updated);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isFormValid) return;

    let finalShares: Record<string, number> = {};
    let finalSplitAmong: string[] = [];

    if (splitType === 'equal') {
      finalShares = { ...calculatedEqualShares };
      finalSplitAmong = participants.filter(p => checkedParticipants[p]);
    } else {
      finalShares = { ...parsedCustomShares };
      finalSplitAmong = participants.filter(p => (parsedCustomShares[p] || 0) > 0);
    }

    const newExpense: Expense = {
      id: crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).substring(2, 9),
      description: description.trim(),
      amount: parsedAmount,
      paidBy,
      splitType,
      splitAmong: finalSplitAmong,
      shares: finalShares,
    };

    onAddExpense(newExpense);

    // Reset form fields
    setDescription('');
    setAmountInput('');
    setFormError('');
    
    // Reset custom shares
    const clearedShares: Record<string, string> = {};
    participants.forEach(p => {
      clearedShares[p] = '';
    });
    setCustomShares(clearedShares);

    // Refocus description input
    descRef.current?.focus();
  };

  return (
    <div className="space-y-6" id="expense-form-root">
      {/* Live Counter Info Card */}
      <div className="bg-gradient-to-r from-indigo-950 to-indigo-900 border border-indigo-800/40 text-slate-100 p-5 rounded-2xl shadow-sm flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4" id="expense-counter-banner">
        <div>
          <h2 className="text-lg font-semibold flex items-center gap-2">
            <Split className="w-5 h-5 text-indigo-400" />
            Step 2: Add Expenses
          </h2>
          <p className="text-slate-300 text-sm mt-0.5">
            Log who paid for what and customize the split distribution.
          </p>
        </div>
        <div className="bg-indigo-950/70 backdrop-blur-xs px-4 py-2.5 rounded-xl border border-indigo-800/30 font-medium text-sm flex flex-col items-end" id="expense-live-stats">
          <span className="text-indigo-400 text-xs">LOGGED TOTAL</span>
          <span className="font-mono text-base font-bold text-slate-200">
            {expensesCount} {expensesCount === 1 ? 'expense' : 'expenses'} • ${expensesTotal.toFixed(2)}
          </span>
        </div>
      </div>

      <div className="bg-[#111625] p-6 md:p-8 rounded-2xl shadow-lg border border-slate-800" id="expense-form-card">
        <form onSubmit={handleSubmit} className="space-y-6" id="expense-entry-form">
          {/* Grid Layout for basic fields */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-5" id="form-grid-fields">
            {/* Description */}
            <div className="md:col-span-6 flex flex-col gap-1.5" id="desc-form-field">
              <label htmlFor="expense-desc" className="text-sm font-semibold text-slate-300">
                Expense Description
              </label>
              <input
                ref={descRef}
                type="text"
                id="expense-desc"
                required
                placeholder="e.g. Pizza dinner, Taxi to hotel, Groceries"
                value={description}
                onChange={e => setDescription(e.target.value)}
                className="w-full px-4 py-3 bg-[#151c2f] border border-slate-800 rounded-xl text-slate-100 placeholder-slate-500 focus:outline-hidden focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 focus:bg-[#1a233a] transition-all duration-200"
              />
            </div>

            {/* Amount */}
            <div className="md:col-span-3 flex flex-col gap-1.5" id="amount-form-field">
              <label htmlFor="expense-amount" className="text-sm font-semibold text-slate-300">
                Total Amount ($)
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 font-medium">$</span>
                <input
                  type="text"
                  id="expense-amount"
                  required
                  placeholder="0.00"
                  value={amountInput}
                  onChange={e => {
                    const val = e.target.value;
                    if (val === '' || /^\d*\.?\d*$/.test(val)) {
                      setAmountInput(val);
                    }
                  }}
                  className="w-full pl-8 pr-4 py-3 bg-[#151c2f] border border-slate-800 rounded-xl text-slate-100 font-mono placeholder-slate-500 focus:outline-hidden focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 focus:bg-[#1a233a] transition-all duration-200"
                />
              </div>
            </div>

            {/* Paid By */}
            <div className="md:col-span-3 flex flex-col gap-1.5" id="paid-by-form-field">
              <label htmlFor="expense-payer" className="text-sm font-semibold text-slate-300">
                Paid By
              </label>
              <select
                id="expense-payer"
                value={paidBy}
                onChange={e => setPaidBy(e.target.value)}
                className="w-full px-4 py-3 bg-[#151c2f] border border-slate-800 rounded-xl text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 focus:bg-[#1a233a] transition-all duration-200 cursor-pointer"
              >
                {participants.map(p => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Split Type Tabs */}
          <div className="border-t border-slate-850 pt-5" id="split-type-toggle">
            <label className="text-sm font-semibold text-slate-300 block mb-3">How to split this expense?</label>
            <div className="grid grid-cols-2 p-1 bg-[#0c101b] rounded-xl gap-1 max-w-sm" id="split-tabs-group">
              <button
                type="button"
                id="tab-split-equal"
                onClick={() => setSplitType('equal')}
                className={`py-2 px-4 rounded-lg font-medium text-sm flex items-center justify-center gap-2 transition-all cursor-pointer ${
                  splitType === 'equal'
                    ? 'bg-[#1a2138] text-indigo-400 border border-indigo-500/20 shadow-xs'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Check className="w-4 h-4 opacity-70" />
                Split Equally
              </button>
              <button
                type="button"
                id="tab-split-custom"
                onClick={() => setSplitType('custom')}
                className={`py-2 px-4 rounded-lg font-medium text-sm flex items-center justify-center gap-2 transition-all cursor-pointer ${
                  splitType === 'custom'
                    ? 'bg-[#1a2138] text-indigo-400 border border-indigo-500/20 shadow-xs'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Split className="w-4 h-4 opacity-70" />
                Custom Split
              </button>
            </div>
          </div>

          {/* Split Settings Panels */}
          <div className="bg-[#0c101b] p-5 rounded-2xl border border-slate-850" id="split-parameters-panel">
            {splitType === 'equal' ? (
              <div className="space-y-4" id="split-equal-container">
                <div className="flex justify-between items-center pb-2 border-b border-slate-800">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Include in equal split
                  </span>
                  {parsedAmount > 0 && (
                    <span className="text-xs bg-indigo-950/50 border border-indigo-900/60 text-indigo-300 px-2.5 py-1 rounded-md font-semibold">
                      Total split: ${parsedAmount.toFixed(2)}
                    </span>
                  )}
                </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3" id="equal-split-checkboxes">
                  {participants.map(p => {
                    const isChecked = checkedParticipants[p];
                    const share = calculatedEqualShares[p] || 0;
                    return (
                      <button
                        type="button"
                        key={p}
                        id={`equal-split-toggle-${p}`}
                        onClick={() => handleToggleParticipant(p)}
                        className={`flex items-center justify-between p-3 rounded-xl border text-left transition-all cursor-pointer ${
                          isChecked
                            ? 'bg-[#151c2f] border-indigo-900/80 ring-2 ring-indigo-500/20'
                            : 'bg-[#0e121e]/40 border-slate-900 opacity-40'
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          {isChecked ? (
                            <CheckSquare className="w-4.5 h-4.5 text-indigo-400" />
                          ) : (
                            <Square className="w-4.5 h-4.5 text-slate-600" />
                          )}
                          <span className="font-semibold text-slate-200 text-sm">{p}</span>
                        </div>
                        {isChecked && parsedAmount > 0 && (
                          <span className="font-mono text-xs font-bold text-slate-400">
                            ${share.toFixed(2)}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                {parsedAmount > 0 && (
                  <div className="bg-indigo-950/30 border border-indigo-900/40 p-3.5 rounded-xl text-slate-300 text-sm flex items-start gap-2.5" id="equal-split-info-box">
                    <Info className="w-4 h-4 text-indigo-400 mt-0.5 shrink-0" />
                    <div>
                      <p className="font-medium text-slate-200">
                        Equal distribution matches the total amount perfectly.
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Any penny remainder is auto-allocated to balance the transaction.
                      </p>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-4" id="split-custom-container">
                <div className="flex justify-between items-center pb-2 border-b border-slate-800">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Assign shares per person
                  </span>
                  {parsedAmount > 0 && (
                    <button
                      type="button"
                      id="custom-split-quick-fill-btn"
                      onClick={handleQuickFillCustom}
                      className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 flex items-center gap-1 cursor-pointer hover:underline"
                    >
                      Quick split equally
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3" id="custom-split-inputs">
                  {participants.map(p => (
                    <div
                      key={p}
                      className="flex items-center justify-between p-3 bg-[#151c2f] rounded-xl border border-slate-800"
                      id={`custom-share-box-${p}`}
                    >
                      <span className="font-semibold text-slate-200 text-sm">{p}</span>
                      <div className="relative max-w-[120px]">
                        <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-500 font-medium text-xs">$</span>
                        <input
                          type="text"
                          id={`custom-share-input-${p}`}
                          value={customShares[p] || ''}
                          onChange={e => handleCustomShareChange(p, e.target.value)}
                          placeholder="0.00"
                          className="w-full pl-5 pr-2 py-1.5 bg-[#0c101b] border border-slate-800 rounded-lg text-slate-100 font-mono text-sm text-right focus:outline-hidden focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500"
                        />
                      </div>
                    </div>
                  ))}
                </div>

                {/* Custom Split Running Total Checker */}
                {parsedAmount > 0 && (
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 bg-[#151c2f] p-4 rounded-xl border border-slate-800" id="custom-split-totals-row">
                    <div className="text-sm font-medium text-slate-300">
                      Total assigned:{' '}
                      <span className="font-mono font-bold text-slate-100">
                        ${customTotalAssigned.toFixed(2)}
                      </span>{' '}
                      / <span className="font-mono text-slate-400">${parsedAmount.toFixed(2)}</span>
                    </div>

                    <div>
                      {Math.abs(customUnassigned) < 0.009 ? (
                        <div className="flex items-center gap-1.5 text-emerald-400 text-sm font-semibold bg-emerald-950/40 border border-emerald-900/40 px-3 py-1.5 rounded-lg" id="custom-balance-ok">
                          <Check className="w-4 h-4" />
                          <span>Balanced perfectly!</span>
                        </div>
                      ) : (
                        <div className="flex items-center gap-1.5 text-rose-400 text-sm font-semibold bg-rose-950/40 border border-rose-900/40 px-3 py-1.5 rounded-lg animate-pulse" id="custom-balance-warn">
                          <AlertTriangle className="w-4 h-4 shrink-0" />
                          <span>
                            {customUnassigned > 0
                              ? `⚠ $${customUnassigned.toFixed(2)} unassigned`
                              : `⚠ Over-assigned by $${Math.abs(customUnassigned).toFixed(2)}`}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="flex justify-end pt-2" id="add-expense-btn-group">
            <button
              type="submit"
              id="add-expense-submit-btn"
              disabled={!isFormValid}
              className="w-full sm:w-auto px-6 py-3.5 bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800 disabled:text-slate-600 text-white font-semibold rounded-xl flex items-center justify-center gap-2 shadow-md transition-all cursor-pointer active:scale-98 disabled:pointer-events-none"
            >
              <Plus className="w-4 h-4" />
              Add Expense
            </button>
          </div>
        </form>
      </div>

      {/* Navigation Footer */}
      <div className="flex flex-col sm:flex-row justify-between items-center gap-3 pt-4 border-t border-slate-850" id="step-two-nav-footer">
        <button
          type="button"
          id="prev-step-btn"
          onClick={onPrevStep}
          className="w-full sm:w-auto px-6 py-3 border border-slate-850 bg-[#151c2f] hover:bg-[#1a233a] text-slate-300 font-semibold rounded-xl flex items-center justify-center gap-2 transition-all cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Participants
        </button>
        <button
          type="button"
          id="next-step-btn-results"
          disabled={expensesCount === 0}
          onClick={onNextStep}
          className="w-full sm:w-auto px-8 py-3.5 font-bold text-white bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800 disabled:text-slate-600 rounded-xl flex items-center justify-center gap-2 shadow-md transition-all cursor-pointer active:scale-98 disabled:pointer-events-none focus:ring-2 focus:ring-indigo-500"
        >
          Calculate & View Results
          <ArrowRight className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}
