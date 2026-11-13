# Stage 1: install Python packages
FROM python:3.12-slim AS builder
RUN python -m venv /venv
COPY app/requirements.txt .
RUN /venv/bin/pip install --no-cache-dir -r requirements.txt

# Stage 2: small final image
FROM python:3.12-slim
RUN apt-get update && apt-get install -y --no-install-recommends curl \
    && rm -rf /var/lib/apt/lists/*

COPY --from=builder /venv /venv
COPY app/ /app
WORKDIR /app

ARG APP_VERSION=1.0
ENV APP_VERSION=${APP_VERSION} PATH="/venv/bin:$PATH"

# Never run as root
RUN useradd appuser
USER appuser

EXPOSE 8000

# Docker marks the container "healthy" only when /health returns 200
HEALTHCHECK --interval=5s --timeout=3s --retries=3 \
    CMD curl -f http://localhost:8000/health || exit 1

CMD ["gunicorn", "-b", "0.0.0.0:8000", "app:app"]
