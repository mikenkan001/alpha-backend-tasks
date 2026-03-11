from pathlib import Path
from jinja2 import Environment, FileSystemLoader
from app.models.briefing import Briefing

_templates_dir = Path(__file__).parent
_env = Environment(loader=FileSystemLoader(str(_templates_dir)), autoescape=True)


def render_briefing_html(briefing: Briefing) -> str:
    template = _env.get_template("briefing_report.html")
    sorted_points = sorted(briefing.key_points, key=lambda x: x.order_index)
    sorted_risks = sorted(briefing.risks, key=lambda x: x.order_index)
    return template.render(
        briefing=briefing,
        key_points=[p.content for p in sorted_points],
        risks=[r.content for r in sorted_risks],
        metrics=briefing.metrics,
    )
