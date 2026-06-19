#!/usr/bin/env python3
"""Language-agnostic repo scanner to seed architecture diagrams.

Prints a top-level directory map and a rough module import/dependency graph
by scanning common import statements. No third-party dependencies.

Usage:
    python3 scan.py [root]          # default root = current directory
    python3 scan.py [root] --json   # machine-readable output
"""
from __future__ import annotations

import json
import os
import re
import sys
from collections import defaultdict

SKIP_DIRS = {
    ".git", "node_modules", "dist", "build", "out", ".next", "target",
    "venv", ".venv", "__pycache__", ".idea", ".vscode", "vendor",
    "coverage", ".cache", ".pytest_cache", "bin", "obj",
}

# (file extension) -> list of regexes capturing an imported module path
IMPORT_PATTERNS = {
    ".py": [r"^\s*import\s+([\w.]+)", r"^\s*from\s+([\w.]+)\s+import"],
    ".js": [r"""import\s+.*?from\s+['"]([^'"]+)['"]""", r"""require\(['"]([^'"]+)['"]\)"""],
    ".jsx": [r"""import\s+.*?from\s+['"]([^'"]+)['"]"""],
    ".ts": [r"""import\s+.*?from\s+['"]([^'"]+)['"]""", r"""require\(['"]([^'"]+)['"]\)"""],
    ".tsx": [r"""import\s+.*?from\s+['"]([^'"]+)['"]"""],
    ".go": [r"""^\s*"([^"]+)"\s*$"""],
    ".rs": [r"^\s*use\s+([\w:]+)"],
    ".rb": [r"""require(?:_relative)?\s+['"]([^'"]+)['"]"""],
    ".java": [r"^\s*import\s+([\w.]+);"],
}


def iter_files(root: str):
    for dirpath, dirnames, filenames in os.walk(root):
        dirnames[:] = [d for d in dirnames if d not in SKIP_DIRS and not d.startswith(".")]
        for name in filenames:
            yield os.path.join(dirpath, name)


def tree(root: str, max_depth: int = 2) -> list[str]:
    lines: list[str] = []
    root = os.path.abspath(root)
    for dirpath, dirnames, filenames in os.walk(root):
        dirnames[:] = sorted(d for d in dirnames if d not in SKIP_DIRS and not d.startswith("."))
        rel = os.path.relpath(dirpath, root)
        depth = 0 if rel == "." else rel.count(os.sep) + 1
        if depth > max_depth:
            dirnames[:] = []
            continue
        indent = "  " * depth
        label = os.path.basename(dirpath) if rel != "." else "."
        n_files = len(filenames)
        lines.append(f"{indent}{label}/  ({n_files} files)")
    return lines


def import_graph(root: str) -> dict[str, list[str]]:
    """Map each top-level module/dir to the set of local modules it imports."""
    graph: dict[str, set[str]] = defaultdict(set)
    top_dirs = {
        d for d in os.listdir(root)
        if os.path.isdir(os.path.join(root, d)) and d not in SKIP_DIRS and not d.startswith(".")
    }
    for path in iter_files(root):
        ext = os.path.splitext(path)[1]
        patterns = IMPORT_PATTERNS.get(ext)
        if not patterns:
            continue
        rel = os.path.relpath(path, root)
        owner = rel.split(os.sep)[0]
        if owner not in top_dirs:
            owner = "(root)"
        try:
            with open(path, encoding="utf-8", errors="ignore") as fh:
                text = fh.read()
        except OSError:
            continue
        for pat in patterns:
            for m in re.findall(pat, text, flags=re.MULTILINE):
                target = m.strip("./").split("/")[0].split(".")[0]
                if target in top_dirs and target != owner:
                    graph[owner].add(target)
    return {k: sorted(v) for k, v in sorted(graph.items())}


def main() -> int:
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    flags = {a for a in sys.argv[1:] if a.startswith("--")}
    root = args[0] if args else "."

    structure = tree(root)
    graph = import_graph(root)

    if "--json" in flags:
        print(json.dumps({"tree": structure, "imports": graph}, indent=2))
        return 0

    print("# Repository structure (depth 2)\n")
    print("\n".join(structure))
    print("\n# Local import/dependency map (top-level modules)\n")
    if not graph:
        print("(no local imports detected — try a deeper read of entry points)")
    for owner, deps in graph.items():
        if deps:
            print(f"{owner} -> {', '.join(deps)}")
    print(
        "\nHint: feed this into a `flowchart` — each top-level module is a node, "
        "each '->' is a labeled edge."
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
