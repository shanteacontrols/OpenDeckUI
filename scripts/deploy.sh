#!/bin/sh
set -eu

git fetch origin refs/heads/gh-pages:refs/remotes/origin/gh-pages
worktree=$(mktemp -d)

if ! git worktree add --detach "$worktree" refs/remotes/origin/gh-pages; then
    rmdir "$worktree"
    exit 1
fi

trap 'git worktree remove --force "$worktree"' EXIT
trap 'exit 1' HUP INT TERM

git -C "$worktree" rm -r --ignore-unmatch -- index.html _assets images
cp -R dist/index.html dist/_assets dist/images "$worktree/"
git -C "$worktree" add -f -- index.html _assets images
git -C "$worktree" commit --allow-empty -m "update webui"
git -C "$worktree" push origin HEAD:refs/heads/gh-pages
