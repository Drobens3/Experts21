---
name: financial-modeling
description: "Build and maintain the coffee shop's P&L, break-even, cash-flow and scenario/sensitivity models. Use for any revenue, profit, break-even, payback or 'can we afford X' question."
---

# Financial Modeling

**Baseline:** `docs/05-operating-costs.md`. Base case: 200 transactions/day × $8 ticket × 30.4 days/month = $48,640/mo. COGS 30%, card fees 2.8%, labor about $16.6k, other fixed costs $13.9k, so EBITDA is about $2.1k/mo.

## Formulas
- Revenue/mo = transactions/day × ticket × 30.4
- Contribution margin (CM) = 1 − COGS% − card%  (base 0.672)
- Break-even revenue = (fixed costs + labor floor [+ debt service]) / CM
- Break-even transactions/day = break-even revenue / 30.4 / ticket
- Loan payment = P·r / (1 − (1+r)^−n), with r = monthly rate and n = months
- Occupancy ratio = all-in rent / revenue. Target 10% or less; 12% is the maximum.
- Debt service coverage ratio (DSCR) = EBITDA / debt service. Lenders want 1.25 or more.

## Rules
1. Always show the assumption table. Label sourced numbers versus (estimate).
2. Give conservative, base and strong scenarios.
3. Run a sensitivity table for the 4 main drivers: transactions/day, ticket, rent $/sf, wage $/hr.
4. Ramp-up: month 1 at about 50–60% of steady state, reaching steady state by months 6–12 (estimate).
5. Monthly cash flow for 24 months, including startup spend and loan draws.
6. Always state whether the owner draws a salary. A hired GM costs about $5–6k/mo.
7. Check the arithmetic twice. Round the outputs, not the inputs.

## Output
Assumptions, P&L table, break-even, sensitivities, cash runway, and a verdict in one sentence.
