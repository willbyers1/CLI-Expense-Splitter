/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Download, FileText, BarChart3, Share2 } from 'lucide-react';
import { Expense, Transaction } from '../types';
import { exportToTxt, exportToCsv } from '../logic/exporter';

interface ExportPanelProps {
  participants: string[];
  expenses: Expense[];
  balances: Record<string, number>;
  transactions: Transaction[];
}

export default function ExportPanel({
  participants,
  expenses,
  balances,
  transactions,
}: ExportPanelProps) {
  const handleExportTxt = () => {
    exportToTxt(participants, expenses, balances, transactions);
  };

  const handleExportCsv = () => {
    exportToCsv(expenses, transactions);
  };

  return (
    <div className="bg-[#111625] p-6 rounded-2xl border border-slate-800 shadow-lg space-y-5" id="export-panel-root">
      <div>
        <h4 className="font-semibold text-slate-100 flex items-center gap-2 text-sm md:text-base" id="export-panel-header">
          <Share2 className="w-5 h-5 text-indigo-400" />
          Share & Export Options
        </h4>
        <p className="text-slate-400 text-xs mt-0.5">
          Download report files to keep records in sheets or share with friends on chats.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4.5" id="export-buttons-group">
        {/* Export TXT */}
        <button
          type="button"
          id="export-txt-btn"
          onClick={handleExportTxt}
          className="flex items-center gap-3.5 p-4 bg-[#0c101b] border border-slate-800 rounded-xl hover:border-indigo-900/50 hover:bg-indigo-950/20 hover:text-indigo-400 transition-all text-left cursor-pointer group"
        >
          <div className="p-2.5 bg-[#151c2f] text-slate-400 rounded-xl group-hover:bg-indigo-950/80 group-hover:text-indigo-300 transition-colors">
            <FileText className="w-5 h-5" />
          </div>
          <div>
            <span className="font-bold text-slate-200 text-sm block group-hover:text-indigo-300">📄 Export as .txt</span>
            <span className="text-[11px] text-slate-500 font-medium">Download formatted report</span>
          </div>
        </button>

        {/* Export CSV */}
        <button
          type="button"
          id="export-csv-btn"
          onClick={handleExportCsv}
          className="flex items-center gap-3.5 p-4 bg-[#0c101b] border border-slate-800 rounded-xl hover:border-emerald-900/50 hover:bg-emerald-950/20 hover:text-emerald-400 transition-all text-left cursor-pointer group"
        >
          <div className="p-2.5 bg-[#151c2f] text-slate-400 rounded-xl group-hover:bg-emerald-950/80 group-hover:text-emerald-300 transition-colors">
            <BarChart3 className="w-5 h-5" />
          </div>
          <div>
            <span className="font-bold text-slate-200 text-sm block group-hover:text-emerald-300">📊 Export as .csv</span>
            <span className="text-[11px] text-slate-500 font-medium">Compatible with Excel/Sheets</span>
          </div>
        </button>
      </div>
    </div>
  );
}
