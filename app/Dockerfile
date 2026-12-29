FROM oven/bun:1
WORKDIR /app
COPY package.json bun.lock ./
RUN bun install --frozen-lockfile
COPY . .
# Restore legacy assets without overwriting the maintained match engine and squads.
RUN cat restore-payload/chunk-*.bin | tar -xz -C /app \
  --exclude='*logic.js' \
  --exclude='*logic.d.ts' \
  --exclude='*room.ts' \
  --exclude='*worker.ts' \
  --exclude='*protocol.ts' \
  --exclude='*server.js' \
  --exclude='*build.mjs' \
  --exclude='*squads.json' \
  --exclude='*client.js' \
  --exclude='*index.html' \
  --exclude='*package.json' \
  --exclude='*bun.lock' \
  --exclude='*wrangler.toml' \
  && rm -rf restore-payload
RUN bun -e 'const squads = await Bun.file("data/squads.json").json(); const logic = await Bun.file("src/logic.js").text(); const client = await Bun.file("public/client.js").text(); const types = await Bun.file("src/logic.d.ts").text(); const server = await Bun.file("server.js").text(); if (!server.includes("const IMPORTED_SQUADS") || !server.includes("logic.viewFor(game.state, playerId, IMPORTED_SQUADS)") || !types.includes("importedSquads?: unknown[]") || squads.clubs.length < 100 || squads.clubs.find(c => c.id === "gs")?.players.length !== 37 || !logic.includes("n.gameDataVersion=10;") || !client.includes("Bu kadro 2026/27 sezon sayfasındaki ilk takım tablosundan yeniden oluşturuldu.")) throw new Error("Maintained game logic, client UI, or 2026/27 squad data was overwritten by the legacy archive"); console.log("Maintained game files verified:", squads.clubs.length, "squad records");'
RUN sed -i 's/tableHTML(m)/tableHTML(t)/' public/client.js
RUN bun run build
RUN bun -e 'const bundle = await Bun.file("dist/worker/index.js").text(); if (!bundle.includes("Uğurcan Çakır") || !bundle.includes("Victor Osimhen") || !bundle.includes("sourced_name_position")) throw new Error("Worker bundle is missing the maintained 2026/27 player data"); console.log("Worker bundle contains the maintained 2026/27 squads");'
ENV NODE_ENV=production
ENV DATA_DIR=/data
EXPOSE 3000
CMD ["bun", "run", "start"]
