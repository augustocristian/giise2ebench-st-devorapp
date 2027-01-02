FROM python:3.12.16-slim@sha256:df5f432ededef71dda688441d1e57f631b2427541ac6cce5cf65da41745d3f76

# Create a non-privileged user and configure workdir
RUN useradd -u 10001 -m appuser

WORKDIR /app
RUN chown appuser:appuser /app

# Install PostgreSQL runtime and build dependencies
RUN apt-get update && apt-get install -y --no-install-recommends \
        libpq-dev gcc && \
    rm -rf /var/lib/apt/lists/*

RUN pip install --no-cache-dir poetry

# Switch to non-root user
USER appuser

ENV POETRY_VIRTUALENVS_IN_PROJECT=true

# Install dependencies (no dev/test tooling in the runtime image)
COPY --chown=appuser:appuser pyproject.toml poetry.lock* ./
RUN poetry install --without dev

# Copy source code (explicit list avoids including sensitive files)
COPY --chown=appuser:appuser main.py ./
COPY --chown=appuser:appuser models/ ./models/
COPY --chown=appuser:appuser places_cache.json ./places_cache.json

EXPOSE 8001
CMD ["poetry", "run", "uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8001"]
