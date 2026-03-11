from fastapi import FastAPI
from app.routes.briefings import router as briefings_router

app = FastAPI(title="InsightOps – Briefing Report Service", version="1.0.0")

app.include_router(briefings_router)


@app.get("/health")
def health():
    return {"status": "ok"}
