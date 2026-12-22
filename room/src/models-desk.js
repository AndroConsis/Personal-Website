// Desk and wall objects: poster, certificates, badge, monitor, laptop, phone, lamp, coffee, note, sticky pad, notes board.

function buildPoster(kit) {
  const { T, C, mat, wood, mesh, box, canvas, texture, picture, group } = kit;
  const INK = '#5f1f24', CREAM = '#fbeedb', TEAL = '#12504e', SUN = '#ee9a0c';
  const PINKS = ['#dd735f', '#d2604e', '#e58a74', '#c95343', '#df7c66'];

  const art = canvas(1097, 1536, (g, W, H) => {
    const M = 40, L = M, R = W - M, field = 1052, cx = W / 2;
    const poly = (pts, fill, stroke, lw = 2.5) => {
      g.beginPath(); pts.forEach((p) => g.lineTo(p[0], p[1])); g.closePath();
      if (fill) { g.fillStyle = fill; g.fill(); }
      if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw; g.stroke(); }
    };
    const rect = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
    const line = (x1, y1, x2, y2, c, lw = 2) => { g.strokeStyle = c; g.lineWidth = lw; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); };
    // Cusped Rajput arch, base at y, springing at 55% of the height.
    const arch = (x, y, w, h) => {
      const s = y - h * 0.55, l = x - w / 2, r = x + w / 2, t = y - h;
      g.beginPath(); g.moveTo(l, y); g.lineTo(l, s);
      g.quadraticCurveTo(l - w * 0.02, s - h * 0.2, l + w * 0.2, s - h * 0.22);
      g.quadraticCurveTo(l + w * 0.24, s - h * 0.37, x, t);
      g.quadraticCurveTo(r - w * 0.24, s - h * 0.37, r - w * 0.2, s - h * 0.22);
      g.quadraticCurveTo(r + w * 0.02, s - h * 0.2, r, s);
      g.lineTo(r, y); g.closePath();
    };
    const windowAt = (x, y, w, h, lit) => {
      arch(x, y, w, h); g.fillStyle = lit ? '#f1ab2a' : INK; g.fill();
      g.save(); g.clip();
      // Pierced stone screen in the lower part, with a small open casement.
      const top = y - h * 0.5, step = Math.max(5, w / 6);
      rect(x - w, top, w * 2, h, lit ? '#c4573f' : '#8d3535');
      g.fillStyle = lit ? '#f7c65c' : INK;
      for (let j = 0, yy = top + step * 0.7; yy < y; yy += step * 0.86, j++)
        for (let i = -4; i <= 4; i++) { g.beginPath(); g.arc(x + (i + (j % 2) / 2) * step, yy, step * 0.27, 0, 7); g.fill(); }
      line(x - w, top, x + w, top, CREAM, 2);
      g.restore();
      arch(x, y, w, h); g.strokeStyle = CREAM; g.lineWidth = w > 25 ? 3 : 2; g.stroke();
    };
    const finial = (x, y, s) => {
      g.fillStyle = CREAM;
      g.fillRect(x - s * 0.06, y - s, s * 0.12, s);
      for (const [dy, r] of [[0.18, 0.2], [0.5, 0.14]]) { g.beginPath(); g.arc(x, y - s * dy, s * r, 0, 7); g.fill(); }
    };
    // Bulbous ribbed dome, base at y.
    const dome = (x, y, w, h, c, shade) => {
      const path = (k) => {
        g.beginPath(); g.moveTo(x - (w / 2) * k, y);
        g.bezierCurveTo(x - w * 0.62 * k, y - h * 0.55, x - w * 0.26 * k, y - h * 0.86, x, y - h);
        g.bezierCurveTo(x + w * 0.26 * k, y - h * 0.86, x + w * 0.62 * k, y - h * 0.55, x + (w / 2) * k, y); g.closePath();
      };
      path(1); g.fillStyle = c; g.fill();
      g.save(); g.clip(); rect(x + w * 0.14, y - h, w, h, shade); g.restore();
      for (const k of [0.68, 0.32]) { path(k); g.strokeStyle = 'rgba(95,31,36,.5)'; g.lineWidth = 1.8; g.stroke(); }
      path(1); g.strokeStyle = CREAM; g.lineWidth = 3; g.stroke();
    };
    // One projecting window bay: corbel, parapet, three facets, eave, dome.
    const bay = (x, y, w, h, i, lit) => {
      const c = PINKS[i % 5], hw = w * 0.42, cw = w * 0.235, b = y - h * 0.1, sill = y - h * 0.255, top = y - h * 0.6;
      rect(x - hw + 7, top, hw * 2 + 4, b - top + 4, 'rgba(95,31,36,.55)');           // cast shadow
      poly([[x - hw, b], [x + hw, b], [x + cw * 0.8, y], [x - cw * 0.8, y]], '#a63f38', CREAM);
      line(x - hw * 0.76, y - h * 0.05, x + hw * 0.76, y - h * 0.05, CREAM, 2);
      rect(x - hw, top, hw - cw, b - top, '#efa993');
      rect(x + cw, top, hw - cw, b - top, '#b44b41');
      rect(x - cw, top, cw * 2, b - top, c);
      const mx = (cw + hw) / 2;
      windowAt(x, sill, cw * 1.5, h * 0.32, lit);
      windowAt(x - mx, sill, (hw - cw) * 0.62, h * 0.28); windowAt(x + mx, sill, (hw - cw) * 0.62, h * 0.28);
      // Parapet with recessed diamonds
      rect(x - hw, sill, hw * 2, 3, CREAM);
      for (const [px, s] of [[x - cw * 0.55, 6], [x, 6], [x + cw * 0.55, 6], [x - mx, 4.5], [x + mx, 4.5]]) {
        const py = (sill + b) / 2 + 1; poly([[px, py - s], [px + s * 0.8, py], [px, py + s], [px - s * 0.8, py]], INK);
      }
      for (const e of [-hw, -cw, cw, hw]) line(x + e, top, x + e, b, CREAM, 2.2);
      line(x - hw, b, x + hw, b, CREAM, 3);
      // Sloping eave and its shadow
      rect(x - hw, top, hw * 2, 6, INK);
      poly([[x - hw - 7, top + 1], [x + hw + 7, top + 1], [x + hw - 2, top - 11], [x - hw + 2, top - 11]], '#f4bda6', CREAM);
      for (const s of [-1, 1]) dome(x + s * mx, top - 11, (hw - cw) * 0.95, h * 0.1, '#efa993', '#b44b41');
      dome(x, top - 11, cw * 2.05, h * 0.175, c, '#b9493f');
      finial(x, top - 10 - h * 0.175, h * 0.09);
    };

    rect(0, 0, W, H, '#f8e9d0');
    g.save(); g.beginPath(); g.rect(L, M, R - L, H - 2 * M); g.clip();
    // Sky with a quiet sunburst
    rect(L, M, R - L, H, '#f0b58c');
    const sx = 700, sy = 372, sr = 268;
    for (let i = 0; i < 36; i++) { const a = (i / 36) * Math.PI * 2, d = Math.PI / 72; poly([[sx, sy], [sx + Math.cos(a - d) * 1500, sy + Math.sin(a - d) * 1500], [sx + Math.cos(a + d) * 1500, sy + Math.sin(a + d) * 1500]], '#f4c39c'); }
    g.fillStyle = '#f3ab4a'; g.beginPath(); g.arc(sx, sy, sr + 26, 0, 7); g.fill();
    g.fillStyle = SUN; g.beginPath(); g.arc(sx, sy, sr, 0, 7); g.fill();
    // Flat cloud bands
    const cloud = (x, y, w, c) => { g.fillStyle = c; for (const [dx, dy, k] of [[0, 0, 1], [0.16, -15, 0.56], [-0.12, 15, 0.7]]) { g.beginPath(); g.roundRect(x + dx * w - (w * k) / 2, y + dy, w * k, 16, 8); g.fill(); } };
    cloud(886, 268, 250, '#fbe6cd'); cloud(205, 470, 270, '#fbe6cd'); cloud(520, 148, 170, '#fbe6cd');

    // Palace, tiers narrowing upward. [bays, floor y, tier height]
    const P = 111, tiers = [[9, 930, 146], [9, 792, 146], [7, 654, 146], [5, 516, 146], [3, 384, 138]];
    const wall = (n, y, h, c) => {
      const w = n * P + 6, x = cx - w / 2;
      rect(x, y - h, w, h, c); rect(x + w - 16, y - h, 16, h, '#a63f38');
      for (let i = 0; i <= n; i++) {                                                      // slits between bays
        const px = cx + (i - n / 2) * P; if (i === 0 || i === n) continue;
        arch(px, y - h * 0.42, 9, h * 0.24); g.fillStyle = INK; g.fill();
        g.fillStyle = CREAM; g.beginPath(); g.arc(px, y - h * 0.78, 3, 0, 7); g.fill();
      }
      g.strokeStyle = CREAM; g.lineWidth = 3; g.strokeRect(x, y - h, w, h);
    };
    // Back walls first, top to bottom, with little merlons on the shoulders
    [...tiers].reverse().forEach(([n, y, h], k) => {
      const t = tiers.length - 1 - k, above = tiers[t + 1] ? tiers[t + 1][0] : 0, wh = above === n ? h - 8 : h * 0.68, hw = (n * P) / 2;
      if (above) rect(cx - (above * P) / 2, y - h, above * P, h, '#a63f38');
      if (above !== n) for (let x = cx - hw; x < cx + hw; x += 18.5) { arch(x + 9.25, y - wh, 15, 20); g.fillStyle = '#d2614f'; g.fill(); g.strokeStyle = CREAM; g.lineWidth = 2; g.stroke(); }
      wall(n, y, wh, ['#c9584a', '#cf6352', '#c9584a', '#d36a57', '#d97560'][t]);
      if (above !== n) for (const s of [-1, 1]) { const x = cx + s * (hw - 4); dome(x, y - wh, 30, 38, '#e99a84', '#b44b41'); finial(x, y - wh - 37, 18); }
    });
    tiers.forEach(([n, y, h], t) => { for (let i = 0; i < n; i++) bay(cx + (i - (n - 1) / 2) * P, y, P, h, i * 2 + t, [2, 13, 25, 33, 41].includes(t * 10 + i)); });
    // String courses
    tiers.forEach(([n, y]) => { const w = n * P + 18; rect(cx - w / 2, y - 3, w, 9, CREAM); rect(cx - w / 2, y + 6, w, 4, INK); });
    // Ground arcade with the central gate
    rect(L, 940, R - L, field - 940, '#b9493f');
    for (let i = 0; i < 9; i++) {
      const x = cx + (i - 4) * P, gate = i === 4, w = gate ? 74 : 60, h = gate ? 100 : 82;
      rect(x - P / 2 + 7, 948, P - 14, field - 948, i % 2 ? '#d2614f' : '#da705c');
      arch(x, field - 2, w + 18, h + 7); g.fillStyle = '#f4bda6'; g.fill();
      arch(x, field - 2, w, h - 4); g.fillStyle = INK; g.fill(); g.strokeStyle = CREAM; g.lineWidth = 3; g.stroke();
      if (gate) { g.save(); arch(x, field - 2, w, h - 4); g.clip(); rect(x - 40, field - 62, 80, 70, TEAL); line(x, field - 62, x, field, SUN, 3); for (let a = -3; a <= 3; a++) for (let b = 0; b < 4; b++) { g.fillStyle = SUN; g.beginPath(); g.arc(x + a * 10, field - 52 + b * 14, a ? 2 : 0, 0, 7); g.fill(); } g.restore(); }
      else for (const s of [-1, 1]) { g.fillStyle = CREAM; g.beginPath(); g.arc(x + s * 40, 966, 4, 0, 7); g.fill(); }
      line(x - P / 2, 946, x - P / 2, field, CREAM, 3);
    }
    line(R - 5, 946, R - 5, field, CREAM, 3);

    // Kites for Sankranti, and birds
    const kite = (x, y, s, rot, a, b, tail) => {
      g.save(); g.strokeStyle = 'rgba(95,31,36,.75)'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + tail[0] * 0.2, y + tail[1] * 0.75, x + tail[0], y + tail[1]); g.stroke();
      g.translate(x, y); g.rotate(rot);
      poly([[0, -s], [s * 0.86, 0], [0, s], [-s * 0.86, 0]], a);
      poly([[0, -s], [s * 0.86, 0], [0, s]], b);
      poly([[0, s * 0.72], [s * 0.26, s * 1.24], [-s * 0.26, s * 1.24]], a, CREAM, 2);
      g.strokeStyle = CREAM; g.lineWidth = 2.5; g.beginPath(); g.moveTo(-s * 0.86, 0); g.quadraticCurveTo(0, -s * 0.9, s * 0.86, 0); g.moveTo(0, -s); g.lineTo(0, s); g.stroke();
      poly([[0, -s], [s * 0.86, 0], [0, s], [-s * 0.86, 0]], null, CREAM, 3);
      g.restore();
    };
    kite(214, 206, 52, -0.35, TEAL, '#1f716b', [130, 240]);
    kite(338, 330, 30, 0.3, '#a8322f', '#7d2428', [70, 130]);
    kite(108, 372, 24, 0.12, '#e08a1a', '#c4573f', [60, 160]);
    const bird = (x, y, s) => { g.fillStyle = INK; g.beginPath(); g.moveTo(x - s, y - s * 0.32); g.quadraticCurveTo(x - s * 0.4, y - s * 0.5, x, y); g.quadraticCurveTo(x + s * 0.4, y - s * 0.55, x + s, y - s * 0.4); g.quadraticCurveTo(x + s * 0.42, y - s * 0.26, x + s * 0.06, y + s * 0.22); g.quadraticCurveTo(x - s * 0.4, y - s * 0.24, x - s, y - s * 0.32); g.fill(); };
    bird(872, 176, 24); bird(934, 204, 17); bird(826, 214, 14); bird(420, 172, 15);

    // Teal field with a block-printed border
    rect(L, field, R - L, H, TEAL); rect(L, field, R - L, 6, CREAM);
    for (let x = L + 13; x < R; x += 22.1) { arch(x, field + 29, 15, 18); g.fillStyle = SUN; g.fill(); }
    rect(L, field + 33, R - L, 3, SUN);
    g.textAlign = 'center'; g.fillStyle = CREAM;
    g.font = '262px "Rozha One", serif'; g.fillText('Jaipur', cx, 1304);
    g.font = '600 59px Hind, sans-serif'; g.fillText('Rajasthan Technical University', cx, 1424);
    g.fillStyle = '#f3b23a'; g.font = '500 46px Hind, sans-serif'; g.fillText('B.Tech / B.E.', cx, 1480);
    // Ink texture
    for (let i = 0; i < 5200; i++) { g.fillStyle = i % 2 ? 'rgba(255,240,215,.13)' : 'rgba(80,20,20,.07)'; g.fillRect(kit.rnd(W), kit.rnd(H), kit.rnd(1, 3), kit.rnd(1, 3)); }
    g.restore();
  });

  const rail = (len, t, d) => {
    const s = new T.Shape(); s.moveTo(-len / 2, t / 2); s.lineTo(len / 2, t / 2); s.lineTo(len / 2 - t, -t / 2); s.lineTo(-len / 2 + t, -t / 2); s.closePath();
    const b = 0.004, geo = new T.ExtrudeGeometry(s, { depth: d - 2 * b, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelOffset: -b, bevelSegments: 3 });
    geo.translate(0, 0, b); const uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 0.9, uv.getY(i) * 4); return geo;
  };
  const w = 1, h = 1.4, t = 0.042, d = 0.04, out = group();
  for (const [len, x, y, r] of [[w, 0, h / 2 - t / 2, 0], [w, 0, -h / 2 + t / 2, Math.PI], [h, -w / 2 + t / 2, 0, Math.PI / 2], [h, w / 2 - t / 2, 0, -Math.PI / 2]]) {
    const m = mesh(rail(len, t, d), wood(C.walnut, 0.42), x, y, 0); m.rotation.z = r; out.add(m);
  }
  out.add(box(w - 0.02, h - 0.02, 0.012, mat('#3a2418', 0.9), 0, 0, 0.007, 0));
  // Fine brass fillet inside the walnut
  for (const s of [-1, 1]) out.add(box(w - 2 * t, 0.004, 0.012, kit.brass, 0, s * (h / 2 - t - 0.001), 0.023, 0.001), box(0.004, h - 2 * t, 0.012, kit.brass, s * (w / 2 - t - 0.001), 0, 0.023, 0.001));
  const print = picture(0.925, 1.325, texture(art), 0, 0, 0.0155); print.material.color.set('#dcd6d0'); out.add(print);
  return out;
}

