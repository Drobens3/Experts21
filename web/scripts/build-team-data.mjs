// Build-time step: read the expert team from this repository and write two generated files.
//
//   src/generated/team.json                     -> what the browser shows (names, personas, models, knowledge file names)
//   netlify/functions/_generated/prompts.json   -> full system prompts, used only by the Netlify Function
//
// Sources (relative to the repository root):
//   .claude/agents/*.md            agent frontmatter (model, skills) and system prompt body
//   .claude/skills/<name>/SKILL.md skills each agent preloads
//   knowledge/<agent>/             each agent's private knowledge folder
//   docs/agent-brains.md           persona name, voice, working style and model rationale
//   docs/*.md                      the research the agents cite
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const WEB = path.resolve(here, "..");
const ROOT = path.resolve(WEB, "..");
const AGENTS_DIR = path.join(ROOT, ".claude", "agents");
const SKILLS_DIR = path.join(ROOT, ".claude", "skills");
const KNOWLEDGE_DIR = path.join(ROOT, "knowledge");
const DOCS_DIR = path.join(ROOT, "docs");

const MAX_FILE_BYTES = 300_000; // skip anything larger (likely not a text note)

const read = (p) => fs.readFileSync(p, "utf8");

// Minimal frontmatter parser for the fields our agent and skill files use:
// scalar values (optionally JSON-quoted) and simple "- item" lists.
function parseFrontmatter(text) {
  if (!text.startsWith("---\n")) return { data: {}, body: text };
  const end = text.indexOf("\n---", 4);
  if (end === -1) return { data: {}, body: text };
  const data = {};
  let listKey = null;
  for (const line of text.slice(4, end).split("\n")) {
    const item = line.match(/^\s+-\s+(.*)$/);
    if (item && listKey) {
      data[listKey].push(unquote(item[1].trim()));
      continue;
    }
    const kv = line.match(/^([A-Za-z_][\w-]*):\s*(.*)$/);
    if (!kv) continue;
    const [, key, raw] = kv;
    if (raw === "") {
      data[key] = [];
      listKey = key;
    } else {
      data[key] = unquote(raw.trim());
      listKey = null;
    }
  }
  return { data, body: text.slice(end + 4).replace(/^\s*\n/, "") };
}

function unquote(v) {
  if (v.startsWith('"') && v.endsWith('"')) {
    try {
      return JSON.parse(v);
    } catch {
      return v.slice(1, -1);
    }
  }
  if (v.startsWith("'") && v.endsWith("'")) return v.slice(1, -1).replace(/''/g, "'");
  return v;
}

function isText(buf) {
  return !buf.subarray(0, 8000).includes(0);
}

function listFiles(dir) {
  if (!fs.existsSync(dir)) return [];
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    if (entry.name.startsWith(".")) continue;
    if (entry.isDirectory()) out.push(...listFiles(p));
    else out.push(p);
  }
  return out;
}

// docs/agent-brains.md: | `agent` | **Name** | **model** | Why | Voice | Working style |
function parseBrains() {
  const rows = {};
  const file = path.join(DOCS_DIR, "agent-brains.md");
  if (!fs.existsSync(file)) return rows;
  for (const line of read(file).split("\n")) {
    const m = line.match(/^\|\s*`([a-z0-9-]+)`\s*\|(.*)\|\s*$/);
    if (!m) continue;
    const cells = m[2].split("|").map((c) => c.trim().replace(/\*\*/g, ""));
    if (cells.length < 5) continue;
    const [name, model, why, voice, style] = cells;
    rows[m[1]] = { name, model, why, voice, style };
  }
  return rows;
}

function titleFromBody(body) {
  const m = body.match(/You are the \*\*(.+?)\*\*/);
  return m ? m[1] : null;
}

const brains = parseBrains();

// Skills
const skills = {};
for (const dir of fs.readdirSync(SKILLS_DIR)) {
  const p = path.join(SKILLS_DIR, dir, "SKILL.md");
  if (!fs.existsSync(p)) continue;
  skills[dir] = parseFrontmatter(read(p)).body.trim();
}

// Research docs
const docs = {};
for (const f of fs.readdirSync(DOCS_DIR).filter((f) => f.endsWith(".md")).sort()) {
  docs[`docs/${f}`] = read(path.join(DOCS_DIR, f)).trim();
}

