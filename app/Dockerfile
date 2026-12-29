FROM oven/bun:1
WORKDIR /app
COPY package.json bun.lock ./
RUN bun install --frozen-lockfile
COPY . .
# Restore legacy assets without overwriting the maintained match engine and squads.
RUN cat restore-payload/chunk-*.bin | tar -xz -C /app --exclude='src/logic.js' --exclude='data/squads.json' && rm -rf restore-payload
RUN sed -i 's/tableHTML(m)/tableHTML(t)/' public/client.js
RUN bun run build
ENV NODE_ENV=production
ENV DATA_DIR=/data
EXPOSE 3000
CMD ["bun", "run", "start"]
