# Puts what is translated so far on the branch. Runs every 10 minutes and at the end; uses S (site) and L (language).
cd "$GITHUB_WORKSPACE"; exec 9> /tmp/save.lock; flock 9
W=m/portfolio/sites/$S/i18n; mkdir -p out/$S/work; cp $W/$L.mjs out/$S/ 2>/dev/null; cp $W/work/$L.json out/$S/work/ 2>/dev/null; tail -40 ~/l/adapter.log > out/$S/work/$L.log 2>/dev/null
git config user.name translate; git config user.email noreply@github.com; git add out; git commit -qm "$S $L"
for i in $(seq 12); do git pull -q --rebase && git push -q && exit 0; sleep $((RANDOM % 9 + 2)); done; exit 1
