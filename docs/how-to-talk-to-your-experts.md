# How to Talk to Your Experts

There are three ways to use the expert team, depending on the question:

| You want… | Use… |
|---|---|
| One combined answer that draws on several experts | **The orchestrator**, which picks and coordinates the experts |
| A quick answer from one specialist | **A single expert agent**, by name |
| The orchestrator for a whole working session | **`claude --agent orchestrator`** |
| A chat window in the browser | **The web app** in `web/` (see [web/README.md](../web/README.md)) |

The team list is in [CLAUDE.md](../CLAUDE.md), and the research the experts use is in [docs/README.md](README.md).

---

## 1. Ask the whole team (through the orchestrator)

**Option A: start the session as the orchestrator.** Every question you type goes to the orchestrator, which brings in the experts it needs.

```bash
claude --agent orchestrator
```

Then just ask your question, for example:

> Should we open in Coral Gables or the MiMo/Biscayne Corridor?

**Option B: from a normal session, name the orchestrator.**

> Use the orchestrator agent to answer: what are the five decisions we need to make in the next 60 days, in order?

Or type `@`, select `orchestrator`, and write your question.

**Tips for good team answers**
- Say what decision the answer supports ("so we can sign an LOI", "for the investor deck").
- Give your constraints: budget, size, neighborhoods, timeline, owner role.
- Say how long you want it ("one page", "a table", "a decision memo").
- If you want a particular expert involved, say so ("make sure the lease attorney weighs in").

---

## 2. Example prompts that bring in several experts

Paste any of these into an orchestrator session, or start them with "Use the orchestrator agent to…".

### Example 1: Where to open

> We have about $450k total and want a 1,000–1,400 sf café. Compare Coral Gables, the MiMo/Biscayne Corridor and Downtown Miami as locations. For each, estimate occupancy cost as a percent of sales, nearby specialty competitors, customer mix, and the daily transactions we'd need to break even. Recommend one area and give us the site criteria to hand a broker.

**Likely experts:** `site-real-estate-advisor`, `market-research-analyst`, `competitive-intelligence-analyst`, `customer-brand-strategist`, `financial-analyst`. Possibly `risk-insurance-advisor` to check flood risk.

### Example 2: Is this lease a good deal?

> A landlord in Coral Gables offered 1,250 sf at $58/sf NNN with an estimated $18/sf in NNN charges, 3% annual increases, a 10-year term, $40/sf TI allowance, 3 months free rent, and a full personal guarantee. Is this a good deal for us? What should we push back on, what would the P&L look like at this rent, and what permits or zoning checks must happen before we sign?

**Likely experts:** `business-lease-attorney`, `site-real-estate-advisor`, `financial-analyst`, `permitting-compliance-specialist`, `risk-insurance-advisor`.

### Example 3: Menu, prices and coffee cost

> Design our opening drink and food menu: a specialty Cuban-style bar (cafecito, cortadito, colada, café con leche), espresso classics, and 3 iced signature drinks. Price every item so blended COGS stays at 30% or below, keep the Cuban-style drinks competitive with local ventanitas, and tell us how prices should change if our roaster raises coffee prices 20%. Recommend two local roasters to talk to and the contract terms to ask for.

**Likely experts:** `beverage-program-director`, `food-program-advisor`, `coffee-sourcing-specialist`, `financial-analyst`, `competitive-intelligence-analyst`, `customer-brand-strategist`.

### Example 4: Launch plan from lease signing to day 90

> Assume we sign a lease on March 1. Build the full plan from lease to day 90 after opening: permit and build-out timeline, hiring and training schedule, tech setup, pre-launch marketing and grand opening, and the KPIs and warning thresholds we'll track. Show the critical path and the 5 biggest risks to the opening date.

**Likely experts:** `engagement-lead`, `permitting-compliance-specialist`, `architect-buildout-manager`, `equipment-workflow-specialist`, `hr-labor-advisor`, `technology-ordering-specialist`, `marketing-social-strategist`, `pr-community-events-manager`, `kpi-analyst`, `risk-insurance-advisor`.

**What you get back:** a bottom line, a recommendation with the reasons, a table of key numbers, where the experts disagreed and how it was resolved, risks, next steps, the experts consulted, and sources.

---

## 3. Ask one specific expert

Name the agent in your request. It runs alone with its own skills and returns a focused answer.

> Use the financial-analyst agent to rerun break-even at $60/sf all-in rent and an $8.50 average ticket.

> Use the permitting-compliance-specialist agent to list every permit we need for a café in the City of Miami, in order, with agencies and fees.

> Use the hr-labor-advisor agent to draft pay bands and a tip policy for a 12-person team.

> Use the coffee-sourcing-specialist agent to tell us where arabica prices stand this month and what that means for our coffee cost per drink.

You can also type `@` and pick the agent from the list, or start a whole session as one expert:

```bash
claude --agent financial-analyst
```

**When to go direct vs. through the orchestrator:** go direct when the question clearly belongs to one area and you want speed. Use the orchestrator when the answer depends on more than one area: money plus legal, site plus customers, menu plus costs.

---

## 4. Change the team itself

> Use the agent-architect agent to add a sustainability and packaging expert, with a skill on compostable cups and Miami-Dade recycling rules.

> Use the agent-architect agent to improve the menu-pricing-cogs skill so it includes delivery-app pricing tables.

The architect updates the agent and skill files, the roster, the routing directory and `CLAUDE.md`, then runs this check:

```bash
python3 scripts/validate_team.py
```
