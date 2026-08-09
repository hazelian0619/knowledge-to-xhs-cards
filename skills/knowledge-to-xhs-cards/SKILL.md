---
name: knowledge-to-xhs-cards
description: Create a fact-checked, editable Xiaohongshu knowledge-carousel and matching publication caption from a technical topic, course text, notes, article, repository, or learning objective. Use when the user wants a Chinese teaching image series, knowledge-note carousel, visual course recap, or a repeatable “knowledge → 小红书图组” workflow.
---

# Knowledge → Xiaohongshu Teaching Cards

Create a complete, publishable deck rather than prompts, a storyboard, or isolated images. The standard output is seven 1080×1440 PNGs, editable HTML/CSS/SVG source, structured learning metadata, a QA report, and one matching knowledge-note caption.

## Non-negotiable outcome

Make a first-time reader able to state the central mechanism, its boundary, and one engineering implication after reading the carousel alone.

Use the editorial teaching grammar:

- Give each page one learning question, one central visual task, and one memorable retrieval anchor.
- Organize a technical page as **conclusion → mechanism/evidence → boundary or decision rule**.
- Use one large visual or diagram, not a grid of decorative mini-cards.
- Generate one text-free AI main visual for every publishable page; typeset every Chinese character, formula, arrow, and label in HTML/SVG.
- State the topic's actual evidence boundary. Never claim an unproven optimum, causal effect, benchmark result, or generalization.

## Start every production

Resolve `SKILL_DIR` as the absolute directory containing this `SKILL.md`. Never hard-code a machine-specific skill path.

1. Create a task-local output folder. Copy the portable starter with:

   ```bash
   python3 "$SKILL_DIR/scripts/scaffold_deck.py" \
     --output /absolute/path/to/topic-deck \
     --topic '主题名称'
   ```

2. Read `references/teaching-contract.md` before drafting. For technical or time-sensitive claims, obtain primary sources and list them in `REFERENCES.md` and `teaching-brief.json`.
3. Write `teaching-brief.json` first, then `page-spec.json`. Do not draft HTML before the seven-page learning chain and misconceptions are explicit.
   When a configured Skill-Anything installation is available, use its study pack only as a coverage audit for prerequisites, concepts, glossary, misconceptions, and teach-back questions. Never place its raw summary directly on a card. If its API is unavailable, continue with the bundled teaching contract; authenticated text generation is not a publishing dependency.
4. Choose a visual relation for each page: terrain/path, component system, comparison, cause chain, hierarchy, decision split, or engineering evidence loop. Read `references/visual-system.md` when adapting layouts.
5. Read `references/ai-visual-prompt-system.md`, then create or select one text-free AI main visual for every page. The visual must carry non-replaceable intuition. Record every selected raster in `asset-manifest.json`, including page ID, generation prompt/provenance, crop, and SHA-256.
6. Update `index.html` so its `.poster.xhs` sections and its `page-spec.json` agree. Preserve browser typesetting, local assets, safe margins, and V8 color/type hierarchy.
7. Draft `caption.md` using `references/caption-style.md`; it must read as a coherent knowledge note, not a chatty self-narration or a generic promotion.

## Required content decisions

Follow the detailed rules in [teaching contract](references/teaching-contract.md). Before rendering, explicitly check:

- reader level, question, scope, and “not covered yet” boundary;
- 3–6 indispensable concepts and their dependency order;
- one likely misconception or false shortcut;
- one transferable model, formula, state transition, or decision rule per page;
- one realistic engineering task with inputs, constraints, evaluator/evidence, selection, and failure path;
- a bridge from each page to the next.

Default to seven pages. Use six only when a seventh would duplicate a learning action. Do not force a rigid cover/analogy template if the topic’s dependency graph calls for another sequence.

## Visual production

Follow [visual system](references/visual-system.md). The asset folder `assets/editorial-starter/` is a content-free, portable editorial starter. It may be copied into new workspaces. The folder `examples/evolution-search-a0-v9/` is a separate regression exemplar and may be studied, but must never be copied as the topic content. Preserve its quiet editorial rhythm—paper field, indigo structure, restrained coral risk, teal exploration, large type, thin rules, and one visual center per page.

For Image V2 illustration generation, use the global style lock and a relation template in [AI 主视觉提示词系统](references/ai-visual-prompt-system.md), then inspect the generated file before using it. Reject any asset with visible text, distorted symbols, a stock-asset collage feel, or a visual metaphor that conflicts with the factual relation. Crop the final selected asset deterministically and record the crop in the manifest. Do not use image-model text; browser-set Chinese remains the source of truth.

## Render and quality gates

Run all four commands from the task-local deck folder. Do not hand off a partial result when one fails.

The skill carries its Playwright runtime; rendering requires a locally installed Google Chrome (or an explicit `CHROME_PATH`).

```bash
node "$SKILL_DIR/scripts/validate_deck.mjs" .
node "$SKILL_DIR/scripts/qa_layout.mjs" .
node "$SKILL_DIR/scripts/render_deck.mjs" .
python3 "$SKILL_DIR/scripts/validate_skill_output.py" .
```

Then visually inspect at least the densest technical page, the formula/decision page, and the engineering-case page at mobile scale. Fix overflow, isolated one-character wraps, unreadably small labels, inconsistent terms, wrong arrows, or factual overclaim before delivery.

When changing this skill's starter or examples, also run `node scripts/test_provenance.mjs` from the skill root. It prevents a known non-portable upstream background asset from re-entering first-party resources.

## Delivery

Return direct links to the numbered PNGs, `index.html`, `caption.md`, `teaching-brief.json`, `page-spec.json`, `asset-manifest.json`, and `qa-report.json`. Briefly state what each page answers. Mention the evidence boundary only when it materially affects interpretation.

## Resources

- [Teaching contract](references/teaching-contract.md): concept order, density, engineering-case, and accuracy rules.
- [Visual system](references/visual-system.md): editorial layout, visual-relation selection, type, palette, and asset rules.
- [AI 主视觉提示词系统](references/ai-visual-prompt-system.md): global style lock, relationship templates, schema, and asset acceptance rules.
- [Caption style](references/caption-style.md): publishable knowledge-note voice and caption QA.
- `assets/editorial-starter/`: content-free, copyable HTML/CSS starter with no course-specific text or raster assets.
- `examples/evolution-search-a0-v9/`: optional A0 regression exemplar with its own sources, manifests, selected Image V2 assets, and rendered output.
- `scripts/`: portable scaffold, validation, browser QA, rendering, and artifact verification.
