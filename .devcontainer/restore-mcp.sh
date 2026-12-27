#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."

# Lifecycle commands can run before the login shell initializes Homebrew.
export PATH="/home/linuxbrew/.linuxbrew/bin:$PATH"
if ! brew list --versions uv >/dev/null; then
    brew install uv
fi

export PATH="$HOME/.local/bin:$PATH"
"$(brew --prefix uv)/bin/uv" tool install 'graphifyy[mcp]==0.9.133'
graphify install --platform codex

# A rebuild keeps the workspace. Preserve any richer graph created with /graphify.
if [[ ! -s graphify-out/graph.json ]]; then
    graphify update .
fi
