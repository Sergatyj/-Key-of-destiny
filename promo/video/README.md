# Монтажёр «Код судьбы»

Собирает вертикальное видео 1080×1920 (Reels / TikTok / Shorts) в стиле сайта:
бегущий золотой код на тёмном фоне, золотые плашки, печать, шрифты Cormorant Garamond,
Playfair Display и Manrope, бесплатная озвучка (edge-tts) и тихий синтезированный эмбиент.

```bash
bash setup.sh                                  # один раз за сессию
EDGE_TTS=/tmp/kodtts/bin/edge-tts node render.cjs scenario.json out/
```

Нужны: Node с Playwright (Chromium), ffmpeg, python3. Формат сценария — в начале `render.cjs`.
