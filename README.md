<div align="center">

# 🗺️ visualize — a Claude Code Skill

**Turn any codebase into clear, accurate diagrams — without leaving your terminal.**

Ask Claude *"draw how auth works"* or *"map the architecture"* and get a
faithful [Mermaid](https://mermaid.js.org/) diagram, grounded in your actual
source code. Works in **any language**. Renders **natively on GitHub**.

[![Claude Code Skill](https://img.shields.io/badge/Claude%20Code-Skill-D97757?style=flat-square)](https://docs.claude.com/en/docs/claude-code/skills)
[![Mermaid](https://img.shields.io/badge/output-Mermaid-ff3670?style=flat-square)](https://mermaid.js.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg?style=flat-square)](LICENSE)
[![Works in any language](https://img.shields.io/badge/language-agnostic-success?style=flat-square)](#why-its-different)

</div>

---

## ✨ What it does

`visualize` is a [Skill](https://docs.claude.com/en/docs/claude-code/skills)
that teaches Claude Code to read your codebase and produce **the right diagram
for the question** — not a generic stock illustration:

| You say… | You get… |
|----------|----------|
| "Show me the architecture" | A component / dependency `flowchart` |
| "How does login work?" | A `sequenceDiagram` of the real call chain |
| "What states can an order be in?" | A `stateDiagram` of the lifecycle |
| "Diagram the database" | An `erDiagram` from your schema/models |
| "Draw the deploy pipeline" | A pipeline `flowchart` from your CI config |

Because the diagrams are **Mermaid in fenced code blocks**, they render
automatically right here in GitHub, in GitLab, in Notion, and in most Markdown
viewers — paste them straight into your `README`, PRs, or docs.

## 👀 See it in action

A live Mermaid diagram, rendered by GitHub from the block below:

```mermaid
flowchart LR
    dev([Developer]) -->|"ask: draw the architecture"| cc[Claude Code]
    cc --> skill{{visualize skill}}
    skill -->|scan.py| repo[(Your Repo)]
    skill -->|read source| repo
    repo --> draw[Build Mermaid]
    draw --> validate{mmdc available?}
    validate -->|yes| render[render.sh → SVG]
    validate -->|no| check[error checklist]
    render --> out([Diagram])
    check --> out

    subgraph Skill Internals
        skill
        draw
        validate
    end
```

Another one — a sequence of how the skill grounds a diagram in real code:

```mermaid
sequenceDiagram
    autonumber
    actor U as You
    participant C as Claude Code
    participant S as visualize
    participant R as Repo
    U->>C: "how does payment work?"
    C->>S: invoke skill
    S->>R: locate payment call chain
    R-->>S: real functions & calls
    S->>S: pick diagram type + write Mermaid
    S->>S: validate (render.sh or checklist)
    S-->>U: ```mermaid sequenceDiagram …
```

## 🚀 Install

Skills live in `.claude/skills/`. Drop this one in and Claude Code picks it up
automatically — no config, no restart needed for new sessions.

**Per-project** (commit it so your whole team gets it):

```bash
# from your project root
mkdir -p .claude/skills
git clone https://github.com/firemesscode/platibank tmp-visualize
cp -r tmp-visualize/.claude/skills/visualize .claude/skills/
rm -rf tmp-visualize
```

**Global** (available in every project on your machine):

```bash
mkdir -p ~/.claude/skills
cp -r .claude/skills/visualize ~/.claude/skills/
```

Then just ask Claude in that project:

> draw the architecture of this service
>
> show me how the login flow works as a sequence diagram
>
> diagram the database schema

## 🧠 Why it's different

- **Grounded, not generic.** The skill reads your real modules, call chains,
  and schema before drawing. No invented components.
- **Right diagram for the question.** A decision table maps intent → diagram
  type, so you don't get a flowchart when you needed a sequence.
- **Validated output.** When [`mermaid-cli`](https://github.com/mermaid-js/mermaid-cli)
  is installed it renders to SVG to prove the syntax parses; otherwise it
  checks against a battle-tested common-error list.
- **Language-agnostic.** Ships a dependency-free Python scanner
  (`scan.py`) that maps imports across Python, JS/TS, Go, Rust, Ruby, and Java.
- **Renders everywhere.** Mermaid is supported by GitHub, GitLab, Notion,
  Obsidian, VS Code, and more — your diagram is portable text, not a binary.

## 📦 What's inside

```
.claude/skills/visualize/
├── SKILL.md          # the skill: workflow, principles, diagram-type table
├── reference.md      # Mermaid syntax per type + common-error checklist
└── scripts/
    ├── scan.py       # language-agnostic structure + import-graph scanner
    └── render.sh     # render/validate a .mmd to SVG via mermaid-cli
```

## 📚 Supported diagram types

`flowchart` · `sequenceDiagram` · `stateDiagram-v2` · `erDiagram` · `gantt` ·
`pie` · `gitGraph` — see [`reference.md`](.claude/skills/visualize/reference.md)
for syntax and gotchas for each.

## 🤝 Contributing

Issues and PRs welcome — new diagram recipes, more languages in `scan.py`, and
real-world example diagrams are especially appreciated. If this saved you time,
a ⭐ helps others find it.

## 📄 License

[MIT](LICENSE) — use it anywhere, no strings attached.

---

<div align="center">
<sub>Built as a <a href="https://docs.claude.com/en/docs/claude-code/skills">Claude Code Skill</a>. Diagrams above are live Mermaid, rendered by GitHub.</sub>
</div>
