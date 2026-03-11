from fastapi import APIRouter, Depends, status
from fastapi.responses import HTMLResponse
from sqlalchemy.orm import Session
from app.database import get_db
from app.schemas.briefing import BriefingCreate, BriefingOut, GenerateReportResponse
from app.services.briefing_service import create_briefing, get_briefing, generate_html_report, get_html_report

router = APIRouter(prefix="/briefings", tags=["briefings"])


@router.post("", response_model=BriefingOut, status_code=status.HTTP_201_CREATED)
def create(payload: BriefingCreate, db: Session = Depends(get_db)):
    return create_briefing(db, payload)


@router.get("/{briefing_id}", response_model=BriefingOut)
def retrieve(briefing_id: str, db: Session = Depends(get_db)):
    return get_briefing(db, briefing_id)


@router.post("/{briefing_id}/generate", response_model=GenerateReportResponse)
def generate(briefing_id: str, db: Session = Depends(get_db)):
    generate_html_report(db, briefing_id)
    return GenerateReportResponse(message="Report generated successfully", briefing_id=briefing_id)


@router.get("/{briefing_id}/html", response_class=HTMLResponse)
def html_report(briefing_id: str, db: Session = Depends(get_db)):
    html = get_html_report(db, briefing_id)
    return HTMLResponse(content=html)
