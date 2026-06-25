/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { CreditCard, ChevronDown, ChevronUp, ExternalLink, Copy, Check, Info } from 'lucide-react';
import { Transaction } from '../types';

interface VenmoLinksProps {
  transactions: Transaction[];
}

export default function VenmoLinks({ transactions }: VenmoLinksProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [copiedLinkIdx, setCopiedLinkIdx] = useState<number | null>(null);

  const getApproxUsername = (name: string): string => {
    // Strip non-alphanumeric, lowercase, and approximate a standard Venmo handle
    return name.replace(/[^a-zA-Z0-9]/g, '').toLowerCase();
  };

  const generateVenmoDeepLink = (tx: Transaction): string => {
    const handle = getApproxUsername(tx.receiver);
    const amount = tx.amount.toFixed(2);
    const note = encodeURIComponent('SplitEase Expense Split');
    return `venmo://paycharge?txn=pay&recipients=${handle}&amount=${amount}&note=${note}`;
  };

  const generateVenmoWebLink = (tx: Transaction): string => {
    const handle = getApproxUsername(tx.receiver);
    const amount = tx.amount.toFixed(2);
    const note = encodeURIComponent('SplitEase Expense Split');
    return `https://venmo.com/${handle}?txn=pay&amount=${amount}&note=${note}`;
  };

  const handleCopyLink = (tx: Transaction, idx: number) => {
    const webUrl = generateVenmoWebLink(tx);
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(webUrl)
        .then(() => {
          setCopiedLinkIdx(idx);
          setTimeout(() => setCopiedLinkIdx(null), 2000);
        })
        .catch(err => {
          console.warn('Clipboard write failed, using fallback copy', err);
          fallbackCopy(webUrl, idx);
        });
    } else {
      fallbackCopy(webUrl, idx);
    }
  };

  const fallbackCopy = (text: string, idx: number) => {
    try {
      const textArea = document.createElement('textarea');
      textArea.value = text;
      textArea.style.position = 'fixed';
      textArea.style.opacity = '0';
      document.body.appendChild(textArea);
      textArea.focus();
      textArea.select();
      const successful = document.execCommand('copy');
      document.body.removeChild(textArea);
      if (successful) {
        setCopiedLinkIdx(idx);
        setTimeout(() => setCopiedLinkIdx(null), 2000);
      }
    } catch (e) {
      console.error('Fallback copy failed', e);
    }
  };

  if (transactions.length === 0) return null;

  return (
    <div className="bg-[#111625] rounded-2xl border border-slate-800 shadow-lg overflow-hidden" id="venmo-links-root">
      {/* Header section acting as expand toggle */}
      <button
        type="button"
        id="venmo-links-toggle-header"
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full px-6 py-5 flex items-center justify-between text-left hover:bg-[#151c2f]/40 transition-colors cursor-pointer focus:outline-hidden"
      >
        <div className="flex items-center gap-3">
          <div className="p-2 bg-sky-950/50 text-sky-400 rounded-xl border border-sky-900/30" id="venmo-logo-box">
            <CreditCard className="w-5 h-5" />
          </div>
          <div>
            <h4 className="font-semibold text-slate-100 text-sm md:text-base">💳 Generate Venmo Links</h4>
            <p className="text-slate-400 text-xs mt-0.5">
              Instantly request or pay partners via standard Venmo integrations.
            </p>
          </div>
        </div>
        <div className="text-slate-500 p-1 hover:bg-[#151c2f] rounded-md">
          {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
        </div>
      </button>

      {/* Expandable Panel */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: 'easeInOut' }}
            className="border-t border-slate-800 bg-[#0c101b]/50"
            id="venmo-links-drawer"
          >
            <div className="p-6 space-y-4">
              <div className="bg-sky-950/20 border border-sky-900/40 p-3.5 rounded-xl text-slate-400 text-xs flex items-start gap-2.5" id="venmo-username-notice">
                <Info className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium text-sky-300">Username Approximations</p>
                  <p className="text-sky-400/80 mt-0.5">
                    Venmo handles are automatically approximated from participant names (e.g. "Jordan Smith" becomes "@jordansmith"). You can edit or verify handles upon reaching Venmo.
                  </p>
                </div>
              </div>

              <div className="space-y-3" id="venmo-transactions-list">
                {transactions.map((tx, idx) => {
                  const isCopied = copiedLinkIdx === idx;
                  const deepLink = generateVenmoDeepLink(tx);
                  const approxHandle = `@${getApproxUsername(tx.receiver)}`;

                  return (
                    <div
                      key={`venmo-${tx.payer}-${tx.receiver}-${idx}`}
                      className="p-4 bg-[#0c101b] border border-slate-850 rounded-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4 hover:border-sky-900/50 transition-colors"
                      id={`venmo-row-${idx}`}
                    >
                      <div className="flex flex-col">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="font-bold text-slate-200 text-sm">{tx.payer}</span>
                          <span className="text-slate-500 text-xs">pays</span>
                          <span className="font-bold text-slate-200 text-sm">{tx.receiver}</span>
                        </div>
                        <span className="text-xs text-slate-500 mt-1 font-mono font-medium">
                          Expected Username: <span className="text-indigo-400 font-bold">{approxHandle}</span>
                        </span>
                      </div>

                      <div className="flex items-center gap-2.5 w-full md:w-auto self-stretch md:self-auto justify-between md:justify-end border-t md:border-t-0 border-slate-850 pt-3 md:pt-0">
                        <div className="flex flex-col items-start md:items-end">
                          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">PAYABLE</span>
                          <span className="font-mono text-base font-black text-slate-100">${tx.amount.toFixed(2)}</span>
                        </div>

                        <div className="flex items-center gap-2">
                          {/* Copy URL fallback */}
                          <button
                            type="button"
                            id={`venmo-copy-btn-${idx}`}
                            onClick={() => handleCopyLink(tx, idx)}
                            className={`p-2 rounded-xl border transition-all cursor-pointer ${
                              isCopied
                                ? 'bg-emerald-950/40 border-emerald-900/40 text-emerald-400'
                                : 'bg-[#151c2f] border-slate-800 hover:border-sky-900/80 text-slate-300 hover:text-sky-400 hover:bg-[#1c263f]'
                            }`}
                            title="Copy Venmo Web URL"
                            aria-label="Copy Venmo Link"
                          >
                            {isCopied ? <Check className="w-4 h-4 stroke-[2.5]" /> : <Copy className="w-4 h-4" />}
                          </button>

                          {/* App Launch Button */}
                          <a
                            href={deepLink}
                            id={`venmo-open-link-${idx}`}
                            className="px-4 py-2 bg-sky-600 hover:bg-sky-500 text-white font-semibold text-xs rounded-xl flex items-center gap-1.5 shadow-2xs active:scale-98 transition-all"
                            title="Launches Venmo App directly on mobile devices"
                          >
                            <span>Open Venmo</span>
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