function buildCertificates(kit) {
  const { T, C, mat, wood, mesh, box, canvas, texture, picture, group } = kit;
  const TAU = Math.PI * 2;

  function draw(W, H, o) {
    return texture(canvas(W, H, (g) => {
      const s = o.unit, cx = W / 2;
      g.fillStyle = '#fbf6ea'; g.fillRect(0, 0, W, H);
      const rose = (x, y, r, n, amp, color, lw, turns) => {
        g.strokeStyle = color; g.lineWidth = lw;
        for (let k = 0; k < turns; k++) {
          g.beginPath();
          for (let i = 0; i <= 420; i++) { const a = (i / 420) * TAU, q = r * (1 - amp + amp * Math.sin(a * n + (k / turns) * TAU)); g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); }
          g.stroke();
        }
      };
      // Pale rosette watermark behind the text
      g.globalAlpha = 0.34; for (let k = 1; k < 5; k++) rose(cx, H * 0.47, H * 0.1 * k, 12, 0.24, o.tint, 1.3, 10); g.globalAlpha = 1;
      // Woven border: phase-shifted waves between two rules
      const m = 34 * s, b = 62 * s;
      g.fillStyle = o.wash; g.beginPath(); g.rect(m, m, W - 2 * m, H - 2 * m); g.rect(m + b, m + b, W - 2 * (m + b), H - 2 * (m + b)); g.fill('evenodd');
      const wave = (len, place) => {
        const n = Math.round(len / (46 * s));
        for (let k = 0; k < 14; k++) {
          g.strokeStyle = k % 2 ? o.ink : o.tint; g.lineWidth = 1.25 * s; g.beginPath();
          for (let i = 0; i <= len; i += 2.5) { const a = (i / len) * n * TAU, v = Math.sin(a + (k / 14) * TAU) * (0.62 + 0.38 * Math.cos(a / 2)) * b * 0.43; g.lineTo(...place(i, v)); }
          g.stroke();
        }
      };
      const iw = W - 2 * m - b * 2, ih = H - 2 * m - b * 2;
      for (const y of [m + b / 2, H - m - b / 2]) wave(iw, (i, v) => [m + b + i, y + v]);
      for (const x of [m + b / 2, W - m - b / 2]) wave(ih, (i, v) => [x + v, m + b + i]);
      for (const x of [m + b / 2, W - m - b / 2]) for (const y of [m + b / 2, H - m - b / 2]) {
        g.fillStyle = '#fbf6ea'; g.fillRect(x - b / 2, y - b / 2, b, b);
        g.fillStyle = o.ink; g.beginPath(); g.arc(x, y, b * 0.47, 0, 7); g.fill();
        rose(x, y, b * 0.46, 8, 0.3, '#f6e6c0', 0.9 * s, 6);
      }
      g.strokeStyle = o.ink;
      for (const [q, lw] of [[m, 4], [m + b, 3], [m + b + 9 * s, 1.2], [m - 9 * s, 1.2]]) { g.lineWidth = lw * s; g.strokeRect(q, q, W - 2 * q, H - 2 * q); }
      // Text
      g.textAlign = 'center';
      const put = (text, y, font, color, max = iw - 44 * s) => {
        g.font = font; const k = Math.min(1, max / g.measureText(text).width);
        g.font = font.replace(/([\d.]+)px/, (_, n) => n * k + 'px'); g.fillStyle = g.strokeStyle = color; g.lineWidth = 1.6; g.fillText(text, cx, y);
        if (font.includes('Rozha')) g.strokeText(text, cx, y);                                     // firms up the hairlines
      };
      put('Prateek Rathore', o.nameY * H, `${o.name}px "Rozha One", serif`, '#2a1f1a');
      g.strokeStyle = C.brass; g.lineWidth = 2.5 * s; g.beginPath(); g.moveTo(cx - 150 * s, o.ruleY * H); g.lineTo(cx - 14 * s, o.ruleY * H); g.moveTo(cx + 14 * s, o.ruleY * H); g.lineTo(cx + 150 * s, o.ruleY * H); g.stroke();
      g.save(); g.translate(cx, o.ruleY * H); g.rotate(Math.PI / 4); g.fillStyle = C.brass; g.fillRect(-6 * s, -6 * s, 12 * s, 12 * s); g.restore();
      o.lines.forEach(([t, y, f, c]) => put(t, y * H, f, c || o.ink));
      // Seal with ribbon tails
      const [x, y, r] = [o.seal[0] * W, o.seal[1] * H, o.seal[2] * s];
      if (o.ribbon) for (const d of [-1, 1]) {
        g.fillStyle = d < 0 ? o.ink : o.tint; g.beginPath(); g.moveTo(x + d * r * 0.08, y); g.lineTo(x + d * r * 0.72, y + r * 0.3); g.lineTo(x + d * r * 0.86, y + r * 1.62); g.lineTo(x + d * r * 0.52, y + r * 1.36); g.lineTo(x + d * r * 0.22, y + r * 1.66); g.fill();
      }
      const gold = g.createLinearGradient(x - r, y - r, x + r, y + r); [['0', '#f3d58d'], ['.45', '#c9963c'], ['.6', '#e9c673'], ['1', '#a87425']].forEach(([p, c]) => gold.addColorStop(+p, c));
      g.fillStyle = gold; g.beginPath(); for (let i = 0; i <= 96; i++) { const a = (i / 96) * TAU, q = i % 2 ? r : r * 0.92; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.fill();
      g.strokeStyle = 'rgba(95,58,14,.8)'; g.lineWidth = 2 * s; for (const q of [0.84, 0.44]) { g.beginPath(); g.arc(x, y, r * q, 0, 7); g.stroke(); }
      rose(x, y, r * 0.82, 14, 0.22, 'rgba(95,58,14,.6)', 1.1 * s, 8);
      g.fillStyle = '#7a4d16'; g.beginPath(); for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU - Math.PI / 2, q = r * (i % 2 ? 0.17 : 0.36); g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.fill();
    }));
  }
  const rail = (len, t, d) => {
    const s = new T.Shape(); s.moveTo(-len / 2, t / 2); s.lineTo(len / 2, t / 2); s.lineTo(len / 2 - t, -t / 2); s.lineTo(-len / 2 + t, -t / 2); s.closePath();
    const b = 0.003, geo = new T.ExtrudeGeometry(s, { depth: d - 2 * b, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelOffset: -b, bevelSegments: 3 });
    geo.translate(0, 0, b); const uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 0.9, uv.getY(i) * 4); return geo;
  };
  function framed(w, h, tex, x, y, t, mount) {
    const f = group(), d = 0.03; f.position.set(x, y, 0);
    for (const [len, px, py, r] of [[w, 0, h / 2 - t / 2, 0], [w, 0, t / 2 - h / 2, Math.PI], [h, t / 2 - w / 2, 0, Math.PI / 2], [h, w / 2 - t / 2, 0, -Math.PI / 2]]) {
      const m = mesh(rail(len, t, d), wood(C.walnutDark, 0.4), px, py, 0); m.rotation.z = r; f.add(m);
    }
    f.add(box(w - 0.01, h - 0.01, 0.01, mat('#e9dcc3', 0.95), 0, 0, 0.007, 0));                 // mount board
    const pw = w - 2 * t - 2 * mount, ph = h - 2 * t - 2 * mount;
    const print = picture(pw, ph, tex(pw / ph), 0, 0, 0.0148); print.material.color.set('#e2ddd6');
    f.add(box(pw + 0.007, ph + 0.007, 0.002, kit.brass, 0, 0, 0.0125, 0), print);
    return f;
  }
  const hind = (w, px) => `${w} ${px}px Hind, sans-serif`;
  // Two large Claude certificates, three Google Cloud and AWS ones, then the training courses
  const claude = (level, ink, tint, wash) => (a) => draw(1408, Math.round(1408 / a), {
    unit: 1.05, ink, tint, wash, name: 104, nameY: 0.285, ruleY: 0.35,
    lines: [['Claude Certified Architect', 0.475, '86px "Rozha One", serif'], [level, 0.59, '86px "Rozha One", serif', '#2a1f1a'], ['Anthropic', 0.705, hind(600, 54), '#3a2a22'], ['Oct 2026, valid until Oct 2027', 0.785, hind(500, 46), '#3a2a22']], seal: [0.86, 0.72, 66], ribbon: true });
  const small = (rows, by, date, ink, tint, wash) => (a) => draw(1024, Math.round(1024 / a), {
    unit: 0.8, ink, tint, wash, name: 70, nameY: 0.25, ruleY: 0.315,
    lines: [...rows.map((r, i) => [r, (rows.length === 1 ? 0.48 : 0.44) + i * 0.105, '66px "Rozha One", serif']), [by, 0.67, hind(600, 48), '#3a2a22'], [date, 0.76, hind(500, 42), '#3a2a22']], seal: [0.865, 0.79, 52], ribbon: false });
  const blue = ['#1f4e7a', '#5a8fbd', '#e3edf5'], g = 0.015;
  return group(
    framed(0.735, 0.585, claude('Professional', '#8a3d22', '#d07a55', '#f8e4d8'), -0.3675 - g / 2, 0.5, 0.026, 0.016),
    framed(0.735, 0.585, claude('Foundations', '#8a3d22', '#d07a55', '#f8e4d8'), 0.3675 + g / 2, 0.5, 0.026, 0.016),
    framed(0.485, 0.41, small(['Gemini Enterprise', 'Agent Development'], 'Google Cloud Partner Specialist', 'Oct 2026, valid until Apr 2027', ...blue), -0.4995, -0.02, 0.02, 0.012),
    framed(0.485, 0.41, small(['Gemini Enterprise', 'Deployment'], 'Google Cloud Partner Specialist', 'Oct 2026, valid until Apr 2027', ...blue), 0, -0.02, 0.02, 0.012),
    framed(0.485, 0.41, small(['AWS Certified', 'Cloud Practitioner'], 'Amazon Web Services', 'Valid until Dec 2027', '#17504d', '#3c8a83', '#e2eee6'), 0.4995, -0.02, 0.02, 0.012),
    framed(0.485, 0.41, small(['Agent and Gemini', 'skill badges'], 'Google Cloud', 'Oct 2026', ...blue), -0.4995, -0.445, 0.02, 0.012),
    framed(0.485, 0.41, small(['Java and', 'Spring Framework'], 'Udemy', 'Course', '#7d2a2a', '#c4705c', '#f6e2d6'), 0, -0.445, 0.02, 0.012),
    framed(0.485, 0.41, small(['Android Development', 'Training'], 'Seed Infotech', 'Course', '#74480c', '#c08a2c', '#f8ecd0'), 0.4995, -0.445, 0.02, 0.012),
  );
}

