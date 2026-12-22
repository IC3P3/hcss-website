# Builder Stage
FROM node:26.15.0-slim@sha256:d1bc497dd8ceb2b022365a924f667bca16d1cfe64079911ede70f426a8346818 AS builder

WORKDIR /app
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./

RUN npm install -g pnpm@"$(node -p 'require("./package.json").packageManager.split("@")[1]')"

RUN pnpm i

COPY . .

# Bundle to JS so these still run after dev deps are pruned; native modules stay external.
RUN pnpm exec esbuild scripts/migrate.ts scripts/seed-production.ts \
    --bundle --platform=node --format=esm --outdir=. --out-extension:.js=.mjs \
    --external:argon2 --external:better-sqlite3

# Throwaway value
ENV DATABASE_URL="/tmp/build.sqlite"
RUN pnpm run build && \
    pnpm prune --production

# Runner Stage
FROM node:26.15.0-slim@sha256:d1bc497dd8ceb2b022365a924f667bca16d1cfe64079911ede70f426a8346818
WORKDIR /app

# DB and uploads both live on the persistent volume mounted at /data; the
# migrator builds the schema there at startup (no DB baked into the image).
ENV DATABASE_URL="/data/website-data.sqlite"
ENV UPLOAD_PATH="/data/upload"

COPY --from=builder /app/build .
COPY --from=builder /app/node_modules node_modules/
COPY --from=builder /app/drizzle drizzle/
COPY --from=builder /app/migrate.mjs .
COPY --from=builder /app/seed-production.mjs .
COPY package.json .

COPY entrypoint.sh .
RUN chmod +x entrypoint.sh

EXPOSE 3000
ENV NODE_ENV="production"
# Body size is capped at the reverse proxy (nginx client_max_body_size), not here.
ENV BODY_SIZE_LIMIT="Infinity"

ENTRYPOINT [ "/app/entrypoint.sh" ]
CMD [ "node", "." ]
