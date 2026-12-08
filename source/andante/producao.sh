#!/bin/sh
# Produção: andante.earth (Hostinger). Gera a versão Vitamina na raiz, sem barra de revisão, com sitemap e canonical.
set -e
cd "$(dirname "$0")"
OUT=${1:-dist}
rm -rf "$OUT"; mkdir -p "$OUT"
ANDANTE_VARIANT=vitamina ANDANTE_BASE= ANDANTE_OUT="$OUT" python3 build.py