function buildBadge(kit) {
  const { T, mesh, box, canvas, texture, picture, group, steel } = kit;
  const W = 0.115, H = 0.17, cy = -0.36 + H / 2, ORANGE = '#e2560c';
  const face = canvas(692, 1024, (g, w, h) => {
    g.fillStyle = '#fdfbf7'; g.fillRect(0, 0, w, h);
    // Fine contour lines in the lower corner
    g.strokeStyle = 'rgba(232,100,27,.13)'; g.lineWidth = 2; for (let i = 1; i < 15; i++) { g.beginPath(); g.arc(w, h, i * 34, 0, 7); g.stroke(); }
    g.fillStyle = ORANGE; g.fillRect(0, 0, w, 16);
    g.textAlign = 'left'; g.font = '600 178px Hind, sans-serif'; g.fillText('EXL', 50, 208);
    // Portrait
    const px = 186, py = 258, pw = 320, ph = 352;
    g.save(); g.beginPath(); g.roundRect(px, py, pw, ph, 22); g.clip();
    const bg = g.createLinearGradient(0, py, 0, py + ph); bg.addColorStop(0, '#dfeae6'); bg.addColorStop(1, '#b7d0ca'); g.fillStyle = bg; g.fillRect(px, py, pw, ph);
    const x = px + pw / 2; g.fillStyle = '#d0e0db'; g.beginPath(); g.arc(x, py + 170, 146, 0, 7); g.fill();
    g.fillStyle = '#17504d'; g.beginPath(); g.moveTo(x - 146, py + ph); g.bezierCurveTo(x - 146, py + 262, x - 84, py + 256, x - 42, py + 236); g.lineTo(x + 42, py + 236); g.bezierCurveTo(x + 84, py + 256, x + 146, py + 262, x + 146, py + ph); g.fill();
    const skin = '#c98f6d';
    g.fillStyle = '#b57b5b'; g.beginPath(); g.moveTo(x - 32, py + 180); g.lineTo(x - 36, py + 240); g.lineTo(x, py + 284); g.lineTo(x + 36, py + 240); g.lineTo(x + 32, py + 180); g.fill();
    g.fillStyle = '#f4efe4'; for (const d of [-1, 1]) { g.beginPath(); g.moveTo(x + d * 36, py + 226); g.lineTo(x + d * 62, py + 250); g.lineTo(x + d * 32, py + 306); g.lineTo(x, py + 278); g.fill(); }
    g.fillStyle = skin; g.beginPath(); g.ellipse(x, py + 142, 55, 70, 0, 0, 7); g.fill();
    for (const d of [-1, 1]) { g.beginPath(); g.ellipse(x + d * 56, py + 146, 9, 17, 0, 0, 7); g.fill(); }
    g.fillStyle = '#2b211d'; g.beginPath(); g.moveTo(x - 58, py + 138); g.bezierCurveTo(x - 76, py + 62, x - 36, py + 42, x + 8, py + 46); g.bezierCurveTo(x + 62, py + 46, x + 70, py + 90, x + 58, py + 138); g.bezierCurveTo(x + 50, py + 116, x + 46, py + 104, x + 34, py + 98); g.bezierCurveTo(x - 4, py + 108, x - 28, py + 98, x - 42, py + 100); g.bezierCurveTo(x - 50, py + 110, x - 52, py + 124, x - 58, py + 138); g.fill();
    g.restore();
    g.textAlign = 'center'; g.fillStyle = '#1c2b2a'; g.font = '600 72px Hind, sans-serif'; g.fillText('Prateek Rathore', w / 2, 704);
    g.fillStyle = ORANGE; g.font = '600 50px Hind, sans-serif'; g.fillText('Engineering Manager', w / 2, 768);
    g.fillStyle = '#5a6664'; g.font = '500 42px Hind, sans-serif'; g.fillText('Since Oct 2021', w / 2, 826);
    g.fillStyle = '#1c2b2a'; for (let i = 0, bx = 146; bx < 542; i++) { const bw = [3, 6, 3, 9, 4, 3, 7][(i * 5) % 7]; g.fillRect(bx, 872, bw, 92); bx += bw + [4, 7, 3, 5][(i * 3) % 4]; }
  });
  const rr = (w, h, r, d) => {
    const s = new T.Shape(), a = w / 2, b = h / 2;
    s.moveTo(-a + r, -b); s.lineTo(a - r, -b); s.quadraticCurveTo(a, -b, a, -b + r); s.lineTo(a, b - r); s.quadraticCurveTo(a, b, a - r, b); s.lineTo(-a + r, b); s.quadraticCurveTo(-a, b, -a, b - r); s.lineTo(-a, -b + r); s.quadraticCurveTo(-a, -b, -a + r, -b);
    return { s, d };
  };
  const out = group(), sway = group(); out.add(sway);
  const print = picture(W - 0.001, H - 0.001, texture(face), 0, cy, 0.0017); print.material.color.set('#dedad5');
  sway.add(box(W, H, 0.0012, kit.mat('#f4f1ea', 0.6), 0, cy, 0, 0.0005), print);
  // Clear sleeve with a slotted tab, welded rim
  const { s } = rr(W + 0.008, H + 0.024, 0.007), slot = new T.Path(), sy = H / 2 + 0.005;
  slot.absellipse(-0.006, sy, 0.003, 0.003, Math.PI / 2, (Math.PI * 3) / 2); slot.absellipse(0.006, sy, 0.003, 0.003, -Math.PI / 2, Math.PI / 2); slot.closePath(); s.holes.push(slot);
  const plastic = kit.mat('#ffffff', 0.12, 0, { transparent: true, opacity: 0.15, depthWrite: false });
  const sleeve = mesh(new T.ExtrudeGeometry(s, { depth: 0.0008, bevelEnabled: false, curveSegments: 10 }), plastic, 0, cy + 0.008, 0.0032); sleeve.castShadow = false;
  sway.add(sleeve);
  // Welded seam between card and tab
  sway.add(box(W + 0.004, 0.0012, 0.0016, plastic, 0, cy + H / 2 + 0.0015, 0.004, 0.0005));
  // Strap: one ribbon going up the left, over the hook, down the right with a half twist
  const strap = texture(canvas(64, 1024, (g, w, h) => {
    g.fillStyle = ORANGE; g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 4) for (let x = 0; x < w; x += 4) { g.fillStyle = (x / 4 + y / 4) % 2 ? 'rgba(120,35,0,.20)' : 'rgba(255,205,160,.16)'; g.fillRect(x, y, 4, 2); }
    g.fillStyle = 'rgba(120,35,0,.45)'; g.fillRect(5, 0, 2, h); g.fillRect(w - 7, 0, 2, h);
    g.fillStyle = '#fff6ea'; g.font = '600 42px Hind, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    for (let i = 0; i < 6; i++) { g.save(); g.translate(w / 2, (i + 0.5) * (h / 6)); g.rotate(-Math.PI / 2); g.fillText('EXL', 0, 4); g.restore(); }
  }));
  const path = new T.CatmullRomCurve3([[0, -0.142, -0.0012], [-0.006, -0.112, -0.0012], [-0.0135, -0.07, 0], [-0.0125, -0.025, 0], [-0.0065, -0.003, 0], [0, -0.0005, 0], [0.0065, -0.003, 0], [0.0125, -0.025, 0], [0.0135, -0.07, 0], [0.006, -0.112, 0.0012], [0, -0.142, 0.0012]].map((p) => new T.Vector3(...p)));
  const N = 140, pos = [], uv = [], idx = [], hw = 0.0062;
  for (let i = 0; i <= N; i++) {
    const t = i / N, p = path.getPointAt(t), a = Math.PI * T.MathUtils.smoothstep(t, 0.22, 0.78);
    const dx = Math.cos(a) * hw, dz = -Math.sin(a) * hw;
    pos.push(p.x - dx, p.y, p.z - dz, p.x + dx, p.y, p.z + dz); uv.push(0, t, 1, t);
    if (i < N) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
  }
  const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
  sway.add(mesh(geo, new T.MeshStandardMaterial({ map: strap, roughness: 0.75, side: T.DoubleSide })));
  // Crimp, swivel and clip
  const ring = mesh(new T.TorusGeometry(0.0052, 0.0011, 10, 28), steel, 0, -0.1535, 0); ring.scale.y = 0.9;
  sway.add(box(0.0165, 0.012, 0.0062, steel, 0, -0.141, 0, 0.0015), ring,
    kit.cyl(0.0024, 0.0024, 0.007, steel, 0, -0.1605, 0, 20), kit.cyl(0.0034, 0.0034, 0.002, steel, 0, -0.1585, 0, 20),
    kit.tube([[-0.0008, -0.163, 0], [-0.0062, -0.168, 0.0004], [-0.0066, -0.178, 0.002], [-0.001, -0.1862, 0.006], [0.0052, -0.181, 0.0068], [0.0062, -0.17, 0.003], [0.0008, -0.163, 0]], 0.0012, steel));
  out.userData.tick = (t) => { sway.rotation.z = Math.sin(t * 0.9) * 0.008; sway.rotation.y = Math.sin(t * 0.55 + 1) * 0.03; };
  return out;
}

