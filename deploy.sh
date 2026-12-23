#!/usr/bin/env bash
# Deploys the DevorApp SUT with Docker Compose. All GIISE2EBench demonstrators share this interface.
# Documentation: https://github.com/augustocristian/giise2ebench#deployment-of-the-suts
#
# Usage: ./deploy.sh [up|down|logs|build|images|fetch] [--no-build]
#   up       fetch the SUT if needed, build, start and wait until it answers (default)
#   down     stop the SUT and delete its data
#   logs     print the logs of the SUT
#   build    build the images of the SUT
#   images   list the images built by "build"
#   fetch    download the SUT again (only for SUTs that are not committed)

set -euo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")"

# ── SUT configuration (the only block that differs between demonstrators) ────
PROJECT="devorapp"
URL="http://localhost"
COMPOSE_ARGS=(-f sut/docker-compose.yml -f sut/docker-compose.dev.override.yml)
SERVICES=()
IMAGES=(devorapp/backend:local devorapp/frontend:local devorapp/keras-api:local devorapp/gplaces-mock:local devorapp/firebase-emulator:local)
is_ready() {
    curl -sf -o /dev/null http://localhost:8000/health && curl -sf -o /dev/null "$URL"
}
sut_present() { [ -f sut/docker-compose.yml ]; }
fetch_sut() {
    if ! sut_present; then echo "ERROR: sut/docker-compose.yml not found." >&2; exit 1; fi
}
after_up() { :; }

# ── Common to every demonstrator ─────────────────────────────────────────────
compose() { docker compose -p "$PROJECT" "${COMPOSE_ARGS[@]}" "$@"; }

COMMAND="up"
BUILD_FLAG="--build"
for arg in "$@"; do
    case "$arg" in
        up|down|logs|build|images|fetch) COMMAND="$arg" ;;
        --no-build) BUILD_FLAG="--no-build" ;;
        -h|--help) sed -n '2,11p' "deploy.sh" | sed 's/^# \{0,1\}//'; exit 0 ;;
        *) echo "Unknown argument: $arg (see ./deploy.sh --help)" >&2; exit 1 ;;
    esac
done

case "$COMMAND" in
    images) printf '%s\n' "${IMAGES[@]}" ;;
    fetch)  fetch_sut --force ;;
    build)  fetch_sut; compose build ;;
    logs)   if sut_present; then compose logs --no-color; fi ;;
    down)   if sut_present; then compose down -v --remove-orphans; fi ;;
    up)
        fetch_sut
        compose up -d "$BUILD_FLAG" ${SERVICES[@]+"${SERVICES[@]}"}
        echo "==> Waiting for the SUT ($URL)"
        SECONDS=0
        until is_ready; do
            if [ "$SECONDS" -ge 300 ]; then
                echo "ERROR: the SUT did not become ready within 5 minutes." >&2
                compose ps -a >&2
                compose logs --no-color --tail 100 >&2
                exit 1
            fi
            sleep 5
        done
        after_up
        echo "==> SUT ready after ${SECONDS}s: $URL"
        ;;
esac
