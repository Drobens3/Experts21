// Netlify Function: the only place the Claude API is called.
// The API key is read from the ANTHROPIC_API_KEY environment variable set in Netlify.
// It is never sent to the browser.
//
// POST /api/chat with a JSON body. Three modes:
//   { mode: "expert", agent, messages }                 -> streams one expert's answer (text)
//   { mode: "expert", agent, question, brief }          -> streams an expert's answer to an orchestrator brief (team mode)
//   { mode: "plan", messages }                          -> JSON { framing, experts: [{ agent, brief }] } chosen by the orchestrator
//   { mode: "synthesize", messages, framing, answers }  -> streams the orchestrator's combined answer
//
// "Ask the whole team" runs plan -> experts in parallel -> synthesize, one request per step,
// so every request stays inside Netlify's 60-second function limit.
import Anthropic from "@anthropic-ai/sdk";
import prompts from "./_generated/prompts.json" with { type: "json" };

export const config = { path: "/api/chat" };

const MODEL_IDS = {
  opus: "claude-opus-5-5",
  sonnet: "claude-sonnet-5-5",
  haiku: "claude-haiku-5-5",
};

// Netlify stops a function after 60 seconds; end the stream cleanly a little before that.
const TIME_BUDGET_MS = 55_000;
const MAX_MESSAGES = 40;
const MAX_CHARS = 120_000;

const json = (status, body) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });

function checkMessages(messages) {
  if (!Array.isArray(messages) || messages.length === 0) return "messages must be a non-empty array";
  if (messages.length > MAX_MESSAGES) return `too many messages (max ${MAX_MESSAGES}); start a new chat`;
  let chars = 0;
  for (const [i, m] of messages.entries()) {
    if (!m || typeof m.content !== "string" || !["user", "assistant"].includes(m.role)) return "invalid message";
    if (m.role !== (i % 2 === 0 ? "user" : "assistant")) return "messages must alternate user/assistant, starting with user";
    chars += m.content.length;
  }
  if (messages.at(-1).role !== "user") return "the last message must be from the user";
  if (chars > MAX_CHARS) return "conversation too long; start a new chat";
  return null;
}

function transcript(messages) {
  return messages
    .map((m) => `${m.role === "user" ? "CONSULTANT" : "TEAM ANSWER"}:\n${m.content}`)
    .join("\n\n---\n\n");
}

// Cache the large, stable system prompt (agent + skills + knowledge + docs).
const systemBlocks = (text) => [{ type: "text", text, cache_control: { type: "ephemeral" } }];

// Streams model text to the browser as plain UTF-8 text.
function streamAnswer(client, { model, system, messages, maxTokens, effort }) {
  const encoder = new TextEncoder();
  const abort = new AbortController();
  const timer = setTimeout(() => abort.abort(), TIME_BUDGET_MS);

  const params = {
    model: MODEL_IDS[model] || MODEL_IDS.sonnet,
    max_tokens: maxTokens,
    system: systemBlocks(system),
    messages,
    output_config: { effort },
  };
  // Opus and Sonnet: if a safety classifier declines, the API retries on a fallback model in the same call.
  if (model === "opus" || model === "sonnet") {
    params.betas = ["server-side-fallback-2026-07-01"];
    params.fallbacks = "default";
  }

  const body = new ReadableStream({
    async start(controller) {
      const write = (t) => controller.enqueue(encoder.encode(t));
      try {
        const stream = client.beta.messages.stream(params, { signal: abort.signal });
        for await (const event of stream) {
          if (event.type === "content_block_delta" && event.delta.type === "text_delta") write(event.delta.text);
        }
        const final = await stream.finalMessage();
        if (final.stop_reason === "refusal") write("\n\n_(The model declined to answer this request.)_");
        if (final.stop_reason === "max_tokens") write("\n\n_(Answer cut off at the length limit. Ask me to continue.)_");
      } catch (err) {
        if (abort.signal.aborted) write("\n\n_(Cut off at the 60-second server limit. Ask me to continue or narrow the question.)_");
        else write(`\n\n_(Error from the Claude API: ${errorMessage(err)})_`);
      } finally {
        clearTimeout(timer);
        controller.close();
      }
    },
    cancel() {
      abort.abort();
    },
  });
  return new Response(body, {
    headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" },
  });
}

function errorMessage(err) {
  if (err instanceof Anthropic.AuthenticationError) return "the API key was rejected; check ANTHROPIC_API_KEY in Netlify";
  if (err instanceof Anthropic.RateLimitError) return "rate limited; wait a moment and try again";
  if (err instanceof Anthropic.APIError) return `${err.status ?? ""} ${err.message}`.trim();
  return err?.message || String(err);
}

const TEAM_IDS = Object.keys(prompts).filter((id) => id !== "orchestrator");