function buildMonitor(kit) {
  const { T, mat, mesh, box, cyl, canvas, texture, picture, group } = kit;
  const TAU = Math.PI * 2, BLUE = '#2468c9', TEAL = '#14928a', INK = '#16303f', MUTE = '#6b7f8c', TRACK = '#e3ebf0';
  const art = canvas(1536, 864, (g, W, H) => {
    g.fillStyle = '#eef3f6'; g.fillRect(0, 0, W, H);
    // Side rail
    g.fillStyle = '#12394a'; g.fillRect(0, 0, 84, H);
    g.fillStyle = '#4fc3b8'; g.beginPath(); g.roundRect(24, 26, 36, 36, 10); g.fill();
    g.lineWidth = 4; g.lineCap = g.lineJoin = 'round';
    [0, 1, 2, 3, 4].forEach((i) => {
      const y = 140 + i * 76; if (!i) { g.fillStyle = 'rgba(255,255,255,.13)'; g.beginPath(); g.roundRect(14, y - 28, 56, 56, 14); g.fill(); }
      g.strokeStyle = i ? 'rgba(255,255,255,.5)' : '#fff'; g.beginPath();
      if (i === 0) for (const [a, b] of [[-12, -12], [3, -12], [-12, 3], [3, 3]]) g.rect(42 + a, y + b, 9, 9);
      if (i === 1) { g.moveTo(30, y + 11); g.lineTo(38, y); g.lineTo(45, y + 5); g.lineTo(55, y - 10); }
      if (i === 2) { g.ellipse(42, y - 9, 12, 5, 0, 0, TAU); g.moveTo(30, y - 9); g.lineTo(30, y + 9); g.ellipse(42, y + 9, 12, 5, 0, Math.PI, 0, true); g.lineTo(54, y - 9); }
      if (i === 3) { g.arc(39, y - 3, 10, 0, TAU); g.moveTo(47, y + 5); g.lineTo(54, y + 12); }
      if (i === 4) for (const d of [-9, 0, 9]) { g.moveTo(30, y + d); g.lineTo(54, y + d); }
      g.stroke();
    });
    g.fillStyle = INK; g.font = '600 48px Hind, sans-serif'; g.fillText('Enterprise data quality', 122, 74);
    g.font = '500 25px Hind, sans-serif'; g.fillStyle = MUTE; g.textAlign = 'right'; g.fillText('Illustrative view', W - 40, 70); g.textAlign = 'left';
    const card = (x, y, w, h, title) => {
      g.save(); g.shadowColor = 'rgba(20,50,70,.13)'; g.shadowBlur = 18; g.shadowOffsetY = 5; g.fillStyle = '#fff'; g.beginPath(); g.roundRect(x, y, w, h, 18); g.fill(); g.restore();
      g.fillStyle = INK; g.font = '600 34px Hind, sans-serif'; g.fillText(title, x + 30, y + 52);
    };
    const ring = (x, y, r, lw, f, c) => { g.lineWidth = lw; g.strokeStyle = TRACK; g.beginPath(); g.arc(x, y, r, 0, TAU); g.stroke(); g.strokeStyle = c; g.beginPath(); g.arc(x, y, r, -TAU / 4, -TAU / 4 + TAU * f); g.stroke(); };
    // Completeness: nested rings
    card(122, 112, 440, 348, 'Completeness');
    ring(342, 312, 112, 24, 0.94, BLUE); ring(342, 312, 78, 20, 0.86, TEAL); ring(342, 312, 47, 16, 0.78, '#8bb6ea');
    // Accuracy: horizontal bars
    card(590, 112, 440, 348, 'Accuracy');
    [0.95, 0.88, 0.8, 0.92, 0.7].forEach((f, i) => { const y = 200 + i * 47; g.fillStyle = TRACK; g.beginPath(); g.roundRect(620, y, 380, 20, 10); g.fill(); g.fillStyle = BLUE; g.beginPath(); g.roundRect(620, y, 380 * f, 20, 10); g.fill(); });
    // Consistency: small multiples of rings
    card(1058, 112, 438, 348, 'Consistency');
    [0.9, 0.82, 0.96, 0.74, 0.93, 0.87].forEach((f, i) => ring(1148 + (i % 3) * 129, 246 + Math.floor(i / 3) * 124, 40, 13, f, TEAL));
    // Timeliness: trend with area
    card(122, 488, 1374, 340, 'Timeliness');
    const x0 = 156, x1 = 1462, y0 = 792, n = 40, pts = [], ref = [];
    for (let i = 0; i <= n; i++) { const t = i / n; pts.push([x0 + (x1 - x0) * t, y0 - 52 - 122 * t - Math.sin(i * 0.72) * 13 - Math.sin(i * 0.31 + 1) * 18]); ref.push([x0 + (x1 - x0) * t, y0 - 32 - 66 * t - Math.sin(i * 0.5 + 2) * 10]); }
    for (let i = 0; i < 4; i++) { g.strokeStyle = '#e6edf1'; g.lineWidth = 2; g.beginPath(); g.moveTo(x0, y0 - i * 62); g.lineTo(x1, y0 - i * 62); g.stroke(); }
    const curve = (p) => { g.moveTo(...p[0]); for (let i = 1; i < p.length - 1; i++) g.quadraticCurveTo(p[i][0], p[i][1], (p[i][0] + p[i + 1][0]) / 2, (p[i][1] + p[i + 1][1]) / 2); g.lineTo(...p[p.length - 1]); };
    const fill = g.createLinearGradient(0, 580, 0, y0); fill.addColorStop(0, 'rgba(36,104,201,.26)'); fill.addColorStop(1, 'rgba(36,104,201,0)');
    g.beginPath(); curve(pts); g.lineTo(x1, y0); g.lineTo(x0, y0); g.fillStyle = fill; g.fill();
    g.strokeStyle = TEAL; g.lineWidth = 4; g.beginPath(); curve(ref); g.stroke();
    g.strokeStyle = BLUE; g.lineWidth = 6; g.beginPath(); curve(pts); g.stroke();
    const e = pts[n]; g.fillStyle = '#fff'; g.beginPath(); g.arc(e[0], e[1], 11, 0, TAU); g.fill(); g.lineWidth = 5; g.stroke();
  });
  const alu = mat('#c3c8cb', 0.34, 1), shell = mat('#23282b', 0.42, 0.4), w = 0.66, h = 0.383, y = 0.52 - h / 2;
  const out = group(), head = group(); head.position.set(0, y, 0.012); out.add(head);
  const back = box(w, h, 0.016, alu, 0, 0, 0, 0.005);
  head.add(back, box(w - 0.004, h - 0.004, 0.004, shell, 0, 0, 0.008, 0.0018));
  head.add(picture(w - 0.018, (w - 0.018) * 0.5625, texture(art), 0, 0.0025, 0.0112, true));
  head.add(box(0.34, 0.21, 0.03, alu, 0, -0.01, -0.016, 0.012));                                    // electronics hump
  const vents = new T.InstancedMesh(new T.BoxGeometry(0.004, 0.022, 0.001), kit.dark, 40), m4 = new T.Matrix4();
  for (let i = 0; i < 40; i++) vents.setMatrixAt(i, m4.makeTranslation((i - 19.5) * 0.0074, 0.07, -0.0312));
  head.add(vents);
  const led = mesh(new T.CircleGeometry(0.0012, 16), new T.MeshBasicMaterial({ color: '#bfeee6' }), w / 2 - 0.02, -h / 2 + 0.0045, 0.0112); led.castShadow = false; head.add(led);
  // Stand: slab foot, tapered neck with a cable pass, tilt hinge
  const neck = new T.Shape(); neck.moveTo(-0.043, 0); neck.lineTo(0.043, 0); neck.lineTo(0.034, 0.33); neck.lineTo(-0.034, 0.33); neck.closePath();
  const hole = new T.Path(); hole.absarc(0, 0.065, 0.017, 0, TAU, true); neck.holes.push(hole);
  const neckMesh = mesh(new T.ExtrudeGeometry(neck, { depth: 0.006, bevelEnabled: true, bevelSize: 0.002, bevelThickness: 0.002, bevelSegments: 3, curveSegments: 32 }), alu, 0, 0.012, -0.062); neckMesh.rotation.x = 0.03;
  const collar = mesh(new T.TorusGeometry(0.0178, 0.0018, 10, 40), kit.brass, 0, 0.077, -0.05);
  const hinge = box(0.058, 0.058, 0.038, shell, 0, y - 0.012, -0.0345, 0.006);
  out.add(box(0.24, 0.011, 0.185, alu, 0, 0.0075, -0.02, 0.005), box(0.225, 0.003, 0.17, kit.dark, 0, 0.0015, -0.02, 0.001), neckMesh, collar, hinge);
  return out;
}

