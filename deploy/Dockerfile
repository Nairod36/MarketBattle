FROM node:24-alpine
WORKDIR /srv
COPY package.json server.mjs ./
COPY game/engine.ts game/rooms.ts ./game/
COPY local/db.mjs ./local/
COPY drizzle/0000_rooms.sql ./drizzle/
COPY web/ ./web/
COPY licenses/ ./licenses/
ENV NODE_ENV=production DB_PATH=/data/rooms.db
USER node
ENTRYPOINT ["node", "server.mjs"]
