# InsightOps – Python/FastAPI Briefing Report Service

## Setup

```bash
cd python-service
python -m venv venv
source venv/bin/activate   # Windows: venv\Scripts\activate
pip install -r requirements.txt
```

## Run migrations

Make sure PostgreSQL is running first (`docker compose up -d postgres` from the repo root).

```bash
alembic upgrade head
```

## Start the server

```bash
uvicorn app.main:app --reload --port 8000
```

API docs: http://localhost:8000/docs

## Run tests

```bash
pytest tests/ -v
```

## Endpoints

| Method | Path | Description |
|--------|------|-------------|
| POST | /briefings | Create a new briefing |
| GET | /briefings/{id} | Get a briefing |
| POST | /briefings/{id}/generate | Generate HTML report |
| GET | /briefings/{id}/html | Return the HTML report |
