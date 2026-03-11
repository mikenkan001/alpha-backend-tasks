# TalentFlow – TypeScript/NestJS Candidate Document Service

## Setup

```bash
cd ts-service
npm install
```

## Run migrations

Make sure PostgreSQL is running first.

```bash
npm run migration:run
```

## Start the server

```bash
npm run start:dev
```

Server runs at http://localhost:3000

## Run tests

```bash
npm test
```

## Endpoints

All endpoints require the `x-workspace-id` header.

| Method | Path | Description |
|--------|------|-------------|
| POST | /candidates/:id/documents | Upload a document (multipart/form-data, field: `file`) |
| POST | /candidates/:id/summaries/generate | Queue LLM summary generation |
| GET | /candidates/:id/summaries | List all summaries |
| GET | /candidates/:id/summaries/:summaryId | Get a specific summary |

## Gemini API

Set `GEMINI_API_KEY` in `.env` to enable real AI summaries. Without it, a demo placeholder is used.
