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
- `loan.js`: the loan math