function buildLaptop(kit) {
  const { T, mat, mesh, box, cyl, canvas, texture, picture, group } = kit;
  const alu = mat('#c6cacc', 0.36, 1), black = mat('#141617', 0.45, 0.1), W = 0.34, D = 0.236, top = 0.0155;
  const out = group();
  out.add(box(W, 0.0135, D, alu, 0, 0.00875, 0, 0.0045));
  for (const x of [-1, 1]) for (const z of [-1, 1]) out.add(cyl(0.007, 0.007, 0.002, kit.dark, x * 0.145, 0.001, z * 0.095, 16));
  // Keyboard well
  const kx = 0.286, kz = 0.112, kc = -0.036;
  out.add(box(kx + 0.006, 0.0008, kz + 0.005, black, 0, top + 0.0001, kc, 0.0003));
  // Rows of [legend, width in units]; 14.5 units each
  const rows = [
    [['esc', 1.5], ...Array.from({ length: 12 }, (_, i) => ['F' + (i + 1), 1]), ['', 1]],
    [...'`1234567890-='].map((c) => [c, 1]).concat([['delete', 1.5]]),
    [['tab', 1.5], ...[...'QWERTYUIOP[]\\'].map((c) => [c, 1])],
    [['caps', 1.75], ...[..."ASDFGHJKL;'"].map((c) => [c, 1]), ['return', 1.75]],
    [['shift', 2.25], ...[...'ZXCVBNM,./'].map((c) => [c, 1]), ['shift', 2.25]],
    [['fn', 1], ['ctrl', 1], ['alt', 1], ['cmd', 1.25], ['', 5], ['cmd', 1.25], ['alt', 1], ['\u25C2', 1], ['\u25B4\u25BE', 1], ['\u25B8', 1]],
  ];
  const keys = [], u = kx / 14.5, rh = kz / 5.6; let z = kc - kz / 2;
  rows.forEach((row, r) => { const h = r ? rh : rh * 0.6; let x = -kx / 2; row.forEach(([label, w]) => { keys.push([x + (w * u) / 2, z + h / 2, w * u - 0.0026, h - 0.0026, label]); x += w * u; }); z += h; });
  const inst = new T.InstancedMesh(kit.box(0.0171, 0.0018, 0.0174, black, 0, 0, 0, 0.0008).geometry, mat('#24282a', 0.62), keys.length);
  const m = new T.Matrix4(); keys.forEach(([x, zz, w, d], i) => inst.setMatrixAt(i, m.makeScale(w / 0.0171, 1, d / 0.0174).setPosition(x, top + 0.0012, zz)));
  inst.receiveShadow = true; out.add(inst);
  const legend = texture(canvas(1024, Math.round((1024 * kz) / kx), (g, w) => {
    const s = w / kx; g.fillStyle = '#f2f4f3'; g.textAlign = 'center'; g.textBaseline = 'middle';
    keys.forEach(([x, zz, , , label]) => { g.font = `500 ${'\u25C2\u25B8\u25B4\u25BE'.includes(label) ? 20 : label.length > 1 ? 14 : 25}px Hind, sans-serif`; g.fillText(label, (x + kx / 2) * s, (zz - kc + kz / 2) * s + 2); });
  }));
  const lm = mesh(new T.PlaneGeometry(kx, kz), new T.MeshBasicMaterial({ map: legend, transparent: true, opacity: 0.85, depthWrite: false }), 0, top + 0.0025, kc); lm.rotation.x = -Math.PI / 2; lm.castShadow = lm.receiveShadow = false; out.add(lm);
  // Trackpad, seam, thumb notch, speaker grilles, ports
  out.add(box(0.1236, 0.0006, 0.0716, mat('#7d8284', 0.5, 0.8), 0, top - 0.0001, 0.0685, 0.0002), box(0.122, 0.001, 0.07, mat('#cfd3d4', 0.28, 0.9), 0, top + 0.0001, 0.0685, 0.0004));
  out.add(box(0.055, 0.004, 0.004, mat('#8f9496', 0.4, 0.9), 0, top - 0.001, D / 2 - 0.0012, 0.0018));
  const dots = new T.InstancedMesh(new T.CircleGeometry(0.0006, 8), kit.dark, 2 * 4 * 44); let k = 0; const q = new T.Matrix4().makeRotationX(-Math.PI / 2);
  for (const s of [-1, 1]) for (let a = 0; a < 4; a++) for (let b = 0; b < 44; b++) dots.setMatrixAt(k++, q.setPosition(s * (0.1515 + a * 0.0025), top + 0.0004, kc - 0.054 + b * 0.0025));
  out.add(dots);
  for (const [zz, w] of [[-0.075, 0.009], [-0.055, 0.009], [-0.032, 0.014]]) for (const s of [-1, 1]) out.add(box(0.001, 0.0034, w, kit.dark, s * W / 2, 0.009, zz, 0.0004));
  // Lid
  const lid = group(), LH = 0.226; lid.position.set(0, 0.0165, -D / 2 + 0.004); lid.rotation.x = -T.MathUtils.degToRad(15); out.add(lid);
  lid.add(box(W, LH, 0.006, alu, 0, LH / 2 + 0.002, -0.001, 0.0028), box(W - 0.005, LH - 0.005, 0.0012, black, 0, LH / 2 + 0.002, 0.002, 0.0005));
  const sw = 0.326; lid.add(picture(sw, sw / 1.6, kit.image('tidyScreen'), 0, LH / 2 + 0.003, 0.0038, true));
  const cam = mesh(new T.CircleGeometry(0.0013, 16), mat('#2b3a4a', 0.2, 0.6), 0, LH - 0.0025, 0.0036); lid.add(cam);
  const hinge = cyl(0.0048, 0.0048, W - 0.06, mat('#2a2d2f', 0.4, 0.7), 0, 0.0155, -D / 2 + 0.0045, 20); hinge.rotation.z = Math.PI / 2; out.add(hinge);
  return out;
}

