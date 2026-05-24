set shell := ["bash", "-euo", "pipefail", "-c"]
set windows-shell := ["powershell.exe", "-NoProfile", "-NonInteractive", "-Command"]
set export

UV_CACHE_DIR := env_var_or_default("UV_CACHE_DIR", ".uv-cache")
CHUNK_SIZE := env_var_or_default("CHUNK_SIZE", "5000")
NORMALIZED_DATASET := env_var_or_default("NORMALIZED_DATASET", "all")
NORMALIZED_FETCH_SIZE := env_var_or_default("NORMALIZED_FETCH_SIZE", "10000")
NORMALIZED_CHUNK_SIZE := env_var_or_default("NORMALIZED_CHUNK_SIZE", "500")
NORMALIZED_LIMIT_ROWS := env_var_or_default("NORMALIZED_LIMIT_ROWS", "0")
NORMALIZED_STATE_PATH := env_var_or_default("NORMALIZED_STATE_PATH", "data/runtime/normalized_build_state.json")
NORMALIZED_STATE_CHECKPOINT_EVERY_PAGES := env_var_or_default("NORMALIZED_STATE_CHECKPOINT_EVERY_PAGES", "1")
LOCAL_VENV_PYTHON := if os() == "windows" { ".venv/Scripts/python.exe" } else { ".venv/bin/python" }
DOCKER_COMPOSE := "docker compose --env-file .env --env-file .env.docker -f docker-compose.yml"
SUPABASE_CLI_IMAGE := env_var_or_default("SUPABASE_CLI_IMAGE", "omnibid-supabase-cli")

# ============================================================
# Canonical Commands (Docker-first)
# ============================================================

[group('00 Dev')]
[doc('Start the full local app: Docker DB, backend, and frontend')]
dev: compose-up docker-client
    @echo "Omnibid dev stack ready: http://127.0.0.1:3000"

[group('01 Setup')]
[doc('Containerized dependency bootstrap (no host uv required)')]
uv-sync: docker-build

[group('01 Setup')]
[doc('Optional host dependency sync (requires uv in PATH)')]
uv-sync-host:
    uv --version
    uv sync --extra dev

[group('01 Setup')]
[doc('Diagnose RTK -> WSL routing and optionally auto-install the target distro')]
rtk-doctor *args:
    powershell.exe -NoProfile -ExecutionPolicy Bypass -File scripts/rtk_doctor.ps1 {{args}}

[group('01 Setup')]
[doc('Persist RTK_WSL_DISTRO for the current user, with optional safe WSL default update')]
rtk-pin-wsl *args:
    powershell.exe -NoProfile -ExecutionPolicy Bypass -File scripts/rtk_pin_wsl.ps1 {{args}}

[group('01 Setup')]
[doc('Remove the persistent RTK_WSL_DISTRO setting or clear only the current process')]
rtk-unpin-wsl *args:
    powershell.exe -NoProfile -ExecutionPolicy Bypass -File scripts/rtk_unpin_wsl.ps1 {{args}}

[group('02 Quality')]
[doc('Format code with Ruff')]
fmt:
    {{DOCKER_COMPOSE}} run --rm --no-deps backend-tools uv run --no-sync ruff format backend tests scripts

[group('02 Quality')]
[doc('Format code with Ruff on the host (fallback)')]
fmt-host:
    uv run ruff format backend tests scripts

[group('02 Quality')]
[doc('Run Ruff lint checks')]
lint:
    {{DOCKER_COMPOSE}} run --rm --no-deps backend-tools uv run --no-sync ruff check backend tests scripts

[group('02 Quality')]
[doc('Run Ruff lint checks on the host (fallback)')]
lint-host:
    uv run ruff check backend tests scripts

[group('02 Quality')]
[doc('Run MyPy type checks')]
type:
    {{DOCKER_COMPOSE}} run --rm --no-deps backend-tools uv run --no-sync mypy backend scripts

[group('02 Quality')]
[doc('Run MyPy type checks on the host (fallback)')]
type-host:
    uv run mypy backend scripts

