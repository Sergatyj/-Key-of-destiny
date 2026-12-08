#!/usr/bin/env node
// Монтажёр «Код судьбы»: сценарий (JSON) -> вертикальное видео 1080x1920 MP4
// в фирменном стиле сайта, с озвучкой (edge-tts) и тихим эмбиентом.
//
//   node render.cjs scenario.json out_dir
//
// Сценарий:
// {
//   "id": "1208-ig-1",
//   "voice": "ru-RU-DmitryNeural",        // edge-tts; при сбое — запасной Piper (TTS_ENGINE=auto|edge|piper)
//   "rate": "-5%",
//   "scenes": [
//     { "text": "Посчитай свою цифру 2027", "accent": "2027", "big": "14.03 → 8", "sub": "подпись",
//       "voice": "Текст озвучки", "seal": true, "min": 2.5 }
//   ],
//   "outro": { "text": "Узнай свой код бесплатно — ссылка в профиле", "accent": "бесплатно",
//              "voice": "Узнай свой код бесплатно. Ссылка в профиле." }
// }
'use strict';
const fs = require('fs');
const path = require('path');
const { execFileSync, spawn } = require('child_process');
const { chromium } = require('playwright');

const FPS = 30;
const [, , scenarioPath, outDirArg] = process.argv;
if (!scenarioPath) {
  console.error('usage: node render.cjs scenario.json [out_dir]');
  process.exit(2);
}
const outDir = path.resolve(outDirArg || 'out');
fs.mkdirSync(outDir, { recursive: true });
const work = fs.mkdtempSync(path.join(require('os').tmpdir(), 'kod-video-'));
const S = JSON.parse(fs.readFileSync(scenarioPath, 'utf8'));
const EDGE_TTS = process.env.EDGE_TTS || 'edge-tts';
const voice = S.voice || 'ru-RU-DmitryNeural';
const rate = S.rate || '+8%';

const probe = (f) => parseFloat(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).toString());

if (S.outro !== false) {
  const o = typeof S.outro === 'object' ? S.outro : {};
  S.scenes.push({
    outro: true,
    title: o.title || 'Код судьбы',
    text: o.text || 'Узнай свой код бесплатно — ссылка в профиле',
    accent: o.accent || 'бесплатно',
    voice: o.voice === undefined ? 'Узнай свой код бесплатно. Ссылка в профиле.' : o.voice,
    min: o.min || 3,
  });
}

// 1) озвучка по сценам
// Движок: edge-tts (голос Microsoft, по умолчанию) с запасным Piper (работает локально, без интернета).
// TTS_ENGINE=edge|piper|auto (по умолчанию auto): в auto, если edge-tts не озвучил хотя бы одну сцену,
// ВСЕ сцены переозвучиваются Piper, чтобы в ролике был один голос.
const ENGINE = process.env.TTS_ENGINE || S.engine || 'auto';
const PIPER = process.env.PIPER || '/tmp/kodtts/bin/piper';
const PIPER_MODEL = process.env.PIPER_MODEL || '/tmp/kodtts/voices/ru_RU-denis-medium.onnx';
// Запасной голос опускаем по высоте до тембра DmitryNeural (~105–110 Гц), форманты сохраняем.
// PIPER_PITCH=1 — без понижения.
const PIPER_PITCH = parseFloat(process.env.PIPER_PITCH || S.piperPitch || '0.79') || 1;
const rateNum = parseFloat(String(rate).replace('%', '')) || 0;
const piperLength = String(Math.max(0.6, Math.min(1.4, 1 / (1 + rateNum / 100))).toFixed(2));
const warnings = [];
const sleep = (s) => execFileSync('sleep', [String(s)]);

