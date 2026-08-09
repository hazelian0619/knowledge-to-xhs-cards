# Teaching contract

## Input and evidence

Treat the user’s source as a coverage list, not necessarily a teachable script. State the reader, desired outcome, scope boundary, and relevant prerequisites before drafting. Use first-party documentation, original papers, standards, or runnable source for technical facts. Separate stable abstraction from version-specific implementation detail.

Record the following in `teaching-brief.json`:

- `reader`, `core_question`, `promise`, `scope_boundary`, `evidence_boundary`, `prerequisites`;
- 3–6 `core_concepts` with dependencies;
- `misconceptions`, `engineering_case`, and `sources`;
- `narrative_chain` in reader-comprehension order.

Optional learning-pack tools such as Skill-Anything are useful as a second-pass audit for missing prerequisites, glossary terms, misconceptions, and teach-back questions. Their generic summaries are not final teaching copy: retain only material that survives source verification and the page-level learning contract.

## Seven-page grammar

Use this progression when it fits the topic; change it only to improve concept dependency.

1. **Problem frame** — What expensive, uncertain, or confusing problem is being solved?
2. **Contract / components** — What must be true before “better” can be discussed?
3. **Mechanisms / strategies** — What are the meaningful ways the system can act?
4. **Failure mode** — Where does intuition break, and why?
5. **Structure / memory** — What must be preserved to avoid repeating mistakes?
6. **Control / trade-off** — How does evidence change the next decision?
7. **Engineering evidence loop** — How does the abstract model operate on a real task?

Each `page-spec.json` item must contain:

```json
{
  "id": "01",
  "question": "本页回答什么？",
  "conclusion": "可复述的短结论",
  "visual_structure": "terrain | components | comparison | causal-loop | hierarchy | decision | evidence-loop",
  "memory_anchor": "公式、状态转移或决策规则",
  "boundary_statement": "本页结论成立的条件、证据范围或例外",
  "ai_visual": {
    "required": true,
    "asset_file": "assets/01-main-visual.png",
    "role": "图像实际承担的教学任务",
    "subject": "画面中的可见对象",
    "spatial_relation": "对象之间必须看得出的真实关系",
    "safe_text_zones": ["top 24%", "bottom 18%"],
    "overlay_plan": "中文标签放在哪里，避免压住什么",
    "generation_prompt": "完整、可复用的无文字图像提示词",
    "avoid": ["text", "letters", "numbers", "formula", "watermark"]
  },
  "bridge_to_next": "为什么读者自然要继续看下一页"
}
```

## Density without clutter

Do not make a page sparse just because it has a large title; do not cure sparseness by adding unrelated cards. Aim for 50–110 Chinese characters of explanatory copy around one visual center. Put the high-retrieval content into one `memory_anchor`, usually one formula, state transition, diagnostic checklist, or decision rule.

Use this order inside a page:

1. Reader sees the relationship from a text-free AI visual.
2. Reader reads a conclusion that names the relationship.
3. Reader finds the mechanism/evidence in 2–4 labels or short lines.
4. Reader retains the boundary or rule in the memory anchor.

## Engineering-case contract

An engineering page must not be a vague “LLM improves code” diagram. Specify:

- baseline task and required behaviour;
- hard constraints before scoring;
- candidate generation mechanism;
- evaluator or executable evidence;
- score/measurement protocol, including noise or repetition if relevant;
- what gets retained, selected, and fed into the next iteration;
- at least one plausible fast-but-invalid candidate or failure artifact.

State roles precisely: a proposer generates candidates, an evaluator supplies evidence, and an archive/database retains history. Do not let a model self-certify an improvement.

## Accuracy gate

Before render, test each page against these questions:

- Does it answer one main question rather than merely name a term?
- Could a reader infer a false causal relation from the arrows or placement?
- Is every comparison made under the same constraints and evaluator?
- Does the wording distinguish a heuristic, local result, or proxy metric from a proof?
- Does the final page let the reader reconstruct the full loop?
- Is the page-level evidence boundary explicit instead of silently borrowing a condition from a different topic?
- Could the AI main visual be replaced with a decorative picture without loss? If yes, regenerate it.
