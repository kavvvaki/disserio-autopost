#!/bin/sh
# Installs the external design skills used by .claude/skills/design-process into ~/.claude/skills (pinned commits).
set -e
D="${HOME}/.claude/skills"; T="$(mktemp -d)"; mkdir -p "$D"
get() { git clone -q "https://github.com/$1.git" "$T/$2" && git -C "$T/$2" checkout -q "$3"; }
get pbakaus/impeccable impeccable e5dff61 && cp -r "$T/impeccable/.claude/skills/impeccable" "$D/"
get Leonxlnx/taste-skill taste bada7b7 && cp -r "$T/taste/skills/taste-skill" "$T/taste/skills/taste-copywriting" "$D/"
get emilkowalski/skills emil 82d613b && cp -r "$T/emil/skills/"* "$D/"
get heydamir/unslop unslop 7b01aa9 && cp -r "$T/unslop/skills/unslop" "$D/"
get manavarya09/design-extract dx a6e4414 && cp -r "$T/dx/skills/extract-design" "$D/"
rm -rf "$T"; ls "$D"
