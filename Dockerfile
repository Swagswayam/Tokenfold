FROM node:24-bookworm-slim
WORKDIR /app
RUN apt-get update && apt-get install -y --no-install-recommends fonts-dejavu-core && rm -rf /var/lib/apt/lists/* && mkdir /data && chown node /data
COPY package*.json ./
RUN npm ci
COPY src src
COPY tsconfig.json ./
RUN npm run build && npm prune --omit=dev
COPY public public
ENV DB_PATH=/data/tokenfold.sqlite
USER node
EXPOSE 3000
CMD ["node","dist/server.js"]
