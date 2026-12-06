#!/usr/bin/env python3
"""Validate the expert team: subagents in .claude/agents and skills in .claude/skills.

Checks that frontmatter parses, required fields exist, every preloaded skill exists,
names are unique, the team size is 10-50, every agent appears in the routing directory,
has a valid model matching docs/agent-brains.md, a Persona section, and a knowledge folder it reads.
Run from the repository root:  python3 scripts/validate_team.py
"""
import os
import re
import sys

try:
    import yaml
except ImportError:  # pragma: no cover
    sys.exit("PyYAML is required: pip install pyyaml")

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
AGENTS = os.path.join(ROOT, ".claude", "agents")
SKILLS = os.path.join(ROOT, ".claude", "skills")
NAME_RE = re.compile(r"^[a-z0-9][a-z0-9-]*$")
errors, warnings = [], []


def frontmatter(path):
    text = open(path, encoding="utf-8").read()
    if not text.startswith("---\n"):
        errors.append(f"{path}: opening --- must be the first line")
        return None, text
    end = text.find("\n---", 4)
    if end == -1:
        errors.append(f"{path}: no closing ---")
        return None, text
    try:
        data = yaml.safe_load(text[4:end]) or {}
    except yaml.YAMLError as e:
        errors.append(f"{path}: YAML does not parse: {e}")
        return None, text
    return data, text[end + 4:]


skills = {}
for d in sorted(os.listdir(SKILLS)):
    p = os.path.join(SKILLS, d, "SKILL.md")
    if not os.path.isfile(p):
        errors.append(f"skill folder {d}: missing SKILL.md")
        continue
    fm, body = frontmatter(p)
    if fm is None:
        continue
    if fm.get("name") != d:
        errors.append(f"skill {d}: frontmatter name {fm.get('name')!r} != folder name")
    if not NAME_RE.match(d):
        errors.append(f"skill {d}: name must be lowercase letters, digits, hyphens")
    desc = (fm.get("description") or "") + (fm.get("when_to_use") or "")
    if not desc:
        errors.append(f"skill {d}: missing description")
    if len(desc) > 1536:
        errors.append(f"skill {d}: description + when_to_use over 1536 chars")
    if len(body.splitlines()) > 500:
        warnings.append(f"skill {d}: body over 500 lines")
    skills[d] = fm

agents, used = {}, set()
for f in sorted(os.listdir(AGENTS)):
    if not f.endswith(".md"):
        continue
    p = os.path.join(AGENTS, f)
    fm, body = frontmatter(p)
    if fm is None:
        continue
    name = fm.get("name")
    if not name or not fm.get("description"):
        errors.append(f"agent {f}: needs name and description")
        continue
    if not NAME_RE.match(name):
        errors.append(f"agent {f}: invalid name {name!r}")
    if name in agents:
        errors.append(f"agent {f}: duplicate name {name}")
    agents[name] = fm
    sk = fm.get("skills") or []
    if not isinstance(sk, list):
        errors.append(f"agent {name}: skills must be a YAML list")
        sk = []
    if len(sk) > 32:
        warnings.append(f"agent {name}: only the first 32 skills are preloaded")
    for s in sk:
        used.add(s)
        if s not in skills:
            errors.append(f"agent {name}: skill {s!r} not found in .claude/skills")
        elif skills[s].get("disable-model-invocation") in (True, "true"):
            errors.append(f"agent {name}: skill {s} has disable-model-invocation and cannot be preloaded")
    if not body.strip():
        errors.append(f"agent {name}: empty system prompt")
    if fm.get("model") not in ("opus", "sonnet", "haiku"):
        errors.append(f"agent {name}: model must be opus, sonnet or haiku (got {fm.get('model')!r})")
    if not os.path.isfile(os.path.join(ROOT, "knowledge", name, "README.md")):
        errors.append(f"agent {name}: missing knowledge/{name}/README.md")
    if f"knowledge/{name}/" not in body:
        errors.append(f"agent {name}: system prompt does not tell it to read knowledge/{name}/")
    if "## Persona" not in body:
        errors.append(f"agent {name}: missing Persona section")

if not 10 <= len(agents) <= 50:
    errors.append(f"team size {len(agents)} is outside 10-50")
for s in skills:
    if s not in used:
        warnings.append(f"skill {s}: not preloaded by any agent")

routing = os.path.join(SKILLS, "expert-team-routing", "SKILL.md")
if os.path.isfile(routing):
    rtext = open(routing, encoding="utf-8").read()
    for name in agents:
        if name != "orchestrator" and f"`{name}`" not in rtext:
            errors.append(f"agent {name}: missing from expert-team-routing directory")
claude_md = os.path.join(ROOT, "CLAUDE.md")
if os.path.isfile(claude_md):
    ctext = open(claude_md, encoding="utf-8").read()
    for name in agents:
        if f"`{name}`" not in ctext:
            warnings.append(f"agent {name}: not listed in CLAUDE.md")

brains = os.path.join(ROOT, "docs", "agent-brains.md")
if os.path.isfile(brains):
    btext = open(brains, encoding="utf-8").read()
    for name, fm in agents.items():
        row = next((l for l in btext.splitlines() if l.startswith(f"| `{name}` |")), None)
        if row is None:
            errors.append(f"agent {name}: missing from docs/agent-brains.md")
        elif f"**{fm.get('model')}**" not in row:
            errors.append(f"agent {name}: model in docs/agent-brains.md does not match the agent file")

for w in warnings:
    print("WARN ", w)
for e in errors:
    print("ERROR", e)
print(f"{len(agents)} agents, {len(skills)} skills, {len(errors)} errors, {len(warnings)} warnings")
sys.exit(1 if errors else 0)