function buildPhoneStand(kit) {
  const { T, C, mat, wood, mesh, box, cyl, group } = kit;
  const W = 0.085, H = 0.175, TH = 0.0085, out = group();
  const shape = (w, h, r) => { const s = new T.Shape(), a = w / 2, b = h / 2; s.moveTo(-a + r, -b); s.lineTo(a - r, -b); s.absarc(a - r, -b + r, r, -Math.PI / 2, 0); s.lineTo(a, b - r); s.absarc(a - r, b - r, r, 0, Math.PI / 2); s.lineTo(-a + r, b); s.absarc(-a + r, b - r, r, Math.PI / 2, Math.PI); s.lineTo(-a, -b + r); s.absarc(-a + r, -b + r, r, Math.PI, Math.PI * 1.5); return s; };
  const slab = (w, h, r, d, b, m, z) => { const geo = new T.ExtrudeGeometry(shape(w, h, r), { depth: d - 2 * b, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelOffset: -b, bevelSegments: 4, curveSegments: 16 }); return mesh(geo, m, 0, 0, z + b); };
  const phone = group();
  const frame = mat('#3d4547', 0.3, 1);
  phone.add(slab(W, H, 0.0125, TH, 0.0018, frame, -TH), slab(W - 0.0024, H - 0.0024, 0.0114, 0.0012, 0.0004, mat('#0b0d0e', 0.15, 0.1), -0.0006));
  const sw = W - 0.0062, sh = H - 0.0062, geo = new T.ShapeGeometry(shape(sw, sh, 0.0098), 20), p = geo.attributes.position, uv = geo.attributes.uv;
  const cover = Math.max(sw / 1284, sh / 2778), cu = sw / (1284 * cover), cv = sh / (2778 * cover);
  for (let i = 0; i < p.count; i++) uv.setXY(i, 0.5 + (p.getX(i) / sw) * cu, 0.5 + (p.getY(i) / sh) * cv);
  const screen = mesh(geo, new T.MeshBasicMaterial({ map: kit.image('scanboxScreen'), toneMapped: false }), 0, 0, 0.0017); screen.castShadow = false; phone.add(screen);
  // Side buttons, camera island
  phone.add(box(0.0014, 0.02, 0.0028, frame, W / 2 + 0.0002, 0.03, -TH / 2, 0.0006), box(0.0014, 0.013, 0.0028, frame, -W / 2 - 0.0002, 0.042, -TH / 2, 0.0006), box(0.0014, 0.013, 0.0028, frame, -W / 2 - 0.0002, 0.025, -TH / 2, 0.0006));
  phone.add(box(0.032, 0.032, 0.002, frame, -0.02, 0.064, -TH - 0.0006, 0.0009));
  for (const [x, y] of [[-0.027, 0.071], [-0.013, 0.057]]) { const l = cyl(0.0058, 0.0058, 0.0025, mat('#101416', 0.1, 0.3), x, y, -TH - 0.002, 24); l.rotation.x = Math.PI / 2; phone.add(l); }
  const tilt = 0.28; phone.rotation.x = -tilt; phone.position.set(0, 0.0165 + (H / 2) * Math.cos(tilt), 0.026 - (H / 2) * Math.sin(tilt)); out.add(phone);
  // Walnut base with a front lip, back rest with a cable hole, brass pins
  const wal = wood(C.walnut, 0.42);
  out.add(box(0.098, 0.014, 0.088, wal, 0, 0.007, 0, 0.004), box(0.098, 0.011, 0.009, wal, 0, 0.0185, 0.0345, 0.003));
  const rs = shape(0.062, 0.104, 0.012), hole = new T.Path(); hole.absarc(0, 0.012, 0.012, 0, Math.PI * 2, true); rs.holes.push(hole);
  const rg = new T.ExtrudeGeometry(rs, { depth: 0.006, bevelEnabled: true, bevelSize: 0.0018, bevelThickness: 0.0018, bevelOffset: -0.0018, bevelSegments: 3, curveSegments: 24 }); const ru = rg.attributes.uv; for (let i = 0; i < ru.count; i++) ru.setXY(i, ru.getY(i) * 3, ru.getX(i) * 3);
  const rest = mesh(rg, wal); rest.rotation.x = -tilt; rest.position.set(0, 0.0596, -0.0022); out.add(rest);
  for (const x of [-0.04, 0.04]) { const b = cyl(0.0032, 0.0032, 0.002, kit.brass, x, 0.0185, 0.0395, 20); b.rotation.x = Math.PI / 2; out.add(b); }
  return out;
}

function buildLamp(kit) {
  const { T, C, mat, mesh, cyl, ball, lathe, tube, group, brass } = kit;
  const teal = mat(C.teal, 0.32, 0.25), out = group(), V = (x, y, z = 0) => new T.Vector3(x, y, z);
  const turn = (pts, ...a) => lathe([...pts].reverse(), ...a);                // profiles below run top to bottom
  const rod = (a, b, r, m = brass, z = 0) => { const d = b.clone().sub(a), c = cyl(r, r, d.length(), m, (a.x + b.x) / 2, (a.y + b.y) / 2, z, 20); c.rotation.z = Math.atan2(-d.x, d.y); return c; };
  const knob = (p, r, m = teal) => { const g = group(), a = cyl(r, r, 0.034, m, 0, 0, 0, 36), b = turn([[0, 0.0235], [r * 0.5, 0.023], [r * 0.72, 0.02], [r * 0.72, 0.016]], brass, 0, 0, 0, 32), c = b.clone(); c.rotation.z = Math.PI; g.add(a, b, c); g.position.copy(p); g.rotation.x = Math.PI / 2; return g; };
  // Weighted base
  out.add(lathe([[0, 0], [0.084, 0], [0.086, 0.003], [0.086, 0.011], [0.082, 0.0165], [0.07, 0.0195], [0.028, 0.0235], [0.019, 0.028], [0.0165, 0.038], [0.0165, 0.046], [0, 0.046]], teal, 0, 0, 0, 72));
  const band = mesh(new T.TorusGeometry(0.0858, 0.0016, 10, 80), brass, 0, 0.0055, 0); band.rotation.x = Math.PI / 2;
  const sw = turn([[0, 0.008], [0.006, 0.0075], [0.0075, 0.005], [0.0075, 0]], brass, 0.052, 0.0205, 0.03, 28); out.add(band, sw);
  const A = V(0, 0.058), B = V(-0.115, 0.288), D = V(0.075, 0.432);
  out.add(knob(A, 0.0135));
  for (const z of [-0.0095, 0.0095]) out.add(rod(A, B, 0.0036, brass, z), rod(B, D, 0.0036, brass, z));
  out.add(knob(B, 0.0145), knob(D, 0.0115));
  // Tension spring along the lower arm
  const n = 22, sp = [], dir = B.clone().sub(A).normalize(), nor = V(-dir.y, dir.x);
  for (let i = 0; i <= n * 10; i++) { const t = i / (n * 10), a = t * n * Math.PI * 2, c = A.clone().addScaledVector(dir, 0.03 + t * 0.105).addScaledVector(nor, Math.cos(a) * 0.0046); sp.push([c.x, c.y, Math.sin(a) * 0.0046]); }
  const spring = mesh(new T.TubeGeometry(new T.CatmullRomCurve3(sp.map((p) => new T.Vector3(...p))), 480, 0.0008, 5), kit.steel); out.add(spring, rod(A.clone().addScaledVector(dir, 0.134), B, 0.0012, kit.steel));
  // Head, built opening downward then turned toward +x
  const head = group(), th = 0.5; head.position.copy(D); head.rotation.z = th;
  const bell = new T.SplineCurve([[0.0205, -0.022], [0.026, -0.032], [0.041, -0.048], [0.06, -0.078], [0.0725, -0.112], [0.077, -0.132]].map((p) => new T.Vector2(...p))).getPoints(28).map((p) => [p.x, p.y]);
  const prof = [[0.017, 0.018], [0.0195, 0.012], ...bell];
  const outer = turn(prof, teal, 0, 0, 0, 72);
  const warm = new T.MeshStandardMaterial({ color: '#fff1d6', emissive: '#ffbe6a', emissiveIntensity: 0.95, roughness: 0.6, side: T.BackSide });
  const inner = turn(bell.slice(5).map(([r, y]) => [r - 0.0016, y - 0.0005]), warm, 0, 0, 0, 72); inner.castShadow = false;
  const rim = mesh(new T.TorusGeometry(0.0763, 0.0018, 10, 80), brass, 0, -0.132, 0); rim.rotation.x = Math.PI / 2;
  const cap = turn([[0, 0.03], [0.006, 0.029], [0.0115, 0.024], [0.0175, 0.018], [0.0185, 0.012]], brass, 0, 0, 0, 40);
  const ring = mesh(new T.TorusGeometry(0.0207, 0.0014, 8, 48), brass, 0, -0.021, 0); ring.rotation.x = Math.PI / 2;
  const glow = new T.MeshStandardMaterial({ color: '#fff4de', emissive: '#ffd69a', emissiveIntensity: 2.6 });
  const bulb = ball(0.0235, glow, 0, -0.086, 0); bulb.castShadow = false;
  const socket = cyl(0.0125, 0.0125, 0.034, brass, 0, -0.052, 0, 28);
  const top = turn([[0, -0.03], [0.025, -0.0335]], warm, 0, 0, 0, 40); top.castShadow = false;
  head.add(outer, inner, rim, cap, ring, bulb, socket, top); out.add(head);
  // Cloth flex from the shade back to the elbow, and out behind the base
  out.add(tube([[0.068, 0.459, 0], [0.03, 0.452, -0.012], [-0.045, 0.375, -0.02], [-0.112, 0.302, -0.021], [-0.098, 0.21, -0.02], [-0.04, 0.1, -0.02], [-0.012, 0.045, -0.022], [-0.008, 0.024, -0.05], [-0.006, 0.006, -0.0855]], 0.0021, mat(C.oxblood, 0.9)));
  out.userData.bulb = [D.x + Math.sin(th) * 0.086, D.y - Math.cos(th) * 0.086, 0];
  return out;
}

