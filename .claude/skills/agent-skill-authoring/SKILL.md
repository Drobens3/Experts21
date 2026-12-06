---
name: agent-skill-authoring
description: "How to create, edit and validate Claude Code project subagents (.claude/agents/*.md) and skills (.claude/skills/<name>/SKILL.md) for this expert team, and keep the roster, routing directory and CLAUDE.md in sync. Use when adding, changing or auditing agents or skills."
---

# Agent & Skill Authoring

Based on the official docs: https://code.claude.com/docs/en/sub-agents and https://code.claude.com/docs/en/skills.

## Subagents: `.claude/agents/<name>.md`
- YAML frontmatter. The opening `---` must be on line 1. Then a Markdown body, which becomes the system prompt.
- **Required:** `name` (lowercase-hyphen, no `:`, must not start with `-`) and `description`, which says when Claude should delegate to this agent.
- **Optional, used here:**
  - `tools` / `disallowedTools`: experts set `disallowedTools: Agent` so only the orchestrator delegates.
  - `skills`: a YAML list of skill names. The full content is preloaded at startup; at most 32 are preloaded.
  - `model` (`inherit`, `sonnet`, `opus`, `haiku`)
  - `color`, `effort`, `maxTurns`, `memory`
- Field names are camelCase and must match the docs exactly. Unknown fields are silently ignored.
- Files are picked up live (no restart needed).

## Skills: `.claude/skills/<skill-name>/SKILL.md`
- Frontmatter: `name` (matches the folder), `description` (what it does + when to use it; the key use case first; description plus `when_to_use` must stay under 1,536 characters).
- Optional: `when_to_use`, `allowed-tools`, `user-invocable`, `context: fork`, `agent`.
- **Do not set `disable-model-invocation: true` on a skill that agents preload.** That blocks preloading.
- Keep the body concise, actionable and under 500 lines. Move long reference material into supporting files in the skill folder.

## Checklist when adding or changing anything
1. Write or edit the file(s), following the patterns of the existing ones (role, persona, mission, docs, responsibilities, rules, hand-offs, output). Every agent needs:
   - a `model:` choice: opus for deep strategy, legal or finance judgment; sonnet for most specialist work; haiku for fast, simple lookups;
   - a Persona section: a unique first name, a voice, a working style;
   - the step-0 instruction to read `knowledge/<name>/` before answering;
   - a `knowledge/<name>/README.md` describing what documents belong there.
2. Wire skills: add the skill to each agent's `skills:` list that should use it.
3. Update `docs/expert-roster.md` (roles table and skills matrix) and `docs/agent-brains.md` (model, persona).
4. Update the directory in `.claude/skills/expert-team-routing/SKILL.md`.
5. Update the team tables in `CLAUDE.md`.
6. **Validate:**
   - Every agent's frontmatter parses.
   - Every skill named in any agent's `skills:` exists as a folder with SKILL.md.
   - No duplicate names.
   - Descriptions are present.
   - Run `python3 scripts/validate_team.py`.
7. Keep the team between 10 and 50 agents. Merge overlapping roles before adding new ones.

## Improving an existing agent or skill
- Read the agent's recent outputs or user feedback, then find the gap: missing knowledge (add to a skill), wrong routing (fix the description), or poor output (tighten the format).
- Make the smallest change that fixes the gap. Give a short changelog.
