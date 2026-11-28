"""
Database Seeding Module for OcuTrack.

Ensures non-identifying synthetic demonstration participant data is available
on application startup, container cold-starts, or fresh deployments (e.g., Render free tier).
"""

import logging
from datetime import datetime, timezone
from sqlalchemy.orm import Session

from app.db.models import (
    PatientModel,
    ConsentModel,
    AssessmentModel,
    MeasurementModel,
    ModelRunModel,
    ComparisonModel,
)

logger = logging.getLogger("ocutrack.db.seed")


def parse_utc(dt_str: str) -> datetime:
    return datetime.fromisoformat(dt_str.replace("Z", "+00:00"))


def seed_demo_data(db: Session) -> None:
    """
    Populates synthetic demonstration patients and longitudinal baseline records
    if they do not already exist in the database.
    """
    existing_patients = {p.pseudonymous_code: p for p in db.query(PatientModel).all()}

    # 1. OT-DEMO-001: Longitudinal participant with baseline and 30-day follow-up
    if "OT-DEMO-001" not in existing_patients:
        p1 = PatientModel(
            id="11111111-1111-1111-1111-111111111111",
            pseudonymous_code="OT-DEMO-001",
            age_band="50-59",
            context_notes="Synthetic demonstration profile — baseline established and 30-day follow-up",
            created_at=parse_utc("2026-10-15T09:00:00Z"),
        )
        db.add(p1)
        db.flush()

        c1 = ConsentModel(
            id="c1111111-1111-1111-1111-111111111111",
            patient_id=p1.id,
            consent_status="granted",
            purpose="hackathon_demo",
            recorded_at=parse_utc("2026-10-15T09:00:00Z"),
        )
        db.add(c1)

        # Baseline Visit 1
        a1 = AssessmentModel(
            id="a1111111-1111-1111-1111-111111111111",
            patient_id=p1.id,
            assessment_at=parse_utc("2026-10-15T09:15:00Z"),
            status="complete",
            test_type="both",
            protocol_version="ocutrack-protocol-0.1",
            device_metadata={"user_agent": "Mozilla/5.0 DemoBrowser/1.0", "screen_width": 1920, "screen_height": 1080},
            lighting_metadata={"method": "controlled_ambient", "notes": "Standard diffuse room lighting"},
            quality_status="acceptable",
            is_baseline=True,
            review_message="Baseline established. Future assessments can be compared when recording conditions are sufficiently similar.",
            created_at=parse_utc("2026-10-15T09:15:00Z"),
        )
        db.add(a1)
        db.flush()

        m1_list = [
            MeasurementModel(assessment_id=a1.id, test_type="pupil_reflex", feature_name="baseline_diameter", feature_value=4.65, unit="mm", created_at=parse_utc("2026-10-15T09:15:00Z")),
            MeasurementModel(assessment_id=a1.id, test_type="pupil_reflex", feature_name="constriction_latency", feature_value=245.0, unit="ms", created_at=parse_utc("2026-10-15T09:15:00Z")),
            MeasurementModel(assessment_id=a1.id, test_type="pupil_reflex", feature_name="constriction_velocity", feature_value=4.80, unit="mm/s", created_at=parse_utc("2026-10-15T09:15:00Z")),
            MeasurementModel(assessment_id=a1.id, test_type="pupil_reflex", feature_name="constriction_amplitude", feature_value=33.0, unit="%", created_at=parse_utc("2026-10-15T09:15:00Z")),
            MeasurementModel(assessment_id=a1.id, test_type="pupil_reflex", feature_name="dilation_velocity", feature_value=2.10, unit="mm/s", created_at=parse_utc("2026-10-15T09:15:00Z")),
            MeasurementModel(assessment_id=a1.id, test_type="smooth_pursuit", feature_name="tracking_gain", feature_value=0.95, unit="ratio", created_at=parse_utc("2026-10-15T09:15:00Z")),
            MeasurementModel(assessment_id=a1.id, test_type="smooth_pursuit", feature_name="rmse_error", feature_value=0.038, unit="norm", created_at=parse_utc("2026-10-15T09:15:00Z")),
            MeasurementModel(assessment_id=a1.id, test_type="smooth_pursuit", feature_name="saccadic_intrusions", feature_value=1.0, unit="count", created_at=parse_utc("2026-10-15T09:15:00Z")),
        ]
        db.add_all(m1_list)

        mr1 = ModelRunModel(
            assessment_id=a1.id,
            model_name="TCN-Temporal-Evaluator-v0.1",
            model_version="1.0.0",
            input_schema_version="v1",
            status="experimental",
            output={"sequence_embedding_variance": 0.079, "temporal_smoothness_index": 0.93},
            created_at=parse_utc("2026-10-15T09:15:00Z"),
        )
        db.add(mr1)

        # Follow-up Visit 2
        a2 = AssessmentModel(
            id="a2222222-2222-2222-2222-222222222222",
            patient_id=p1.id,
            assessment_at=parse_utc("2026-11-15T10:00:00Z"),
            status="complete",
            test_type="both",
            protocol_version="ocutrack-protocol-0.1",
            device_metadata={"user_agent": "Mozilla/5.0 DemoBrowser/1.0", "screen_width": 1920, "screen_height": 1080},
            lighting_metadata={"method": "controlled_ambient", "notes": "Standard diffuse room lighting"},
            quality_status="acceptable",
            is_baseline=False,
            review_message="Change detected in constriction latency, smooth pursuit gain compared with 2026-10-15 — consider repeat measurement and clinical review.",
            created_at=parse_utc("2026-11-15T10:00:00Z"),
        )
        db.add(a2)
        db.flush()

        m2_list = [
            MeasurementModel(assessment_id=a2.id, test_type="pupil_reflex", feature_name="baseline_diameter", feature_value=4.60, unit="mm", created_at=parse_utc("2026-11-15T10:00:00Z")),
            MeasurementModel(assessment_id=a2.id, test_type="pupil_reflex", feature_name="constriction_latency", feature_value=268.0, unit="ms", created_at=parse_utc("2026-11-15T10:00:00Z")),
            MeasurementModel(assessment_id=a2.id, test_type="pupil_reflex", feature_name="constriction_velocity", feature_value=4.70, unit="mm/s", created_at=parse_utc("2026-11-15T10:00:00Z")),
            MeasurementModel(assessment_id=a2.id, test_type="pupil_reflex", feature_name="constriction_amplitude", feature_value=31.5, unit="%", created_at=parse_utc("2026-11-15T10:00:00Z")),
            MeasurementModel(assessment_id=a2.id, test_type="pupil_reflex", feature_name="dilation_velocity", feature_value=2.05, unit="mm/s", created_at=parse_utc("2026-11-15T10:00:00Z")),
            MeasurementModel(assessment_id=a2.id, test_type="smooth_pursuit", feature_name="tracking_gain", feature_value=0.84, unit="ratio", created_at=parse_utc("2026-11-15T10:00:00Z")),
            MeasurementModel(assessment_id=a2.id, test_type="smooth_pursuit", feature_name="rmse_error", feature_value=0.051, unit="norm", created_at=parse_utc("2026-11-15T10:00:00Z")),
            MeasurementModel(assessment_id=a2.id, test_type="smooth_pursuit", feature_name="saccadic_intrusions", feature_value=3.0, unit="count", created_at=parse_utc("2026-11-15T10:00:00Z")),
        ]
        db.add_all(m2_list)

        cmp = ComparisonModel(
            patient_id=p1.id,
            current_assessment_id=a2.id,
            baseline_assessment_id=a1.id,
            comparable=True,
            feature_deltas={
                "constriction_latency": {"delta": 23.0, "unit": "ms", "direction": "increased"},
                "constriction_velocity": {"delta": -0.10, "unit": "mm/s", "direction": "stable"},
                "tracking_gain": {"delta": -0.11, "unit": "ratio", "direction": "decreased"},
            },
            reason=None,
            review_message="Change detected in constriction latency, smooth pursuit gain compared with 2026-10-15 — consider repeat measurement and clinical review.",
            created_at=parse_utc("2026-11-15T10:00:00Z"),
        )
        db.add(cmp)

    # 2. OT-DEMO-002: Single baseline participant
    if "OT-DEMO-002" not in existing_patients:
        p2 = PatientModel(
            id="33333333-3333-3333-3333-333333333333",
            pseudonymous_code="OT-DEMO-002",
            age_band="60-69",
            context_notes="Synthetic demonstration profile — baseline visit only",
            created_at=parse_utc("2026-11-16T08:30:00Z"),
        )
        db.add(p2)
        db.flush()

        c2 = ConsentModel(
            id="c3333333-3333-3333-3333-333333333333",
            patient_id=p2.id,
            consent_status="granted",
            purpose="hackathon_demo",
            recorded_at=parse_utc("2026-11-16T08:30:00Z"),
        )
        db.add(c2)

    # 3. OT-8515: Demo session participant (preserves active browser session IDs)
    if "OT-8515" not in existing_patients:
        p3 = PatientModel(
            id="e1b948d0-94c5-491b-b4d7-c019ad705d0a",
            pseudonymous_code="OT-8515",
            age_band="30-39",
            context_notes="Research protocol session participant",
            created_at=datetime.now(timezone.utc),
        )
        db.add(p3)
        db.flush()

        c3 = ConsentModel(
            patient_id=p3.id,
            consent_status="granted",
            purpose="hackathon_demo_evaluation",
            recorded_at=datetime.now(timezone.utc),
        )
        db.add(c3)

    # 4. Canonical evaluation participants (OT-5442, OT-8167, OT-7026)
    extra_participants = [
        ("d53185e7-b9ed-4eff-9a10-73433bb4a6e0", "OT-5442", "40-49"),
        ("f04f945b-a202-48b0-975c-6ad1acf051ac", "OT-8167", "50-59"),
        ("432318af-34d8-40e3-b528-1ec457c080a4", "OT-7026", "20-29"),
    ]
    for pid, code, age in extra_participants:
        if code not in existing_patients:
            p = PatientModel(
                id=pid,
                pseudonymous_code=code,
                age_band=age,
                context_notes="Demonstration evaluation participant",
                created_at=datetime.now(timezone.utc),
            )
            db.add(p)
            db.flush()
            c = ConsentModel(
                patient_id=p.id,
                consent_status="granted",
                purpose="hackathon_demo_evaluation",
                recorded_at=datetime.now(timezone.utc),
            )
            db.add(c)

    db.commit()
    logger.info("Demo data verification/seed complete.")