function buildCoffee(kit) {
  const { T, C, mat, mesh, lathe, tube, canvas, texture, group, brass } = kit;
  const out = group(), y0 = 0.009, H = 0.062;
  const glaze = mat('#f4ecdf', 0.2), teal = mat('#1c5f5a', 0.24);
  // Saucer with a teal rim
  out.add(lathe([[0, 0.002], [0.026, 0.0005], [0.03, 0], [0.034, 0.003], [0.058, 0.0085], [0.0725, 0.0135], [0.0738, 0.0148], [0.072, 0.0155], [0.056, 0.0108], [0.036, 0.0072], [0.031, 0.0082], [0, 0.0082]], glaze, 0, 0, 0, 96));
  const rim = mesh(new T.TorusGeometry(0.0729, 0.0011, 10, 96), teal, 0, 0.0148, 0); rim.rotation.x = Math.PI / 2; out.add(rim);
  // Rounded cup: outer wall, lip and inner wall in one turned profile
  out.add(lathe([[0, 0.0015], [0.018, 0.0015], [0.0205, 0], [0.0225, 0.003], [0.03, 0.009], [0.0375, 0.022], [0.0415, 0.04], [0.0432, H - 0.001], [0.0424, H], [0.0412, H - 0.001], [0.0392, 0.04], [0.035, 0.022], [0.026, 0.0105], [0, 0.007]], glaze, 0, y0, 0, 96));
  for (const [y, r] of [[H - 0.0065, 0.0432], [H - 0.0105, 0.0428]]) { const b = mesh(new T.TorusGeometry(r - 0.0002, 0.0007, 8, 96), teal, 0, y0 + y, 0); b.rotation.x = Math.PI / 2; out.add(b); }
  const handle = tube([[0.0405, 0.051, 0], [0.054, 0.0545, 0], [0.0635, 0.047, 0], [0.0625, 0.034, 0], [0.051, 0.0235, 0], [0.0362, 0.0215, 0]], 0.0036, glaze); handle.position.y = y0; handle.scale.z = 1.25;
  const cup = group(handle); cup.rotation.y = -0.55; out.add(cup);
  // Latte art: a rosetta poured in milk over crema
  const top = texture(canvas(768, 768, (g, w) => {
    const c = w / 2, f = g.createRadialGradient(c, c, 60, c, c, c); f.addColorStop(0, '#a5673a'); f.addColorStop(0.62, '#8d5129'); f.addColorStop(0.9, '#6e3a1a'); f.addColorStop(1, '#4b2510'); g.fillStyle = f; g.fillRect(0, 0, w, w);
    for (let i = 0; i < 700; i++) { const a = kit.rnd(6.28), d = Math.sqrt(kit.rnd()) * c; g.fillStyle = i % 2 ? 'rgba(214,160,104,.16)' : 'rgba(60,28,10,.12)'; g.beginPath(); g.arc(c + Math.cos(a) * d, c + Math.sin(a) * d, kit.rnd(1, 7), 0, 7); g.fill(); }
    g.filter = 'blur(1.6px)'; g.strokeStyle = g.fillStyle = '#f3e2c8'; g.lineCap = 'round';
    for (let i = 0; i < 7; i++) {
      const y = 232 + i * 52, r = 78 + Math.sin(((i + 1.2) / 8) * Math.PI) * 128; g.lineWidth = 21 - i * 0.9;
      for (const d of [-1, 1]) { g.beginPath(); g.moveTo(c, y + 48); g.bezierCurveTo(c + d * r * 0.45, y + 46, c + d * r * 0.98, y + 8, c + d * r * 0.86, y - 46); g.stroke(); }
    }
    g.beginPath(); g.moveTo(c, 214); g.bezierCurveTo(c - 26, 160, c - 88, 176, c - 62, 226); g.bezierCurveTo(c - 48, 252, c - 14, 262, c, 284); g.bezierCurveTo(c + 14, 262, c + 48, 252, c + 62, 226); g.bezierCurveTo(c + 88, 176, c + 26, 160, c, 214); g.fill();
    g.strokeStyle = '#8d5129'; g.lineWidth = 9; g.beginPath(); g.moveTo(c, 262); g.lineTo(c, 640); g.stroke();
  }));
  const fillY = 0.053, disc = mesh(new T.CircleGeometry(0.0408, 64), new T.MeshStandardMaterial({ map: top, roughness: 0.32 }), 0, y0 + fillY, 0); disc.rotation.set(-Math.PI / 2, 0, 0.35); out.add(disc);
  // Small brass spoon resting on the saucer
  const spoon = group(tube([[0, 0.0005, 0], [0.03, 0.0035, 0], [0.066, 0.0048, 0], [0.084, 0.0035, 0]], 0.0014, brass), mesh(new T.SphereGeometry(0.0095, 24, 16).scale(1.35, 0.28, 0.9), brass, -0.009, 0.0008, 0));
  spoon.rotation.y = 0.32; spoon.position.set(-0.032, 0.0165, 0.055); out.add(spoon);
  // Steam
  const wisp = texture(canvas(128, 256, (g, w, h) => {
    g.filter = 'blur(7px)'; for (let i = 0; i < 90; i++) { const t = i / 89; g.fillStyle = `rgba(255,255,255,${0.16 * Math.sin(t * Math.PI) ** 1.4})`; g.beginPath(); g.arc(w / 2 + Math.sin(t * 7) * 18 * (0.35 + t), h * (0.94 - t * 0.88), 7 + t * 14, 0, 7); g.fill(); }
  }));
  const steam = [0, 1, 2].map((i) => { const s = new T.Sprite(new T.SpriteMaterial({ map: wisp, transparent: true, opacity: 0, depthWrite: false, color: '#fff3e4' })); s.renderOrder = 5; out.add(s); return [s, i / 3]; });
  const tick = (t) => steam.forEach(([s, o], i) => { const p = (t * 0.13 + o) % 1; s.position.set(Math.sin(t * 0.5 + i * 2.1) * 0.007 * (0.4 + p), y0 + fillY + 0.034 + p * 0.055, Math.cos(i * 2.1) * 0.008); s.scale.set((i % 2 ? -1 : 1) * (0.038 + p * 0.022), 0.066 + p * 0.035, 1); s.material.opacity = 0.42 * Math.sin(p * Math.PI) ** 1.3; });
  tick(0.8); out.userData.tick = tick;
  return out;
}

