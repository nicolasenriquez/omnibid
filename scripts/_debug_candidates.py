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
from backend.pipeline.transform.mp_api_read_model_bridge import select_detail_enrichment_candidates  # noqa: E402

target_date = date(2026, 5, 20)
with SessionLocal() as session:
    try:
        result = select_detail_enrichment_candidates(
            session,
            target_date=target_date,
            backfill_interval_days=7,
            max_candidates=5,
        )
        print("SUCCESS:", result)
    except Exception as exc:
        traceback.print_exc()
        print("FAILED:", exc)
        sys.exit(1)
