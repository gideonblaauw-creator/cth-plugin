/**
 * Soft frosted atmospheric mist (#29 / #21) — radial layers over the canopy.
 */
export function initMist(canvas, options = {}) {
  const reduce = options.reduce || false;
  const noWebGL = options.noWebGL || false;
  const onReveal = options.onReveal || (() => {});

  if (!canvas || reduce || noWebGL) {
    onReveal(1);
    return { reveal: () => onReveal(1), getProgress: () => 1 };
  }

  const ctx = canvas.getContext('2d', { alpha: true });
  let w = 0;
  let h = 0;
  let dpr = 1;
  let progress = 0;
  let target = 0;
  const pointers = new Map();
  let raf = 0;
  let tick = 0;

  function resize() {
    const rect = canvas.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = Math.max(1, Math.floor(rect.width * dpr));
    h = Math.max(1, Math.floor(rect.height * dpr));
    canvas.width = w;
    canvas.height = h;
  }

  function noise(x, y, t) {
    return (
      Math.sin(x * 3.1 + t * 0.7) * 0.22 +
      Math.sin(y * 2.4 - t * 0.5) * 0.18 +
      Math.sin((x + y) * 1.7 + t * 0.3) * 0.14
    );
  }

  function draw(t) {
    tick = t * 0.001;
    progress += (target - progress) * 0.1;
    onReveal(progress);

    ctx.clearRect(0, 0, w, h);

    const blobs = [
      { x: 0.62, y: 0.38, r: 0.55, a: 0.42 },
      { x: 0.48, y: 0.55, r: 0.48, a: 0.36 },
      { x: 0.78, y: 0.62, r: 0.4, a: 0.32 },
      { x: 0.35, y: 0.42, r: 0.38, a: 0.28 },
    ];

    blobs.forEach((b, i) => {
      const cx = (b.x + Math.sin(tick * 0.15 + i) * 0.02) * w;
      const cy = (b.y + Math.cos(tick * 0.12 + i) * 0.02) * h;
      const rad = b.r * Math.min(w, h);
      const g = ctx.createRadialGradient(cx, cy, rad * 0.05, cx, cy, rad);
      g.addColorStop(0, `rgba(241, 245, 243, ${b.a * (1 - progress * 0.85)})`);
      g.addColorStop(0.45, `rgba(51, 93, 79, ${b.a * 0.85 * (1 - progress * 0.8)})`);
      g.addColorStop(1, 'rgba(17, 26, 23, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    });

    const img = ctx.getImageData(0, 0, w, h);
    const data = img.data;
    const clearBase = progress;
    const pointerRadius = Math.min(w, h) * (0.12 + progress * 0.35);

    for (let y = 0; y < h; y += 2) {
      for (let x = 0; x < w; x += 2) {
        let clear = clearBase;
        pointers.forEach((p) => {
          const dist = Math.hypot(x - p.x, y - p.y);
          clear = Math.max(clear, Math.min(1, 1 - dist / pointerRadius));
        });
        const n = noise(x / w, y / h, tick);
        const alpha = Math.floor((0.35 + n * 0.25) * (1 - clear) * 255);
        for (let dy = 0; dy < 2 && y + dy < h; dy++) {
          for (let dx = 0; dx < 2 && x + dx < w; dx++) {
            const i = ((y + dy) * w + (x + dx)) * 4;
            data[i + 3] = Math.max(data[i + 3], alpha);
          }
        }
      }
    }
    ctx.putImageData(img, 0, 0);

    const frost = ctx.createLinearGradient(0, 0, w, h);
    frost.addColorStop(0, `rgba(241, 245, 243, ${0.08 * (1 - progress)})`);
    frost.addColorStop(1, `rgba(51, 93, 79, ${0.06 * (1 - progress)})`);
    ctx.fillStyle = frost;
    ctx.fillRect(0, 0, w, h);

    if (progress < 0.995 || pointers.size) raf = requestAnimationFrame(draw);
  }

  function pointerPos(ev) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (ev.clientX - rect.left) * dpr,
      y: (ev.clientY - rect.top) * dpr,
    };
  }

  function onPointer(ev) {
    pointers.set(ev.pointerId ?? 0, pointerPos(ev));
    target = Math.min(1, target + 0.025);
  }

  canvas.style.touchAction = 'none';
  canvas.addEventListener('pointerdown', onPointer);
  canvas.addEventListener('pointermove', onPointer);
  canvas.addEventListener('pointerup', (ev) => pointers.delete(ev.pointerId ?? 0));
  canvas.addEventListener('pointercancel', (ev) => pointers.delete(ev.pointerId ?? 0));
  canvas.addEventListener(
    'wheel',
    (ev) => {
      target = Math.min(1, target + 0.05);
      ev.preventDefault();
    },
    { passive: false }
  );

  resize();
  window.addEventListener('resize', resize);
  raf = requestAnimationFrame(draw);

  return {
    reveal(amount = 1) {
      target = Math.min(1, amount);
    },
    getProgress: () => progress,
  };
}