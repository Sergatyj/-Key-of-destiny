#!/usr/bin/env bash
# Готовит облачную сессию к монтажу: озвучка edge-tts (бесплатно) + сертификат прокси.
set -e
python3 -m venv /tmp/kodtts >/dev/null
/tmp/kodtts/bin/pip install -q edge-tts >/dev/null 2>&1
if [ -f /root/.ccr/ca-bundle.crt ]; then
  cat /root/.ccr/ca-bundle.crt >> "$(/tmp/kodtts/bin/python -c 'import certifi;print(certifi.where())')"
fi
echo "EDGE_TTS=/tmp/kodtts/bin/edge-tts"
# Запасной голос: Piper (локально, без интернета), мужской русский голос denis — данные CC0, можно в коммерции.
/tmp/kodtts/bin/pip install -q piper-tts >/dev/null 2>&1 || true
mkdir -p /tmp/kodtts/voices
for f in ru_RU-denis-medium.onnx ru_RU-denis-medium.onnx.json; do
  [ -s /tmp/kodtts/voices/$f ] || curl -sfL -o /tmp/kodtts/voices/$f "https://huggingface.co/rhasspy/piper-voices/resolve/main/ru/ru_RU/denis/medium/$f" || true
done
[ -x /tmp/kodtts/bin/piper ] && [ -s /tmp/kodtts/voices/ru_RU-denis-medium.onnx ] && echo "PIPER=/tmp/kodtts/bin/piper (запасной голос готов)" || echo "PIPER: не установлен (будет только edge-tts)"
