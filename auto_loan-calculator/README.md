# loan-calculator

A loan amortization calculator page for React projects built with Vite.

## Add it to a project

1. In the project's folder, run `npm install` with the path to this folder:

       npm install ../loan-calculator

2. In `vite.config.js`, add this line next to `plugins`:

       resolve: { dedupe: ['react', 'react-dom'] },

3. Use it:

       import LoanCalculator from 'loan-calculator'

       <LoanCalculator />

The project links to this folder, so edits here show up in every project that uses it.

## Files

- `LoanCalculator.jsx`: the page
- `LoanCalculator.css`: all of its styles, including colors and fonts
- `loan.js`: the loan math. No react needed.


## About
Interest builds up daily (per diem), the way most car loans work:
- interest = balance x (APR / 365) x days since the last payment


A payment is one of three kinds:
- regular payment covers the interest first, and the rest lowers the balance
- principal goes entirely to the balance; the interest waits for the next regular payment
- payoff is the final calculation of the remaining expense (balance + interest)
