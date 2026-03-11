# Backend Engineering Assessment - Alpha Investments

This repository contains two backend services:
- **InsightOps (Python/FastAPI)** - Briefing report generator
- **TalentFlow (TypeScript/NestJS)** - Candidate document analysis with AI

## Prerequisites

- Python 3.12+
- Node.js 22+
- npm
- PostgreSQL 18 (installed locally)

## Quick Start

### 1. Database Setup

```bash
# Create the database
"C:\Program Files\PostgreSQL\18\bin\createdb" -U postgres assessment_db
```

### 2. Python Service (InsightOps) - Port 8000

```bash
cd python-service

# Setup virtual environment
python -m venv venv
venv\Scripts\activate  # Windows
# source venv/bin/activate  # Mac/Linux

# Install dependencies
pip install -r requirements.txt

# Run migrations
alembic upgrade head

# Start service
uvicorn app.main:app --reload --port 8000
```

The API will be available at http://localhost:8000/docs

### 3. TypeScript Service (TalentFlow) - Port 3000

```bash
cd ts-service

# Install dependencies
npm install

# Create .env file
echo DATABASE_URL=postgresql://postgres:postgres@localhost:5432/assessment_db > .env
echo GEMINI_API_KEY=your_gemini_api_key_here >> .env
echo PORT=3000 >> .env

# Run migrations
npm run migration:run

# Start service
npm run start:dev
```

The API will be available at http://localhost:3000

## API Endpoints

### Python Service (Briefings)

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/briefings` | Create a new briefing |
| GET | `/briefings/{id}` | Retrieve a briefing |
| POST | `/briefings/{id}/generate` | Generate HTML report |
| GET | `/briefings/{id}/html` | Get generated HTML |

Example request:
```json
POST /briefings
{
  "company_name": "Tesla Inc",
  "ticker": "tsla",
  "sector": "Automotive",
  "analyst_name": "John Smith",
  "summary": "Strong quarterly results...",
  "recommendation": "buy",
  "key_points": ["Point 1", "Point 2"],
  "risks": ["Risk 1"],
  "metrics": [
    {"name": "Revenue", "value": "$96.8B"}
  ]
}
```

### TypeScript Service (Candidates)

All requests require header: `x-workspace-id: workspace-1`

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/candidates/{candidateId}/documents` | Upload document |
| POST | `/candidates/{candidateId}/summaries/generate` | Queue summary generation |
| GET | `/candidates/{candidateId}/summaries` | List all summaries |
| GET | `/candidates/{candidateId}/summaries/{summaryId}` | Get specific summary |
| GET | `/candidates/{candidateId}/documents` | List all documents |

## Running Tests

### Python Tests
```bash
cd python-service
pytest tests/ -v
```

### TypeScript Tests
```bash
cd ts-service
npm test
npm run test:e2e
```

## Database Schema

### Python Service Tables
- `briefings` - Main briefing records
- `key_points` - Key points (one-to-many)
- `risks` - Risk factors (one-to-many)
- `metrics` - Financial metrics (one-to-many)

### TypeScript Service Tables
- `candidate_documents` - Uploaded documents with metadata
- `candidate_summaries` - AI-generated summaries with status tracking

## Assumptions & Tradeoffs

1. **File Storage**: Documents are stored as bytea in PostgreSQL (simpler than S3 for local development)
2. **Queue System**: In-memory queue used instead of Redis/RabbitMQ (simpler for assessment)
3. **Authentication**: Workspace-based via headers (matches starter pattern)
4. **LLM Integration**: Gemini 1.5 Flash with fallback mock responses when API key not configured
5. **Error Handling**: Basic error handling with appropriate HTTP status codes

## Environment Variables

### Python Service (.env)
```
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/assessment_db
```

### TypeScript Service (.env)
```
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/assessment_db
GEMINI_API_KEY=your_key_here (optional - falls back to mock responses)
PORT=3000
```

## Troubleshooting

### PostgreSQL Connection Issues
```bash
# Test connection
"C:\Program Files\PostgreSQL\18\bin\psql" -U postgres -d assessment_db -c "SELECT 1"
```

### Migration Failures
If migrations fail with "type already exists":
```bash
# Drop existing types
"C:\Program Files\PostgreSQL\18\bin\psql" -U postgres -d assessment_db -c "DROP TYPE IF EXISTS document_type_enum CASCADE; DROP TYPE IF EXISTS summary_status_enum CASCADE;"
# Re-run migrations
npm run migration:run
```

