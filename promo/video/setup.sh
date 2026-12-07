#!/usr/bin/env bash
# Готовит облачную сессию к монтажу: озвучка edge-tts (бесплатно) + сертификат прокси.
set -e
python3 -m venv /tmp/kodtts >/dev/null
/tmp/kodtts/bin/pip install -q edge-tts >/dev/null 2>&1
if [ -f /root/.ccr/ca-bundle.crt ]; then
  cat /root/.ccr/ca-bundle.crt >> "$(/tmp/kodtts/bin/python -c 'import certifi;print(certifi.where())')"
fi
echo "EDGE_TTS=/tmp/kodtts/bin/edge-tts"
