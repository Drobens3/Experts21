# Experts21: Miami Specialty Coffee Shop Advisory Team

This repository holds an **expert advisory team of Claude Code subagents** that helps a consultant plan and open an independent **specialty coffee shop in Miami, Florida**. It also holds the research the team works from.

## Layout

| Path | What it is |
|---|---|
| `docs/` | Research (as of Dec 2026): market, customers, competitors, costs, permits, staffing, marketing, risks. Start with `docs/README.md`. |
| `docs/expert-roster.md` | The roles, one-line job descriptions, and the skills matrix the team was built from |
| `.claude/agents/` | 24 project subagents: 22 domain experts + `orchestrator` + `agent-architect` |
| `.claude/skills/<name>/SKILL.md` | 33 project skills, preloaded into agents through each agent's `skills:` list |
| `knowledge/<agent-name>/` | Each agent's private knowledge folder (quotes, drafts, notes). The agent reads it before every answer; its README says what belongs there. |
| `docs/agent-brains.md` | Each agent's model (opus / sonnet / haiku), the reason for it, and its persona (name, voice, working style) |
| `web/` | React web app for chatting with the team (sidebar of agents, "Ask the whole team" through the orchestrator). Claude is called from a Netlify Function; deploy steps in `web/README.md` |
| `netlify.toml` | Netlify build settings for `web/` |
| `scripts/validate_team.py` | Checks agents and skills: frontmatter, skill wiring, names, team size, routing directory |

## How to use the team

- **Ask anything and let the orchestrator assemble the experts.** Run the session as the orchestrator:

  ```bash
  claude --agent orchestrator
  ```

  Or, in a normal session, say "Use the orchestrator agent to …", or type `@` and pick `orchestrator`. It chooses the experts, runs them in parallel or in sequence, reconciles their answers and returns one combined answer.
- **Ask one expert directly** when the question is clearly in one area, for example: "Use the financial-analyst agent to rerun break-even at $60/sf rent."
- **Change the team** with the meta agent: "Use the agent-architect agent to add a sustainability expert" or "improve the menu-pricing-cogs skill."
- **In a browser:** deploy `web/` to Netlify (see `web/README.md`) and chat with any expert or the whole team. The web app reads the agents, skills and knowledge folders at build time, so redeploy after changing them.
- Skills can also be invoked directly with `/skill-name` (for example `/financial-modeling`), or Claude loads them automatically when relevant.

## The team

| Agent | Role |
|---|---|
| `orchestrator` | Takes any question, picks and runs the experts, returns one combined answer |
| `agent-architect` | Meta agent: creates and improves agents and skills, keeps roster, routing and this file in sync |
| `engagement-lead` | Strategy, go/no-go, master plan, decision memos |
| `market-research-analyst` | Demand, demographics, tourism, market sizing |
| `customer-brand-strategist` | Segments, personas, positioning, bilingual brand |
| `competitive-intelligence-analyst` | Competitors, price benchmarks, white space |
| `site-real-estate-advisor` | Neighborhoods, site scoring, rents |
| `financial-analyst` | Budget, P&L, break-even, scenarios |
| `funding-capital-advisor` | SBA loans, investors, capital stack |
| `accountant-tax-advisor` | Books, sales/payroll/property tax, BTRs |
| `business-lease-attorney` | Entity, lease, contracts (issue-spotting) |
| `permitting-compliance-specialist` | DBPR, zoning, Certificate of Use, BTRs, HVHZ, food safety |
| `architect-buildout-manager` | Design, construction, schedule, inspections |
| `equipment-workflow-specialist` | Equipment specs, capacity, bar layout |
| `coffee-sourcing-specialist` | Roaster partner, coffee prices, supply contracts |
| `beverage-program-director` | Drink menu, recipes, quality, barista training |
| `food-program-advisor` | Food menu, bakery vendors, food cost |
| `operations-manager` | SOPs, inventory, scheduling, daily operations |
| `hr-labor-advisor` | Team, pay, tips, hiring, labor law |
| `marketing-social-strategist` | Launch, social, Google, loyalty, delivery |
| `pr-community-events-manager` | Press, events, community and B2B partnerships |
| `technology-ordering-specialist` | POS, mobile ordering, loyalty tech, Wi-Fi |
| `risk-insurance-advisor` | Risk register, insurance, hurricane plan |
| `kpi-analyst` | KPIs, dashboards, alerts against kill criteria |

## How the pieces fit

- **Knowledge folders.** Drop project-specific documents into `knowledge/<agent-name>/`, for example a roaster quote into `knowledge/coffee-sourcing-specialist/` or a lease draft into `knowledge/business-lease-attorney/`. The agent reads its whole folder before answering. Newer, more specific documents there override `docs/`. Don't commit secrets or sensitive personal data.
- **Brains and personas.** Agents doing strategy, legal or finance judgment run on **opus**; most specialists on **sonnet**; fast lookup and reporting roles on **haiku**. Each agent has a first name, voice and working style. See `docs/agent-brains.md`.

- Every expert preloads `miami-coffee-project-brief`, which holds the research map, key numbers, labeling conventions and the standard answer format. Each expert also preloads its domain skills. Shared skills (for example `web-research-citation`, `financial-modeling`, `menu-pricing-cogs`) are written once and used by several agents. See the matrix in `docs/expert-roster.md`.
- Experts have `disallowedTools: Agent`, so **only the orchestrator delegates**. This keeps routing in one place. The orchestrator's directory of experts lives in the `expert-team-routing` skill.
- When the orchestrator runs as a subagent rather than the main session, its experts run as nested subagents. Claude Code allows that by default, up to 3 levels deep.

## Conventions for all agents

- Read `docs/` before researching. Cite and date every fact.
- Label numbers and statements: **(estimate)** for our own numbers, **(judgment)** for opinion, **(verify)** for facts not confirmed against a primary source.
- Legal, tax, insurance and permit conclusions are advisory. Recommend licensed Florida professionals where it matters.
- Agents don't edit `docs/` or `.claude/` unless the request explicitly asks them to.

## Maintaining the team

When adding or changing agents or skills, follow the `agent-skill-authoring` skill (or ask `agent-architect`). Then:

1. Update `docs/expert-roster.md`, the directory in `.claude/skills/expert-team-routing/SKILL.md`, and the table above.
2. Run the validator and fix any errors:

   ```bash
   python3 scripts/validate_team.py
   ```

3. Keep the team at 10–50 agents.
