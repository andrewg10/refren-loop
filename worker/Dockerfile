# Railway worker. Build context = repo root (RAILWAY_DOCKERFILE_PATH=worker/Dockerfile).
# Media (song videos + rendered clips) lives on a volume mounted at /app/worker/media, not in the image.
FROM python:3.13-slim
RUN apt-get update && apt-get install -y --no-install-recommends ffmpeg curl && apt-get clean
WORKDIR /app
COPY worker/requirements.txt worker/requirements.txt
RUN pip install --no-cache-dir -r worker/requirements.txt
COPY worker/app worker/app
COPY worker/assets worker/assets
WORKDIR /app/worker
# "::" = IPv4 + IPv6, so web reaches it over Railway's private network
CMD ["sh", "-c", "exec uvicorn app.main:app --host :: --port ${PORT:-8000}"]
