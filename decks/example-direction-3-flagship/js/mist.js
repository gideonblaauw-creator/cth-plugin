/**
 * Cover mist layer — 2D fluid-style fog (Direction 3 / #29 Vidar-style).
 * Clears on pointer move, drag, wheel, or "Clear Mist / Reveal" button.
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

  const palette = [
    [51, 93, 79],
    [241, 245, 243],
    [17, 26, 23],
    [95, 213, 178],
  ];

  function resize() {
    const rect = canvas.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = Math.max(1, Math.floor(rect.width * dpr));
    h = Math.max(1, Math.floor(rect.height * dpr));
    canvas.width = w;
    canvas.height = h;
  }

  function mistAt(x, y, t) {
    const nx = x / w;
    const ny = y / h;
    const n =
      Math.sin(nx * 8 + t * 0.4) * 0.5 +
      Math.cos(ny * 6 - t * 0.35) * 0.5 +
      Math.sin((nx + ny) * 5 + t * 0.2) * 0.35;
    return 0.55 + n * 0.35;
  }

  function draw(t) {
    const time = t * 0.001;
    target = Math.min(1, target + (progress < target ? 0.08 : 0));
    progress += (target - progress) * 0.12;
    onReveal(progress);

    const img = ctx.createImageData(w, h);
    const data = img.data;
    const clearR = Math.min(w, h) * (0.08 + progress * 0.55);

    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        let clear = progress;
        pointers.forEach((p) => {
          const dx = x - p.x;
          const dy = y - p.y;
          const dist = Math.hypot(dx, dy);
          clear = Math.max(clear, Math.min(1, 1 - dist / clearR));
        });

        const dens = mistAt(x, y, time) * (1 - clear);
        const c = palette[Math.floor((x / w + y / h) * 2) % palette.length];
        const i = (y * w + x) * 4;
        data[i] = c[0];
        data[i + 1] = c[1];
        data[i + 2] = c[2];
        data[i + 3] = Math.floor(dens * 235);
      }
    }
    ctx.putImageData(img, 0, 0);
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
    const id = ev.pointerId ?? 0;
    pointers.set(id, pointerPos(ev));
    target = Math.min(1, target + 0.02);
  }

  function onPointerUp(ev) {
    pointers.delete(ev.pointerId ?? 0);
  }

  canvas.style.touchAction = 'none';
  canvas.addEventListener('pointerdown', onPointer);
  canvas.addEventListener('pointermove', onPointer);
  canvas.addEventListener('pointerup', onPointerUp);
  canvas.addEventListener('pointercancel', onPointerUp);
  canvas.addEventListener(
    'wheel',
    (ev) => {
      target = Math.min(1, target + 0.06);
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
    destroy() {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    },
  };
}