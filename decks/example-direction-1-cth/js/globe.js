/** Canvas globe with LatAm land silhouettes + hub pins (CTH palette) */

/** @type {[number, number][][]} lat, lon polygons (simplified Americas focus) */
const LATAM_LAND = [
  [
    [32, -117], [28, -114], [22, -106], [19, -96], [17, -91], [14, -87], [11, -84], [8, -80], [7, -77],
    [9, -79], [11, -86], [13, -88], [15, -92], [18, -95], [20, -98], [25, -108], [30, -115], [32, -117],
  ],
  [
    [12, -72], [8, -76], [5, -74], [1, -78], [-2, -80], [-5, -81], [-4, -77], [0, -75], [4, -73], [8, -72],
    [11, -71], [12, -68], [12, -72],
  ],
  [
    [10, -62], [6, -58], [2, -52], [-3, -48], [-8, -45], [-15, -48], [-22, -50], [-28, -52], [-34, -56],
    [-33, -62], [-25, -67], [-15, -70], [-5, -68], [2, -65], [8, -63], [10, -62],
  ],
  [
    [-18, -70], [-25, -71], [-35, -73], [-45, -72], [-52, -70], [-48, -66], [-38, -62], [-28, -59],
    [-20, -63], [-16, -68], [-18, -70],
  ],
  [
    [-5, -81], [-8, -76], [-12, -78], [-16, -75], [-18, -70], [-10, -68], [-3, -70], [2, -72], [5, -74],
    [-2, -80], [-5, -81],
  ],
];

