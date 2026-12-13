# Railway web. Build context = repo root (RAILWAY_DOCKERFILE_PATH=web/Dockerfile): web imports ../contract.
FROM node:22-slim
WORKDIR /app
COPY web/package.json web/package-lock.json web/
RUN cd web && npm ci
COPY contract contract
COPY web web
# WORKER_URL (e.g. http://worker.railway.internal:8000) => /api and /media are proxied to the worker
ARG WORKER_URL
ENV WORKER_URL=$WORKER_URL NEXT_TELEMETRY_DISABLED=1
RUN cd web && npm run build
WORKDIR /app/web
CMD ["sh", "-c", "exec npx next start -p ${PORT:-3000}"]