// Knowledge folders
function knowledgeFor(name) {
  const dir = path.join(KNOWLEDGE_DIR, name);
  const files = [];
  for (const p of listFiles(dir)) {
    const stat = fs.statSync(p);
    const rel = path.relative(ROOT, p).split(path.sep).join("/");
    if (stat.size > MAX_FILE_BYTES) {
      files.push({ path: rel, skipped: "too large to include" });
      continue;
    }
    const buf = fs.readFileSync(p);
    if (!isText(buf)) {
      files.push({ path: rel, skipped: "not a text file" });
      continue;
    }
    files.push({ path: rel, text: buf.toString("utf8").trim(), mtime: stat.mtimeMs });
  }
  // README first, then newest first by file name (YYYY-MM-DD-topic.md convention), then by name
  return files.sort((a, b) => {
    const ar = /README\.md$/i.test(a.path), br = /README\.md$/i.test(b.path);
    if (ar !== br) return ar ? -1 : 1;
    return b.path.localeCompare(a.path);
  });
}

const WEB_PREFACE = `You are running inside the Experts21 web app, a chat window the consultant uses to talk to the expert team. You have no tools in this setting: you cannot browse, run commands or open files. Everything the repository would give you (your preloaded skills, your knowledge folder and your research files from docs/) is included below in full, so treat it as already read. When your instructions say to read or Glob a file, use the copy included here. Cite those files by path. If you need a fact that is not included and you cannot confirm it, say so and label it (verify). Do not claim to have run searches or opened web pages.`;

function section(title, text) {
  return `\n\n<<<${title}>>>\n${text}\n<<<END ${title}>>>`;
}

function buildSystem(name, body, skillNames, knowledge) {
  let s = WEB_PREFACE + "\n\n# Your agent definition\n\n" + body.trim();
  for (const sk of skillNames) {
    if (skills[sk]) s += section(`SKILL ${sk}`, skills[sk]);
  }
  // Research files referenced in the agent body, plus the docs index
  const referenced = new Set(["docs/README.md"]);
  for (const m of body.matchAll(/docs\/[A-Za-z0-9._-]+\.md/g)) referenced.add(m[0]);
  for (const m of body.matchAll(/docs\/(0\d)\b/g)) {
    const hit = Object.keys(docs).find((d) => d.startsWith(`docs/${m[1]}-`));
    if (hit) referenced.add(hit);
  }
  for (const d of referenced) if (docs[d]) s += section(`FILE ${d}`, docs[d]);

  s += `\n\n# Your knowledge folder: knowledge/${name}/\nNewer and more specific documents here override docs/. Files are listed README first, then newest first.`;
  const real = knowledge.filter((k) => !/README\.md$/i.test(k.path));
  if (real.length === 0) s += "\n(Only the README is present: no project-specific knowledge yet.)";
  for (const k of knowledge) {
    s += k.text !== undefined ? section(`FILE ${k.path}`, k.text) : `\n- ${k.path}: ${k.skipped}, not included`;
  }
  return s;
}

const team = [];
const prompts = {};
for (const f of fs.readdirSync(AGENTS_DIR).filter((f) => f.endsWith(".md")).sort()) {
  const { data, body } = parseFrontmatter(read(path.join(AGENTS_DIR, f)));
  const name = data.name;
  if (!name) continue;
  const brain = brains[name] || {};
  const model = data.model || brain.model || "sonnet";
  const knowledge = knowledgeFor(name);
  const skillNames = Array.isArray(data.skills) ? data.skills : [];
  prompts[name] = { model, system: buildSystem(name, body, skillNames, knowledge) };
  team.push({
    id: name,
    title: titleFromBody(body) || name,
    personaName: brain.name || name,
    voice: brain.voice || "",
    style: brain.style || "",
    why: brain.why || "",
    model,
    description: data.description || "",
    skills: skillNames,
    knowledgeFiles: knowledge.filter((k) => !/README\.md$/i.test(k.path)).map((k) => k.path),
  });
}

// Orchestrator first, agent-architect last, the rest alphabetical
const order = (id) => (id === "orchestrator" ? 0 : id === "agent-architect" ? 2 : 1);
team.sort((a, b) => order(a.id) - order(b.id) || a.id.localeCompare(b.id));

if (!prompts.orchestrator) throw new Error("No orchestrator agent found in .claude/agents");

const genWeb = path.join(WEB, "src", "generated");
const genFn = path.join(WEB, "netlify", "functions", "_generated");
fs.mkdirSync(genWeb, { recursive: true });
fs.mkdirSync(genFn, { recursive: true });
fs.writeFileSync(path.join(genWeb, "team.json"), JSON.stringify({ builtAt: new Date().toISOString(), team }, null, 2));
fs.writeFileSync(path.join(genFn, "prompts.json"), JSON.stringify(prompts));

const kb = team.reduce((n, a) => n + a.knowledgeFiles.length, 0);
console.log(`Team data: ${team.length} agents, ${Object.keys(skills).length} skills, ${kb} knowledge documents.`);
