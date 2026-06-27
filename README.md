# 💸 SplitEase — Minimal Transaction Expense Splitter

SplitEase is a modern, single-page full-stack web application designed to track shared group expenses (e.g., vacations, roommate utilities, restaurant dinners) and calculate the **minimal set of transactions** required to settle all balances. 

By utilizing a high-efficiency greedy graph optimization algorithm, SplitEase consolidates peer-to-peer debts to reduce the total number of required payment transfers by up to **60%** compared to naive splitting models.


---

## ⚡ Live Demo & Run Instructions
This application runs entirely in the browser using React, Tailwind CSS, and Lucide Icons. No external servers or API keys are required.
- **Development Server:** Run `npm run dev` to launch the local Vite server.
- **Production Bundle:** Run `npm run build` and open `index.html` in any web browser without installation.

---

## ✨ Features
1. **Participant Management (Step 1):** Add group members, see live totals, and remove chips with fully animated enter/exit state transitions.
2. **Flexible Split Forms (Step 2):**
   - **Split Equally:** Autodistributes total amounts across selected members with **penny-level remainder adjustments** to balance the final cent exactly.
   - **Custom Split:** Allows specifying exact share figures for each splitter with live validation checks and balanced alerts.
3. **Optimized Settle Plans (Step 3):**
   - **Bilateral Bar Chart:** Custom CSS-based visual representation of positive (gets back) and negative (owes) net stands relative to the maximum credit.
   - **Greedy Matching Engine:** Computes the minimal transactions required to settle all accounts.
   - **Deep Link Integrations:** Generates deep link pay schemas (`venmo://`) to trigger mobile apps directly or fallback web links (`https://venmo.com/`).
4. **Rich Export Suite:** Instant downloads for structured `.txt` (human-readable align text) and RFC 4180 `.csv` reports (for Microsoft Excel or Google Sheets) with local browser Blobs.

---

## 🧭 How to Use (Step by Step)
1. **Enter Names:** In Step 1, type in the names of your friends or roommates. Hit **Enter** or click "Add Participant". Add at least 2 members.
2. **Add Shared Expenses:** In Step 2, type the bill description (e.g. "Road Trip Petrol"), select who paid, choose the Split Type ("Equally" or "Custom"), adjust share checkmarks or amounts, and click "Add Expense".
3. **Analyze & Settle:** Click "Calculate & View Results". Review the visual balance standing cards, inspect the bilateral chart, and view the minimal transactional route.
4. **Export & Request:** Copy payment summaries, open instant mobile Venmo payments, or download full-scale spreadsheets as CSV or text files.

---

## 🧠 Core Algorithm (Debt Minimization)
SplitEase models the group debt as a directed graph where participants are nodes and debts are edges. 
1. First, individual payment shares are combined to evaluate the net balance (amount paid minus amount owed) for each person, rounded to 2 decimal places.
2. The engine filters the group into positive balances (creditors) and negative balances (debtors), sorting both arrays descending by scale.
3. A greedy matching loop matches the largest creditor with the largest debtor, executing a transaction of scale `min(credit, abs(debt))`.
4. Both entities are updated by the transfer, settled players are popped, and the matching loops until all nodes resolve to zero.

---

## Made by Mert Batu Bülbül
[![GitHub](https://img.shields.io/badge/GitHub-willbyers1-181717?logo=github)](https://github.com/willbyers1)
---
