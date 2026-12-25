# Puts what is translated so far on the branch: every few minutes and at the end; uses S (site) and L (language).
# Each try starts from the newest branch and copies this language's files over it, so a conflict is impossible.
# (With commit + rebase, a stopped older run that saved the same language blocked every later save.)
main() {
  cd "$GITHUB_WORKSPACE" || exit 1; exec 9> "${LOCK:-/tmp/save.lock}"; flock 9 2>/dev/null
  W=m/portfolio/sites/${S/-more//more}/i18n; B=${GITHUB_REF_NAME:-claude/translate-2}
  git config user.name translate; git config user.email noreply@github.com
  for i in $(seq 15); do
    if git fetch -q origin "$B" && git reset -q --hard FETCH_HEAD; then
      mkdir -p out/$S/work; cp $W/$L.mjs out/$S/ 2>/dev/null; cp $W/work/$L.json out/$S/work/ 2>/dev/null; tail -40 ~/l/adapter.log > out/$S/work/$L.log 2>/dev/null
      git add out; git diff --cached --quiet && exit 0
      git commit -qm "$S $L" && git push -q origin "HEAD:refs/heads/$B" && exit 0
    fi
    sleep $((RANDOM % 9 + 2))
  done; exit 1
}
main; exit
