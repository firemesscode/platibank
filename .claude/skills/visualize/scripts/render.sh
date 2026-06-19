#!/usr/bin/env bash
# Render / validate a Mermaid file to SVG using mermaid-cli (mmdc).
#
# Usage:
#   ./render.sh diagram.mmd            # -> diagram.svg
#   ./render.sh diagram.mmd out.png    # explicit output (png/svg/pdf)
#
# If mmdc is not installed, prints install instructions and exits non-zero so
# the caller knows validation could not run.
set -euo pipefail

if [ "$#" -lt 1 ]; then
  echo "usage: render.sh <input.mmd> [output.(svg|png|pdf)]" >&2
  exit 2
fi

input="$1"
output="${2:-${input%.*}.svg}"

if [ ! -f "$input" ]; then
  echo "error: input file not found: $input" >&2
  exit 2
fi

resolve_mmdc() {
  if command -v mmdc >/dev/null 2>&1; then
    echo "mmdc"
  elif command -v npx >/dev/null 2>&1; then
    echo "npx -y @mermaid-js/mermaid-cli"
  else
    return 1
  fi
}

if ! runner="$(resolve_mmdc)"; then
  cat >&2 <<'EOF'
mermaid-cli (mmdc) not found — cannot render/validate.
Install one of:
  npm install -g @mermaid-js/mermaid-cli   # then: mmdc -i in.mmd -o out.svg
  # or rely on GitHub/GitLab, which render ```mermaid blocks natively.
EOF
  exit 1
fi

# shellcheck disable=SC2086
$runner -i "$input" -o "$output" >/dev/null
echo "rendered: $output"
