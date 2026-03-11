import pytest


BRIEFING_PAYLOAD = {
    "company_name": "Apple Inc.",
    "ticker": "AAPL",
    "sector": "Technology",
    "analyst_name": "Sarah Chen",
    "summary": "Apple continues to demonstrate resilience across its product and services segments. The company's expansion into financial services and spatial computing represents significant long-term opportunity.",
    "recommendation": "buy",
    "key_points": [
        "Services revenue grew 16% YoY to $24.2B, now representing 26% of total revenue",
        "iPhone 15 cycle showing stronger-than-expected upgrade rates in emerging markets",
        "Vision Pro launch positions Apple at the forefront of the spatial computing category"
    ],
    "risks": [
        "Regulatory headwinds in EU regarding App Store monopoly concerns",
        "China revenue concentration risk amid ongoing geopolitical tensions"
    ],
    "metrics": [
        {"name": "P/E Ratio", "value": "28.4x"},
        {"name": "Revenue (TTM)", "value": "$385.6B"},
        {"name": "EPS (TTM)", "value": "$6.57"},
        {"name": "Market Cap", "value": "$2.87T"}
    ]
}


def test_create_briefing(client):
    res = client.post("/briefings", json=BRIEFING_PAYLOAD)
    assert res.status_code == 201
    data = res.json()
    assert data["ticker"] == "AAPL"
    assert data["recommendation"] == "buy"
    assert len(data["key_points"]) == 3
    assert len(data["risks"]) == 2
    assert len(data["metrics"]) == 4


def test_create_briefing_invalid_recommendation(client):
    payload = {**BRIEFING_PAYLOAD, "recommendation": "neutral"}
    res = client.post("/briefings", json=payload)
    assert res.status_code == 422


def test_create_briefing_too_few_key_points(client):
    payload = {**BRIEFING_PAYLOAD, "key_points": ["Only one point"]}
    res = client.post("/briefings", json=payload)
    assert res.status_code == 422


def test_create_briefing_no_risks(client):
    payload = {**BRIEFING_PAYLOAD, "risks": []}
    res = client.post("/briefings", json=payload)
    assert res.status_code == 422


def test_create_briefing_duplicate_metric_names(client):
    payload = {**BRIEFING_PAYLOAD, "metrics": [{"name": "P/E", "value": "28x"}, {"name": "P/E", "value": "30x"}]}
    res = client.post("/briefings", json=payload)
    assert res.status_code == 422


def test_get_briefing(client):
    create_res = client.post("/briefings", json=BRIEFING_PAYLOAD)
    briefing_id = create_res.json()["id"]

    res = client.get(f"/briefings/{briefing_id}")
    assert res.status_code == 200
    assert res.json()["id"] == briefing_id
    assert res.json()["company_name"] == "Apple Inc."


def test_get_briefing_not_found(client):
    res = client.get("/briefings/nonexistent-id-abc")
    assert res.status_code == 404


def test_generate_html_report(client):
    create_res = client.post("/briefings", json=BRIEFING_PAYLOAD)
    briefing_id = create_res.json()["id"]

    gen_res = client.post(f"/briefings/{briefing_id}/generate")
    assert gen_res.status_code == 200
    assert gen_res.json()["briefing_id"] == briefing_id


def test_get_html_report(client):
    create_res = client.post("/briefings", json=BRIEFING_PAYLOAD)
    briefing_id = create_res.json()["id"]
    client.post(f"/briefings/{briefing_id}/generate")

    html_res = client.get(f"/briefings/{briefing_id}/html")
    assert html_res.status_code == 200
    assert "Apple Inc." in html_res.text
    assert "<!DOCTYPE html>" in html_res.text


def test_get_html_before_generate(client):
    create_res = client.post("/briefings", json=BRIEFING_PAYLOAD)
    briefing_id = create_res.json()["id"]

    res = client.get(f"/briefings/{briefing_id}/html")
    assert res.status_code == 404


def test_health(client):
    res = client.get("/health")
    assert res.status_code == 200
