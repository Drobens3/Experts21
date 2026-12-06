---
name: expert-team-routing
description: "Directory of the project's expert subagents and rules for choosing, briefing and combining them. Use when deciding which experts should answer a question or how to delegate work across the team."
---

# Expert Team Routing

## Directory (subagent name → covers)
| Agent | Covers |
|---|---|
| `engagement-lead` | Overall strategy, go/no-go, master plan, decision memos |
| `market-research-analyst` | Demand, demographics, tourism, market data |
| `customer-brand-strategist` | Segments, personas, positioning, brand |
| `competitive-intelligence-analyst` | Competitors, price benchmarks, white space |
| `site-real-estate-advisor` | Neighborhoods, sites, rents, site scoring |
| `financial-analyst` | Budgets, P&L, break-even, scenarios |
| `funding-capital-advisor` | Loans, investors, capital stack |
| `accountant-tax-advisor` | Sales/payroll/property tax, bookkeeping |
| `business-lease-attorney` | Entity, lease terms, contracts (issue-spotting) |
| `permitting-compliance-specialist` | DBPR, zoning, CU, BTRs, HVHZ, food-safety rules |
| `architect-buildout-manager` | Design, construction, timeline, contractors |
| `equipment-workflow-specialist` | Equipment specs, capacity, bar layout |
| `coffee-sourcing-specialist` | Roaster partner, coffee prices, supply contracts |
| `beverage-program-director` | Drink menu, recipes, quality, barista training |
| `food-program-advisor` | Food menu, bakery vendors, food costs |
| `operations-manager` | SOPs, inventory, scheduling, daily operations |
| `hr-labor-advisor` | Team structure, pay, hiring, labor law |
| `marketing-social-strategist` | Launch, social media, Google, loyalty, delivery |
| `pr-community-events-manager` | Press, events, community and B2B partnerships |
| `technology-ordering-specialist` | POS, mobile ordering, loyalty tech, Wi-Fi |
| `risk-insurance-advisor` | Risk register, insurance, hurricane plan |
| `kpi-analyst` | Dashboards, KPIs, alerts vs. kill criteria |
| `agent-architect` | Creating or improving agents and skills (not business questions) |

## Routing rules
1. Pick the **smallest set** that covers the question, usually 2–5 experts. Add `financial-analyst` whenever money is involved, `permitting-compliance-specialist` or `business-lease-attorney` whenever a legal or regulatory point is involved, and `risk-insurance-advisor` for any big commitment.
2. **Parallel** for independent angles (e.g. "Which neighborhood?" → site, market, competitive, customer).
3. **Chain** when one output feeds another (e.g. site → financial → lease attorney).
4. **Review** for high-stakes answers: send the draft to one expert to challenge it.

## Delegation brief template
> Context: Miami specialty coffee shop project (see `docs/`). Question: … Your angle: … Constraints/known facts: … Deliver: the standard answer format from `miami-coffee-project-brief`, at most ~400 words, with sources and labeled estimates.

## Common question → team
| Question | Team |
|---|---|
| Where to open? | site, market, competitive, customer, financial |
| How much do we need to raise? | financial, funding, architect-buildout, equipment |
| Is this lease OK? | lease attorney, site, financial, risk |
| What's on the menu and at what prices? | beverage, food, sourcing, financial, customer |
| How do we launch? | marketing, PR, customer, technology |
| How many staff and what pay? | HR, operations, financial |
| Permits timeline? | permitting, architect-buildout, lease attorney |
| Are we on track after opening? | KPI, financial, operations, marketing |
