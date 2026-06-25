/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useReducer, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { State, Action, Expense } from './types';
import { calculateBalances } from './logic/calculator';
import { minimizeTransactions, calculateNaiveCount } from './logic/minimizer';

// Import our modular components
import ParticipantManager from './components/ParticipantManager';
import ExpenseForm from './components/ExpenseForm';
import ExpenseList from './components/ExpenseList';
import BalanceSummary from './components/BalanceSummary';
import SettlementPlan from './components/SettlementPlan';
import ExportPanel from './components/ExportPanel';
import VenmoLinks from './components/VenmoLinks';

// Icons
import { 
  Users, 
  Receipt, 
  BadgeCheck, 
  RefreshCw, 
  HelpCircle, 
  AlertTriangle, 
  Clock, 
  GitMerge,
  Info
} from 'lucide-react';

const initialState: State = {
  step: 1,
  participants: [],
  expenses: [],
  balances: {},
  transactions: [],
  naiveCount: 0,
};

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'ADD_PARTICIPANT':
      return {
        ...state,
        participants: [...state.participants, action.payload],
      };
    case 'REMOVE_PARTICIPANT':
      return {
        ...state,
        participants: state.participants.filter(p => p !== action.payload),
      };
    case 'ADD_EXPENSE':
      return {
        ...state,
        expenses: [...state.expenses, action.payload],
      };
    case 'REMOVE_EXPENSE':
      return {
        ...state,
        expenses: state.expenses.filter(e => e.id !== action.payload),
      };
    case 'CALCULATE': {
      const balances = calculateBalances(state.participants, state.expenses);
      const transactions = minimizeTransactions(balances);
      const naiveCount = calculateNaiveCount(state.expenses);
      return {
        ...state,
        balances,
        transactions,
        naiveCount,
        step: 3,
      };
    }
    case 'RESET':
      return {
        ...initialState,
      };
    case 'GO_TO_STEP':
      return {
        ...state,
        step: action.payload,
      };
    default:
      return state;
  }
}