async function plan(client, messages) {
  const schema = {
    type: "object",
    properties: {
      framing: { type: "string" },
      experts: {
        type: "array",
        items: {
          type: "object",
          properties: {
            agent: { type: "string", enum: TEAM_IDS },
            brief: { type: "string" },
          },
          required: ["agent", "brief"],
          additionalProperties: false,
        },
      },
    },
    required: ["framing", "experts"],
    additionalProperties: false,
  };
  const instructions = `PLANNING STEP (web app). Do steps 1–3 of your process only: frame the consultant's latest question and pick the experts. The web app will run the experts in parallel and then ask you to synthesize.
- framing: one or two lines restating the question and the decision it supports.
- experts: the smallest set that covers the question, usually 2–5 and never more than 6. Use agent names exactly as listed in your routing directory. Do not pick agent-architect unless the question is about changing the team itself.
- brief: a self-contained delegation brief for that expert (context, the exact question, their angle, known facts and constraints, output format). Experts do not see the conversation, so carry over any facts from earlier turns that they need. Ask each expert to stay under 400 words.`;

  const res = await client.messages.create(
    {
      model: MODEL_IDS.opus,
      max_tokens: 8000,
      system: systemBlocks(prompts.orchestrator.system),
      messages: [{ role: "user", content: `${instructions}\n\n<conversation>\n${transcript(messages)}\n</conversation>` }],
      output_config: { effort: "low", format: { type: "json_schema", schema } },
    },
    { timeout: TIME_BUDGET_MS, maxRetries: 1 },
  );
  if (res.stop_reason === "refusal") throw new Error("the orchestrator declined this request");
  const text = res.content.filter((b) => b.type === "text").map((b) => b.text).join("");
  const parsed = JSON.parse(text);
  const seen = new Set();
  const experts = (parsed.experts || [])
    .filter((e) => prompts[e.agent] && e.agent !== "orchestrator" && !seen.has(e.agent) && seen.add(e.agent))
    .slice(0, 6);
  if (experts.length === 0) throw new Error("the orchestrator did not pick any experts");
  return { framing: String(parsed.framing || ""), experts };
}

export default async (req) => {
  if (req.method !== "POST") return json(405, { error: "Use POST" });

  // Optional shared password so strangers can't spend your API credits.
  const password = process.env.ACCESS_PASSWORD;
  if (password && req.headers.get("x-access-password") !== password) {
    return json(401, { error: "Wrong or missing access password" });
  }
  if (!process.env.ANTHROPIC_API_KEY) {
    return json(500, { error: "ANTHROPIC_API_KEY is not set. Add it in Netlify: Site configuration > Environment variables, then redeploy." });
  }

  let body;
  try {
    body = await req.json();
  } catch {
    return json(400, { error: "Body must be JSON" });
  }

  const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
  const { mode } = body;

  if (mode === "expert") {
    const agent = prompts[body.agent];
    if (!agent) return json(400, { error: `Unknown agent: ${body.agent}` });

    if (typeof body.brief === "string") {
      // Team mode: the orchestrator's brief for this expert.
      const content = `The orchestrator (Sol) is consulting you as part of a combined team answer.\n\n<consultant_question>\n${String(body.question || "").slice(0, 20_000)}\n</consultant_question>\n\n<your_brief>\n${body.brief.slice(0, 20_000)}\n</your_brief>\n\nAnswer the brief in your standard output format. Stay under 400 words; lead with the numbers and the recommendation.`;
      return streamAnswer(client, {
        model: agent.model,
        system: agent.system,
        messages: [{ role: "user", content }],
        maxTokens: 6000,
        effort: "low",
      });
    }

    const problem = checkMessages(body.messages);
    if (problem) return json(400, { error: problem });
    return streamAnswer(client, {
      model: agent.model,
      system: agent.system,
      messages: body.messages.map(({ role, content }) => ({ role, content })),
      maxTokens: 8000,
      effort: "medium",
    });
  }

  if (mode === "plan") {
    const problem = checkMessages(body.messages);
    if (problem) return json(400, { error: problem });
    try {
      return json(200, await plan(client, body.messages));
    } catch (err) {
      return json(502, { error: `Planning failed: ${errorMessage(err)}` });
    }
  }

  if (mode === "synthesize") {
    const problem = checkMessages(body.messages);
    if (problem) return json(400, { error: problem });
    const answers = Array.isArray(body.answers) ? body.answers.slice(0, 6) : [];
    const expertBlock = answers
      .map((a) => `<expert name="${String(a.agent).replace(/"/g, "")}">\n${String(a.text || "(no answer)").slice(0, 20_000)}\n</expert>`)
      .join("\n\n");
    const content = `SYNTHESIS STEP (web app). You framed the question as: ${String(body.framing || "").slice(0, 2000)}\n\nThe experts you briefed have answered (steps 4 done). Now do step 5: synthesize one answer for the consultant using your answer format (Bottom line, Recommendation & rationale, Key numbers table, Where the experts disagreed, Risks & open questions, Next steps, Experts consulted, Sources). Check the numbers are consistent across experts, keep their (estimate)/(judgment)/(verify) labels and sources, and say plainly if an expert failed or was cut off. Stay under 700 words.\n\n<conversation>\n${transcript(body.messages)}\n</conversation>\n\n<expert_answers>\n${expertBlock}\n</expert_answers>`;
    return streamAnswer(client, {
      model: "opus",
      system: prompts.orchestrator.system,
      messages: [{ role: "user", content }],
      maxTokens: 8000,
      effort: "medium",
    });
  }

  return json(400, { error: "mode must be expert, plan or synthesize" });
};
