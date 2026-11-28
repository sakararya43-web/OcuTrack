FROM python:3.12-slim

# System dependencies for OpenCV headless and build tools
RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Cache dependencies
COPY backend/requirements.txt ./backend/requirements.txt
COPY pyproject.toml ./

RUN pip install --no-cache-dir --upgrade pip && \
    pip install --no-cache-dir -r backend/requirements.txt && \
    pip install --no-cache-dir -e .

# Copy application source code
COPY . .

# Set working directory to backend so app package is at root of sys.path
WORKDIR /app/backend

# Default port for Render or local docker run
ENV PORT=8000
EXPOSE 8000

CMD ["sh", "-c", "uvicorn app.main:app --host 0.0.0.0 --port ${PORT}"]
