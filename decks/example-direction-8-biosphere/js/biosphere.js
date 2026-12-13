/**
 * Living Biosphere — 2D spring-damped particle physics for REIN YIR Direction 8.
 * Formations morph on chapter change; pointer gravity; scatter/regroup; hub wells.
 */
(function (global) {
  'use strict';

  var W = 1920;
  var H = 1080;
  var CX = W * 0.5;
  var CY = H * 0.52;

  var COLORS = {
    venture: '#2EE6A6',
    deal: '#FF7A33',
    hub: '#F4F7F5',
    hubGlow: '#2EE6A6',
    link: 'rgba(46,230,166,0.35)',
    signal: 'rgba(255,122,51,0.55)'
  };

  var HUB_META = [
    { id: 'colombia', count: 26, angle: -Math.PI / 2 },
    { id: 'peru', count: 11, angle: -Math.PI / 2 + (2 * Math.PI) / 5 },
    { id: 'guatemala', count: 10, angle: -Math.PI / 2 + (4 * Math.PI) / 5 },
    { id: 'costa_rica', count: 7, angle: -Math.PI / 2 + (6 * Math.PI) / 5 },
    { id: 'el_salvador', count: 4, angle: -Math.PI / 2 + (8 * Math.PI) / 5 }
  ];

  function rand(seed) {
    var x = Math.sin(seed * 12.9898) * 43758.5453;
    return x - Math.floor(x);
  }

  function Particle(kind, idx) {
    this.kind = kind;
    this.idx = idx;
    this.hubId = null;
    this.x = CX + (rand(idx + 1) - 0.5) * 400;
    this.y = CY + (rand(idx + 2) - 0.5) * 300;
    this.vx = 0;
    this.vy = 0;
    this.tx = this.x;
    this.ty = this.y;
    this.r = kind === 'deal' ? 5 : kind === 'hub' ? 14 : 4;
    this.alpha = 1;
    this.phase = rand(idx + 7) * Math.PI * 2;
  }

  function hubCenter(i, radius) {
    var h = HUB_META[i];
    var r = radius || 280;
    return {
      x: CX + Math.cos(h.angle) * r,
      y: CY + Math.sin(h.angle) * r * 0.82
    };
  }

  function BiosphereEngine(canvas, opts) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d', { alpha: false });
    this.staticMode = !!(opts && opts.staticMode);
    this.formation = 'living_swarm';
    this.pointer = { x: CX, y: CY, active: false, repel: false };
    this.wave = { t: 0, power: 0 };
    this.scatterBoost = 0;
    this.focusHub = null;
    this.camera = { x: 0, y: 0, zoom: 1 };
    this.signalRings = 0;
    this.expansion = 0;
    this._ventures = [];
    this._deals = [];
    this._hubs = [];
    this._raf = null;
    this._t = 0;
    this._buildParticles();
    this.resize();
    this.setFormation('living_swarm');
    if (!this.staticMode) this.start();
    else this.render();
  }

  BiosphereEngine.prototype.resize = function () {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.round(W * dpr);
    this.canvas.height = Math.round(H * dpr);
    this.canvas.style.width = W + 'px';
    this.canvas.style.height = H + 'px';
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  BiosphereEngine.prototype._buildParticles = function () {
    var i;
    this._ventures = [];
    for (i = 0; i < 58; i++) this._ventures.push(new Particle('venture', i));
    this._deals = [];
    for (i = 0; i < 23; i++) this._deals.push(new Particle('deal', i));
    this._hubs = HUB_META.map(function (h, hi) {
      var p = new Particle('hub', hi);
      p.hubId = h.id;
      var c = hubCenter(hi, 300);
      p.x = p.tx = c.x;
      p.y = p.ty = c.y;
      return p;
    });
    var vIdx = 0;
    HUB_META.forEach(function (h, hi) {
      var c = hubCenter(hi, 300);
      for (i = 0; i < h.count; i++) {
        var p = this._ventures[vIdx++];
        p.hubId = h.id;
        var ang = (i / h.count) * Math.PI * 2 + hi * 0.4;
        var rad = 36 + (i % 5) * 8;
        p.tx = c.x + Math.cos(ang) * rad;
        p.ty = c.y + Math.sin(ang) * rad;
        p.x = p.tx;
        p.y = p.ty;
      }
    }, this);
  };

  BiosphereEngine.prototype.setFormation = function (name, extra) {
    this.formation = name;
    this.signalRings = 0;
    this.expansion = 0;
  void extra;
    var vi = 0;
    var i;
    this._ventures.forEach(function (v) {
      v.alpha = 1;
    });
    this._deals.forEach(function (d) {
      d.alpha = 1;
    });
    if (name === 'living_swarm' || name === 'origin_constellation') {
      HUB_META.forEach(function (h, hi) {
        var c = hubCenter(hi, name === 'origin_constellation' ? 340 : 300);
        this._hubs[hi].tx = c.x;
        this._hubs[hi].ty = c.y;
        for (i = 0; i < h.count; i++) {
          var p = this._ventures[vi++];
          var ang = (i / h.count) * Math.PI * 2 + this._t * 0.0001;
          var rad = 48 + (i % 7) * 6;
          p.tx = c.x + Math.cos(ang) * rad;
          p.ty = c.y + Math.sin(ang) * rad;
        }
      }, this);
      for (i = 0; i < 23; i++) {
        var d = this._deals[i];
        d.tx = CX + Math.cos((i / 23) * Math.PI * 2) * (120 + i * 3);
        d.ty = CY + Math.sin((i / 23) * Math.PI * 2) * (90 + i * 2);
        d.alpha = name === 'origin_constellation' ? 0.35 : 0.15;
      }
    } else if (name === 'network_equilibrium') {
      var kpiAngles = [0, 1, 2, 3, 4, 5].map(function (k) {
        return -Math.PI / 2 + (k / 6) * Math.PI * 2;
      });
      for (i = 0; i < 58; i++) {
        var cluster = i % 6;
        var cang = kpiAngles[cluster];
        var cr = 200 + (cluster % 2) * 40;
        this._ventures[i].tx = CX + Math.cos(cang) * cr + (rand(i) - 0.5) * 50;
        this._ventures[i].ty = CY + Math.sin(cang) * cr * 0.75 + (rand(i + 3) - 0.5) * 40;
      }
      for (i = 0; i < 23; i++) {
        this._deals[i].tx = CX;
        this._deals[i].ty = CY;
        this._deals[i].alpha = 0.2;
      }
    } else if (name === 'capital_streams') {
      var nodes = HUB_META.map(function (_, hi) {
        return hubCenter(hi, 360);
      });
      nodes.push({ x: CX, y: CY });
      for (i = 0; i < 23; i++) {
        var d2 = this._deals[i];
        var from = nodes[i % 5];
        var to = nodes[(i + 2) % 6];
        var t = (i % 7) / 7;
        d2.tx = from.x + (to.x - from.x) * t;
        d2.ty = from.y + (to.y - from.y) * t;
        d2.alpha = 1;
      }
      for (i = 0; i < 58; i++) {
        this._ventures[i].tx = CX + (rand(i) - 0.5) * 700;
        this._ventures[i].ty = CY + (rand(i + 9) - 0.5) * 400;
        this._ventures[i].alpha = 0.65;
      }
    } else if (name === 'cohort_bloom' || name === 'gravity_sandbox') {
      HUB_META.forEach(function (h, hi) {
        var c = hubCenter(hi, 320);
        this._hubs[hi].tx = c.x;
        this._hubs[hi].ty = c.y;
        for (i = 0; i < h.count; i++) {
          var pv = this._ventures[vi++];
          var a2 = (i / h.count) * Math.PI * 2;
          var r2 = name === 'cohort_bloom' ? 55 + h.count * 1.2 : 42 + (i % 4) * 10;
          pv.tx = c.x + Math.cos(a2) * r2;
          pv.ty = c.y + Math.sin(a2) * r2;
          pv.alpha = 1;
        }
      }, this);
      for (i = 0; i < 23; i++) {
        this._deals[i].alpha = 0.12;
        this._deals[i].tx = CX + Math.cos(i) * 500;
        this._deals[i].ty = CY + Math.sin(i * 1.3) * 300;
      }
    } else if (name === 'colombia_cluster') {
      var col = hubCenter(0, 0);
      col.x = CX - 80;
      col.y = CY;
      this._hubs[0].tx = col.x;
      this._hubs[0].ty = col.y;
      for (i = 0; i < 26; i++) {
        var ang3 = (i / 26) * Math.PI * 2;
        this._ventures[i].tx = col.x + Math.cos(ang3) * (70 + (i % 5) * 5);
        this._ventures[i].ty = col.y + Math.sin(ang3) * (60 + (i % 4) * 6);
        this._ventures[i].alpha = 1;
      }
      for (i = 26; i < 58; i++) {
        this._ventures[i].alpha = 0.08;
        this._ventures[i].tx = W + 100;
        this._ventures[i].ty = H + 100;
      }
    } else if (name === 'peru_cluster') {
      this.signalRings = 94;
      var per = hubCenter(1, 0);
      per.x = CX;
      per.y = CY;
      this._hubs[1].tx = per.x;
      this._hubs[1].ty = per.y;
      vi = 26;
      for (i = 0; i < 11; i++) {
        var angp = (i / 11) * Math.PI * 2;
        this._ventures[vi + i].tx = per.x + Math.cos(angp) * 55;
        this._ventures[vi + i].ty = per.y + Math.sin(angp) * 55;
        this._ventures[vi + i].alpha = 1;
      }
      for (i = 0; i < 58; i++) {
        if (i < 26 || i >= 37) {
          this._ventures[i].alpha = 0.06;
          this._ventures[i].tx = -50;
          this._ventures[i].ty = -50;
        }
      }
    } else if (name === 'central_america_triad') {
      var tri = [
        { x: CX - 220, y: CY - 40, hub: 3, start: 47, n: 7 },
        { x: CX, y: CY + 60, hub: 2, start: 37, n: 10 },
        { x: CX + 220, y: CY - 40, hub: 4, start: 54, n: 4 }
      ];
      tri.forEach(function (t) {
        this._hubs[t.hub].tx = t.x;
        this._hubs[t.hub].ty = t.y;
        for (i = 0; i < t.n; i++) {
          var angt = (i / t.n) * Math.PI * 2;
          var pt = this._ventures[t.start + i];
          pt.tx = t.x + Math.cos(angt) * 50;
          pt.ty = t.y + Math.sin(angt) * 45;
          pt.alpha = 1;
        }
      }, this);
      [0, 1].forEach(function (hi) {
        this._hubs[hi].tx = -80;
        this._hubs[hi].ty = -80;
      }, this);
      for (i = 0; i < 58; i++) {
        var inTri = (i >= 37 && i < 47) || (i >= 47 && i < 54) || i >= 54;
        if (!inTri) {
          this._ventures[i].alpha = 0.05;
          this._ventures[i].tx = -100;
          this._ventures[i].ty = -100;
        }
      }
    } else if (name === 'expansion_burst') {
      this.expansion = 1;
      HUB_META.forEach(function (h, hi) {
        var c = hubCenter(hi, 180);
        this._hubs[hi].tx = c.x;
        this._hubs[hi].ty = c.y;
      }, this);
      for (i = 0; i < 58; i++) {
        var angE = (i / 58) * Math.PI * 2;
        this._ventures[i].tx = CX + Math.cos(angE) * (420 + (i % 9) * 18);
        this._ventures[i].ty = CY + Math.sin(angE) * (320 + (i % 7) * 16);
        this._ventures[i].alpha = 1;
      }
      for (i = 0; i < 23; i++) {
        this._deals[i].tx = CX + Math.cos((i / 23) * Math.PI * 2 + 0.5) * (520 + i * 8);
        this._deals[i].ty = CY + Math.sin((i / 23) * Math.PI * 2) * (400 + i * 6);
        this._deals[i].alpha = 0.85;
      }
    }
    if (this.staticMode) this._settleStatic();
  };

  BiosphereEngine.prototype._settleStatic = function () {
    var list = this._ventures.concat(this._deals).concat(this._hubs);
    list.forEach(function (p) {
      p.x = p.tx;
      p.y = p.ty;
      p.vx = 0;
      p.vy = 0;
    });
  };

  BiosphereEngine.prototype.pulse = function () {
    this.wave.t = 0;
    this.wave.power = 1;
  };

  BiosphereEngine.prototype.scatter = function () {
    this.scatterBoost = 1;
    var i;
    for (i = 0; i < this._ventures.length; i++) {
      this._ventures[i].vx += (rand(i + this._t) - 0.5) * 26;
      this._ventures[i].vy += (rand(i + 11) - 0.5) * 26;
    }
  };

  BiosphereEngine.prototype.regroup = function () {
    this.scatterBoost = 0;
    this.setFormation(this.formation);
  };

  BiosphereEngine.prototype.focusHubById = function (hubId) {
    this.focusHub = hubId;
    var hi = HUB_META.findIndex(function (h) {
      return h.id === hubId;
    });
    if (hi < 0) return;
    var c = hubCenter(hi, 300);
    this.camera.x = CX - c.x;
    this.camera.y = CY - c.y;
    this.camera.zoom = 1.15;
    this.setFormation('gravity_sandbox');
  };

  BiosphereEngine.prototype.clearFocus = function () {
    this.focusHub = null;
    this.camera.x = 0;
    this.camera.y = 0;
    this.camera.zoom = 1;
  };

  BiosphereEngine.prototype.setPointer = function (x, y, active, repel) {
    this.pointer.x = x;
    this.pointer.y = y;
    this.pointer.active = active;
    this.pointer.repel = repel;
  };

  BiosphereEngine.prototype.start = function () {
    if (this._raf) return;
    var self = this;
    function loop() {
      self.tick();
      self.render();
      self._raf = requestAnimationFrame(loop);
    }
    this._raf = requestAnimationFrame(loop);
  };

  BiosphereEngine.prototype.stop = function () {
    if (this._raf) cancelAnimationFrame(this._raf);
    this._raf = null;
  };

  BiosphereEngine.prototype.tick = function () {
    this._t++;
    var spring = this.scatterBoost > 0.5 ? 0.028 : 0.055;
    var damp = 0.82;
    var list = this._ventures.concat(this._deals);
    var self = this;

    if (this.wave.power > 0.01) {
      this.wave.t += 0.04;
      this.wave.power *= 0.96;
    } else {
      this.wave.power = 0;
    }

    list.forEach(function (p) {
      if (p.kind === 'deal' && p.alpha < 0.3) return;
      var ax = (p.tx - p.x) * spring;
      var ay = (p.ty - p.y) * spring;

      if (self.formation === 'gravity_sandbox' || self.formation === 'living_swarm') {
        self._hubs.forEach(function (h) {
          var dx = h.x - p.x;
          var dy = h.y - p.y;
          var dist = Math.sqrt(dx * dx + dy * dy) + 0.001;
          var g = p.kind === 'venture' ? 0.8 : 0.2;
          if (dist < 220) {
            ax += (dx / dist) * g * (1 - dist / 220);
            ay += (dy / dist) * g * (1 - dist / 220);
          }
        });
      }

      if (self.pointer.active && p.kind === 'venture') {
        var pdx = self.pointer.x - p.x;
        var pdy = self.pointer.y - p.y;
        var pd = Math.sqrt(pdx * pdx + pdy * pdy) + 0.001;
        if (pd < 200) {
          var sign = self.pointer.repel ? -1 : 1;
          ax += sign * (pdx / pd) * (1 - pd / 200) * 2.2;
          ay += sign * (pdy / pd) * (1 - pd / 200) * 2.2;
        }
      }

      if (self.wave.power > 0) {
        var wdx = p.x - CX;
        var wdy = p.y - CY;
        var wd = Math.sqrt(wdx * wdx + wdy * wdy) + 0.001;
        var waveFront = self.wave.t * 380;
        if (Math.abs(wd - waveFront) < 40) {
          ax += (wdx / wd) * 3.5 * self.wave.power;
          ay += (wdy / wd) * 3.5 * self.wave.power;
        }
      }

      p.vx = (p.vx + ax) * damp;
      p.vy = (p.vy + ay) * damp;
      p.x += p.vx;
      p.y += p.vy;
    });

    if (this.formation === 'origin_constellation') {
      /* subtle orbit drift */
      var vi = 0;
      HUB_META.forEach(function (h, hi) {
        var c = hubCenter(hi, 340);
        for (var j = 0; j < h.count; j++) {
          var p2 = self._ventures[vi++];
          var ang = (j / h.count) * Math.PI * 2 + self._t * 0.002;
          p2.tx = c.x + Math.cos(ang) * 52;
          p2.ty = c.y + Math.sin(ang) * 52;
        }
      });
    }
  };

  BiosphereEngine.prototype.render = function () {
    var ctx = this.ctx;
    ctx.fillStyle = '#050E0B';
    ctx.fillRect(0, 0, W, H);

    var g = ctx.createRadialGradient(CX, CY, 40, CX, CY, 900);
    g.addColorStop(0, '#0C231C');
    g.addColorStop(1, '#050E0B');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    ctx.save();
    ctx.translate(this.camera.x, this.camera.y);
    ctx.scale(this.camera.zoom, this.camera.zoom);
    ctx.translate(-this.camera.x, -this.camera.y);

    if (this.formation === 'origin_constellation') {
      this._drawConstellationLinks();
    }

    if (this.signalRings > 0) {
      this._drawSignalRings();
    }

    if (this.formation === 'capital_streams') {
      this._drawCapitalStreams();
    }

    var self = this;
    this._hubs.forEach(function (h) {
      self._drawHub(h);
    });

    this._deals.forEach(function (d) {
      if (d.alpha < 0.12) return;
      self._drawParticle(d, COLORS.deal);
    });

    this._ventures.forEach(function (v) {
      if (v.alpha < 0.08) return;
      self._drawParticle(v, COLORS.venture);
    });

    if (this.wave.power > 0.05) {
      ctx.strokeStyle = 'rgba(46,230,166,0.25)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(CX, CY, this.wave.t * 380, 0, Math.PI * 2);
      ctx.stroke();
    }

    if (this.expansion > 0) {
      ctx.strokeStyle = 'rgba(255,122,51,0.2)';
      ctx.setLineDash([8, 12]);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(CX - 200, CY - 280, 120, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(CX + 260, CY - 200, 140, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    ctx.restore();
  };

  BiosphereEngine.prototype._drawParticle = function (p, color) {
    var ctx = this.ctx;
    ctx.globalAlpha = p.alpha;
    ctx.fillStyle = color;
    ctx.shadowColor = color;
    ctx.shadowBlur = p.kind === 'deal' ? 12 : 8;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.globalAlpha = 1;
  };

  BiosphereEngine.prototype._drawHub = function (h) {
    var ctx = this.ctx;
    ctx.fillStyle = 'rgba(46,230,166,0.12)';
    ctx.beginPath();
    ctx.arc(h.x, h.y, 36, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = COLORS.hub;
    ctx.shadowColor = COLORS.hubGlow;
    ctx.shadowBlur = 18;
    ctx.beginPath();
    ctx.arc(h.x, h.y, h.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
  };

  BiosphereEngine.prototype._drawConstellationLinks = function () {
    var ctx = this.ctx;
    ctx.strokeStyle = COLORS.link;
    ctx.lineWidth = 1.5;
    for (var i = 0; i < this._hubs.length - 1; i++) {
      ctx.beginPath();
      ctx.moveTo(this._hubs[i].x, this._hubs[i].y);
      ctx.lineTo(this._hubs[i + 1].x, this._hubs[i + 1].y);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(this._hubs[this._hubs.length - 1].x, this._hubs[this._hubs.length - 1].y);
    ctx.lineTo(this._hubs[0].x, this._hubs[0].y);
    ctx.stroke();
    for (var j = 0; j < 5; j++) {
      ctx.beginPath();
      ctx.moveTo(CX, CY);
      ctx.lineTo(this._hubs[j].x, this._hubs[j].y);
      ctx.stroke();
    }
  };

  BiosphereEngine.prototype._drawCapitalStreams = function () {
    var ctx = this.ctx;
    ctx.strokeStyle = 'rgba(255,122,51,0.18)';
    ctx.lineWidth = 1;
    this._deals.forEach(function (d) {
      ctx.beginPath();
      ctx.moveTo(CX, CY);
      ctx.lineTo(d.x, d.y);
      ctx.stroke();
    });
  };

  BiosphereEngine.prototype._drawSignalRings = function () {
    var ctx = this.ctx;
    var per = this._hubs[1];
  var rings = Math.min(this.signalRings, 32);
    for (var i = 0; i < rings; i++) {
      var r = 60 + i * 7 + (this.staticMode ? 0 : Math.sin(this._t * 0.05 + i) * 2);
      ctx.strokeStyle = COLORS.signal;
      ctx.globalAlpha = 0.15 + (i % 3) * 0.05;
      ctx.beginPath();
      ctx.arc(per.x, per.y, r, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  };

  BiosphereEngine.prototype.sampleEmeraldPixels = function () {
    var dpr = this.canvas.width / W;
    var data = this.ctx.getImageData(0, 0, this.canvas.width, this.canvas.height).data;
    var count = 0;
    for (var i = 0; i < data.length; i += 4) {
      var r = data[i];
      var g = data[i + 1];
      var b = data[i + 2];
      if (g > 70 && g > r * 1.15 && g > b * 1.1 && r < 160) count++;
    }
    return count;
  };

  global.BiosphereEngine = BiosphereEngine;
  global.BiosphereFormations = {
    1: 'living_swarm',
    2: 'origin_constellation',
    3: 'network_equilibrium',
    4: 'capital_streams',
    5: 'cohort_bloom',
    6: 'gravity_sandbox',
    7: 'colombia_cluster',
    8: 'peru_cluster',
    9: 'central_america_triad',
    10: 'expansion_burst'
  };
})(typeof window !== 'undefined' ? window : globalThis);