export default function App() {
  const [state, dispatch] = useReducer(reducer, initialState);
  const [isResetModalOpen, setIsResetModalOpen] = useState(false);
  const [isCalculating, setIsCalculating] = useState(false);
  const [calculationPhrase, setCalculationPhrase] = useState('');

  const handleAddParticipant = (name: string) => {
    dispatch({ type: 'ADD_PARTICIPANT', payload: name });
  };

  const handleRemoveParticipant = (name: string) => {
    dispatch({ type: 'REMOVE_PARTICIPANT', payload: name });
  };

  const handleAddExpense = (expense: Expense) => {
    dispatch({ type: 'ADD_EXPENSE', payload: expense });
  };

  const handleRemoveExpense = (id: string) => {
    dispatch({ type: 'REMOVE_EXPENSE', payload: id });
  };

  const triggerCalculation = () => {
    setIsCalculating(true);
    
    // Rotate through fun technical phrases during calculating state
    const phrases = [
      'Assembling participant balance vectors...',
      'Minimizing settlement edges in payment graph...',
      'Distributing pennies across equal split nodes...',
      'Matching maximum creditors with debtors...',
    ];
    let phraseIdx = 0;
    setCalculationPhrase(phrases[phraseIdx]);
    
    const interval = setInterval(() => {
      phraseIdx = (phraseIdx + 1) % phrases.length;
      setCalculationPhrase(phrases[phraseIdx]);
    }, 250);

    setTimeout(() => {
      clearInterval(interval);
      dispatch({ type: 'CALCULATE' });
      setIsCalculating(false);
    }, 850);
  };

  const totalLoggedAmount = state.expenses.reduce((sum, exp) => sum + exp.amount, 0);

  return (
    <div className="min-h-screen bg-[#090d16] text-slate-100 flex flex-col justify-between" id="app-viewport">
      
      {/* Sticky Header */}
      <header className="sticky top-0 z-40 bg-[#111625]/90 backdrop-blur-md text-white shadow-lg border-b border-slate-800" id="app-sticky-header">
        <div className="max-w-[900px] mx-auto px-4 py-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
          <div>
            <h1 className="text-2xl font-black tracking-tight flex items-center gap-2 text-indigo-400" id="app-brand-title">
              <span>💸</span> SplitEase
            </h1>
            <p className="text-slate-400 text-xs font-semibold mt-0.5 tracking-wide">
              Smart expense splitting with minimal transactions
            </p>
          </div>
          {state.step > 1 && (
            <div className="bg-[#1a2138] px-3 py-1.5 rounded-lg border border-indigo-500/20 text-xs font-mono font-bold flex items-center gap-2 shadow-sm text-slate-300">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              {state.participants.length} Splitters Active
            </div>
          )}
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-[900px] w-full mx-auto px-4 py-8 md:py-12" id="main-content-area">
        
        {/* Step Indicator (Stepper) */}
        {state.step <= 3 && !isCalculating && (
          <div className="mb-10" id="stepper-section">
            <div className="flex items-center justify-between max-w-lg mx-auto relative px-2" id="stepper-track-wrapper">
              
              {/* Connector line background */}
              <div className="absolute top-[18px] left-8 right-8 h-1.5 bg-slate-800 rounded-full -z-10" id="stepper-line-bg">
                <div 
                  className="h-full bg-indigo-500 transition-all duration-300 rounded-full shadow-[0_0_8px_rgba(99,102,241,0.5)]" 
                  style={{ width: `${state.step === 1 ? 0 : state.step === 2 ? 50 : 100}%` }}
                  id="stepper-line-progress"
                />
              </div>

              {/* Step 1 */}
              <button
                type="button"
                id="stepper-btn-1"
                disabled={isCalculating}
                onClick={() => state.participants.length >= 2 && dispatch({ type: 'GO_TO_STEP', payload: 1 })}
                className="flex flex-col items-center gap-2 group cursor-pointer focus:outline-hidden disabled:pointer-events-none"
              >
                <div className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-sm border-2 transition-all ${
                  state.step > 1 
                    ? 'bg-emerald-500 border-emerald-500 text-white' 
                    : state.step === 1 
                      ? 'bg-indigo-600 border-indigo-500 text-white ring-4 ring-indigo-500/20' 
                      : 'bg-[#111625] border-slate-800 text-slate-500'
                }`}>
                  {state.step > 1 ? <BadgeCheck className="w-5 h-5 stroke-[2.5]" /> : '1'}
                </div>
                <span className={`text-xs font-bold transition-colors ${state.step === 1 ? 'text-indigo-400' : 'text-slate-500 group-hover:text-slate-300'}`}>
                  Participants
                </span>
              </button>

              {/* Step 2 */}
              <button
                type="button"
                id="stepper-btn-2"
                disabled={state.participants.length < 2 || isCalculating}
                onClick={() => dispatch({ type: 'GO_TO_STEP', payload: 2 })}
                className="flex flex-col items-center gap-2 group cursor-pointer focus:outline-hidden disabled:pointer-events-none"
              >
                <div className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-sm border-2 transition-all ${
                  state.step > 2 
                    ? 'bg-emerald-500 border-emerald-500 text-white' 
                    : state.step === 2 
                      ? 'bg-indigo-600 border-indigo-500 text-white ring-4 ring-indigo-500/20' 
                      : 'bg-[#111625] border-slate-800 text-slate-500'
                }`}>
                  {state.step > 2 ? <BadgeCheck className="w-5 h-5 stroke-[2.5]" /> : '2'}
                </div>
                <span className={`text-xs font-bold transition-colors ${state.step === 2 ? 'text-indigo-400' : 'text-slate-500 group-hover:text-slate-300'}`}>
                  Expenses
                </span>
              </button>

              {/* Step 3 */}
              <button
                type="button"
                id="stepper-btn-3"
                disabled={state.expenses.length === 0 || isCalculating}
                onClick={triggerCalculation}
                className="flex flex-col items-center gap-2 group cursor-pointer focus:outline-hidden disabled:pointer-events-none"
              >
                <div className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-sm border-2 transition-all ${
                  state.step === 3 
                    ? 'bg-indigo-600 border-indigo-500 text-white ring-4 ring-indigo-500/20' 
                    : 'bg-[#111625] border-slate-800 text-slate-500'
                }`}>
                  3
                </div>
                <span className={`text-xs font-bold transition-colors ${state.step === 3 ? 'text-indigo-400' : 'text-slate-500 group-hover:text-slate-300'}`}>
                  Settle Plan
                </span>
              </button>
            </div>
          </div>
        )}

        {/* Core Screen Transitions */}
        <div id="core-screen-transitions-container">
          <AnimatePresence mode="wait">
            
            {/* CALCULATING LOADER UX */}
            {isCalculating && (
              <motion.div
                key="calculating"
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.97 }}
                transition={{ duration: 0.2 }}
                className="bg-[#111625] p-10 md:p-14 rounded-2xl border border-slate-800 shadow-xl text-center max-w-md mx-auto space-y-6"
                id="calculating-loader-view"
              >
                <div className="relative w-16 h-16 mx-auto flex items-center justify-center" id="spinner-box">
                  <div className="absolute inset-0 border-4 border-slate-800 rounded-full"></div>
                  <div className="absolute inset-0 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
                  <Clock className="w-6 h-6 text-indigo-400 animate-pulse" />
                </div>
                <div className="space-y-2">
                  <h3 className="text-lg font-bold text-slate-100">Calculating Minimized Debts</h3>
                  <p className="text-slate-400 font-medium font-mono text-[11px] h-6 flex items-center justify-center leading-relaxed">
                    {calculationPhrase}
                  </p>
                </div>
              </motion.div>
            )}

            {/* STEP 1: PARTICIPANTS */}
            {!isCalculating && state.step === 1 && (
              <motion.div key="step1">
                <ParticipantManager
                  participants={state.participants}
                  onAddParticipant={handleAddParticipant}
                  onRemoveParticipant={handleRemoveParticipant}
                  onNextStep={() => dispatch({ type: 'GO_TO_STEP', payload: 2 })}
                />
              </motion.div>
            )}

            {/* STEP 2: EXPENSES */}
            {!isCalculating && state.step === 2 && (
              <motion.div key="step2" className="grid grid-cols-1 gap-10">
                <ExpenseForm
                  participants={state.participants}
                  onAddExpense={handleAddExpense}
                  expensesCount={state.expenses.length}
                  expensesTotal={totalLoggedAmount}
                  onPrevStep={() => dispatch({ type: 'GO_TO_STEP', payload: 1 })}
                  onNextStep={triggerCalculation}
                />
                
                <ExpenseList
                  expenses={state.expenses}
                  onRemoveExpense={handleRemoveExpense}
                />
              </motion.div>
            )}

            {/* STEP 3: RESULTS & SETTLEMENT */}
            {!isCalculating && state.step === 3 && (
              <motion.div key="step3" className="space-y-10" id="step3-results-view">
                
                {/* Results Header Navigation Row */}
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 bg-[#111625] p-4 rounded-2xl border border-slate-800 shadow-md" id="results-nav-strip">
                  <button
                    type="button"
                    id="results-back-to-expenses"
                    onClick={() => dispatch({ type: 'GO_TO_STEP', payload: 2 })}
                    className="w-full sm:w-auto px-5 py-2.5 border border-slate-800 bg-[#151c2f] hover:bg-[#1d2742] text-slate-300 font-semibold rounded-xl text-sm transition-all cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    ← Edit Expenses
                  </button>

                  <button
                    type="button"
                    id="results-reset-all-btn"
                    onClick={() => setIsResetModalOpen(true)}
                    className="w-full sm:w-auto px-5 py-2.5 bg-rose-950/40 border border-rose-900/50 hover:bg-rose-900/45 text-rose-400 font-bold rounded-xl text-sm transition-all cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <RefreshCw className="w-4 h-4" />
                    Reset & Start Over
                  </button>
                </div>

                {/* Main Results grid */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8" id="results-grid">
                  <div className="lg:col-span-12 space-y-8" id="balance-summaries-column">
                    <BalanceSummary
                      participants={state.participants}
                      balances={state.balances}
                    />
                  </div>
                  
                  <div className="lg:col-span-12 space-y-8" id="transactions-column">
                    <SettlementPlan
                      transactions={state.transactions}
                      naiveCount={state.naiveCount}
                    />

                    <VenmoLinks
                      transactions={state.transactions}
                    />

                    <ExportPanel
                      participants={state.participants}
                      expenses={state.expenses}
                      balances={state.balances}
                      transactions={state.transactions}
                    />
                  </div>
                </div>

              </motion.div>
            )}

          </AnimatePresence>
        </div>
      </main>

      {/* Confirmation Modal overlay (Absolute center layer) */}
      <AnimatePresence>
        {isResetModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4" id="modal-portal">
            {/* Backdrop overlay */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsResetModalOpen(false)}
              className="absolute inset-0 bg-black/75 backdrop-blur-sm"
              id="modal-backdrop"
            />
            {/* Pop Card */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              transition={{ type: 'spring', damping: 20, stiffness: 350 }}
              className="bg-[#111625] rounded-3xl p-6 md:p-8 shadow-2xl max-w-sm w-full relative z-10 border border-slate-800 text-center space-y-5"
              id="confirmation-modal-card"
            >
              <div className="w-12 h-12 bg-rose-950/40 border border-rose-900/40 text-rose-400 rounded-full flex items-center justify-center mx-auto" id="modal-warn-icon">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <div className="space-y-1.5">
                <h4 className="font-bold text-slate-100 text-base md:text-lg">Reset all split records?</h4>
                <p className="text-slate-400 text-xs md:text-sm leading-relaxed">
                  Are you sure you want to clear all participants and logged expenses? This action is irreversible.
                </p>
              </div>
              <div className="grid grid-cols-2 gap-3" id="modal-btn-row">
                <button
                  type="button"
                  id="cancel-reset-btn"
                  onClick={() => setIsResetModalOpen(false)}
                  className="w-full py-3 border border-slate-800 bg-[#151c2f] hover:bg-[#1d2742] text-slate-300 font-semibold rounded-xl text-sm transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  id="confirm-reset-btn"
                  onClick={() => {
                    setIsResetModalOpen(false);
                    dispatch({ type: 'RESET' });
                  }}
                  className="w-full py-3 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-xl text-sm shadow-md transition-colors cursor-pointer"
                >
                  Reset All
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Persistent subtle footer */}
      <footer className="bg-[#070a10] border-t border-slate-900 py-6 md:py-8 mt-10 text-center" id="app-footer">
        <div className="flex flex-col items-center gap-2">
          <span className="text-xs text-slate-500 font-semibold tracking-wide">
            Made by Mert Batu Bülbül
          </span>
          <a
            href="https://github.com/willbyers1"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-slate-200 transition-colors font-medium cursor-pointer"
            id="github-profile-link"
          >
            <span className="w-4 h-4 text-slate-400 hover:text-slate-200" id="github-logo-holder">
              <svg viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"/>
              </svg>
            </span>
            <span>willbyers1</span>
          </a>
        </div>
      </footer>

    </div>
  );
}
