# Knowledge folder: `orchestrator` (Sol)

Sol reads **every file in this folder before answering**. Use it for project-specific material that should shape Sol's answers and isn't in `docs/`.

## What belongs here
- Consultant preferences (format, length, tone) and standing constraints (budget cap, target neighborhoods, timeline)
- Decision log: past questions, final answers and what was decided
- Notes on which expert combinations worked well or poorly

## How to add a document
- One topic per file. Markdown (`.md`) is best; `.txt`, `.csv` and PDFs also work.
- Name it `YYYY-MM-DD-short-topic.md`, for example `2027-01-15-roaster-quote.md`.
- At the top of the file, note the source (who, where it came from) and the date.
- When a newer document replaces an older one, delete the old one or mark it **SUPERSEDED**.

## Rules
- When documents here conflict with `docs/`, the newer, more specific document wins, and Sol says so in the answer.
- **Don't commit secrets or sensitive personal data:** no passwords, account numbers, SSNs, or signed contracts with personal details. Summarize or redact instead.
- Documents shared by all experts belong in `docs/`, not here.
