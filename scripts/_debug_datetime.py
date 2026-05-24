#!/usr/bin/env python3
from __future__ import annotations

import sys
import traceback
from datetime import date
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

from backend.db.session import SessionLocal  # noqa: E402
from backend.core.config import get_settings, validate_production_database_safety  # noqa: E402
from backend.pipeline.extract.mp_api_client import MercadoPublicoClient  # noqa: E402
from backend.pipeline.extract.mp_api_config import from_app_settings  # noqa: E402
from backend.pipeline.orchestration.daily_pipeline import run_mp_api_daily_notice_pipeline  # noqa: E402


app_settings = get_settings()
validate_production_database_safety(app_settings.app_env, app_settings.database_url)
mp_settings = from_app_settings(app_settings)
client = MercadoPublicoClient(settings=mp_settings)
target_date = date(2026, 5, 20)
with SessionLocal() as session:
    try:
        summary = run_mp_api_daily_notice_pipeline(
            session,
            client=client,
            target_date=target_date,
            window_days=2,
            requested_by="debug",
            max_requests=2,
        )
        session.commit()
        print("SUCCESS", summary)
    except Exception as exc:
        traceback.print_exc()
        session.rollback()
        print("FAILED", exc)
        sys.exit(1)
