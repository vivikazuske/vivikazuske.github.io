# Product Launch Engine

[Open interactive demo](https://vivikazuske.github.io/launch-engine/)

Independent template-driven proof of concept for coordinated product launch workflows. Uses a fictional sample brief; no client assets, prompts, records or source code.

## Architecture

Structured brief → deterministic content builders → restricted-term scanner → review checklist → Markdown export.

Seven modules: Website, Email, PR, Social, Creative brief, Timeline, Review.

## Run locally

Open `index.html` in a modern browser. No dependencies or API keys. Inputs and outputs are held in memory. Clipboard requires browser permission; export creates a local Markdown file.

## Manual acceptance checks (not executed)

- Default brief produces seven modules and six ordered dates.
- Changing brand or product updates the relevant outputs after generation.
- Changing launch date shifts all milestones.
- Adding a restricted term present in generated copy triggers a warning.
- Empty required fields prevent generation.
- Export includes all modules and quality gates.

## Limitations

No model calls, image generation, automated fact verification, asset upload or production publishing. Restricted-term checks are case-insensitive substring checks, not semantic compliance verification. Human approval is always required. Proposed production architecture: schema-constrained model outputs, approved asset retrieval, provenance tracking and approval queue.
