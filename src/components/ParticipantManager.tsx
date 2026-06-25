/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { UserPlus, X, ArrowRight, Users, AlertCircle } from 'lucide-react';

interface ParticipantManagerProps {
  participants: string[];
  onAddParticipant: (name: string) => void;
  onRemoveParticipant: (name: string) => void;
  onNextStep: () => void;
}

export default function ParticipantManager({
  participants,
  onAddParticipant,
  onRemoveParticipant,
  onNextStep,
}: ParticipantManagerProps) {
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const handleAdd = () => {
    const trimmed = name.trim();
    if (!trimmed) {
      setError('Name cannot be empty.');
      return;
    }

    if (participants.some(p => p.toLowerCase() === trimmed.toLowerCase())) {
      setError('This name already exists in the group.');
      return;
    }

    onAddParticipant(trimmed);
    setName('');
    setError('');
    // Put focus back to the input
    inputRef.current?.focus();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAdd();
    }
  };

  const handleBlur = () => {
    const trimmed = name.trim();
    if (trimmed && participants.some(p => p.toLowerCase() === trimmed.toLowerCase())) {
      setError('This name already exists in the group.');
    } else {
      setError('');
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setName(e.target.value);
    if (error) {
      setError('');
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -15 }}
      transition={{ duration: 0.3 }}
      className="space-y-8"
      id="participant-manager-container"
    >
      <div className="bg-[#111625] p-6 md:p-8 rounded-2xl shadow-lg border border-slate-800" id="participant-card">
        <h2 className="text-xl font-semibold text-slate-100 flex items-center gap-2 mb-2" id="participant-header">
          <Users className="w-5 h-5 text-indigo-400" />
          Who is spliting the expenses?
        </h2>
        <p className="text-slate-400 text-sm mb-6">
          Add at least two people to start tracking and splitting your shared dinners, trips, or bills.
        </p>

        {/* Input area */}
        <div className="flex flex-col sm:flex-row gap-3" id="participant-form-group">
          <div className="relative flex-1">
            <input
              ref={inputRef}
              type="text"
              id="participant-name-input"
              value={name}
              onChange={handleInputChange}
              onKeyDown={handleKeyDown}
              onBlur={handleBlur}
              placeholder="e.g. Alex, Jordan, Taylor"
              className={`w-full px-4 py-3 bg-[#151c2f] border rounded-xl text-slate-100 placeholder-slate-500 focus:outline-hidden focus:ring-2 focus:bg-[#1a233a] transition-all duration-200 ${
                error
                  ? 'border-rose-500 focus:ring-rose-400 focus:border-rose-400'
                  : 'border-slate-800 focus:ring-indigo-500 focus:border-indigo-500'
              }`}
              aria-label="Participant Name"
              aria-invalid={!!error}
            />
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -5 }}
                animate={{ opacity: 1, y: 0 }}
                className="absolute left-0 -bottom-6 flex items-center gap-1 text-rose-400 text-xs mt-1"
                id="participant-error-msg"
              >
                <AlertCircle className="w-3.5 h-3.5" />
                <span>{error}</span>
              </motion.div>
            )}
          </div>
          <button
            type="button"
            id="add-participant-btn"
            onClick={handleAdd}
            className="px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-medium rounded-xl flex items-center justify-center gap-2 transition-all cursor-pointer shadow-md active:scale-98 focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:outline-hidden"
          >
            <UserPlus className="w-4 h-4" />
            Add Participant
          </button>
        </div>

        {/* Participant list */}
        <div className="mt-10" id="participants-list-section">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
            <span className="text-sm font-medium text-slate-400" id="participant-count-badge">
              {participants.length} {participants.length === 1 ? 'participant' : 'participants'} added
            </span>
          </div>

          {participants.length === 0 ? (
            <div className="py-10 text-center border-2 border-dashed border-slate-850 rounded-2xl bg-[#0c101b]" id="empty-participants">
              <p className="text-slate-500 text-sm">No one added yet. Enter names above to get started.</p>
            </div>
          ) : (
            <div className="flex flex-wrap gap-2.5" id="chips-container">
              <AnimatePresence>
                {participants.map(p => (
                  <motion.div
                    key={p}
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.8 }}
                    transition={{ type: 'spring', damping: 20, stiffness: 300 }}
                    className="flex items-center gap-1.5 bg-indigo-950/40 text-indigo-300 font-medium px-4 py-2 rounded-full border border-indigo-900/50 shadow-xs hover:bg-indigo-900/30 transition-colors"
                    id={`participant-chip-${p}`}
                  >
                    <span>{p}</span>
                    <button
                      type="button"
                      id={`remove-participant-${p}`}
                      onClick={() => onRemoveParticipant(p)}
                      className="p-0.5 hover:bg-indigo-900/60 rounded-full text-indigo-400 hover:text-indigo-200 transition-colors cursor-pointer focus:outline-hidden"
                      aria-label={`Remove ${p}`}
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}
        </div>
      </div>

      {/* Next step CTA */}
      <div className="flex justify-end pt-2" id="next-step-footer">
        <button
          type="button"
          id="next-step-btn"
          disabled={participants.length < 2}
          onClick={onNextStep}
          className="w-full sm:w-auto px-8 py-4 font-semibold text-white bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800 disabled:text-slate-600 rounded-xl flex items-center justify-center gap-2 shadow-md transition-all cursor-pointer active:scale-98 disabled:pointer-events-none disabled:shadow-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:outline-hidden"
        >
          Next: Add Expenses
          <ArrowRight className="w-5 h-5" />
        </button>
      </div>
    </motion.div>
  );
}