[group('02 Quality')]
[doc('Format code with Black')]
black:
    {{DOCKER_COMPOSE}} run --rm --no-deps backend-tools uv run --no-sync black backend tests scripts

[group('02 Quality')]
[doc('Format code with Black on the host (fallback)')]
black-host:
    uv run black backend tests scripts

[group('02 Quality')]
[doc('Run strict type gates (Pyright + ty)')]
type-strict:
    {{DOCKER_COMPOSE}} run --rm --no-deps backend-tools sh -lc 'uv run --no-sync pyright backend scripts && uv run --no-sync ty check backend'

[group('02 Quality')]
[doc('Run strict type gates (Pyright + ty) on the host (fallback)')]
type-strict-host:
    uv run pyright backend scripts
    uv run ty check backend

[group('02 Quality')]
[doc('Run high-confidence/high-severity security checks')]
security:
    {{DOCKER_COMPOSE}} run --rm --no-deps backend-tools uv run --no-sync bandit -c pyproject.toml -r backend --severity-level high --confidence-level high

[group('02 Quality')]
[doc('Run high-confidence/high-severity security checks on the host (fallback)')]
security-host:
    uv run bandit -c pyproject.toml -r backend --severity-level high --confidence-level high

[group('02 Quality')]
[doc('Fail if client verification notes mention legacy npm commands')]
client-pnpm-guard:
    uv run python scripts/check_client_pnpm_refs.py

[group('02 Quality')]
[doc('Run default test suite (unit tests)')]
test: test-unit

[group('02 Quality')]
[doc('Run unit tests only')]
test-unit:
    {{DOCKER_COMPOSE}} run --rm --no-deps backend-tools uv run --no-sync pytest -q -m "not integration"

[group('02 Quality')]
[doc('Run unit tests only on the host (fallback)')]
test-unit-host:
    uv run pytest -q -m "not integration"

[group('02 Quality')]
[doc('Run unit tests using local .venv (fallback when uv is restricted)')]
test-unit-local:
    {{LOCAL_VENV_PYTHON}} -m pytest -q -m "not integration"

[group('02 Quality')]
[private]
[doc('Fail if TEST_DATABASE_URL is missing or equals DATABASE_URL')]
test-db-check:
    {{DOCKER_COMPOSE}} run --rm --no-deps backend-tools uv run --no-sync python scripts/test_db_guard.py check

[group('02 Quality')]
[doc('Run integration tests against TEST_DATABASE_URL')]
test-integration:
    {{DOCKER_COMPOSE}} --profile test up -d db_test
    {{DOCKER_COMPOSE}} run --rm --no-deps backend-tools sh -lc 'uv run --no-sync python scripts/test_db_guard.py check && uv run --no-sync python scripts/test_db_guard.py run-integration'

[group('02 Quality')]
[doc('Run integration tests against TEST_DATABASE_URL on the host (fallback)')]
test-integration-host: test-db-check-host
    uv run python scripts/test_db_guard.py run-integration

[group('02 Quality')]
[private]
[doc('Fail if TEST_DATABASE_URL is missing or equals DATABASE_URL on the host (fallback)')]
test-db-check-host:
    uv run python scripts/test_db_guard.py check

[group('02 Quality')]
[doc('Fast local quality gate: lint + type + unit tests')]
quality: ci-fast

[group('02 Quality')]
[doc('Fast CI gate: lint + type + unit tests')]
ci-fast:
    {{DOCKER_COMPOSE}} run --rm --no-deps backend-tools sh -lc "uv run --no-sync ruff check backend tests scripts && uv run --no-sync mypy backend scripts && uv run --no-sync pytest -q -m 'not integration'"

[group('02 Quality')]
[doc('Full CI gate: fast gate + strict type + security + integration')]
ci: ci-build ci-non-integration-no-build test-integration-no-build

