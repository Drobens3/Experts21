import { useEffect, useMemo, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import data from "./generated/team.json";
import { AuthError, getPassword, postJson, setPassword, streamText } from "./api.js";

const TEAM = "team";
const agents = data.team;
const byId = Object.fromEntries(agents.map((a) => [a.id, a]));
const orchestrator = byId.orchestrator;
const experts = agents.filter((a) => a.id !== "orchestrator");

const MODEL_LABEL = { opus: "Opus", sonnet: "Sonnet", haiku: "Haiku" };

function ModelBadge({ model }) {
  return <span className={`badge badge-${model}`}>{MODEL_LABEL[model] || model}</span>;
}

function Markdown({ text }) {
  return (
    <div className="md">
      <ReactMarkdown remarkPlugins={[remarkGfm]}>{text}</ReactMarkdown>
    </div>
  );
}

function Sidebar({ selected, onSelect, filter, setFilter }) {
  const shown = experts.filter((a) =>
    `${a.personaName} ${a.title} ${a.id} ${a.voice}`.toLowerCase().includes(filter.toLowerCase()),
  );
  return (
    <aside className="sidebar">
      <div className="brand">
        <span className="logo">☕</span>
        <div>
          <div className="brand-title">Experts21</div>
          <div className="brand-sub">Miami specialty coffee advisory team</div>
        </div>
      </div>

      <button className={`agent team ${selected === TEAM ? "active" : ""}`} onClick={() => onSelect(TEAM)}>
        <div className="agent-top">
          <span className="agent-name">Ask the whole team</span>
          <ModelBadge model="opus" />
        </div>
        <div className="agent-role">
          {orchestrator.personaName} (orchestrator) picks the experts, runs them in parallel and combines their answers.
        </div>
      </button>

      <input
        className="filter"
        placeholder={`Search ${experts.length} agents…`}
        value={filter}
        onChange={(e) => setFilter(e.target.value)}
      />

      <div className="agent-list">
        {shown.map((a) => (
          <button key={a.id} className={`agent ${selected === a.id ? "active" : ""}`} onClick={() => onSelect(a.id)}>
            <div className="agent-top">
              <span className="agent-name">{a.personaName}</span>
              <ModelBadge model={a.model} />
            </div>
            <div className="agent-role">{a.title}</div>
            <div className="agent-voice">{a.voice}</div>
            {a.knowledgeFiles.length > 0 && (
              <div className="agent-kb">📎 {a.knowledgeFiles.length} knowledge doc{a.knowledgeFiles.length > 1 ? "s" : ""}</div>
            )}
          </button>
        ))}
      </div>
      <div className="built">Team read from the repo at build time: {new Date(data.builtAt).toLocaleString()}</div>
    </aside>
  );
}

function AgentHeader({ id }) {
  if (id === TEAM) {
    return (
      <header className="chat-header">
        <div>
          <h1>Ask the whole team</h1>
          <p>
            {orchestrator.personaName}, the orchestrator, frames your question, briefs the right experts, runs them in parallel
            and returns one combined answer. Open any expert card to see their brief and full answer.
          </p>
        </div>
        <ModelBadge model="opus" />
      </header>
    );
  }
  const a = byId[id];
  return (
    <header className="chat-header">
      <div>
        <h1>
          {a.personaName} <span className="muted">· {a.title}</span>
        </h1>
        <p>
          <strong>Voice:</strong> {a.voice} <strong>Working style:</strong> {a.style}
        </p>
        <p className="muted small">
          <strong>Why {MODEL_LABEL[a.model]}:</strong> {a.why}
          {a.knowledgeFiles.length > 0 && (
            <>
              {" "}
              <strong>Knowledge:</strong> {a.knowledgeFiles.join(", ")}
            </>
          )}
        </p>
      </div>
      <ModelBadge model={a.model} />
    </header>
  );
}

function TeamSteps({ team }) {
  if (!team) return null;
  return (
    <div className="team-steps">
      {team.status && <div className="status">{team.status}</div>}
      {team.framing && (
        <div className="framing">
          <strong>{orchestrator.personaName}'s framing:</strong> {team.framing}
        </div>
      )}
      {team.experts?.map((e) => {
        const a = byId[e.agent];
        return (
          <details key={e.agent} className="expert-card">
            <summary>
              <span className={`dot ${e.state}`} /> {a?.personaName || e.agent} <span className="muted">· {a?.title}</span>{" "}
              {a && <ModelBadge model={a.model} />}
              <span className="muted small"> {e.state === "done" ? "answered" : e.state === "error" ? "failed" : "working…"}</span>
            </summary>
            <div className="brief">
              <strong>Brief:</strong> {e.brief}
            </div>
            {e.text && <Markdown text={e.text} />}
          </details>
        );
      })}
    </div>
  );
}

function Message({ m }) {
  if (m.role === "user") return <div className="msg user">{m.content}</div>;
  return (
    <div className="msg assistant">
      {m.speaker && <div className="speaker">{m.speaker}</div>}
      <TeamSteps team={m.team} />
      {m.team && m.content && <div className="speaker combined">Combined answer</div>}
      {m.content ? <Markdown text={m.content} /> : !m.team && <div className="typing">Thinking…</div>}
      {m.error && <div className="error">{m.error}</div>}
    </div>
  );
}

const STARTERS = {
  [TEAM]: [
    "Should we sign the Brickell lease offer as written? What are the top three things to negotiate?",
    "Compare Coral Gables, MiMo/Biscayne and Downtown for a 1,200 sf café with about $450k total.",
    "Build the plan from lease signing to day 90 after opening, with the critical path and top 5 risks.",
  ],
  default: ["Who are you and what can you help me with?", "What are the three most important things you'd check first for our café?"],
};

export default function App() {
  const [selected, setSelected] = useState(TEAM);
  const [filter, setFilter] = useState("");
  const [chats, setChats] = useState({});
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [needPassword, setNeedPassword] = useState(false);
  const [pw, setPw] = useState(getPassword());
  const abortRef = useRef(null);
  const endRef = useRef(null);

  const messages = chats[selected] || [];
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const updateLast = (id, fn) =>
    setChats((c) => {
      const list = [...(c[id] || [])];
      list[list.length - 1] = fn(list[list.length - 1]);
      return { ...c, [id]: list };
    });

  // Only completed turns go back to the API, as plain {role, content}.
  // Turns are stored in user/assistant pairs; skip any pair whose answer failed.
  const apiHistory = (list) => {
    const out = [];
    for (let i = 0; i + 1 < list.length; i += 2) {
      if (list[i + 1].content) out.push({ role: "user", content: list[i].content }, { role: "assistant", content: list[i + 1].content });
    }
    return out;
  };

  async function send(text) {
    const question = text.trim();
    if (!question || busy) return;
    const id = selected;
    const history = [...apiHistory(messages), { role: "user", content: question }];
    const speaker = id === TEAM ? `${orchestrator.personaName} · combined team answer` : `${byId[id].personaName} · ${byId[id].title}`;
    setChats((c) => ({
      ...c,
      [id]: [...(c[id] || []), { role: "user", content: question }, { role: "assistant", content: "", speaker, team: id === TEAM ? { status: "Choosing the experts…" } : null }],
    }));
    setInput("");
    setBusy(true);
    const ctrl = new AbortController();
    abortRef.current = ctrl;

    try {
      if (id !== TEAM) {
        await streamText({ mode: "expert", agent: id, messages: history }, (t) => updateLast(id, (m) => ({ ...m, content: t })), ctrl.signal);
      } else {
        await runTeam(id, question, history, ctrl.signal);
      }
    } catch (err) {
      if (err instanceof AuthError) setNeedPassword(true);
      const msg = err.name === "AbortError" ? "Stopped." : err.message;
      updateLast(id, (m) => ({ ...m, error: msg, team: m.team ? { ...m.team, status: null } : null }));
    } finally {
      setBusy(false);
      abortRef.current = null;
    }
  }

  async function runTeam(id, question, history, signal) {
    const setTeam = (fn) => updateLast(id, (m) => ({ ...m, team: fn(m.team || {}) }));

    // 1. Orchestrator frames the question and picks the experts
    const plan = await postJson({ mode: "plan", messages: history }, signal);
    const picked = plan.experts.map((e) => ({ ...e, state: "working", text: "" }));
    setTeam(() => ({ framing: plan.framing, experts: picked, status: `Consulting ${picked.length} experts in parallel…` }));

    // 2. Experts answer their briefs in parallel
    const setExpert = (agent, patch) =>
      setTeam((t) => ({ ...t, experts: t.experts.map((e) => (e.agent === agent ? { ...e, ...patch } : e)) }));
    const answers = await Promise.all(
      picked.map(async (e) => {
        try {
          const text = await streamText({ mode: "expert", agent: e.agent, question, brief: e.brief }, (t) => setExpert(e.agent, { text: t }), signal);
          setExpert(e.agent, { state: "done" });
          return { agent: e.agent, text };
        } catch (err) {
          if (err.name === "AbortError" || err instanceof AuthError) throw err;
          setExpert(e.agent, { state: "error", text: `_(Failed: ${err.message})_` });
          return { agent: e.agent, text: `(This expert failed: ${err.message})` };
        }
      }),
    );

    // 3. Orchestrator synthesizes one answer
    setTeam((t) => ({ ...t, status: `${orchestrator.personaName} is combining the answers…` }));
    await streamText(
      { mode: "synthesize", messages: history, framing: plan.framing, answers },
      (t) => updateLast(id, (m) => ({ ...m, content: t })),
      signal,
    );
    setTeam((t) => ({ ...t, status: null }));
  }

  const starters = useMemo(() => STARTERS[selected] || STARTERS.default, [selected]);

  return (
    <div className="app">
      <Sidebar selected={selected} onSelect={(id) => !busy && setSelected(id)} filter={filter} setFilter={setFilter} />
      <main className="chat">
        <AgentHeader id={selected} />
        <div className="messages">
          {messages.length === 0 && (
            <div className="empty">
              <p>Try one of these:</p>
              {starters.map((s) => (
                <button key={s} className="starter" onClick={() => send(s)}>
                  {s}
                </button>
              ))}
            </div>
          )}
          {messages.map((m, i) => (
            <Message key={i} m={m} />
          ))}
          <div ref={endRef} />
        </div>

        {needPassword && (
          <form
            className="password"
            onSubmit={(e) => {
              e.preventDefault();
              setPassword(pw);
              setNeedPassword(false);
            }}
          >
            <span>This site needs the access password.</span>
            <input type="password" value={pw} onChange={(e) => setPw(e.target.value)} placeholder="Access password" />
            <button type="submit">Save</button>
          </form>
        )}

        <form
          className="composer"
          onSubmit={(e) => {
            e.preventDefault();
            send(input);
          }}
        >
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                send(input);
              }
            }}
            placeholder={selected === TEAM ? "Ask the whole team…" : `Ask ${byId[selected].personaName}…`}
            rows={2}
          />
          {busy ? (
            <button type="button" onClick={() => abortRef.current?.abort()}>
              Stop
            </button>
          ) : (
            <button type="submit" disabled={!input.trim()}>
              Send
            </button>
          )}
          {messages.length > 0 && !busy && (
            <button type="button" className="secondary" onClick={() => setChats((c) => ({ ...c, [selected]: [] }))}>
              New chat
            </button>
          )}
        </form>
      </main>
    </div>
  );
}
