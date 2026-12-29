FROM oven/bun:1
WORKDIR /app
COPY package.json bun.lock ./
RUN bun install --frozen-lockfile
COPY . .
# Preserve maintained files: the legacy restore archive contains stale copies.
RUN mkdir -p /tmp/current-source && cp /app/src/logic.js /tmp/current-source/logic.js && cp /app/data/squads.json /tmp/current-source/squads.json && cat /app/restore-payload/chunk-*.bin | tar -xz -C /app && cp /tmp/current-source/logic.js /app/src/logic.js && cp /tmp/current-source/squads.json /app/data/squads.json && rm -rf /tmp/current-source /app/restore-payload
RUN sed -i 's/tableHTML(m)/tableHTML(t)/' public/client.js
RUN bun run build
ENV NODE_ENV=production
ENV DATA_DIR=/data
EXPOSE 3000
CMD ["bun", "run", "start"]
