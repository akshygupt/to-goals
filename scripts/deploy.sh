#!/bin/sh
# Build the app and publish dist/ to the gh-pages branch (GitHub Pages serves that branch).
# Uses the GitHub CLI's login for the push, so no extra git setup is needed.
set -e
cd "$(dirname "$0")/.."
npm run build
TMP=$(mktemp -d)
cp -R dist/. "$TMP"/
touch "$TMP/.nojekyll"
REPO=$(git remote get-url origin)
cd "$TMP"
git init -q -b gh-pages
git add -A
git -c user.name="$(git -C "$OLDPWD" config user.name)" -c user.email="$(git -C "$OLDPWD" config user.email)" \
  commit -q -m "Deploy $(date '+%Y-%m-%d %H:%M')"
git -c credential.helper= -c credential.helper='!gh auth git-credential' push -q -f "$REPO" gh-pages
cd - >/dev/null
rm -rf "$TMP"
echo "Published. Live in about a minute at https://akshygupt.github.io/to-goals/"
