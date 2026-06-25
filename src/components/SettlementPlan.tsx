/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Check, Copy, ArrowRight, ShieldCheck, Sparkles, Smile } from 'lucide-react';
import { Transaction } from '../types';

interface SettlementPlanProps {
  transactions: Transaction[];
  naiveCount: number;
}

// Consistently hashes a name to one of 8 gorgeous pastel styles
function getAvatarStyle(name: string): string {
  const styles = [
    'bg-indigo-950/60 text-indigo-300 border-indigo-900/60',
    'bg-emerald-950/60 text-emerald-300 border-emerald-900/60',
    'bg-amber-950/60 text-amber-300 border-amber-900/60',
    'bg-rose-950/60 text-rose-300 border-rose-900/60',
    'bg-teal-950/60 text-teal-300 border-teal-900/60',
    'bg-sky-950/60 text-sky-300 border-sky-900/60',
    'bg-fuchsia-950/60 text-fuchsia-300 border-fuchsia-900/60',
    'bg-violet-950/60 text-violet-300 border-violet-900/60',
  ];
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  const index = Math.abs(hash) % styles.length;
  return styles[index];
}

export default function SettlementPlan({ transactions, naiveCount }: SettlementPlanProps) {
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);

  const handleCopy = (tx: Transaction, idx: number) => {
    const text = `${tx.payer} pays ${tx.receiver} $${tx.amount.toFixed(2)}`;
    
    // Robust iframe-safe copy implementation
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text)
        .then(() => {
          setCopiedIdx(idx);
          setTimeout(() => setCopiedIdx(null), 2000);
        })
        .catch(err => {
          console.warn('Clipboard write failed, using fallback copy', err);
          fallbackCopy(text, idx);
        });
    } else {
      fallbackCopy(text, idx);
    }
  };

  const fallbackCopy = (text: string, idx: number) => {
    try {
      const textArea = document.createElement('textarea');
      textArea.value = text;
      // Make it invisible
      textArea.style.position = 'fixed';
      textArea.style.opacity = '0';
      document.body.appendChild(textArea);
      textArea.focus();
      textArea.select();
      const successful = document.execCommand('copy');
      document.body.removeChild(textArea);
      if (successful) {
        setCopiedIdx(idx);
        setTimeout(() => setCopiedIdx(null), 2000);
      }
    } catch (e) {
      console.error('Fallback copy failed', e);
    }
  };

  const transactionsCount = transactions.length;
  const savedTransactionsCount = Math.max(0, naiveCount - transactionsCount);

  return (
    <div className="bg-[#111625] p-6 md:p-8 rounded-2xl border border-slate-800 shadow-lg space-y-6" id="settlement-plan-root">
      <div>
        <h3 className="text-lg font-semibold text-slate-100 flex items-center gap-2" id="settlement-plan-header">
          <ShieldCheck className="w-5 h-5 text-indigo-400" />
          ✅ Minimal Settlement Plan
        </h3>
        <p className="text-slate-400 text-sm mt-0.5">
          {transactionsCount === 0
            ? 'Everyone is fully square! No debts exist.'
            : `${transactionsCount} ${transactionsCount === 1 ? 'transaction' : 'transactions'} needed to settle all debts with zero waste.`}
        </p>
      </div>

      {transactionsCount === 0 ? (
        <div className="py-12 border border-dashed border-emerald-950/40 rounded-2xl bg-emerald-950/10 text-center space-y-3" id="all-settled-celebration">
          <div className="w-12 h-12 bg-emerald-950/40 text-emerald-400 rounded-full flex items-center justify-center mx-auto" id="happy-avatar border border-emerald-900/30">
            <Smile className="w-6 h-6" />
          </div>
          <div>
            <h4 className="font-semibold text-emerald-300 text-sm">Perfect Balance!</h4>
            <p className="text-slate-400 text-xs mt-0.5 max-w-xs mx-auto">
              No one owes anyone anything. Relax and enjoy the peace of mind!
            </p>
          </div>
        </div>
      ) : (
        <div className="space-y-3" id="settlement-transactions-list">
          <AnimatePresence initial={false}>
            {transactions.map((tx, idx) => {
              const payerStyle = getAvatarStyle(tx.payer);
              const receiverStyle = getAvatarStyle(tx.receiver);
              const isCopied = copiedIdx === idx;

              return (
                <motion.div
                  key={`${tx.payer}-${tx.receiver}-${tx.amount}-${idx}`}
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.2 }}
                  className="group flex flex-col sm:flex-row items-center justify-between p-4 bg-[#0c101b] border border-slate-850 rounded-2xl hover:border-indigo-900/50 hover:bg-indigo-950/10 transition-all duration-200 gap-4"
                  id={`transaction-card-${idx}`}
                >
                  {/* Avatars and Flow mapping */}
                  <div className="flex items-center gap-4 w-full sm:w-auto" id={`tx-flow-visuals-${idx}`}>
                    {/* Payer Avatar */}
                    <div className="flex items-center gap-2">
                      <div className={`w-10 h-10 rounded-full border flex items-center justify-center font-bold text-sm uppercase ${payerStyle}`}>
                        {tx.payer.substring(0, 2)}
                      </div>
                      <div className="flex flex-col">
                        <span className="text-[10px] font-bold text-rose-400 uppercase tracking-wider">Debtor</span>
                        <span className="font-bold text-slate-200 text-sm truncate max-w-[100px]" title={tx.payer}>
                          {tx.payer}
                        </span>
                      </div>
                    </div>

                    {/* Flow arrow */}
                    <div className="p-1.5 bg-[#151c2f] rounded-full text-slate-400" id={`arrow-wrapper-${idx}`}>
                      <ArrowRight className="w-4 h-4" />
                    </div>

                    {/* Receiver Avatar */}
                    <div className="flex items-center gap-2">
                      <div className={`w-10 h-10 rounded-full border flex items-center justify-center font-bold text-sm uppercase ${receiverStyle}`}>
                        {tx.receiver.substring(0, 2)}
                      </div>
                      <div className="flex flex-col">
                        <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider">Creditor</span>
                        <span className="font-bold text-slate-200 text-sm truncate max-w-[100px]" title={tx.receiver}>
                          {tx.receiver}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Transaction core info and copy trigger */}
                  <div className="flex items-center justify-between sm:justify-end gap-4 w-full sm:w-auto border-t sm:border-t-0 border-slate-850 pt-3 sm:pt-0">
                    <div className="flex flex-col items-start sm:items-end">
                      <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Transaction Value</span>
                      <span className="font-mono text-base font-black text-slate-100">
                        ${tx.amount.toFixed(2)}
                      </span>
                    </div>

                    <button
                      type="button"
                      id={`copy-tx-btn-${idx}`}
                      onClick={() => handleCopy(tx, idx)}
                      className={`px-4 py-2 text-xs font-semibold rounded-xl flex items-center gap-1.5 transition-all cursor-pointer border ${
                        isCopied
                          ? 'bg-emerald-950/40 border-emerald-900/40 text-emerald-400'
                          : 'bg-[#151c2f] border-slate-800 hover:border-indigo-900/80 text-slate-300 hover:text-indigo-400 hover:bg-[#1c263f] shadow-2xs'
                      }`}
                      aria-label="Copy transaction description"
                    >
                      {isCopied ? (
                        <>
                          <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                          Copied!
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          Copy Plan
                        </>
                      )}
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}

      {/* Optimization Savings Tally Card */}
      {transactionsCount > 0 && savedTransactionsCount > 0 && (
        <div className="bg-indigo-950/30 border border-indigo-900/40 p-4 rounded-2xl flex items-center gap-3.5" id="minimization-stats-banner">
          <div className="p-2.5 bg-[#151c2f] text-indigo-400 rounded-xl" id="sparkle-icon-container">
            <Sparkles className="w-5 h-5 fill-indigo-500/20" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-indigo-300 flex items-center gap-1.5" id="savings-title">
              🎯 Saved {savedTransactionsCount} {savedTransactionsCount === 1 ? 'transaction' : 'transactions'}!
            </h4>
            <p className="text-slate-400 text-xs mt-0.5">
              SplitEase consolidated debts from a naive {naiveCount} total payments down to just {transactionsCount} optimized transfers.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
