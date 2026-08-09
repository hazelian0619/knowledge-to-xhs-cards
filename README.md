# Knowledge → Xiaohongshu Teaching Cards

A reusable Codex skill for turning a technical topic, course text, notes, article, or repository into a fact-checked, editable Xiaohongshu teaching carousel and a matching Chinese knowledge-note caption.

It is deliberately a **production method**, not a fixed course or a prompt dump. The included A0 evolution-search deck is a regression fixture: it proves the pipeline end to end, but it is never copied as the content for a new topic.

## What it produces

- a 6–7 page, 1080 × 1440 PNG carousel;
- editable HTML/CSS/SVG source;
- `teaching-brief.json` and `page-spec.json` to make the teaching logic inspectable;
- one selected, text-free AI main visual per page, recorded in `asset-manifest.json` with prompt, crop, provenance, and SHA-256;
- `REFERENCES.md`, a publication-ready `caption.md`, and a browser layout QA report.

The workflow treats a carousel as a compact lesson:

```text
topic / source material
  → teaching brief (reader, concepts, prerequisites, misconceptions, evidence)
  → page-spec (one learning question and visual relation per page)
  → text-free AI visuals + editable browser typesetting
  → validation, layout QA, PNG render, artifact check
```

## Design boundary

This repository contains the generic skill, a content-free editorial starter, deterministic checks, and one A0 regression example. It does **not** contain the broader evolution-search course library or treat A0/A/B/C as a required taxonomy for future subjects.

The actual lesson content is intentionally task-local. A new deck starts from a blank scaffold, then derives its own concept dependency order, sources, teaching sequence, engineering case, and visual relations.

## Install

Clone the repository and install the small JavaScript runtime used for browser QA and rendering:

```bash
git clone https://github.com/hazelian0619/knowledge-to-xhs-cards.git
cd knowledge-to-xhs-cards
npm install
```

To make the skill discoverable by Codex on macOS/Linux, link the skill folder into your Codex skills directory:

```bash
mkdir -p ~/.codex/skills
ln -s "$PWD/skills/knowledge-to-xhs-cards" ~/.codex/skills/knowledge-to-xhs-cards
```

Rendering uses locally installed Google Chrome by default. If Chrome is elsewhere, set `CHROME_PATH` to its executable before running the render or layout QA scripts.

## Use

In Codex, ask for a Chinese technical knowledge carousel or invoke `$knowledge-to-xhs-cards`. The skill requires the agent to create a task-local workspace first; it never writes a new topic into the shared template.

For a direct command-line scaffold:

```bash
SKILL_DIR="$PWD/skills/knowledge-to-xhs-cards"
python3 "$SKILL_DIR/scripts/scaffold_deck.py" \
  --output /absolute/path/to/my-topic-deck \
  --topic '数据库索引如何减少磁盘访问'
```

Complete the structured brief and page specification before editing the HTML. The four final gates are:

```bash
node "$SKILL_DIR/scripts/validate_deck.mjs" /absolute/path/to/my-topic-deck
node "$SKILL_DIR/scripts/qa_layout.mjs" /absolute/path/to/my-topic-deck
node "$SKILL_DIR/scripts/render_deck.mjs" /absolute/path/to/my-topic-deck
python3 "$SKILL_DIR/scripts/validate_skill_output.py" /absolute/path/to/my-topic-deck
```

The complete agent workflow, visual grammar, prompt system, and caption contract are in [the skill folder](skills/knowledge-to-xhs-cards/).

## A0 regression fixture

[`examples/evolution-search-a0-v9`](skills/knowledge-to-xhs-cards/examples/evolution-search-a0-v9/) is a complete 7-page example about evolution search and OpenEvolve. It includes:

- seven selected Image V2 visual assets and the seven rendered PNGs;
- teaching logic, citations, caption, layout QA, and hash-checked asset manifest;
- a source note explaining the evidence boundary and visual provenance.

It is useful for inspecting the expected quality bar. It is not a “fill in the blanks” course template.

## Validate the release

```bash
npm test
```

The test suite checks:

- provenance: a known non-portable upstream background asset cannot re-enter first-party resources;
- abstraction: a new generic scaffold cannot inherit A0, OpenEvolve, or its raster assets;
- deck contract: the A0 fixture has the required evidence, 6–7 page teaching chain, and exactly one selected visual per page;
- artifact contract: all published sample PNGs are 1080 × 1440 and backed by a passed browser QA report.

GitHub Actions runs the same release checks on every pull request.

## Credits and license

This project is released under the [MIT License](LICENSE). Its workflow was informed by open-source social-card and learning-tool projects, including [Guizang Social Card Skill](https://github.com/op7418/guizang-social-card-skill), [Skill-Anything](https://github.com/SYuan03/Skill-Anything), and [RedInk](https://github.com/HisMax/RedInk). They are references for product ideas, not runtime dependencies or vendored source in this repository.

`test_provenance.mjs` specifically prevents a previously identified non-portable upstream background asset from entering the portable starter or sample. Review the original license of any external code, asset, or font before adding it.
