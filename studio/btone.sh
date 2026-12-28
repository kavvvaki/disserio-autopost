cd /home/claude/studio; node build.mjs tone && mkdir -p out/tone && mv out/tone.html out/tone/index.html && rm -rf out/tone/a && cp -r tone/a out/tone/a; du -sh out/tone | cut -f1
