/** Lightweight canvas globe — CTH palette only */
export function initGlobe(host, hubs, { reduce = false, onSelect } = {}) {
  if (!host || !hubs?.length) return () => {};
  const canvas = document.createElement("canvas");
  host.appendChild(canvas);
  const ctx = canvas.getContext("2d");
  const COLORS = {
    ocean: "#0B2545",
    land: "#0066B3",
    landHi: "#2E9E5B",
    grid: "rgba(0,168,232,0.25)",
    pin: "#00A8E8",
    pinActive: "#FFFFFF",
  };

  let rot = -1.2;
  let targetRot = rot;
  let activeId = hubs[0].id;
  let dpr = 1;
  let raf = 0;
  let last = performance.now();

  function resize() {
    const rect = host.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, rect.width * dpr);
    canvas.height = Math.max(1, rect.height * dpr);
    canvas.style.width = `${rect.width}px`;
    canvas.style.height = `${rect.height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function llToVec(lat, lon, r) {
    const phi = ((90 - lat) * Math.PI) / 180;
    const lam = ((lon + rot * (180 / Math.PI)) * Math.PI) / 180;
    return {
      x: r * Math.sin(phi) * Math.cos(lam),
      y: r * Math.cos(phi),
      z: r * Math.sin(phi) * Math.sin(lam),
    };
  }

  function drawGlobe(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (!reduce) {
      rot += (targetRot - rot) * Math.min(1, dt * 3.5);
    }
    const w = canvas.width / dpr;
    const h = canvas.height / dpr;
    const cx = w * 0.5;
    const cy = h * 0.52;
    const R = Math.min(w, h) * 0.38;

    const g = ctx.createRadialGradient(cx, cy, R * 0.2, cx, cy, R);
    g.addColorStop(0, COLORS.land);
    g.addColorStop(1, COLORS.ocean);
    ctx.fillStyle = COLORS.ocean;
    ctx.fillRect(0, 0, w, h);
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.fillStyle = g;
    ctx.fill();

    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.clip();
  ctx.strokeStyle = COLORS.grid;
  ctx.lineWidth = 1;
  for (let i = -60; i <= 60; i += 20) {
    ctx.beginPath();
    for (let lon = -180; lon <= 180; lon += 6) {
      const v = llToVec(i, lon, R);
      const sx = cx + v.x;
      const sy = cy - v.y;
      if (lon === -180) ctx.moveTo(sx, sy);
      else ctx.lineTo(sx, sy);
    }
    ctx.stroke();
  }
  for (let lon = -180; lon < 180; lon += 20) {
    ctx.beginPath();
    for (let lat = -90; lat <= 90; lat += 6) {
      const v = llToVec(lat, lon, R);
      const sx = cx + v.x;
      const sy = cy - v.y;
      if (lat === -90) ctx.moveTo(sx, sy);
      else ctx.lineTo(sx, sy);
    }
    ctx.stroke();
  }
    ctx.restore();

    const pins = hubs.map((hub) => {
      const v = llToVec(hub.lat, hub.lon, R);
      return { hub, x: cx + v.x, y: cy - v.y, z: v.z };
    });
    pins.sort((a, b) => a.z - b.z);
    pins.forEach(({ hub, x, y, z }) => {
      if (z < -R * 0.15) return;
      const active = hub.id === activeId;
      ctx.beginPath();
      ctx.arc(x, y, active ? 10 : 7, 0, Math.PI * 2);
      ctx.fillStyle = active ? COLORS.pinActive : COLORS.pin;
      ctx.fill();
      ctx.strokeStyle = COLORS.landHi;
      ctx.lineWidth = 2;
      ctx.stroke();
    });

    if (!reduce) raf = requestAnimationFrame(drawGlobe);
  }

  function hubToRotation(lon) {
    return (-lon * Math.PI) / 180 - Math.PI / 2;
  }

  function selectHub(id, emit = true) {
    activeId = id;
    const hub = hubs.find((h) => h.id === id);
    if (hub) targetRot = hubToRotation(hub.lon);
    if (emit && onSelect) onSelect(hub);
    drawGlobe(performance.now());
  }

  function hitTest(ev) {
    const rect = canvas.getBoundingClientRect();
    const x = ev.clientX - rect.left;
    const y = ev.clientY - rect.top;
    const w = rect.width;
    const h = rect.height;
    const cx = w * 0.5;
    const cy = h * 0.52;
    const R = Math.min(w, h) * 0.38;
    let best = null;
    let bestD = 24;
    hubs.forEach((hub) => {
      const v = llToVec(hub.lat, hub.lon, R);
      const px = cx + v.x;
      const py = cy - v.y;
      const d = Math.hypot(px - x, py - y);
      if (d < bestD && v.z > -R * 0.1) {
        bestD = d;
        best = hub;
      }
    });
    return best;
  }

  canvas.addEventListener("click", (ev) => {
    const hub = hitTest(ev);
    if (hub) selectHub(hub.id);
  });

  const ro = new ResizeObserver(() => {
    resize();
    drawGlobe(performance.now());
  });
  ro.observe(host);
  resize();
  if (reduce) drawGlobe(performance.now());
  else raf = requestAnimationFrame(drawGlobe);

  return {
    selectHub,
    destroy: () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      canvas.remove();
    },
  };
}

export function buildGlobeFallbackSvg(hubs) {
  const pts = {
    colombia: { x: 420, y: 280 },
    peru: { x: 380, y: 420 },
    "costa-rica": { x: 300, y: 300 },
    guatemala: { x: 260, y: 260 },
    "el-salvador": { x: 280, y: 320 },
  };
  const circles = hubs
    .map((h) => {
      const p = pts[h.id] || { x: 200, y: 200 };
      return `<circle cx="${p.x}" cy="${p.y}" r="10" fill="#00A8E8" stroke="#FFFFFF" stroke-width="2" data-hub="${h.id}"/><text x="${p.x + 14}" y="${p.y + 6}" fill="#F4F7FA" font-family="Open Sans,sans-serif" font-size="20" font-weight="600">${h.country_en}</text>`;
    })
    .join("");
  return `<svg class="globe-fallback-svg" viewBox="0 0 640 520" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Latin America hub map fallback"><rect width="640" height="520" fill="#0B2545"/><ellipse cx="360" cy="300" rx="220" ry="200" fill="#0066B3" opacity="0.65"/><path d="M120 400 Q200 180 360 120 T520 380 T300 460 Z" fill="#2E9E5B" opacity="0.35"/>${circles}</svg>`;
}