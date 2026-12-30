#!/usr/bin/env bash
set -euo pipefail

maestro_version=2.14.0
maestro_dir="${RUNNER_TEMP:?}/motion-maestro"
mkdir -p "$maestro_dir"
curl --fail --silent --show-error --location \
  "https://github.com/mobile-dev-inc/maestro/releases/download/cli-$maestro_version/maestro.zip" \
  --output "$maestro_dir/maestro.zip"
(
  cd "$maestro_dir"
  printf '%s\n' '8ec4d45b57d8fe1cabac5063fba93fe8badd1b0768a01918be2c192b28b96500  maestro.zip' | shasum -a 256 -c
  unzip -q maestro.zip
)
printf '%s\n' "$maestro_dir/maestro/bin" >> "${GITHUB_PATH:?}"
