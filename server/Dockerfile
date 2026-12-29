# Build from the repository root: docker build -f server/Dockerfile -t kabaha .
FROM node:22-slim
WORKDIR /app
COPY server/package.json server/package-lock.json server/
RUN cd server && npm ci --omit=dev
COPY . .
RUN mkdir -p /data && chown node:node /data
USER node
ENV DATA_DIR=/data PORT=8080 NODE_ENV=production NODE_OPTIONS=--disable-warning=ExperimentalWarning
VOLUME /data
EXPOSE 8080
CMD ["node", "server/index.mjs"]
