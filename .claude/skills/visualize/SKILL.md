---
name: visualize
description: >-
  Turn any codebase, feature, or data model into clear Mermaid diagrams.
  Use this when the user asks to visualize, diagram, map, or "draw" how
  something works — architecture overviews, module/dependency graphs, request
  or call flows, sequence diagrams, state machines, ER/database schemas, or
  CI/deploy pipelines. Works in any language or framework. Output renders
  natively on GitHub, GitLab, Notion, and most Markdown viewers.
---

# visualize

Generate **accurate, readable Mermaid diagrams** from real code — not generic
stock diagrams. The value is in faithfully reflecting *this* codebase, so
always read the relevant source before drawing.

## Workflow

1. **Clarify the target and altitude.** What should the diagram show, and at
   what zoom level? If unstated, infer from the request:
   - "How does X work?" → flow or sequence diagram of X.
   - "Show the architecture" → high-level component/module graph.
   - "What's in the database?" → ER diagram from schema/migrations/models.
   - "What states can X be in?" → state diagram.
   Pick the **one** diagram type that answers the question. Don't dump four.

2. **Ground it in the code.** Locate the real entities before drawing:
   - Architecture/deps: scan top-level dirs, entry points, imports between
     modules. `scripts/scan.py` (below) gives a fast language-agnostic map.
   - Flows/sequences: follow the actual call chain through the functions.
   - ER: read schema files, ORM models, or migrations — use real table and
     column names, not placeholders.
   Use names, arrows, and labels that match the source. A diagram that invents
   components is worse than no diagram.

3. **Choose the diagram type** (see `reference.md` for full syntax):
   | Question | Mermaid type |
   |----------|--------------|
   | Components & how they connect | `flowchart` |
   | Step-by-step interaction over time | `sequenceDiagram` |
   | Lifecycle / allowed transitions | `stateDiagram-v2` |
   | Tables & relationships | `erDiagram` |
   | Schedule / milestones | `gantt` |
   | Proportions of a whole | `pie` |
   | Branch/merge history | `gitGraph` |

4. **Write tight, valid Mermaid.** Load `reference.md` for syntax rules and the
   common-error checklist *before* writing — Mermaid is whitespace- and
   punctuation-sensitive and silently breaks on small mistakes.

5. **Validate before presenting.** If `mmdc` (mermaid-cli) is available, run
   `scripts/render.sh <file.mmd>` to confirm it parses and to produce an SVG.
   If not available, mentally check it against the error checklist in
   `reference.md`. Never hand the user a diagram you haven't verified parses.

6. **Deliver.** Put the diagram in a ```mermaid fenced block so it renders
   inline. Add one or two sentences explaining what the reader is looking at
   and any non-obvious choices. Offer to adjust altitude or render to a file.

## Principles

- **Accuracy over prettiness.** Match the code. Wrong-but-pretty erodes trust.
- **One diagram, one idea.** If two concepts fight, make two diagrams.
- **8±3 nodes per view.** Beyond ~12 nodes, collapse detail into subgraphs or
  split the diagram. Dense diagrams are unread diagrams.
- **Label the edges.** "auth service → db" says little; "auth service
  --validates token--> db" says a lot.
- **Stable left-to-right or top-down flow.** Pick a direction and keep it.

## Files

- `reference.md` — Mermaid syntax per diagram type + the common-error checklist.
  Read it before writing any non-trivial diagram.
- `scripts/scan.py` — language-agnostic repo scanner: prints top-level
  structure and a rough import/dependency map to seed architecture diagrams.
- `scripts/render.sh` — render/validate a `.mmd` file to SVG via mermaid-cli.
