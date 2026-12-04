import { useEffect, useRef } from 'react';

// «Матрица» в стиле печати: падающие золотые руны, цифры и китайские числа.
const GLYPHS = 'ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃᛇᛈᛉᛊᛏᛒᛖᛗᛚᛜᛞᛟ0123456789一二三四五六七八九☉☽✦'.split('');

export default function MatrixRain() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext('2d')!;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let w = 0, h = 0, size = 16, cols = 0;
    let drops: number[] = [], speed: number[] = [];
    let raf = 0, last = 0, scrollBoost = 0, lastScroll = window.scrollY;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      size = w < 600 ? 17 : 19;
      cols = Math.ceil(w / size);
      drops = Array.from({ length: cols }, () => Math.random() * -h / size);
      speed = Array.from({ length: cols }, () => 0.35 + Math.random() * 0.75);
      ctx.fillStyle = '#0b0806';
      ctx.fillRect(0, 0, w, h);
    };

    const onScroll = () => {
      const d = Math.abs(window.scrollY - lastScroll);
      lastScroll = window.scrollY;
      scrollBoost = Math.min(3, scrollBoost + d / 120);
    };

    const frame = (t: number) => {
      raf = requestAnimationFrame(frame);
      if (t - last < 45) return; // ~22 кадра/с — плавно и экономно для телефона
      last = t;
      ctx.fillStyle = 'rgba(11, 8, 6, 0.085)'; // меньше — длиннее и заметнее «хвосты»
      ctx.fillRect(0, 0, w, h);
      ctx.font = `700 ${size}px "Cormorant Garamond", serif`;
      ctx.textAlign = 'center';
      for (let i = 0; i < cols; i++) {
        const y = drops[i] * size;
        const g = GLYPHS[(Math.random() * GLYPHS.length) | 0];
        // яркая «голова» и тусклый хвост
        ctx.fillStyle = Math.random() > 0.9 ? 'rgba(255, 246, 215, 1)' : 'rgba(236, 198, 110, 0.9)';
        ctx.fillText(g, i * size + size / 2, y);
        drops[i] += speed[i] * (1 + scrollBoost);
        if (y > h && Math.random() > 0.975) drops[i] = Math.random() * -20;
      }
      scrollBoost *= 0.9;
    };

    resize();
    window.addEventListener('resize', resize);
    window.addEventListener('scroll', onScroll, { passive: true });
    if (reduce) {
      for (let k = 0; k < 40; k++) frame(k * 100);
      cancelAnimationFrame(raf);
    } else {
      raf = requestAnimationFrame(frame);
    }
    const onVis = () => {
      cancelAnimationFrame(raf);
      if (!document.hidden && !reduce) raf = requestAnimationFrame(frame);
    };
    document.addEventListener('visibilitychange', onVis);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, []);

  return <canvas ref={ref} className="rain" aria-hidden />;
}
