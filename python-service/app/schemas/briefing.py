from datetime import datetime
from typing import Optional
from pydantic import BaseModel, field_validator, model_validator


VALID_RECOMMENDATIONS = {"buy", "sell", "hold", "strong buy", "strong sell"}


class MetricIn(BaseModel):
    name: str
    value: str


class BriefingCreate(BaseModel):
    company_name: str
    ticker: str
    sector: str
    analyst_name: str
    summary: str
    recommendation: str
    key_points: list[str]
    risks: list[str]
    metrics: Optional[list[MetricIn]] = None

    @field_validator("recommendation")
    @classmethod
    def validate_recommendation(cls, v: str) -> str:
        if v.lower() not in VALID_RECOMMENDATIONS:
            raise ValueError(f"recommendation must be one of: {', '.join(VALID_RECOMMENDATIONS)}")
        return v.lower()

    @field_validator("key_points")
    @classmethod
    def validate_key_points(cls, v: list[str]) -> list[str]:
        if len(v) < 2:
            raise ValueError("at least 2 key_points required")
        for point in v:
            if not point.strip():
                raise ValueError("key_points cannot contain empty strings")
        return v

    @field_validator("risks")
    @classmethod
    def validate_risks(cls, v: list[str]) -> list[str]:
        if len(v) < 1:
            raise ValueError("at least 1 risk required")
        for risk in v:
            if not risk.strip():
                raise ValueError("risks cannot contain empty strings")
        return v

    @field_validator("ticker")
    @classmethod
    def validate_ticker(cls, v: str) -> str:
        if not v.strip():
            raise ValueError("ticker cannot be empty")
        return v.upper().strip()

    @model_validator(mode="after")
    def validate_metric_names_unique(self):
        if self.metrics:
            names = [m.name for m in self.metrics]
            if len(names) != len(set(names)):
                raise ValueError("metric names must be unique")
        return self


class MetricOut(BaseModel):
    id: str
    name: str
    value: str

    model_config = {"from_attributes": True}


class BriefingOut(BaseModel):
    id: str
    company_name: str
    ticker: str
    sector: str
    analyst_name: str
    summary: str
    recommendation: str
    key_points: list[str]
    risks: list[str]
    metrics: list[MetricOut]
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


class GenerateReportResponse(BaseModel):
    message: str
    briefing_id: str