### Port Already in Use
Change ports in .env files or terminate processes using the ports.

---

# Design Decisions & Notes

## Design Decisions

### 1. Database Schema

**Python Service:**
- Used separate tables for key_points, risks, and metrics instead of JSON fields
- Added `display_order` column to preserve order of key points and risks
- Used UUIDs instead of integers for IDs (better for distributed systems)
- Added foreign key constraints with CASCADE delete

**TypeScript Service:**
- Stored file data as `bytea` in PostgreSQL (simpler than S3 for local development)
- Used enum types for document_type and summary_status
- Added workspace_id to every table for isolation
- Stored document_ids as JSON string in summaries table

### 2. API Design

- Followed REST conventions with proper HTTP status codes
- Used Pydantic for request validation in Python
- Used class-validator for DTO validation in TypeScript
- All TypeScript endpoints require workspace header for isolation

### 3. Async Processing

- Implemented simple in-memory queue for summary generation
- Queue processes jobs every 5 seconds
- Status tracking: pending → processing → completed/failed
- Mock responses when Gemini API key not configured

### 4. HTML Generation (Python)

- Used Jinja2 templates with proper CSS styling
- Added service layer to transform data before rendering
- Included timestamp and report ID in footer
- Safe HTML escaping to prevent XSS

### 5. Access Control

- Workspace-based isolation using `x-workspace-id` header
- All queries filter by workspace_id
- Matches starter's fake auth pattern

## Schema Reference

### Python Service Tables

```sql
briefings (id, company_name, ticker, sector, analyst_name, summary, recommendation, generated_at, html_content)
key_points (id, briefing_id, point, display_order)
risks (id, briefing_id, risk, display_order)
metrics (id, briefing_id, name, value)
```

- Normalized design avoids data duplication
- display_order preserves user's intended ordering
- Unique constraint on (briefing_id, name) ensures metric names are unique

### TypeScript Service Tables

```sql
candidate_documents (id, candidate_id, workspace_id, file_name, mime_type, file_size, file_data, document_type)
candidate_summaries (id, candidate_id, workspace_id, document_ids, status, content, error_message, model_used)
```

- Bytea storage for files keeps everything in one place
- Status enum tracks async processing state
- document_ids stored as text (JSON array) for flexibility
- workspace_id on all tables for easy filtering

## What I Would Improve With More Time

### 1. Production-Ready Queue
- Replace in-memory queue with Redis/Bull
- Add retry logic with exponential backoff
- Add dead letter queue for failed jobs
- Add job monitoring dashboard

### 2. File Storage
- Use cloud storage (S3, Google Cloud Storage) instead of database
- Add file size limits and virus scanning
- Implement file type validation
- Add CDN for faster delivery

### 3. Authentication & Authorization
- Replace header-based auth with JWT
- Add proper user management
- Implement role-based access control
- Add API key rate limiting

### 4. Testing
- Add more integration tests
- Add end-to-end tests
- Add load tests for queue processing
- Test concurrent summary generation

### 5. Documentation
- Add OpenAPI/Swagger for TypeScript service
- Add API examples in README
- Add sequence diagrams for async flow
- Document error codes and handling

### 6. Monitoring & Observability
- Add structured logging
- Add metrics (request count, latency, error rate)
- Add health check endpoints
- Add distributed tracing

### 7. Error Handling
- More specific error messages
- Add validation error details
- Better error recovery in queue worker
- Graceful degradation when AI service fails

### 8. Performance
- Add pagination for list endpoints
- Add database indexes for frequent queries
- Implement caching for frequently accessed data
- Optimize file upload for large files

### 9. Developer Experience
- Add Docker Compose for easy setup
- Add pre-commit hooks for linting
- Add CI/CD pipeline
- Add database seed data for testing

### 10. Features
- Add support for multiple file uploads
- Add email notifications when summary is ready
- Add export to PDF for briefings
- Add version history for summaries
- Add collaborative editing for briefings

## Lessons Learned

1. **Column naming consistency** is critical - database snake_case vs TypeScript camelCase caused initial errors
2. **Migration management** - need better error handling for failed migrations
3. **Windows path issues** - spaces in usernames require quotes
4. **PowerShell differences** - -Form parameter not available in all versions

## Time Spent

- Python Service: ~4 hours
- TypeScript Service: ~6 hours
- Debugging & Testing: ~2 hours
- Documentation: ~1 hour
