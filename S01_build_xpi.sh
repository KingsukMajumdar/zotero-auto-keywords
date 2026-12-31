#!/usr/bin/bash
# -*- coding: utf-8 -*-
# Title         : S01_build_xpi.sh
# Purpose       : Pack the plugin files into one .xpi file
# Compiler      : bash 5, zip, python3
# OS            : Manjaro, Kubuntu
# Version       : V1
# Written on    : 31-12-2026
# Revision Date : 31-12-2026
# Author        : Kingsuk Majumdar
# Copyright (c) 2026 Kingsuk Majumdar
# Aphorism      : Small tools, done well.

set -euo pipefail

HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
OUT="$HERE/OUTPUT"
mkdir -p "$OUT"

VERSION="$(python3 -c 'import json, sys; print(json.load(open(sys.argv[1]))["version"])' "$HERE/src/manifest.json")"
XPI="$OUT/auto-keywords-$VERSION.xpi"

rm -f "$XPI"
(cd "$HERE/src" && zip -qX "$XPI" manifest.json bootstrap.js)

echo "✅ Built: $XPI"
sha256sum "$XPI"
