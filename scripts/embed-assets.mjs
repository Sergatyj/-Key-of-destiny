// Встраивает шрифты и печать в серверный модуль, чтобы PDF собирался на Vercel без чтения файлов.
import { readFileSync, writeFileSync } from 'node:fs';
const files = {
  CormorantSemiBold: 'assets/Cormorant-SemiBold.ttf',
  CormorantBold: 'assets/Cormorant-Bold.ttf',
  LoraRegular: 'assets/Lora-Regular.ttf',
  LoraSemiBold: 'assets/Lora-SemiBold.ttf',
  LoraItalic: 'assets/Lora-Italic.ttf',
  Seal: 'assets/seal-pdf.png',
  SealPl: 'assets/seal-pdf-pl.png',
};
let out = '// Сгенерировано scripts/embed-assets.mjs — не редактировать вручную.\n';
for (const [k, p] of Object.entries(files)) {
  out += `export const ${k} = '${readFileSync(p).toString('base64')}';\n`;
}
writeFileSync('api/_lib/assets.ts', out);
console.log('api/_lib/assets.ts written');
