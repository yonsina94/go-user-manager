#!/usr/bin/env bash
set -euo pipefail

# VS Code may not have installed the Codex extension during postCreateCommand.
codex_cli=(npx --yes @openai/codex@0.180.0)
"${codex_cli[@]}" plugin marketplace add DietrichGebert/ponytail
"${codex_cli[@]}" plugin add ponytail@ponytail