export function initGlobe(host, hubs, { reduce = false, onSelect } = {}) {
  if (!host || !hubs?.length) return { selectHub: () => {} };
  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  host.appendChild(canvas);
  const ctx = canvas.getContext("2d");
  const COLORS = {
    ocean: "#0B2545",
    land: "#2E9E5B",
    landEdge: "#0066B3",
    grid: "rgba(0,168,232,0.18)",
    pin: "#00A8E8",
    pinActive: "#FFFFFF",
    label: "#F4F7FA",
  };

  /** Rotate so hub meridian sits on the front hemisphere (z > 0), near globe center */
  function hubToRotation(lon) {
    const lonRad = (lon * Math.PI) / 180;
    return Math.PI / 2 - lonRad;
  }

  let rot = hubToRotation(-74.072);
  let targetRot = rot;
  let activeId = hubs[0]?.id;
  let dpr = 1;
  let raf = 0;
  let t0 = performance.now();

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

  function project(lat, lon, cx, cy, R) {
    const v = llToVec(lat, lon, R);
    return { x: cx + v.x, y: cy - v.y, z: v.z };
  }

  function drawLand(cx, cy, R) {
    LATAM_LAND.forEach((poly) => {
      const pts = poly.map(([lat, lon]) => project(lat, lon, cx, cy, R));
      const avgZ = pts.reduce((s, p) => s + p.z, 0) / pts.length;
      if (avgZ < R * 0.05) return;
      ctx.beginPath();
      pts.forEach((p, i) => {
        if (i === 0) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
      });
      ctx.closePath();
      ctx.fillStyle = COLORS.land;
      ctx.globalAlpha = 0.88;
      ctx.fill();
      ctx.strokeStyle = COLORS.landEdge;
      ctx.lineWidth = 1.2;
      ctx.globalAlpha = 1;
      ctx.stroke();
    });
  }

  function drawGlobe(now) {
    t0 = now;
    const dt = 0.016;
    if (!reduce) rot += (targetRot - rot) * Math.min(1, dt * 3.2);
    const w = canvas.width / dpr;
    const h = canvas.height / dpr;
    const cx = w * 0.5;
    const cy = h * 0.52;
    const R = Math.min(w, h) * 0.4;

    const g = ctx.createRadialGradient(cx - R * 0.2, cy - R * 0.15, R * 0.05, cx, cy, R * 1.05);
    g.addColorStop(0, "#0066B3");
    g.addColorStop(0.55, "#0C498A");
    g.addColorStop(1, COLORS.ocean);
    ctx.fillStyle = COLORS.ocean;
    ctx.fillRect(0, 0, w, h);
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.fillStyle = g;
    ctx.fill();
    ctx.strokeStyle = "rgba(0,168,232,0.5)";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.clip();

    ctx.strokeStyle = COLORS.grid;
    ctx.lineWidth = 0.8;
    for (let lat = -60; lat <= 60; lat += 15) {
      ctx.beginPath();
      for (let lon = -180; lon <= 180; lon += 5) {
        const p = project(lat, lon, cx, cy, R);
        if (lon === -180) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
      }
      ctx.stroke();
    }

    drawLand(cx, cy, R);

    const pinData = hubs.map((hub) => {
      const p = project(hub.lat, hub.lon, cx, cy, R);
      return { hub, ...p };
    });
    pinData.sort((a, b) => a.z - b.z);

    pinData.forEach(({ hub, x, y, z }) => {
      if (z < R * 0.08) return;
      const active = hub.id === activeId;
      const name = hub.country_en;
      if (active && !reduce) {
        const pulse = (Math.sin(now / 280) + 1) / 2;
        ctx.beginPath();
        ctx.arc(x, y, 12 + pulse * 14, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(0,168,232,${0.55 - pulse * 0.25})`;
        ctx.lineWidth = 3;
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.arc(x, y, active ? 9 : 7, 0, Math.PI * 2);
      ctx.fillStyle = active ? COLORS.pinActive : COLORS.pin;
      ctx.fill();
      ctx.strokeStyle = COLORS.landEdge;
      ctx.lineWidth = 2;
      ctx.stroke();
      if (z > R * 0.15) {
        ctx.font = `600 ${active ? 15 : 13}px "Open Sans", sans-serif`;
        ctx.fillStyle = COLORS.label;
        ctx.textAlign = "left";
        ctx.textBaseline = "middle";
        ctx.fillText(name, x + 12, y);
      }
    });

    ctx.restore();

    if (!reduce) raf = requestAnimationFrame(drawGlobe);
  }

  function selectHub(id, emit = true) {
    activeId = id;
    const hub = hubs.find((h) => h.id === id);
    if (hub) targetRot = hubToRotation(hub.lon);
    if (emit && onSelect) onSelect(hub);
    drawGlobe(performance.now());
    if (!reduce && !raf) raf = requestAnimationFrame(drawGlobe);
  }

  function hitTest(ev) {
    const rect = canvas.getBoundingClientRect();
    const x = ev.clientX - rect.left;
    const y = ev.clientY - rect.top;
    const w = rect.width;
    const h = rect.height;
    const cx = w * 0.5;
    const cy = h * 0.52;
    const R = Math.min(w, h) * 0.4;
    let best = null;
    let bestD = 28;
    hubs.forEach((hub) => {
      const p = project(hub.lat, hub.lon, cx, cy, R);
      const d = Math.hypot(p.x - x, p.y - y);
      if (d < bestD && p.z > R * 0.08) {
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
  targetRot = hubToRotation(hubs.find((h) => h.id === activeId)?.lon ?? -74);
  rot = targetRot;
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

export function buildGlobeFallbackSvg(hubs, activeId = "colombia") {
  const pts = {
    colombia: { x: 430, y: 268 },
    peru: { x: 392, y: 358 },
    "costa-rica": { x: 348, y: 292 },
    guatemala: { x: 318, y: 268 },
    "el-salvador": { x: 332, y: 284 },
  };
  const land =
    '<path fill="#2E9E5B" stroke="#0066B3" stroke-width="1.5" d="M120 420 L200 240 L320 200 L420 230 L480 320 L450 400 L300 440 Z" opacity="0.9"/><path fill="#0066B3" opacity="0.35" d="M260 300 L380 340 L420 420 L320 460 L240 380 Z"/>';
  const pins = hubs
    .map((h) => {
      const p = pts[h.id] || { x: 360, y: 300 };
      const on = h.id === activeId;
      const ring = on
        ? `<circle cx="${p.x}" cy="${p.y}" r="22" fill="none" stroke="#00A8E8" stroke-width="3" opacity="0.7"/>`
        : "";
      return `${ring}<circle cx="${p.x}" cy="${p.y}" r="${on ? 9 : 7}" fill="${on ? "#FFFFFF" : "#00A8E8"}" stroke="#0066B3" stroke-width="2" data-hub="${h.id}" style="cursor:pointer"/><text x="${p.x + 12}" y="${p.y + 5}" fill="#F4F7FA" font-family="Open Sans,sans-serif" font-size="18" font-weight="600">${h.country_en}</text>`;
    })
    .join("");
  return `<svg class="globe-fallback-svg" viewBox="0 0 640 520" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Latin America hub map"><rect width="640" height="520" rx="20" fill="#0B2545"/><ellipse cx="360" cy="300" rx="230" ry="210" fill="#0066B3" opacity="0.4"/>${land}${pins}</svg>`;
}