[group('02 Quality')]
[private]
[doc('Run all non-integration CI gates in one backend-tools container run')]
ci-non-integration:
    {{DOCKER_COMPOSE}} run --rm --no-deps backend-tools sh -lc "uv run --no-sync ruff check backend tests scripts && uv run --no-sync mypy backend scripts && uv run --no-sync pytest -q -m 'not integration' && uv run --no-sync pyright backend scripts && uv run --no-sync ty check backend && uv run --no-sync bandit -c pyproject.toml -r backend --severity-level high --confidence-level high"

[group('02 Quality')]
[private]
[doc('Build backend-tools image once for CI execution')]
ci-build:
    {{DOCKER_COMPOSE}} build backend-tools

[group('02 Quality')]
[private]
[doc('Run all non-integration CI gates in one backend-tools run without rebuild/deps')]
ci-non-integration-no-build:
    {{DOCKER_COMPOSE}} run --rm --no-deps backend-tools sh -lc "uv run --no-sync ruff check backend tests scripts && uv run --no-sync mypy backend scripts && uv run --no-sync pytest -q -m 'not integration' && uv run --no-sync pyright backend scripts && uv run --no-sync ty check backend && uv run --no-sync bandit -c pyproject.toml -r backend --severity-level high --confidence-level high"

[group('02 Quality')]
[private]
[doc('Run integration gates without rebuilding backend-tools image')]
test-integration-no-build:
    {{DOCKER_COMPOSE}} --profile test up -d db_test
    {{DOCKER_COMPOSE}} run --rm --no-deps backend-tools sh -lc 'uv run --no-sync python scripts/test_db_guard.py check && uv run --no-sync python scripts/test_db_guard.py run-integration'

[group('02 Quality')]
[doc('Stop and remove test-profile containers after CI when cleanup is desired')]
ci-clean:
    {{DOCKER_COMPOSE}} --profile test stop db_test
    {{DOCKER_COMPOSE}} --profile test rm -f db_test

[group('03 Docker')]
[private]
[doc('Build Docker images for local backend stack')]
docker-build:
    {{DOCKER_COMPOSE}} build

[group('03 Docker')]
[private]
[doc('Start the PostgreSQL database container only')]
db-up:
    {{DOCKER_COMPOSE}} up -d db

[group('03 Docker')]
[private]
[doc('Run Alembic migrations against the Docker database')]
db-alembic-migrate: db-up
    {{DOCKER_COMPOSE}} run --rm backend uv run --no-sync alembic upgrade head

[group('03 Docker')]
[private]
[doc('Bootstrap the database and migrations')]
db-bootstrap: db-up db-alembic-migrate

[group('03 Docker')]
[doc('One-command startup: build and start the Docker stack in detached mode')]
compose-up:
    {{DOCKER_COMPOSE}} up --build -d

[group('03 Docker')]
[doc('Start Next.js frontend in Docker with container-managed pnpm dependencies')]
docker-client:
    {{DOCKER_COMPOSE}} up -d client

[group('03 Docker')]
[doc('Run OpenSpec CLI inside the Dockerized container')]
openspec *args:
    {{DOCKER_COMPOSE}} run --rm --no-deps openspec openspec {{args}}

[group('04 Docker Ops')]
[private]
[doc('Run the raw ingest pipeline in Docker backend container')]
raw-ingest: db-up
    {{DOCKER_COMPOSE}} run --rm --no-deps -e PROGRESS_FORCE_TTY=1 backend uv run --no-sync python scripts/profile_raw.py
    {{DOCKER_COMPOSE}} run --rm --no-deps -e PROGRESS_FORCE_TTY=1 backend uv run --no-sync python scripts/ingest_raw.py --chunk-size "{{CHUNK_SIZE}}"

[group('04 Docker Ops')]
[private]
[doc('Run the normalized build pipeline in Docker backend container')]
normalized-build: db-up
    {{DOCKER_COMPOSE}} run --rm --no-deps -e PROGRESS_FORCE_TTY=1 backend uv run --no-sync python scripts/build_normalized.py --dataset "{{NORMALIZED_DATASET}}" --fetch-size "{{NORMALIZED_FETCH_SIZE}}" --chunk-size "{{NORMALIZED_CHUNK_SIZE}}" --limit-rows "{{NORMALIZED_LIMIT_ROWS}}" --state-path "{{NORMALIZED_STATE_PATH}}" --state-checkpoint-every-pages "{{NORMALIZED_STATE_CHECKPOINT_EVERY_PAGES}}"

