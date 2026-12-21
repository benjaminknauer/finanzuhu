#!/bin/sh
set -eu
server=
# Spring Boot gets a clean restart after a successful recompilation.
stop() {
  if [ -n "$server" ]; then
    kill "$server" 2>/dev/null || true
    wait "$server" 2>/dev/null || true
    server=
  fi
}
trap 'stop; exit 0' TERM INT
fingerprint() {
  (find src/main -type f -print0 | sort -z | xargs -0 sha256sum; sha256sum pom.xml) | sha256sum
}
last=
while :; do
  current=$(fingerprint)
  if [ "$current" != "$last" ]; then
    last=$current
    if sh ./mvnw -B -DskipTests package; then
      stop
      java -jar target/finanzuhu-1.0.0.jar &
      server=$!
    else
      echo "Backend build failed. Waiting for the next edit." >&2
    fi
  fi
  sleep 2
done