// Pad of sticky notes with a pen. Origin bottom centre, 0.1 x 0.1.
function buildPad(kit) {
  const { T, mat, mesh, box, cyl, canvas, texture, group, brass } = kit;
  const out = group(), S = 0.1, colors = ['#f6c644', '#f3a4a0', '#8fc9bd'];
  let y = 0.004; out.add(box(0.122, 0.008, 0.122, kit.wood(kit.C.walnutDark, 0.4), 0, 0.004, 0, 0.003)); y = 0.008;
  // Three blocks of colour, each a stack of sheets slightly out of true
  for (const [i, n] of [[2, 5], [1, 5], [0, 7]]) for (let k = 0; k < n; k++) { const b = box(S, 0.0014, S, mat(colors[i], 0.9), kit.rnd(-0.0007, 0.0007), y + 0.0007, kit.rnd(-0.0007, 0.0007), 0); b.rotation.y = kit.rnd(-0.012, 0.012); out.add(b); y += 0.0015; }
  const tex = texture(canvas(512, 512, (g, w) => {
    g.fillStyle = colors[0]; g.fillRect(0, 0, w, w); const f = g.createLinearGradient(0, 0, 0, w); f.addColorStop(0, 'rgba(120,70,0,.16)'); f.addColorStop(0.22, 'rgba(120,70,0,0)'); f.addColorStop(1, 'rgba(255,255,255,.2)'); g.fillStyle = f; g.fillRect(0, 0, w, w);
    g.fillStyle = '#23384f'; g.textAlign = 'center'; g.font = '104px "Rozha One", serif'; g.fillText('Leave', w / 2, 200); g.fillText('a note', w / 2, 308); g.font = '500 52px Hind, sans-serif'; g.fillText('I read them all', w / 2, 404);
  }));
  const geo = new T.PlaneGeometry(S, S, 24, 24), p = geo.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, 0.013 * Math.max(0, -p.getY(i) / S - 0.12 + p.getX(i) / S * 0.5) ** 2 * 3); geo.rotateX(-Math.PI / 2); geo.computeVertexNormals();
  out.add(mesh(geo, new T.MeshStandardMaterial({ map: tex, roughness: 0.9, side: T.DoubleSide }), 0, y + 0.0006, 0));
  const pen = group(cyl(0.0042, 0.0042, 0.098, mat('#7d2a2a', 0.25), 0, 0, 0, 32), cyl(0.0042, 0.001, 0.016, brass, 0, -0.057, 0, 32), cyl(0.0045, 0.0045, 0.004, brass, 0, 0.012, 0, 32), cyl(0.003, 0.0042, 0.008, brass, 0, 0.053, 0, 32), box(0.0018, 0.036, 0.0022, brass, 0, 0.034, 0.0052, 0.0008));
  pen.rotation.set(-Math.PI / 2, 0, 0.28, 'YXZ'); pen.rotation.set(-Math.PI / 2, -0.3, 0, 'YXZ'); pen.position.set(0.087, 0.0047, 0.005); out.add(pen);
  return out;
}

// Cork board for the notes. Origin centre of its back, 0.84 x 0.66. userData.show(notes) pins up to nine.
function buildBoard(kit) {
  const { T, C, mesh, box, ball, canvas, texture, picture, group, wood, mat } = kit;
  const W = 0.84, H = 0.66, out = group();
  const cork = texture(canvas(1024, 800, (g, w, h) => {
    g.fillStyle = '#c08a55'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 9000; i++) { g.fillStyle = ['rgba(90,50,20,.35)', 'rgba(235,190,130,.4)', 'rgba(150,95,50,.45)'][i % 3]; g.beginPath(); g.ellipse(kit.rnd(w), kit.rnd(h), kit.rnd(1, 6), kit.rnd(1, 3.5), kit.rnd(3), 0, 7); g.fill(); }
  }));
  out.add(picture(W - 0.04, H - 0.04, cork, 0, 0, 0.012));
  for (const s of [-1, 1]) { out.add(box(W, 0.035, 0.03, wood(C.walnut), 0, s * (H / 2 - 0.0175), 0.015, 0.006), box(0.035, H - 0.06, 0.03, wood(C.walnut), s * (W / 2 - 0.0175), 0, 0.015, 0.006)); }
  out.add(kit.plate('Notes', 0.13, 0.034, 0, -H / 2 + 0.0175, 0.0312));
  const pins = group(); out.add(pins);
  const S = 0.172, tint = { sun: '#f6c644', rose: '#f3a4a0', mint: '#8fc9bd' };
  const paper = (n) => canvas(512, 512, (g, w) => {
    g.fillStyle = tint[n.color] || tint.sun; g.fillRect(0, 0, w, w); g.fillStyle = 'rgba(100,50,0,.08)'; g.fillRect(0, 0, w, 78); g.fillStyle = '#23384f';
    let size = 62, lines; do { size -= 4; g.font = `500 ${size}px Hind, sans-serif`; lines = []; for (const para of n.text.split('\n')) { let l = ''; for (let word of para.split(' ')) { while (g.measureText(word).width > 420) { let cut = word.length; while (g.measureText(word.slice(0, cut)).width > 420) cut--; if (l) lines.push(l); lines.push(word.slice(0, cut)); l = ''; word = word.slice(cut); } if (g.measureText(l + ' ' + word).width > 424 && l) { lines.push(l); l = word; } else l = l ? l + ' ' + word : word; } lines.push(l); } } while (lines.length * size * 1.16 > 320 && size > 26);
    const max = Math.floor(320 / (size * 1.16)); lines.slice(0, max).forEach((l, i) => g.fillText(i === max - 1 && lines.length > max ? l.slice(0, -1) + '\u2026' : l, 44, 104 + size * 0.5 + i * size * 1.16));
    g.font = '40px "Rozha One", serif'; g.textAlign = 'right'; g.fillText(n.name || '', 470, 470, 420);
  });
  out.userData.show = (notes) => {
    pins.children.slice().forEach((m) => { pins.remove(m); m.traverse((c) => { if (c.isMesh && c.userData.own) { c.material.map.dispose(); c.material.dispose(); c.geometry.dispose(); } }); });
    const list = notes.length ? notes.slice(0, 9) : [{ text: 'Your note could go here.', name: '', color: 'rose' }];
    list.forEach((n, i) => {
      const one = !notes.length, x = one ? 0 : ((i % 3) - 1) * 0.25, y = one ? 0.02 : 0.19 - Math.floor(i / 3) * 0.185;
      const g = group(), m = picture(S, S, texture(paper(n)), 0, 0, 0); m.userData.own = true; m.castShadow = true; g.add(m, ball(0.006, mat(['#c8372d', '#17504d', '#c79a4b'][i % 3], 0.25), 0, S / 2 - 0.013, 0.004));
      g.position.set(x, y, 0.017 + i * 0.0006); g.rotation.z = [0.04, -0.05, 0.02, -0.03, 0.05, -0.02, 0.03, -0.04, 0.02][i]; pins.add(g);
    });
  };
  out.userData.show([]);
  return out;
}

function buildNote(kit) {
  const { T, C, mat, mesh, cyl, canvas, texture, group } = kit;
  const W = 0.15, H = 0.2, out = group();
  const tex = texture(canvas(768, 1024, (g, w, h) => {
    g.fillStyle = '#f3bdb6'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 1500; i++) { g.fillStyle = i % 2 ? 'rgba(255,255,255,.2)' : 'rgba(170,80,80,.07)'; g.fillRect(kit.rnd(w), kit.rnd(h), kit.rnd(2, 9), 1.4); }
    g.strokeStyle = 'rgba(178,92,92,.24)'; g.lineWidth = 2; for (let y = 262; y < 980; y += 74) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
    g.fillStyle = '#23384f';
    const ink = (text, x, y, font, rot) => { g.save(); g.translate(x, y); g.rotate(rot); g.font = font; g.fillText(text, 0, 0); g.restore(); };
    ink('Gone for coffee.', 66, 158, '88px "Rozha One", serif', -0.022);
    g.strokeStyle = '#c8543f'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(72, 188); g.bezierCurveTo(230, 170, 420, 196, 640, 166); g.stroke();
    const font = '500 55px Hind, sans-serif'; g.font = font;
    let y = 252, n = 0;
    for (const para of ["Everything I've worked on is somewhere in this room.", 'Each thing you find earns a card. Feed all fifteen to the yellow machine.']) {
      let line = ''; const flush = () => { ink(line, 66 + [0, 4, -2, 3][n % 4], y, font, [-0.006, 0.003, -0.004, 0.005][n++ % 4]); y += 74; };
      for (const word of para.split(' ')) { g.font = font; if (g.measureText(line + ' ' + word).width > w - 118) { flush(); line = word; } else line = line ? line + ' ' + word : word; }
      flush();
    }
    ink('Prateek', 452, Math.max(y + 60, 914), '500 66px Hind, sans-serif', -0.05);
  }));
  const geo = new T.PlaneGeometry(W, H, 30, 40), p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i) / (W / 2), y = p.getY(i) / (H / 2), c = (sx, sy, k) => k * Math.max(0, x * sx + y * sy - 1.2) ** 2;
    p.setZ(i, 0.0012 + c(1, -1, 0.02) + c(-1, 1, 0.012) + c(1, 1, 0.007) + c(-1, -1, 0.004) + 0.0005 * (1 + Math.sin(x * 2 + y * 3)) * Math.abs(y));
  }
  geo.rotateX(-Math.PI / 2); geo.computeVertexNormals();
  out.add(mesh(geo, new T.MeshStandardMaterial({ map: tex, color: '#e6e0da', roughness: 0.9, side: T.DoubleSide })));
  // Pencil: hexagonal, sharpened, with ferrule and rubber
  const pencil = group(), r = 0.0037, wood = mat('#deb887', 0.7);
  const body = cyl(r, r, 0.13, new T.MeshStandardMaterial({ color: C.teal, roughness: 0.35, flatShading: true }), 0, 0, 0, 6);
  pencil.add(body, cyl(r * 0.96, 0.0011, 0.015, wood, 0, -0.0725, 0, 24), cyl(0.0011, 0.0002, 0.0045, kit.dark, 0, -0.08225, 0, 16),
    cyl(r * 1.02, r * 1.02, 0.011, kit.brass, 0, 0.0705, 0, 24), cyl(r * 0.93, r * 0.98, 0.009, mat('#d98274', 0.85), 0, 0.0805, 0, 24));
  for (const y of [0.0675, 0.0705, 0.0735]) { const t = mesh(new T.TorusGeometry(r * 1.02, 0.0004, 6, 28), kit.brass, 0, y, 0); t.rotation.x = Math.PI / 2; pencil.add(t); }
  pencil.rotation.set(-Math.PI / 2, 0, 0); pencil.rotation.order = 'YXZ'; pencil.rotation.y = -0.16; pencil.position.set(0.1, r * 1.05, 0.012); out.add(pencil);
  return out;
}
