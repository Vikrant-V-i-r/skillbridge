#!/usr/bin/env bash
#
# SkillBridge — Tokenless Push Script
#
# Run this from your laptop AFTER downloading the skillbridge.tar.gz bundle.
# It will:
#   1. Extract the project
#   2. Add your GitHub repo as the remote
#   3. Push the existing local commits to GitHub
#
# Your GitHub PAT is requested INTERACTIVELY and never leaves your machine.
# It is not logged, not cached, not sent anywhere except GitHub.
#
# Usage:
#   ./push.sh https://github.com/YOUR_USERNAME/skillbridge.git
#
# Prerequisites:
#   - git installed
#   - A GitHub Personal Access Token (classic) with `repo` scope
#     Generate at: https://github.com/settings/tokens/new?scopes=repo
#   - An empty repo created at the URL you pass as the argument
#     (No README, no .gitignore, no license — must be truly empty.)

set -euo pipefail

# --- Banner ---
echo ""
echo "╔══════════════════════════════════════════════════════════════╗"
echo "║  SkillBridge — Tokenless Push                                ║"
echo "╚══════════════════════════════════════════════════════════════╝"
echo ""

# --- Args ---
if [[ $# -lt 1 ]]; then
  echo "✗ Missing repo URL argument."
  echo ""
  echo "Usage:"
  echo "  ./push.sh https://github.com/YOUR_USERNAME/skillbridge.git"
  echo ""
  echo "Prerequisites:"
  echo "  - Empty repo created at the URL above (no README, no .gitignore)"
  echo "  - GitHub Personal Access Token with 'repo' scope"
  echo "    Generate at: https://github.com/settings/tokens/new?scopes=repo"
  exit 1
fi

REPO_URL="$1"

# --- Find project dir ---
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_DIR="${SCRIPT_DIR}"

if [[ ! -d "${PROJECT_DIR}/.git" ]]; then
  echo "✗ No .git directory found at: ${PROJECT_DIR}"
  echo "  Make sure you're running this script from inside the extracted skillbridge/ folder."
  exit 1
fi

cd "${PROJECT_DIR}"

# --- Verify git state ---
echo "▸ Current local commits:"
git log --oneline | head -10
echo ""
COMMIT_COUNT=$(git rev-list --count HEAD)
echo "▸ Total local commits: ${COMMIT_COUNT}"
echo ""

# --- Verify repo URL is empty before pushing ---
# We do this by attempting a ls-remote. If it returns ANY refs, the repo is not empty.
echo "▸ Checking that ${REPO_URL} is empty..."
REMOTE_REFS=$(git ls-remote "${REPO_URL}" 2>&1 || true)
if [[ -n "${REMOTE_REFS}" && ! "${REMOTE_REFS}" =~ "fatal" && ! "${REMOTE_REFS}" =~ "ERROR" ]]; then
  echo "⚠ The remote repo is not empty!"
  echo ""
  echo "Remote refs found:"
  echo "${REMOTE_REFS}" | head -10
  echo ""
  echo "SkillBridge expects an empty repo. Either:"
  echo "  1. Delete the remote repo and recreate it as empty, OR"
  echo "  2. Force-push with: git push --force origin main (will overwrite remote!)"
  read -p "Force-push anyway? (y/N) " FORCE
  if [[ "${FORCE}" != "y" && "${FORCE}" != "Y" ]]; then
    echo "✗ Aborted. Clean up the remote repo and re-run."
    exit 1
  fi
  PUSH_FLAGS="--force"
else
  echo "✓ Remote is empty."
  PUSH_FLAGS=""
fi

# --- Add remote ---
if git remote get-url origin &>/dev/null; then
  echo "▸ Updating existing 'origin' remote..."
  git remote set-url origin "${REPO_URL}"
else
  echo "▸ Adding 'origin' remote..."
  git remote add origin "${REPO_URL}"
fi
echo "✓ Remote set to: ${REPO_URL}"
echo ""

# --- Prompt for PAT (interactively, never logged) ---
echo "▸ You need a GitHub Personal Access Token (classic) with 'repo' scope."
echo "  Generate one at: https://github.com/settings/tokens/new?scopes=repo"
echo ""
echo "  The token will be embedded in the git remote URL temporarily,"
echo "  used for this push only, then stripped immediately after."
echo ""
read -s -p "  Paste your PAT (input hidden): " PAT
echo ""
echo ""

if [[ -z "${PAT}" ]]; then
  echo "✗ No token provided. Aborting."
  exit 1
fi

# --- Construct authenticated URL ---
# Parse the repo URL to inject credentials
# Supports: https://github.com/USER/REPO.git
if [[ "${REPO_URL}" =~ ^https://github\.com/([^/]+)/([^/]+?)(\.git)?$ ]]; then
  GH_USER="${BASH_REMATCH[1]}"
  GH_REPO="${BASH_REMATCH[2]}"
  AUTH_URL="https://${GH_USER}:${PAT}@github.com/${GH_USER}/${GH_REPO}.git"
else
  echo "⚠ Repo URL doesn't match expected https://github.com/USER/REPO.git format."
  echo "  Falling back to using the URL as-is (may fail)."
  AUTH_URL="${REPO_URL}"
fi

# --- Push using a one-shot authenticated URL (NOT saved as the remote) ---
echo "▸ Pushing to GitHub..."
if git push ${PUSH_FLAGS} "${AUTH_URL}" main; then
  echo ""
  echo "╔══════════════════════════════════════════════════════════════╗"
  echo "║  ✓ Push successful!                                          ║"
  echo "╚══════════════════════════════════════════════════════════════╝"
  echo ""
  echo "  Your code is now at: https://github.com/${GH_USER}/${GH_REPO}"
  echo ""
  echo "  Next steps:"
  echo "    1. Verify the repo on GitHub"
  echo "    2. ⚠ REVOKE your PAT now: https://github.com/settings/tokens"
  echo "       (it's no longer needed — future pushes use 'git push origin main'"
  echo "       and your git credential helper will handle auth)"
  echo "    3. Clone locally anywhere with:"
  echo "       git clone https://github.com/${GH_USER}/${GH_REPO}.git"
  echo ""
  # Strip any auth from the saved remote (it was never saved, but be paranoid)
  git remote set-url origin "${REPO_URL}"
else
  echo ""
  echo "✗ Push failed. See error above."
  echo "  Common causes:"
  echo "    - PAT doesn't have 'repo' scope"
  echo "    - PAT is expired"
  echo "    - Remote repo is not empty (and you didn't force-push)"
  echo ""
  # Clean up: strip remote entirely if push failed
  git remote remove origin 2>/dev/null || true
  exit 1
fi
