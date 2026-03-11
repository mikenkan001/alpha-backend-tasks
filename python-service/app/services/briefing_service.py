from sqlalchemy.orm import Session
from fastapi import HTTPException
from app.models.briefing import Briefing, BriefingKeyPoint, BriefingRisk, BriefingMetric
from app.schemas.briefing import BriefingCreate, BriefingOut, MetricOut
from app.templates.renderer import render_briefing_html


def create_briefing(db: Session, data: BriefingCreate) -> BriefingOut:
    briefing = Briefing(
        company_name=data.company_name,
        ticker=data.ticker,
        sector=data.sector,
        analyst_name=data.analyst_name,
        summary=data.summary,
        recommendation=data.recommendation,
    )
    db.add(briefing)
    db.flush()

    for i, point in enumerate(data.key_points):
        db.add(BriefingKeyPoint(briefing_id=briefing.id, content=point, order_index=i))

    for i, risk in enumerate(data.risks):
        db.add(BriefingRisk(briefing_id=briefing.id, content=risk, order_index=i))

    if data.metrics:
        for metric in data.metrics:
            db.add(BriefingMetric(briefing_id=briefing.id, name=metric.name, value=metric.value))

    db.commit()
    db.refresh(briefing)
    return _to_schema(briefing)


def get_briefing(db: Session, briefing_id: str) -> BriefingOut:
    briefing = db.query(Briefing).filter(Briefing.id == briefing_id).first()
    if not briefing:
        raise HTTPException(status_code=404, detail="Briefing not found")
    return _to_schema(briefing)


def generate_html_report(db: Session, briefing_id: str) -> str:
    briefing = db.query(Briefing).filter(Briefing.id == briefing_id).first()
    if not briefing:
        raise HTTPException(status_code=404, detail="Briefing not found")

    html = render_briefing_html(briefing)
    briefing.generated_html = html
    db.commit()
    return html


def get_html_report(db: Session, briefing_id: str) -> str:
    briefing = db.query(Briefing).filter(Briefing.id == briefing_id).first()
    if not briefing:
        raise HTTPException(status_code=404, detail="Briefing not found")
    if not briefing.generated_html:
        raise HTTPException(status_code=404, detail="HTML report not yet generated. Call POST /briefings/{id}/generate first.")
    return briefing.generated_html


def _to_schema(briefing: Briefing) -> BriefingOut:
    sorted_points = sorted(briefing.key_points, key=lambda x: x.order_index)
    sorted_risks = sorted(briefing.risks, key=lambda x: x.order_index)
    return BriefingOut(
        id=briefing.id,
        company_name=briefing.company_name,
        ticker=briefing.ticker,
        sector=briefing.sector,
        analyst_name=briefing.analyst_name,
        summary=briefing.summary,
        recommendation=briefing.recommendation,
        key_points=[p.content for p in sorted_points],
        risks=[r.content for r in sorted_risks],
        metrics=[MetricOut(id=m.id, name=m.name, value=m.value) for m in briefing.metrics],
        created_at=briefing.created_at,
        updated_at=briefing.updated_at,
    )
