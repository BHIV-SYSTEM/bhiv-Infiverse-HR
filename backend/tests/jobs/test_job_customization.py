"""Focused tests for friendly job codes and salary range options.

Run from the repository root:
    python -m pytest backend/tests/jobs/test_job_customization.py -q
"""

import os
import re
import sys

import pytest

BACKEND_DIR = os.path.dirname(
    os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
)
GATEWAY_DIR = os.path.join(BACKEND_DIR, "services", "gateway")
for path in (BACKEND_DIR, GATEWAY_DIR):
    if path not in sys.path:
        sys.path.insert(0, path)

from fastapi import HTTPException  # noqa: E402

from app.main import JobCreate, _generate_job_code, _job_reference, _validate_job_salary  # noqa: E402


BASE_JOB = {
    "title": "Backend Engineer",
    "department": "Engineering",
    "location": "Remote",
    "experience_level": "mid",
    "requirements": "Python",
    "description": "Build secure services",
}


def test_job_code_and_salary_options_are_normalized():
    job = JobCreate(
        **BASE_JOB,
        job_code="  dev/2026 q1  ",
        salary_min=80000,
        salary_max=120000,
        salary_currency="rs",
        salary_period="per month",
    )

    assert job.job_code == "DEV-2026-Q1"
    assert job.salary_currency == "INR"
    assert job.salary_period == "monthly"


def test_salary_defaults_keep_existing_behaviour():
    job = JobCreate(**BASE_JOB)

    assert job.job_code is None  # route generates one when blank
    assert job.salary_currency == "INR"
    assert job.salary_period == "annual"


def test_invalid_salary_options_are_rejected():
    with pytest.raises(ValueError):
        JobCreate(**BASE_JOB, salary_currency="RUPEES!!")
    with pytest.raises(ValueError):
        JobCreate(**BASE_JOB, salary_period="weekly")
    with pytest.raises(ValueError):
        JobCreate(**BASE_JOB, job_code="X" * 33)


def test_inverted_salary_range_is_rejected():
    job = JobCreate(**BASE_JOB, salary_min=120000, salary_max=80000)

    with pytest.raises(HTTPException) as exc:
        _validate_job_salary(job)
    assert exc.value.status_code == 422


def test_generated_job_code_is_short_and_readable():
    code = _generate_job_code()

    assert re.fullmatch(r"[0-9A-F]{6}", code)


def test_job_reference_shortens_legacy_object_ids():
    assert _job_reference({"job_code": "DEV-2026-Q1"}) == "DEV-2026-Q1"
    assert _job_reference({"_id": "6af058bb873b013ca54f0d3c"}) == "6AF058"
    assert _job_reference({"id": "6af058bb873b013ca54f0d3c"}) == "6AF058"
    assert _job_reference({}) == "N/A"
