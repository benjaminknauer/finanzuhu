#!/bin/sh
set -eu
CDPATH= cd "$(dirname "$0")/.."

MAVEN_SETTINGS_FILE=${MAVEN_SETTINGS_FILE:-${HOME:-}/.m2/settings.xml}
NPMRC_FILE=${NPMRC_FILE:-${HOME:-}/.npmrc}
export MAVEN_SETTINGS_FILE NPMRC_FILE

set -- --profile dev up "$@"
if [ -f "$NPMRC_FILE" ] && [ -r "$NPMRC_FILE" ]; then
  set -- -f compose.npm.yaml "$@"
fi
if [ -f "$MAVEN_SETTINGS_FILE" ] && [ -r "$MAVEN_SETTINGS_FILE" ]; then
  set -- -f compose.corporate.yaml "$@"
fi

exec docker compose -f compose.yaml "$@"
