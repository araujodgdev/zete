#!/bin/sh
# Builds the app and publishes it with the figures and the landing page to the gh-pages branch.
set -e
cd "$(dirname "$0")"
(cd mobile && npm run build)
git fetch -q origin gh-pages
pages=$(mktemp -d)
git worktree add -q --detach "$pages" origin/gh-pages
trap 'git worktree remove --force "$pages"' EXIT
# Drops what the page no longer uses. The figures stay: the app downloads them from there.
find "$pages" -maxdepth 1 -type f ! -name .git ! -name .nojekyll -delete
cp mobile/dist/main.lynx.bundle "$pages/"
mkdir -p "$pages/figuras"
cp data/figuras/* "$pages/figuras/"
cp landing/* "$pages/"
git -C "$pages" add -A
if git -C "$pages" diff --cached --quiet; then
  echo "Nada mudou."
else
  git -C "$pages" commit -qm "Publish $(git rev-parse --short HEAD)"
  git -C "$pages" push -q origin HEAD:gh-pages
  echo "Publicado em https://araujodgdev.github.io/zete/"
fi
