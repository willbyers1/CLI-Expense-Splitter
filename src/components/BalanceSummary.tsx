/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion } from 'motion/react';
import { ArrowUpRight, ArrowDownRight, Check, TrendingUp } from 'lucide-react';

interface BalanceSummaryProps {
  participants: string[];
  balances: Record<string, number>;
}

export default function BalanceSummary({ participants, balances }: BalanceSummaryProps) {
  // Find maximum absolute balance to compute proportional percentages for the chart
  const maxAbsBalance = React.useMemo(() => {
    const values = Object.values(balances).map(b => Math.abs(b));
    const max = Math.max(...values, 0);
    return max === 0 ? 1 : max; // Prevent division by zero
  }, [balances]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-6"
      id="balance-summary-root"
    >
      <div>
        <h3 className="text-lg font-semibold text-slate-100 flex items-center gap-2" id="balances-header">
          <TrendingUp className="w-5 h-5 text-indigo-400" />
          Participant Net Standing
        </h3>
        <p className="text-slate-400 text-sm mt-0.5">
          See the net standing of everyone in the group. Green gets back money, red owes money.
        </p>
      </div>

      {/* Grid of Balance Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4" id="balances-cards-grid">
        {participants.map(name => {
          const bal = balances[name] || 0;
          let cardStyle = 'border-slate-850 bg-[#111625]/60 text-slate-400';
          let textStyle = 'text-slate-300';
          let amountStyle = 'text-slate-400';
          let badgeStyle = 'bg-[#0c101b] text-slate-400';
          let label = 'Settled';
          let Icon = Check;

          if (bal > 0.009) {
            cardStyle = 'border-emerald-950/60 bg-emerald-950/20 text-emerald-400 shadow-sm';
            textStyle = 'text-emerald-300';
            amountStyle = 'text-emerald-400';
            badgeStyle = 'bg-emerald-900/40 text-emerald-300';
            label = 'Gets back';
            Icon = ArrowUpRight;
          } else if (bal < -0.009) {
            cardStyle = 'border-rose-950/60 bg-rose-950/20 text-rose-400 shadow-sm';
            textStyle = 'text-rose-300';
            amountStyle = 'text-rose-400';
            badgeStyle = 'bg-rose-900/40 text-rose-300';
            label = 'Owes';
            Icon = ArrowDownRight;
          }

          return (
            <div
              key={name}
              className={`p-5 rounded-2xl border flex flex-col justify-between h-[135px] transition-all duration-300 ${cardStyle}`}
              id={`balance-card-${name}`}
            >
              <div className="flex justify-between items-start">
                <span className={`font-bold text-base truncate ${textStyle}`} title={name}>
                  {name}
                </span>
                <span className={`px-2 py-0.5 text-[10px] font-bold rounded-md uppercase tracking-wider ${badgeStyle}`}>
                  {label}
                </span>
              </div>

              <div className="flex items-end justify-between mt-3">
                <div className="flex flex-col">
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Net Standing</span>
                  <span className={`font-mono text-2xl font-black tracking-tight ${amountStyle}`}>
                    ${Math.abs(bal).toFixed(2)}
                  </span>
                </div>
                <div className={`p-2 rounded-full ${bal > 0.009 ? 'bg-emerald-950/60 text-emerald-400' : bal < -0.009 ? 'bg-rose-950/60 text-rose-400' : 'bg-[#0c101b] text-slate-500'}`}>
                  <Icon className="w-5 h-5 stroke-[2.5]" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Bilateral Balance Chart */}
      <div className="bg-[#111625] p-6 rounded-2xl border border-slate-800 shadow-lg" id="bilateral-chart-card">
        <h4 className="text-sm font-bold text-slate-300 uppercase tracking-wider mb-5">
          Relative Standings Chart
        </h4>

        <div className="space-y-4" id="bilateral-chart-rows">
          {participants.map(name => {
            const bal = balances[name] || 0;
            // Percent magnitude
            const magPercent = (Math.abs(bal) / maxAbsBalance) * 50; // Scale to fit half of the 100% chart

            return (
              <div key={name} className="flex items-center text-sm" id={`chart-row-${name}`}>
                {/* Participant Name */}
                <span className="w-20 md:w-28 font-semibold text-slate-300 truncate pr-3" title={name}>
                  {name}
                </span>

                {/* Bar Area */}
                <div className="flex-1 relative h-6 bg-[#0c101b] border border-slate-850 rounded-lg overflow-hidden flex">
                  {/* Left Half (Debtors / Owes / Red) */}
                  <div className="w-1/2 flex justify-end items-center pr-0.5 border-r border-dashed border-slate-800">
                    {bal < -0.009 && (
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${magPercent}%` }}
                        transition={{ duration: 0.5, ease: 'easeOut' }}
                        className="h-full bg-rose-500/85 rounded-l-md"
                        style={{ maxWidth: '100%' }}
                      />
                    )}
                  </div>

                  {/* Right Half (Creditors / Gets back / Green) */}
                  <div className="w-1/2 flex justify-start items-center pl-0.5">
                    {bal > 0.009 && (
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${magPercent}%` }}
                        transition={{ duration: 0.5, ease: 'easeOut' }}
                        className="h-full bg-emerald-500/85 rounded-r-md"
                        style={{ maxWidth: '100%' }}
                      />
                    )}
                  </div>
                </div>

                {/* Amount Indicator */}
                <span className={`w-20 font-mono font-bold text-right pl-3 text-xs md:text-sm ${bal > 0.009 ? 'text-emerald-400' : bal < -0.009 ? 'text-rose-400' : 'text-slate-500'}`}>
                  {bal > 0.009 ? `+$${bal.toFixed(2)}` : bal < -0.009 ? `-$${Math.abs(bal).toFixed(2)}` : '$0.00'}
                </span>
              </div>
            );
          })}
        </div>

        {/* Legend */}
        <div className="flex justify-between text-[10px] text-slate-500 font-bold uppercase tracking-wider mt-5 border-t border-slate-850 pt-3" id="chart-legend">
          <span>◄ Owes Money (Debtor)</span>
          <span>Settled (0.00)</span>
          <span>Gets Back (Creditor) ►</span>
        </div>
      </div>
    </motion.div>
  );
}