[group('04 Docker Ops')]
[doc('Run full Docker pipeline: raw then normalized')]
docker-pipeline-full: raw-ingest normalized-build

[group('04 Docker Ops')]
[doc('Smoke check Docker backend health and running services')]
docker-smoke:
    {{DOCKER_COMPOSE}} ps
    {{DOCKER_COMPOSE}} exec -T backend python -c "import urllib.request; print(urllib.request.urlopen('http://127.0.0.1:8000/health', timeout=3).read().decode())"

[group('04 Docker Ops')]
[doc('Run the ingestion queue worker in Docker backend container')]
ingestion-worker *args: db-up
    {{DOCKER_COMPOSE}} run --rm --no-deps backend uv run --no-sync python scripts/run_ingestion_jobs.py {{args}}

[group('04 Docker Ops')]
[doc('Smoke-check Mercado Publico API sync config without external calls')]
mp-api-smoke: db-up
    {{DOCKER_COMPOSE}} run --rm --no-deps backend uv run --no-sync python scripts/fetch_mp_api.py --mode active-discovery --dry-run

[group('04 Docker Ops')]
[doc('Run Mercado Publico active-discovery sync')]
mp-api-sync-active *args: db-up
    {{DOCKER_COMPOSE}} run --rm --no-deps -e MERCADO_PUBLICO_API_ENABLED=true backend uv run --no-sync python scripts/fetch_mp_api.py --mode active-discovery {{args}}

[group('04 Docker Ops')]
[doc('Run Mercado Publico rolling-window sync')]
mp-api-sync-rolling *args: db-up
    {{DOCKER_COMPOSE}} run --rm --no-deps -e MERCADO_PUBLICO_API_ENABLED=true backend uv run --no-sync python scripts/fetch_mp_api.py --mode rolling-window {{args}}

[group('04 Docker Ops')]
[doc('Run Mercado Publico detail-by-codigo sync')]
mp-api-sync-detail *args: db-up
    {{DOCKER_COMPOSE}} run --rm --no-deps -e MERCADO_PUBLICO_API_ENABLED=true backend uv run --no-sync python scripts/fetch_mp_api.py --mode detail-by-codigo {{args}}

[group('04 Docker Ops')]
[doc('Run Mercado Publico daily refresh: rolling sync plus Silver notice refresh')]
mp-api-daily-refresh *args: db-up
    {{DOCKER_COMPOSE}} run --build --rm --no-deps -e MERCADO_PUBLICO_API_ENABLED=true backend uv run --no-sync python scripts/run_mp_api_daily_pipeline.py {{args}}

[group('04 Docker Ops')]
[doc('Build and smoke-test the Supabase CLI container image')]
supabase-cli-smoke:
    docker build -f Dockerfile.supabase-cli -t {{SUPABASE_CLI_IMAGE}} .
    docker run --rm {{SUPABASE_CLI_IMAGE}} sh -lc 'set -eu; tmpdir=$(mktemp -d); cd "$tmpdir"; /workspace/node_modules/.bin/supabase --version; /workspace/node_modules/.bin/supabase init --force >/tmp/supabase-init.log; /workspace/node_modules/.bin/supabase migration new smoke_test >/tmp/supabase-migration.log; test -f supabase/config.toml; ls supabase/migrations/*.sql >/dev/null'

[group('04 Docker Ops')]
[doc('Smoke-test Supabase CLI start/stop against the Docker socket')]
supabase-start-smoke:
    docker build -f Dockerfile.supabase-cli -t {{SUPABASE_CLI_IMAGE}} .
    docker run --rm --network host -e DOCKER_HOST=unix:///var/run/docker.sock -v /var/run/docker.sock:/var/run/docker.sock -v .:/repo -w /repo {{SUPABASE_CLI_IMAGE}} /bin/sh /repo/scripts/supabase_start_smoke.sh
