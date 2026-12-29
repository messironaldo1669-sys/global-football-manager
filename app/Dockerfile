FROM oven/bun:1
WORKDIR /app
COPY package.json bun.lock ./
RUN bun install --frozen-lockfile
COPY . .
RUN cat restore-payload/chunk-*.bin | tar -xz -C /app && rm -rf restore-payload
# Keep the maintained game engine and squad data from the repository; the restore archive is legacy.
COPY src/logic.js ./src/logic.js
COPY data/squads.json ./data/squads.json
RUN sed -i 's/tableHTML(m)/tableHTML(t)/' public/client.js
RUN bun run build
ENV NODE_ENV=production
ENV DATA_DIR=/data
EXPOSE 3000
CMD ["bun", "run", "start"]