function edgeSay(text, f, name, tries) {
  for (let attempt = 1; ; attempt++) {
    try {
      execFileSync(EDGE_TTS, ['--voice', name || voice, `--rate=${rate}`, '--text', text, '--write-media', f], { stdio: 'pipe' });
      if (fs.statSync(f).size > 1000) return true;
      throw new Error('empty audio');
    } catch (e) {
      const last = String(e.stderr || e.message).trim().split('\n').pop();
      if (attempt >= tries) { console.warn(`edge-tts failed: ${last}`); return false; }
      console.warn(`TTS retry ${attempt}: ${last}`);
      sleep(3 * attempt);
    }
  }
}
function piperSay(text, f) {
  try {
    const raw = PIPER_PITCH === 1 ? f : f.replace(/\.wav$/, '.raw.wav');
    execFileSync(PIPER, ['-m', PIPER_MODEL, '--length-scale', piperLength, '-f', raw], { input: text, stdio: ['pipe', 'pipe', 'pipe'] });
    if (raw !== f) {
      execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', raw, '-af', `rubberband=pitch=${PIPER_PITCH}:formant=preserved`, f], { stdio: 'pipe' });
    }
    return fs.statSync(f).size > 1000;
  } catch (e) {
    console.warn(`piper failed: ${String(e.stderr || e.message).trim().split('\n').pop()}`);
    return false;
  }
}
function voiceAll(engine) {
  const out = [];
  let ok = true;
  S.scenes.forEach((sc, i) => {
    if (!sc.voice) return out.push(null);
    const f = path.join(work, `v${i}.${engine === 'piper' ? 'wav' : 'mp3'}`);
    const good = engine === 'piper' ? piperSay(sc.voice, f) : edgeSay(sc.voice, f, sc.voiceName, ENGINE === 'edge' ? 6 : 4);
    if (!good) ok = false;
    out.push(good ? f : null);
  });
  return { out, ok };
}
let res = ENGINE === 'piper' ? voiceAll('piper') : voiceAll('edge');
let usedEngine = ENGINE === 'piper' ? 'piper' : 'edge';
if (!res.ok && ENGINE === 'auto' && fs.existsSync(PIPER) && fs.existsSync(PIPER_MODEL)) {
  console.warn('edge-tts unstable — switching the whole video to Piper voice');
  res = voiceAll('piper');
  usedEngine = 'piper';
}
if (usedEngine === 'piper') warnings.push('voice: Piper (запасной голос), edge-tts был недоступен');
let t = 0;
const voiced = [];
S.scenes.forEach((sc, i) => {
  let vd = 0;
  const f = res.out[i];
  if (sc.voice && f) {
    vd = probe(f);
    voiced.push({ f, start: t + 0.25 });
  } else if (sc.voice) {
    console.warn(`WARNING: scene ${i} left without voice`);
    warnings.push(`scene ${i}: no voice`);
  }
  sc.dur = Math.max(sc.min || 2, vd ? vd + 0.45 : 0);
  t += sc.dur;
});
const total = t;
console.log(`scenes: ${S.scenes.length}, duration: ${total.toFixed(1)}s`);

// 2) звук: голос + тихий эмбиент-пад (синтез, без авторских прав)
const audio = path.join(work, 'audio.m4a');
{
  const args = ['-y'];
  voiced.forEach((v) => args.push('-i', v.f));
  const padParts = [110, 164.81, 220, 261.63, 329.63].map(
    (f, k) => `sine=f=${f}:sample_rate=48000:d=${total.toFixed(2)},volume=${[0.5, 0.35, 0.3, 0.18, 0.12][k]}[s${k}]`,
  );
  const filters = [...padParts];
  filters.push(`[s0][s1][s2][s3][s4]amix=inputs=5:normalize=0,tremolo=f=0.15:d=0.4,lowpass=f=900,afade=t=in:d=2,afade=t=out:st=${Math.max(0, total - 2).toFixed(2)}:d=2,volume=0.11[pad]`);
  const vlabels = voiced.map((v, k) => {
    const ms = Math.round(v.start * 1000);
    filters.push(`[${k}:a]aresample=48000,adelay=${ms}|${ms},volume=1.6[v${k}]`);
    return `[v${k}]`;
  });
  filters.push(`${vlabels.join('')}[pad]amix=inputs=${vlabels.length + 1}:normalize=0:duration=longest,alimiter=limit=0.95[a]`);
  args.push('-filter_complex', filters.join(';'), '-map', '[a]', '-t', total.toFixed(2), '-c:a', 'aac', '-b:a', '160k', audio);
  execFileSync('ffmpeg', args, { stdio: 'pipe' });
}

// 3) кадры в браузере -> ffmpeg
(async () => {
  const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  await page.goto('file://' + path.join(__dirname, 'frame.html'), { waitUntil: 'networkidle' });
  const sealData = 'data:image/png;base64,' + fs.readFileSync(path.join(__dirname, 'seal.png')).toString('base64');
  const fontsOk = await page.evaluate(([s, u]) => window.setup(s, u), [S, sealData]);
  if (!fontsOk) console.warn('WARNING: fonts did not load, fallback fonts used');

  const out = path.join(outDir, `${S.id || 'video'}.mp4`);
  const ff = spawn('ffmpeg', [
    '-y', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-',
    '-i', audio, '-map', '0:v', '-map', '1:a',
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '23', '-pix_fmt', 'yuv420p', '-r', String(FPS),
    '-c:a', 'copy', '-shortest', '-movflags', '+faststart', out,
  ], { stdio: ['pipe', 'ignore', 'pipe'] });
  let ffErr = '';
  ff.stderr.on('data', (d) => { ffErr = (ffErr + d).slice(-4000); });
  const done = new Promise((res, rej) => ff.on('close', (c) => (c === 0 ? res() : rej(new Error('ffmpeg: ' + ffErr)))));

  const frames = Math.ceil(total * FPS);
  for (let f = 0; f < frames; f++) {
    await page.evaluate((tt) => window.renderFrame(tt), f / FPS);
    const jpg = await page.screenshot({ type: 'jpeg', quality: 90 });
    if (!ff.stdin.write(jpg)) await new Promise((r) => ff.stdin.once('drain', r));
    if (f === Math.round(FPS * 1.2)) fs.writeFileSync(path.join(outDir, `${S.id || 'video'}-cover.jpg`), jpg);
  }
  ff.stdin.end();
  await done;
  await browser.close();
  const size = fs.statSync(out).size;
  console.log(JSON.stringify({ ok: true, file: out, seconds: +total.toFixed(1), mb: +(size / 1048576).toFixed(1), fonts: fontsOk, warnings }));
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
