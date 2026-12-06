# Experts21 web app: talk to your experts

A React web app for chatting with the Miami coffee-shop expert team that lives in this repository.

- **Sidebar:** every agent, with its persona name, role, voice and model (Opus, Sonnet or Haiku). Click one to chat with that expert alone.
- **Ask the whole team:** the orchestrator (Sol) frames your question, picks the experts and writes a brief for each. The experts answer in parallel, and Sol combines their answers into one. You can open each expert's card to see its brief and full answer.
- **Built from the repo:** at build time, `scripts/build-team-data.mjs` reads `.claude/agents/`, `.claude/skills/`, `knowledge/<agent>/`, `docs/agent-brains.md` and `docs/`. Each expert's system prompt contains its agent file, its preloaded skills, its knowledge folder and its research files. Add a document to a knowledge folder, push, and the next deploy includes it.
- **Your API key stays on the server:** the browser only calls `/api/chat`, a Netlify Function (`netlify/functions/chat.mjs`). Only that function reads `ANTHROPIC_API_KEY`, and only it calls Claude. The key never appears in the browser code.

## Deploy to Netlify, step by step

You need a GitHub account with access to this repository, a Netlify account (the free plan works) and an Anthropic API key.

1. **Get an Anthropic API key.** Sign in at [console.anthropic.com](https://console.anthropic.com), open **API Keys**, click **Create Key** and copy it. Add billing credits under **Billing** if you haven't already.
2. **Create the site.** In Netlify, click **Add new project** (or **Add new site**), then **Import an existing project**, then **GitHub**. Authorize Netlify and pick the `Experts21` repository.
3. **Leave the build settings alone.** Netlify reads `netlify.toml` at the repository root, which sets the base directory (`web`), the build command, the publish folder and the functions folder. Choose the `main` branch and click **Deploy**.
4. **Add your API key.** Open **Site configuration**, then **Environment variables**, then **Add a variable**:
   - Key: `ANTHROPIC_API_KEY`
   - Value: your key
   - Scopes: make sure **Functions** is included (the default, "All scopes", is fine)

   Mark it as a secret if Netlify offers that option.
5. **Optional but recommended: add a password.** Your site URL is public, and anyone who finds it could spend your API credits. To prevent that, add a second variable `ACCESS_PASSWORD` with a password of your choice. The app asks for it once and remembers it in that browser.
6. **Redeploy.** Go to **Deploys**, open **Trigger deploy** and choose **Deploy site**. New environment variables only take effect after a deploy.
7. **Open the site** (`https://<your-site>.netlify.app`). Pick an expert or **Ask the whole team** and ask a question.

After that, every push to `main` redeploys automatically, including pushes that change only the agents, skills, knowledge folders or docs.

## Run it on your computer

```bash
cd web
npm install
```

The function only runs under the Netlify CLI. Plain `npm run dev` shows the interface, but questions will fail without it.

```bash
npm install -g netlify-cli
```

Put your key in `web/.env`, which git ignores and the Netlify CLI loads:

```bash
echo "ANTHROPIC_API_KEY=your-key-here" > .env
```

Then, from `web/`:

```bash
netlify dev
```

Open the URL it prints (usually http://localhost:8888).

To check the build only:

```bash
npm run build
```

## How it works

| Piece | File | What it does |
|---|---|---|
| Team reader | `scripts/build-team-data.mjs` | Runs before every build. Writes `src/generated/team.json` (names, personas, models: what the browser shows) and `netlify/functions/_generated/prompts.json` (full system prompts: used only by the function). Both are generated, so they are not committed. |
| Interface | `src/App.jsx`, `src/api.js` | Sidebar, chat window and the team flow. Calls only `/api/chat`. |
| Function | `netlify/functions/chat.mjs` | Calls Claude with the official `@anthropic-ai/sdk`. Modes: `expert` (one expert), `plan` (the orchestrator picks experts), `synthesize` (the orchestrator combines the answers). |
| Netlify config | `../netlify.toml` | Base directory, build command, publish and functions folders, Node version. |

**Models.** Each agent uses the model set in its `.claude/agents/<name>.md` file: `opus` maps to `claude-opus-5-5`, `sonnet` to `claude-sonnet-5-5` and `haiku` to `claude-haiku-5-5`. The orchestrator's planning and synthesis steps run on Opus. Opus and Sonnet requests turn on Anthropic's server-side refusal fallback: if a safety check declines a request, the API retries it on a fallback model in the same call. The large system prompts are cached, so repeated questions to the same expert cost less.

**Time limits.** Netlify stops a function after 60 seconds. So "Ask the whole team" makes one request per step (plan, then each expert in parallel, then synthesis) instead of one long request, and answers stream as they're written. Experts are asked to stay under about 400 words in team mode. If an answer hits the limit, it ends with a note and you can ask to continue.

**Cost (estimate).** A single-expert question costs roughly $0.02–$0.10. A whole-team question with 3–5 experts costs roughly $0.15–$0.60, depending on the models and answer length. Check actual spend in the Anthropic Console under **Usage**.

**Limits of the web version.** The experts here can't browse the web, run tools or read files beyond what is built into their prompts. They answer from the repository's research, skills and knowledge folders, and they label anything unconfirmed **(verify)**. For research that needs live web data, use the team in Claude Code (`claude --agent orchestrator`).

## Security notes

- Never put the API key in a file inside `web/src` or in a `VITE_`-prefixed variable: Vite would build it into the browser code.
- `web/.env` is git-ignored. Don't commit it.
- Knowledge folders are built into the function's prompts and can be quoted back in answers, so keep secrets and sensitive personal data out of them (as `knowledge/*/README.md` already says).
