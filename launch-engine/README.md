# Product Launch Engine

[Open interactive demo](https://vivikazuske.github.io/launch-engine/)

Independent creative case study and template-driven proof of concept for coordinated product launch workflows. Includes two original AI-generated fictional campaign visuals; the moodboard depicts a concept film player, not a playable video. Uses a fictional sample brief; no client assets, prompts, records or source code.

## Architecture

Structured brief → deterministic content builders → restricted-term scanner → review checklist → Markdown export.

Seven modules: Website, Email, PR, Social, Creative brief, Timeline, Review.

## Run locally

Open `index.html` in a modern browser. No dependencies or API keys. Inputs and outputs are held in memory. Clipboard requires browser permission; export creates a local Markdown file.

## Browser logic checks and acceptance criteria

The JavaScript was exercised in a local Node mock DOM: default generation, all seven tabs present, changed product, restricted-term warning, date-based timeline and the export handler passed. Full browser rendering and actual download still need verification.

- Default brief produces seven modules and six ordered dates.
- Changing brand or product updates the relevant outputs after generation.
- Changing launch date shifts all milestones.
- Adding a restricted term present in generated copy triggers a warning.
- Empty required fields prevent generation.
- Export includes all modules and quality gates.

## Limitations

The public browser demo does not perform live model calls, image generation, automated fact verification, asset upload or production publishing. Restricted-term checks are case-insensitive substring checks, not semantic compliance verification. Human approval is always required. Proposed production architecture: schema-constrained model outputs, approved asset retrieval, provenance tracking and approval queue.

## Local full-stack implementation (v0.2)

The `backend/` directory contains a FastAPI API, Pydantic input validation, deterministic planning and review modules, a browser frontend, and six pytest cases. The optional OpenAI Responses API adapter requests structured drafts; model outputs require human review. The static GitHub Pages demo remains independent.

```sh
cd launch-engine/backend
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
pytest -q
uvicorn main:app --host 127.0.0.1 --port 8000
```

Open http://127.0.0.1:8000 for the local frontend, or `/docs` for the API schema. On Windows activate with `.venv\\Scripts\\activate`.

Template mode needs no API key. To enable AI mode, set `OPENAI_API_KEY`, `OPENAI_MODEL` and a strong `LAUNCH_API_TOKEN` in the server process environment (the example file is documentation, not auto-loaded). Enter only the launch access token in the local UI. Never commit credentials. AI requests send the brief to the configured provider and can incur charges. Use synthetic data.

Status: source implemented. Six automated test cases are included; the earlier reported execution result is not independently verified. Browser UI and live provider calls have not been tested. Not deployed. This local reference implementation is not production hardened; a public deployment requires HTTPS, stronger authentication, rate limiting, spending limits, request size limits and monitoring. The modules are functions, not autonomous multi-agent orchestration. No image or video provider integration yet.

The local workspace now uses a structured product form, API health check, deliverable tabs, quality review and JSON export instead of a raw JSON editor.
