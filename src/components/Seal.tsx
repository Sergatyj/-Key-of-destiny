// Печать «Код судьбы» с вращающимся кольцом рун.
import { tr, useLang } from '../lang';

const RING = 'ᚠ ᚢ ᚦ ᚨ ᚱ ᚲ ✦ 一 二 三 四 五 六 七 八 九 ✦ ᚷ ᚹ ᚺ ᚾ ᛁ ᛃ ✦ 1 2 3 4 5 6 7 8 9 ✦ ';

export default function Seal({ size = 'lg' }: { size?: 'lg' | 'sm' }) {
  const lang = useLang();
  return (
    <div className={`seal seal-${size}`}>
      <svg className="seal-ring" viewBox="0 0 200 200" aria-hidden>
        <defs>
          <path id="ringPath" d="M100,100 m-92,0 a92,92 0 1,1 184,0 a92,92 0 1,1 -184,0" />
        </defs>
        <circle cx="100" cy="100" r="98" className="ring-line" />
        <circle cx="100" cy="100" r="86" className="ring-line thin" />
        <text className="ring-text">
          <textPath href="#ringPath" textLength="578">{RING}</textPath>
        </text>
      </svg>
      <div className="seal-glow" aria-hidden />
      <img className="seal-img" src={lang === 'pl' ? '/seal-pl.webp' : '/seal.webp'} alt={`${tr(lang, 'Код судьбы', 'Код долі', 'Kod przeznaczenia')} — Prediction & Destiny`} width={600} height={600} />
    </div>
  );
}
