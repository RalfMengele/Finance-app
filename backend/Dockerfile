FROM python:3.14.11-slim AS base
# More math threads make training this small model about 40 times slower.
ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1 OMP_NUM_THREADS=1 OPENBLAS_NUM_THREADS=1
WORKDIR /srv
COPY requirements.txt .
RUN pip install --no-cache-dir --disable-pip-version-check -r requirements.txt
COPY alembic.ini .
COPY migrations migrations
COPY app app

FROM base AS test
COPY requirements-dev.txt .
RUN pip install --no-cache-dir --disable-pip-version-check -r requirements-dev.txt
COPY tests tests
CMD ["python", "-m", "pytest", "-q", "-p", "no:cacheprovider", "--cov=app", "--cov-branch", "--cov-report=term", "--cov-report=lcov:coverage/backend.lcov", "--cov-report=xml:coverage/backend.xml"]

FROM base AS app
USER nobody
HEALTHCHECK --interval=3s --timeout=4s --retries=20 CMD ["python", "-c", "import urllib.request as u; u.urlopen('http://127.0.0.1:8000/api/health', timeout=3)"]
CMD ["sh", "-c", "alembic upgrade head && exec uvicorn app.main:app --host 0.0.0.0 --port 8000 --no-access-log"]
