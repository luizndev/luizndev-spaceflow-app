FROM node:24-alpine AS base
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1

FROM base AS dependencies
ENV CYPRESS_INSTALL_BINARY=0
COPY package.json package-lock.json prisma.config.ts ./
COPY prisma ./prisma
RUN npm ci --no-audit --no-fund

FROM base AS builder
COPY --from=dependencies /app/node_modules ./node_modules
COPY . .
ENV BUILD_STANDALONE=true
RUN npm run build

FROM base AS migrator
COPY package-lock.json /tmp/package-lock.json
RUN version() { node -p "require('/tmp/package-lock.json').packages['node_modules/$1'].version"; } \
  && npm init --yes > /dev/null \
  && npm install --no-audit --no-fund "prisma@$(version prisma)" "dotenv@$(version dotenv)"
COPY prisma.config.ts ./
COPY prisma ./prisma

FROM base AS runner
ENV NODE_ENV=production HOSTNAME=0.0.0.0 PORT=3000
COPY --from=migrator --chown=node:node /app /migrator
COPY --from=builder --chown=node:node /app/.next/standalone ./
COPY --from=builder --chown=node:node /app/.next/static ./.next/static
COPY --from=builder --chown=node:node /app/public ./public
COPY --chown=node:node docker-entrypoint.sh /usr/local/bin/docker-entrypoint.sh
RUN chmod 755 /usr/local/bin/docker-entrypoint.sh
USER node
EXPOSE 3000
HEALTHCHECK --interval=15s --timeout=5s --start-period=40s --retries=5 \
  CMD wget -qO- http://127.0.0.1:3000/api > /dev/null || exit 1
ENTRYPOINT ["docker-entrypoint.sh"]
CMD ["node", "server.js"]
