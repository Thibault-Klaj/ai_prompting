#!/bin/bash
set -euo pipefail

# Only run in remote (cloud) environments
if [ "${CLAUDE_CODE_REMOTE:-}" != "true" ]; then
  exit 0
fi

# No dependencies to install yet.
# Add dependency installation here as the project grows.
# Examples:
#   pip install -r requirements.txt
#   npm install
#   poetry install
