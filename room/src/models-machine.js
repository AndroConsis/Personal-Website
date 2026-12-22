// The build machine: takes punched cards, prints a résumé. Origin: floor centre of its back plane.
function buildMachine(kit) {
  const { T, C, mat, brass, steel, dark, canvas, texture, box, cyl, ball, tube, lathe, mesh, plate, picture, group } = kit;
  const root = group(), body = group();
  root.add(body);
  const add = (...m) => { body.add(...m); return m[0]; };
  const enamel = new T.MeshPhysicalMaterial({ color: '#e2920c', roughness: 0.38, clearcoat: 0.7, clearcoatRoughness: 0.18 });
  const teal = new T.MeshPhysicalMaterial({ color: C.teal, roughness: 0.36, clearcoat: 0.6, clearcoatRoughness: 0.2 });
  const cream = new T.MeshPhysicalMaterial({ color: C.cream, roughness: 0.42, clearcoat: 0.4, clearcoatRoughness: 0.25 });
  const red = new T.MeshPhysicalMaterial({ color: C.red, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.08 });
  const copper = mat('#b5714a', 0.32, 1), brassDark = mat('#8d6a34', 0.42, 1), cavity = mat('#0c1716', 0.85), brassSoft = mat('#dcae5c', 0.5, 0.85);
  const furnace = new T.MeshStandardMaterial({ color: '#0d2a26', roughness: 0.9, emissive: '#ff6a0c', emissiveIntensity: 0 }); // glows behind the grille
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));

  // ---- helpers ----
  const dummy = new T.Object3D();
  // Instances from [x, y, z, rx, ry, rz, sx, sy, sz].
  function inst(geo, material, list) {
    const m = new T.InstancedMesh(geo, material, list.length);
    list.forEach(([x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1], i) => {
      dummy.position.set(x, y, z); dummy.rotation.set(rx, ry, rz); dummy.scale.set(sx, sy, sz);
      dummy.updateMatrix(); m.setMatrixAt(i, dummy.matrix);
    });
    m.castShadow = m.receiveShadow = true;
    return m;
  }
  const extrude = (shape, depth, bevel, material, x, y, z, curveSegments = 24) => mesh(new T.ExtrudeGeometry(shape, {
    depth: depth - bevel * 2, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelOffset: -bevel, bevelSegments: 3, curveSegments,
  }).translate(0, 0, bevel), material, x, y, z);
  // Side profile given as [z, y] pairs, extruded across x and centred on cx.
  function profile(points, width, bevel, material, cx) {
    const m = extrude(new T.Shape(points.map((p) => new T.Vector2(...p))), width, bevel, material, cx + width / 2, 0, 0);
    m.rotation.y = -Math.PI / 2;
    return m;
  }
  function rrect(S, w, h, r) {
    const s = new S(), x = w / 2, y = h / 2;
    s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.absarc(x - r, -y + r, r, -Math.PI / 2, 0);
    s.lineTo(x, y - r); s.absarc(x - r, y - r, r, 0, Math.PI / 2);
    s.lineTo(-x + r, y); s.absarc(-x + r, y - r, r, Math.PI / 2, Math.PI);
    s.lineTo(-x, -y + r); s.absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5);
    return s;
  }
  const circle = (S, r, x = 0, y = 0) => { const s = new S(); s.absarc(x, y, r, 0, Math.PI * 2, S === T.Path); return s; };
  // Flat brass frame w x h with a border t wide.
  function frame(w, h, t, x, y, z, material = brass, r = 0.03) {
    const s = rrect(T.Shape, w, h, r); s.holes.push(rrect(T.Path, w - t * 2, h - t * 2, Math.max(r - t, 0.004)));
    return extrude(s, 0.012, 0.003, material, x, y, z, 8);
  }
  const rivetGeo = new T.SphereGeometry(0.0085, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2).rotateX(Math.PI / 2).scale(1, 1, 0.65);
  const rivets = [];
  const rivetLine = (x0, y0, x1, y1, z, n) => { for (let i = 0; i < n; i++) { const t = n > 1 ? i / (n - 1) : 0; rivets.push([x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, z]); } };

  // ---- plinth (does not vibrate) and base cabinet ----
  root.add(box(2.24, 0.085, 0.72, teal, 0, 0.0425, 0.38, 0.018), box(2.19, 0.03, 0.69, brass, 0, 0.1, 0.375, 0.008));
  add(box(2.16, 0.8, 0.65, enamel, 0, 0.51, 0.355, 0.05));
  add(box(2.24, 0.036, 0.71, teal, 0, 0.918, 0.375, 0.014), box(2.2, 0.014, 0.69, brass, 0, 0.893, 0.372, 0.004));
  const F = 0.68; // cabinet front
  [[-0.7, 0.56], [0, 0.72], [0.7, 0.56]].forEach(([x, w]) => {
    add(extrude(rrect(T.Shape, w - 0.03, 0.56, 0.03), 0.012, 0.003, x ? cream : furnace, x, 0.49, F - 0.002, 8), frame(w, 0.59, 0.02, x, 0.49, F + 0.002));
  });
  [-1.028, -0.39, 0.39, 1.028].forEach((x) => rivetLine(x, 0.19, x, 0.8, F, 8));
  // Jaali grille in the middle panel: eight-pointed star cut-outs in brass sheet.
  {
    const w = 0.668, h = 0.538, s = rrect(T.Shape, w, h, 0.012), p = 0.072;
    const star = (cx, cy, r) => {
      const q = new T.Path();
      for (let k = 0; k < 16; k++) { const a = -k * Math.PI / 8, R = k % 2 ? r * 0.74 : r; q[k ? 'lineTo' : 'moveTo'](cx + Math.cos(a) * R, cy + Math.sin(a) * R); }
      q.closePath(); return q;
    };
    for (let i = -4; i <= 4; i++) for (let j = -3; j <= 3; j++) s.holes.push(star(i * p, j * p, 0.033));
    for (let i = -4; i < 4; i++) for (let j = -3; j < 3; j++) {
      const q = new T.Path(), cx = (i + 0.5) * p, cy = (j + 0.5) * p, r = 0.0125;
      [[r, 0], [0, -r], [-r, 0], [0, r]].forEach(([a, b], k) => q[k ? 'lineTo' : 'moveTo'](cx + a, cy + b)); q.closePath(); s.holes.push(q);
    }
    add(extrude(s, 0.008, 0.0015, brassSoft, 0, 0.49, F + 0.004, 4));
  }
  // Left panel: two card drawers. Right panel: door with louvres.
  const pulls = [];
  [0.625, 0.36].forEach((y) => {
    add(box(0.47, 0.235, 0.022, cream, -0.7, y, F + 0.016, 0.012));
    pulls.push([-0.7, y - 0.035, F + 0.027]);
    add(box(0.17, 0.052, 0.006, brass, -0.7, y + 0.045, F + 0.028, 0.003));
  });
  add(plate('Cards in', 0.155, 0.04, -0.7, 0.67, F + 0.0325, { bg: C.cream }), plate('Cards out', 0.155, 0.04, -0.7, 0.405, F + 0.0325, { bg: C.cream }));
  add(inst(new T.TorusGeometry(0.045, 0.007, 10, 24, Math.PI).rotateZ(Math.PI).rotateX(-0.5), brass, pulls));
  add(inst(new T.SphereGeometry(0.011, 16, 12), brass, pulls.flatMap(([x, y, z]) => [[x - 0.045, y, z], [x + 0.045, y, z]])));
  add(box(0.47, 0.5, 0.02, cream, 0.7, 0.49, F + 0.015, 0.012));
  const louvre = new T.CylinderGeometry(0.017, 0.017, 0.3, 14, 1, false, 0, Math.PI).rotateZ(Math.PI / 2).rotateX(Math.PI / 2);
  add(inst(louvre, enamel, [0, 1, 2, 3, 4, 5].map((i) => [0.7, 0.35 + i * 0.043, F + 0.022, 0.5])));
  add(inst(new T.CapsuleGeometry(0.009, 0.05, 4, 12), brass, [[0.461, 0.65, F + 0.026], [0.461, 0.33, F + 0.026]]));
  add(cyl(0.024, 0.028, 0.02, brass, 0.885, 0.48, F + 0.034)).rotation.x = Math.PI / 2;
  add(box(0.012, 0.075, 0.014, brass, 0.885, 0.48, F + 0.05, 0.005));
  add(box(0.25, 0.052, 0.006, brass, 0.7, 0.67, F + 0.027, 0.003), plate('Career engine', 0.235, 0.04, 0.7, 0.67, F + 0.0315, { bg: C.cream }));
  // Side panels
  [-1, 1].forEach((s) => { const g = group(box(0.44, 0.52, 0.012, cream, 0, 0, 0, 0.005), frame(0.47, 0.55, 0.02, 0, 0, 0.001)); g.position.set(s * 1.083, 0.49, 0.36); g.rotation.y = s * Math.PI / 2; add(g); });

  // ---- upper body ----
  const D = 0.936; // work surface height
  add(box(1.5, 0.745, 0.25, enamel, 0.33, D + 0.365, 0.155, 0.03));
  // Gear housing with a real opening
  const PX = -0.74, PY = 1.302, PR = 0.27, HZ = 0.42;
  {
    const s = rrect(T.Shape, 0.68, 0.735, 0.07); s.holes.push(circle(T.Path, PR + 0.012));
    add(extrude(s, 0.39, 0.016, enamel, PX, PY, 0.03, 48));
    const back = canvas(512, 512, (g, w) => {
      const r = g.createRadialGradient(w / 2, w * 0.4, 20, w / 2, w / 2, w * 0.52);
      r.addColorStop(0, '#3d8780'); r.addColorStop(0.6, '#1d5550'); r.addColorStop(1, '#0a2422');
      g.fillStyle = r; g.fillRect(0, 0, w, w);
      g.strokeStyle = 'rgba(233,190,110,.35)'; g.lineWidth = 2;
      [110, 170, 226].forEach((q) => { g.beginPath(); g.arc(w / 2, w / 2, q, 0, 7); g.stroke(); });
      for (let i = 0; i < 48; i++) { const a = i * Math.PI / 24; g.beginPath(); g.moveTo(w / 2 + Math.cos(a) * 226, w / 2 + Math.sin(a) * 226); g.lineTo(w / 2 + Math.cos(a) * 238, w / 2 + Math.sin(a) * 238); g.stroke(); }
    });
    const bt = texture(back);
    add(mesh(new T.CircleGeometry(0.29, 48), new T.MeshStandardMaterial({ map: bt, emissive: '#ffffff', emissiveMap: bt, emissiveIntensity: 0.28, roughness: 0.6 }), PX, PY, 0.2));
  }
  // Porthole bezel, glass and bolts
  add(lathe([[0.263, 0], [0.263, 0.022], [0.272, 0.034], [0.29, 0.038], [0.316, 0.034], [0.326, 0.02], [0.33, 0]].reverse(), brass, PX, PY, HZ - 0.002, 96)).rotation.x = Math.PI / 2;
  const glassMat = new T.MeshStandardMaterial({ color: '#dff3ee', transparent: true, opacity: 0.15, roughness: 0.05, depthWrite: false });
  const lens = add(mesh(new T.SphereGeometry(0.72, 48, 10, 0, Math.PI * 2, 0, Math.asin(0.264 / 0.72)).rotateX(Math.PI / 2).translate(0, 0, -Math.sqrt(0.72 * 0.72 - 0.264 * 0.264)), glassMat, PX, PY, HZ - 0.012));
  lens.castShadow = false;
  add(inst(new T.CylinderGeometry(0.0095, 0.0095, 0.01, 6).rotateX(Math.PI / 2), steel, Array.from({ length: 12 }, (_, i) => { const a = (i + 0.5) * Math.PI / 6; return [PX + Math.cos(a) * 0.298, PY + Math.sin(a) * 0.298, HZ + 0.038, 0, 0, i]; })));
  [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([a, b]) => rivets.push([PX + a * 0.292, PY + b * 0.32, HZ]));

  // ---- gears: one module, correct centre distances and phases ----
  const M = 0.0115, gears = [];
  function gear(n, material, parent, phi, x, y) {
    const rp = M * n / 2, ro = rp + M * 0.92, ri = rp - M * 1.12, s = new T.Shape(), P = Math.PI * 2 / n;
    if (parent) { const d = parent.rp + rp; x = parent.x + Math.cos(phi) * d; y = parent.y + Math.sin(phi) * d; }
    for (let i = 0; i < n; i++) {
      const c = i * P;
      // half widths as a fraction of the pitch angle at root, flank, pitch line and tip
      [[ri, -0.36], [rp - M * 0.6, -0.3], [rp, -0.242], [rp + M * 0.5, -0.195], [ro, -0.14], [ro, 0.14], [rp + M * 0.5, 0.195], [rp, 0.242], [rp - M * 0.6, 0.3], [ri, 0.36]]
        .forEach(([r, f], k) => s[i || k ? 'lineTo' : 'moveTo'](Math.cos(c + f * P) * r, Math.sin(c + f * P) * r));
    }
    s.closePath();
    if (n > 13) {
      const k = n > 20 ? 6 : 5, a0 = rp * 0.36, a1 = ri - 0.014;
      for (let i = 0; i < k; i++) {
        const w = Math.PI * 2 / k, g0 = 0.0075 / a0, g1 = 0.0075 / a1, h = new T.Path();
        h.absarc(0, 0, a1, i * w + g1, (i + 1) * w - g1, false); h.absarc(0, 0, a0, (i + 1) * w - g0, i * w + g0, true); h.closePath(); s.holes.push(h);
      }
    } else for (let i = 0; i < 5; i++) s.holes.push(circle(T.Path, rp * 0.13, Math.cos(i * 1.2566) * rp * 0.58, Math.sin(i * 1.2566) * rp * 0.58));
    const g = group(extrude(s, 0.034, 0.0016, material, 0, 0, 0, 12), lathe([[0, 0.05], [0.007, 0.05], [0.0085, 0.047], [0.0085, 0.044], [rp * 0.2, 0.044], [rp * 0.27, 0.039], [rp * 0.27, -0.005]].reverse(), material === steel ? brass : steel, 0, 0, 0, 24));
    g.children[1].rotation.x = Math.PI / 2;
    g.position.set(PX + x, PY + y, 0.315);
    add(g);
    const o = { n, rp, x, y, g, parent, phi, a: 0 };
    gears.push(o);
    return o;
  }
  const gA = gear(24, brass, null, 0, -0.1, -0.07), gB = gear(12, copper, gA, 55 * Math.PI / 180);
  const gC = gear(16, brass, gB, -35 * Math.PI / 180);
  gear(10, steel, gC, -100 * Math.PI / 180); gear(10, copper, gA, 100 * Math.PI / 180);
  add(inst(new T.CylinderGeometry(0.009, 0.013, 0.12, 16).rotateX(Math.PI / 2), brassDark, gears.map((o) => [PX + o.x, PY + o.y, 0.26])));
  function turn(a) {
    gears.forEach((o) => {
      const p = o.parent;
      o.a = p ? o.phi + Math.PI - (Math.PI - p.n * (o.phi - p.a)) / o.n : a;
      o.g.rotation.z = o.a;
    });
  }

  // ---- console ----
  const slope = Math.atan2(0.255, 0.42), CY = 1.115, CZ = 0.51;
  add(profile([[0.2, D - 0.004], [0.726, D - 0.004], [0.728, 0.98], [0.712, 0.994], [0.296, 1.2465], [0.2, 1.2465]], 0.79, 0.008, enamel, 0.005));
  const con = group(); con.position.set(0.005, CY, CZ); con.rotation.x = -(Math.PI / 2 - slope); add(con);
  const LX = (i) => -0.296 + (i % 5) * 0.09, LY = (i) => 0.094 - Math.floor(i / 5) * 0.094;
  con.add(box(0.735, 0.4, 0.014, cream, 0, 0, 0.004, 0.006), frame(0.755, 0.42, 0.013, 0, 0, 0.002, brass, 0.02));
  const PW = 0.705, PH = 0.37;
  con.add(picture(PW, PH, texture(canvas(1024, 537, (g, w, h) => {
    const X = (x) => (x / PW + 0.5) * w, Y = (y) => (0.5 - y / PH) * h;
    g.fillStyle = C.cream; g.fillRect(0, 0, w, h);
    g.strokeStyle = C.teal; g.lineWidth = 2.5; g.beginPath(); g.roundRect(10, 10, w - 20, h - 20, 16); g.stroke();
    g.lineWidth = 1; g.beginPath(); g.roundRect(17, 17, w - 34, h - 34, 11); g.stroke();
    g.strokeStyle = 'rgba(23,80,77,.45)'; g.lineWidth = 3;
    for (let r = 0; r < 3; r++) { g.beginPath(); g.moveTo(X(LX(0)), Y(LY(r * 5))); g.lineTo(X(LX(4)), Y(LY(r * 5))); g.stroke(); }
    g.beginPath(); g.moveTo(X(0.115), Y(0.135)); g.lineTo(X(0.115), Y(-0.135)); g.stroke();
    g.fillStyle = C.ink; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = '600 17px Hind';
    for (let i = 0; i < 15; i++) g.fillText(i + 1, X(LX(i)), Y(LY(i) - 0.0425));
    g.font = '34px "Rozha One"'; g.fillStyle = C.teal; g.fillText('Feed a card', X(0.232), Y(0.135));
    g.fillStyle = C.red; g.beginPath(); g.moveTo(X(0.217), Y(0.108)); g.lineTo(X(0.247), Y(0.108)); g.lineTo(X(0.232), Y(0.091)); g.fill();
    g.fillStyle = C.ink; g.font = '600 18px Hind'; g.fillText('Ready', X(0.172), Y(-0.137)); g.fillText('Print', X(0.232), Y(-0.137)); g.fillText('Bell', X(0.292), Y(-0.137));
  })), 0, 0, 0.0125));
  // Lamps
  const all = Array.from({ length: 15 }, (_, i) => i);
  con.add(inst(new T.LatheGeometry([[0.024, 0], [0.024, 0.012], [0.027, 0.0155], [0.033, 0.013], [0.036, 0.004], [0.036, 0]].reverse().map((p) => new T.Vector2(...p)), 28).rotateX(Math.PI / 2), brass, all.map((i) => [LX(i), LY(i), 0.012])));
  const domeGeo = new T.SphereGeometry(0.0245, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2).rotateX(Math.PI / 2).scale(1, 1, 0.72);
  const lampOff = new T.Color('#8b8069'), lampOn = new T.Color('#ff9d1c');
  const lamps = all.map((i) => {
    const m = mesh(domeGeo, new T.MeshStandardMaterial({ color: lampOff, roughness: 0.16, emissive: '#ff8c12', emissiveIntensity: 0 }), LX(i), LY(i), 0.022);
    m.castShadow = false; con.add(m); return m;
  });
  const glowTex = texture(canvas(128, 128, (g) => {
    const r = g.createRadialGradient(64, 64, 4, 64, 64, 64);
    r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.35, 'rgba(255,255,255,.4)'); r.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = r; g.fillRect(0, 0, 128, 128);
  }));
  const halo = inst(new T.PlaneGeometry(0.135, 0.135), new T.MeshBasicMaterial({ map: glowTex, transparent: true, blending: T.AdditiveBlending, depthWrite: false }), all.map((i) => [LX(i), LY(i), 0.0305]));
  halo.castShadow = halo.receiveShadow = false; halo.raycast = () => {}; halo.renderOrder = 2;
  const haloC = new T.Color(); all.forEach((i) => halo.setColorAt(i, haloC.set(0))); con.add(halo);
  // Card slot
  con.add(box(0.215, 0.066, 0.022, brass, 0.232, 0.045, 0.02, 0.009), box(0.194, 0.012, 0.004, dark, 0.232, 0.047, 0.0308, 0.001));
  con.add(box(0.2, 0.012, 0.03, brass, 0.232, 0.03, 0.034, 0.005));
  // Toggles
  const TX = [0.172, 0.232, 0.292];
  con.add(inst(new T.CylinderGeometry(0.014, 0.016, 0.01, 6).rotateX(Math.PI / 2), steel, TX.map((x) => [x, -0.09, 0.016])));
  con.add(inst(new T.CylinderGeometry(0.0062, 0.0038, 0.045, 14).translate(0, 0.0225, 0).rotateX(Math.PI / 2), brass, TX.map((x, i) => [x, -0.09, 0.018, i === 1 ? 0.45 : -0.45])));

  // Tray of punched cards on the left of the work surface
  {
    const g = group(); g.position.set(-0.74, D, 0.575); add(g);
    g.add(box(0.27, 0.012, 0.17, brass, 0, 0.006, 0, 0.004), box(0.27, 0.05, 0.01, brass, 0, 0.03, -0.08, 0.004), box(0.01, 0.036, 0.17, brass, -0.13, 0.022, 0, 0.004), box(0.01, 0.036, 0.17, brass, 0.13, 0.022, 0, 0.004));
    const cols = [C.cream, '#e9b9a6', '#a9cfc7', '#efc66e'];
    const cards = inst(new T.BoxGeometry(0.215, 0.0022, 0.115), mat('#ffffff', 0.85), Array.from({ length: 14 }, (_, i) => [Math.sin(i * 5.1) * 0.004, 0.0135 + i * 0.0026, Math.cos(i * 3.3) * 0.004, 0, Math.sin(i * 7.7) * 0.03, 0]));
    for (let i = 0; i < 14; i++) cards.setColorAt(i, new T.Color(cols[i % 4]));
    g.add(cards);
    const top = picture(0.215, 0.115, texture(canvas(512, 274, (c, w, h) => {
      c.fillStyle = C.cream; c.fillRect(0, 0, w, h); c.fillStyle = C.teal; c.fillRect(0, 0, w, 34);
      c.fillStyle = C.ink; for (let i = 0; i < 26; i++) for (let j = 0; j < 7; j++) if ((i * 7 + j * 5 + i * j) % 4 === 0) c.fillRect(24 + i * 18, 56 + j * 28, 8, 17);
    })), 0, 0.0525, 0); top.rotation.x = -Math.PI / 2; g.add(top);
  }

  // ---- wall of the upper body: nameplate and gauge ----
  const W = 0.28;
  add(box(0.7, 0.108, 0.014, brass, 0.005, 1.6, W + 0.005, 0.012));
  add(plate('The build machine', 0.665, 0.08, 0.005, 1.6, W + 0.0135, { bg: C.teal, fg: '#f2cf86', scale: 0.7 }));
  add(inst(rivetGeo, steel, [[-0.337, 1.6, W + 0.012], [0.347, 1.6, W + 0.012]]));
  const GX = 0.005, GY = 1.402, GR = 0.112;
  add(lathe([[0, 0], [GR + 0.018, 0], [GR + 0.02, 0.02], [GR + 0.012, 0.036], [GR, 0.038], [GR - 0.004, 0.026], [GR - 0.004, 0.014], [0, 0.014]], brass, GX, GY, W - 0.001, 64)).rotation.x = Math.PI / 2;
  const needleA = (v) => (0.75 - 1.5 * v) * Math.PI; // 0..1 clockwise from lower left, measured from straight up
  add(mesh(new T.CircleGeometry(GR - 0.004, 48), new T.MeshStandardMaterial({ roughness: 0.6, map: texture(canvas(512, 512, (g) => {
    g.translate(256, 256); g.fillStyle = '#fbf3e2'; g.fillRect(-256, -256, 512, 512);
    const at = (v, r) => { const a = needleA(v); return [-Math.sin(a) * r, -Math.cos(a) * r]; };
    const arc = (a, b, c) => { g.strokeStyle = c; g.lineWidth = 20; g.beginPath(); for (let i = 0; i <= 40; i++) g.lineTo(...at(a + (b - a) * i / 40, 222)); g.stroke(); };
    arc(0, 0.67, C.tealLight); arc(0.67, 0.94, C.marigold); arc(0.94, 1, C.red);
    g.strokeStyle = C.ink; g.fillStyle = C.ink; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '600 46px Hind';
    for (let i = 0; i <= 15; i++) { const big = i % 5 === 0; g.lineWidth = big ? 7 : 3; g.beginPath(); g.moveTo(...at(i / 15, 208)); g.lineTo(...at(i / 15, big ? 176 : 190)); g.stroke(); if (big) { const [x, y] = at(i / 15, 142); g.fillText(i, x, y + 4); } }
    g.font = '40px "Rozha One"'; g.fillText('Cards', 0, 112);
  })) }), GX, GY, W + 0.0145));
  const needle = group(); needle.position.set(GX, GY, W + 0.02); add(needle);
  needle.add(extrude(new T.Shape([[-0.0045, -0.024], [0.0045, -0.024], [0.0012, 0.084], [-0.0012, 0.084]].map((p) => new T.Vector2(...p))), 0.003, 0, red, 0, 0, 0));
  needle.add(cyl(0.009, 0.011, 0.01, brass, 0, 0, 0.003)); needle.children[1].rotation.x = Math.PI / 2;
  const gl = add(mesh(new T.CircleGeometry(GR - 0.003, 48), glassMat, GX, GY, W + 0.034)); gl.castShadow = false;
  // Copper feed lines either side of the gauge
  [-1, 1].forEach((s) => add(tube([[GX + s * 0.11, GY, W + 0.018], [GX + s * 0.18, GY, W + 0.02], [GX + s * 0.24, GY, W + 0.02], [GX + s * 0.268, GY - 0.03, W + 0.02], [GX + s * 0.27, GY - 0.08, W + 0.02], [GX + s * 0.27, GY - 0.19, W + 0.02]], 0.009, copper)));
  const nut = new T.CylinderGeometry(0.017, 0.017, 0.022, 6);
  add(inst(nut, brass, [-1, 1].flatMap((s) => [[GX + s * 0.145, GY, W + 0.019, 0, 0, Math.PI / 2], [GX + s * 0.27, 1.254, W + 0.02]])));

  // ---- printer ----
  const RX = 0.665, RY = 1.198, RZ = 0.398, PZ = 0.352;
  add(box(0.52, 0.42, 0.012, teal, RX, 1.435, W + 0.002, 0.005), frame(0.54, 0.44, 0.014, RX, 1.435, W + 0.001, brass, 0.02));
  const hint = add(picture(0.33, 0.36, texture(canvas(660, 720, (g, w, h) => {
    g.strokeStyle = g.fillStyle = '#d9b56c'; g.lineWidth = 3;
    g.setLineDash([16, 12]); g.beginPath(); g.moveTo(70, h); g.lineTo(70, 90); g.lineTo(w - 70, 90); g.lineTo(w - 70, h); g.stroke();
    g.textAlign = 'center'; g.font = '84px "Rozha One"'; g.fillText('R\u00e9sum\u00e9', w / 2, 270);
    g.font = '500 36px Hind'; g.fillText('prints here', w / 2, 335);
  })), RX, 1.43, W + 0.0095)); hint.material.transparent = true;
  const prn = profile([[0.29, D - 0.004], [0.688, D - 0.004], [0.692, 0.968], [0.68, 0.982], [0.475, 1.115], [0.462, 1.165], [0.445, 1.178], [0.29, 1.178]], 0.47, 0.009, teal, RX); add(prn);
  add(box(0.36, 0.003, 0.016, cavity, RX, 1.179, PZ, 0), box(0.4, 0.02, 0.012, brass, RX, 1.183, PZ - 0.016, 0.004));
  const roller = add(cyl(0.032, 0.032, 0.42, mat('#1d1c1c', 0.7), RX, RY, RZ)); roller.rotation.z = Math.PI / 2;
  add(inst(new T.LatheGeometry([[0, 0.034], [0.02, 0.034], [0.026, 0.029], [0.026, 0.006], [0.012, 0], [0.012, -0.03], [0, -0.03]].reverse().map((p) => new T.Vector2(...p)), 20).rotateZ(-Math.PI / 2), brass, [[RX + 0.234, RY, RZ], [RX - 0.234, RY, RZ, 0, Math.PI, 0]]));
  add(inst(new T.BoxGeometry(0.014, 0.085, 0.05), brass, [[RX - 0.213, RY - 0.005, RZ - 0.008], [RX + 0.213, RY - 0.005, RZ - 0.008]]));
  // Paper bail
  add(tube([[RX - 0.213, 1.2, 0.372], [RX - 0.213, 1.25, 0.372], [RX - 0.2, 1.262, 0.372], [RX, 1.262, 0.372], [RX + 0.2, 1.262, 0.372], [RX + 0.213, 1.25, 0.372], [RX + 0.213, 1.2, 0.372]], 0.0042, steel));
  add(inst(new T.CylinderGeometry(0.0085, 0.0085, 0.022, 16).rotateZ(Math.PI / 2), dark, [[RX - 0.09, 1.262, 0.372], [RX + 0.09, 1.262, 0.372]]));
  // Keys on the slope
  const ka = Math.atan2(0.133, 0.205), kr = [], keyR = Math.PI / 2 - (Math.PI / 2 - ka);
  for (let r = 0; r < 4; r++) { const t = 0.15 + r * 0.235; for (let i = 0; i < 10 - (r % 2); i++) kr.push([RX + (i - (9 - (r % 2)) / 2) * 0.041, 0.982 + 0.133 * t + 0.011, 0.68 - 0.205 * t + 0.007, keyR]); }
  add(inst(new T.CylinderGeometry(0.0155, 0.0155, 0.007, 20), brass, kr), inst(new T.CylinderGeometry(0.0128, 0.0135, 0.012, 20), cream, kr));
  // Paper
  const paperGeo = new T.PlaneGeometry(0.3, 0.42, 12, 1), pp = paperGeo.attributes.position;
  for (let i = 0; i < pp.count; i++) pp.setZ(i, -0.05 * pp.getX(i) * pp.getX(i) * 4);
  paperGeo.computeVertexNormals();
  const paperMat = new T.MeshStandardMaterial({ roughness: 0.85, side: T.DoubleSide });
  const sheet = add(mesh(paperGeo, paperMat, RX, 0, PZ + 0.003));
  root.userData.setPaper = (c) => { if (paperMat.map) paperMat.map.dispose(); paperMat.map = texture(c); paperMat.needsUpdate = true; };
  root.userData.setPaper(canvas(720, 1008, (g, w, h) => {
    g.fillStyle = '#fdf8ec'; g.fillRect(0, 0, w, h);
    g.fillStyle = C.teal; g.fillRect(0, 0, w, 18); g.fillStyle = C.marigold; g.fillRect(0, 18, w, 6);
    g.fillStyle = C.ink; g.textBaseline = 'alphabetic'; g.font = '76px "Rozha One"'; g.fillText('Prateek Rathore', 60, 130);
    g.fillStyle = C.oxblood; g.font = '500 38px Hind'; g.fillText('Engineering Manager', 62, 184);
    g.fillStyle = C.brass; g.fillRect(60, 212, w - 120, 4);
    let y = 262;
    [[0.96, 1, 0.7], [0.9, 0.98, 0.95, 0.55], [1, 0.92, 0.97, 0.62], [0.94, 0.5]].forEach((s) => {
      g.fillStyle = C.teal; g.fillRect(60, y, 170, 18); y += 40;
      s.forEach((v) => { g.fillStyle = '#c3bfb6'; g.fillRect(60, y, (w - 120) * v, 13); y += 31; });
      y += 26;
    });
  }));
  add(box(0.16, 0.026, 0.005, brass, RX, 0.957, 0.692, 0.002), plate('Printer', 0.15, 0.021, RX, 0.957, 0.6962, { scale: 0.8 }));

  // ---- lever ----
  const VX = 1.012, VY = D + 0.03, VZ = 0.38, VL = 0.365;
  {
    const s = new T.Shape(); s.moveTo(-0.125, -0.03); s.lineTo(0.125, -0.03); s.lineTo(0.125, 0); s.absarc(0, 0, 0.125, 0, Math.PI); s.closePath();
    [-0.027, 0.027].forEach((x) => { const m = add(extrude(s, 0.018, 0.004, teal, VX + x + 0.009, VY, VZ, 32)); m.rotation.y = -Math.PI / 2; });
    add(inst(new T.TorusGeometry(0.117, 0.006, 10, 40, Math.PI).rotateY(Math.PI / 2), brass, [[VX - 0.036, VY, VZ], [VX + 0.036, VY, VZ]]));
    add(box(0.105, 0.014, 0.29, brass, VX, D + 0.005, VZ, 0.005));
    const hub = add(cyl(0.024, 0.024, 0.09, brass, VX, VY + 0.012, VZ)); hub.rotation.z = Math.PI / 2;
  }
  const lever = group(); lever.name = 'lever'; lever.position.set(VX, VY, VZ); add(lever);
  lever.add(cyl(0.0105, 0.015, VL - 0.03, steel, 0, (VL - 0.03) / 2, 0), lathe([[0.012, 0], [0.021, 0.004], [0.021, 0.014], [0.015, 0.02], [0.024, 0.032], [0.024, 0.04]], brass, 0, VL - 0.085, 0));
  const knob = ball(0.052, red, 0, VL, 0); knob.name = 'leverKnob'; lever.add(knob);
  add(box(0.15, 0.036, 0.005, brass, VX - 0.02, 0.85, F + 0.002, 0.002), plate('Pull to build', 0.14, 0.03, VX - 0.02, 0.85, F + 0.0058, { bg: C.cream }));

  // ---- valve deck ----
  const VD = 1.78, VAZ = 0.165, vx = [-0.76, -0.38, 0, 0.38, 0.76];
  add(box(2.2, 0.024, 0.29, brass, 0, 1.677, 0.165, 0.008), box(2.16, 0.092, 0.265, teal, 0, 1.733, 0.16, 0.014));
  add(inst(new T.BoxGeometry(0.29, 0.06, 0.006), brass, vx.map((x) => [x, 1.733, 0.294])));
  ['Full stack', 'AI', 'Data', 'Cloud', 'Leadership'].forEach((n, i) => add(plate(n, 0.276, 0.048, vx[i], 1.733, 0.2985, { bg: C.cream, scale: 0.74 })));
  const L = (pts, seg = 36) => new T.LatheGeometry(pts.map((p) => new T.Vector2(...p)), seg);
  const spots = vx.map((x) => [x, VD, VAZ]);
  add(inst(L([[0.075, -0.004], [0.075, 0.008], [0.066, 0.014], [0.06, 0.016], [0.06, 0.034], [0.064, 0.038], [0.06, 0.044], [0.05, 0.044], [0, 0.03]]), brass, spots));
  add(inst(L([[0, 0.268], [0.008, 0.266], [0.012, 0.258], [0.009, 0.248], [0.024, 0.242], [0.028, 0.236], [0.028, 0.222], [0.032, 0.218], [0.03, 0.21]].reverse()), brass, spots));
  const vGlass = add(inst(L([[0.052, 0.036], [0.055, 0.06], [0.055, 0.165], [0.05, 0.19], [0.038, 0.207], [0.026, 0.216]]), new T.MeshStandardMaterial({ color: '#eaf6f1', transparent: true, opacity: 0.2, roughness: 0.05, depthWrite: false }), spots));
  vGlass.castShadow = false; vGlass.renderOrder = 1;
  const post = new T.CylinderGeometry(0.0022, 0.0022, 0.17, 8);
  add(inst(post, steel, vx.flatMap((x) => [0, 1, 2].map((k) => [x + Math.cos(k * 2.094 + 0.5) * 0.033, VD + 0.12, VAZ + Math.sin(k * 2.094 + 0.5) * 0.033]))));
  add(inst(new T.CylinderGeometry(0.039, 0.039, 0.003, 28), mat('#e9e4d8', 0.5), vx.flatMap((x) => [[x, VD + 0.052, VAZ], [x, VD + 0.182, VAZ]])));
  class Helix extends T.Curve { getPoint(t, v = new T.Vector3()) { const a = t * Math.PI * 14; return v.set(Math.cos(a) * 0.019, 0.062 + t * 0.112, Math.sin(a) * 0.019); } }
  const coil = new T.TubeGeometry(new Helix(), 150, 0.0042, 8);
  const valves = [C.marigold, '#ff6f4d', '#25b8a6', '#f0799a', '#ffe0a3'].map((c, i) => {
    const m = mesh(coil, new T.MeshStandardMaterial({ color: new T.Color(c).multiplyScalar(0.6), emissive: c, emissiveIntensity: 0.3, roughness: 0.4 }), vx[i], VD, VAZ);
    m.castShadow = false;
    const s = new T.Sprite(new T.SpriteMaterial({ map: glowTex, color: c, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false }));
    s.position.set(vx[i], VD + 0.118, VAZ + 0.01); s.scale.set(0.21, 0.3, 1); s.raycast = () => {}; s.renderOrder = 2;
    add(m, s); return { m, s };
  });

  // ---- signal lamp (right) and bell (left) ----
  add(inst(L([[0.05, -0.004], [0.05, 0.012], [0.04, 0.02], [0.04, 0.03], [0, 0.03]]), brass, [[1.0, VD, VAZ], [-1.0, VD, VAZ]]));
  const beaconMat = new T.MeshStandardMaterial({ color: '#a5302a', emissive: '#ff3b1f', emissiveIntensity: 0.05, roughness: 0.15 });
  add(mesh(L([[0.034, 0.028], [0.035, 0.06], [0.03, 0.08], [0.018, 0.093], [0, 0.097]]), beaconMat, 1.0, VD, VAZ));
  add(inst(new T.TorusGeometry(0.037, 0.0028, 8, 24, Math.PI), brass, [[1.0, VD + 0.062, VAZ], [1.0, VD + 0.062, VAZ, 0, Math.PI / 2]]));
  add(cyl(0.006, 0.006, 0.05, steel, -1.0, VD + 0.05, VAZ));
  const bell = add(lathe([[0.056, 0], [0.057, 0.004], [0.05, 0.02], [0.04, 0.038], [0.02, 0.05], [0.007, 0.053], [0.007, 0.062], [0, 0.064]], brass, -1.0, VD + 0.066, VAZ)); bell.material.side = T.DoubleSide;

  // ---- pipes to the ceiling ----
  const px = [-0.57, -0.19, 0.19, 0.57], pr = [0.032, 0.021, 0.021, 0.032], Q = 0.075;
  add(inst(new T.CylinderGeometry(1, 1, 1.29, 24), brass, px.map((x, i) => [x, 2.405, Q, 0, 0, 0, pr[i], 1, pr[i]])));
  add(inst(L([[1, -0.02], [1.35, -0.02], [1.42, -0.014], [1.42, -0.003], [1.3, 0], [1.42, 0.003], [1.42, 0.014], [1.35, 0.02], [1, 0.02]]), brassDark, px.flatMap((x, i) => [1.8, 2.36, 3.028].map((y) => [x, y, Q, 0, 0, 0, pr[i], 1, pr[i]]))));
  // Cross link with a hand wheel
  add(tube([[-0.57, 2.56, Q], [-0.38, 2.56, Q], [-0.19, 2.56, Q]], 0.015, copper), tube([[0.19, 2.2, Q], [0.38, 2.2, Q], [0.57, 2.2, Q]], 0.015, copper));
  add(inst(new T.SphereGeometry(1, 20, 14), brass, [[-0.38, 2.56, Q, 0, 0, 0, 0.034, 0.03, 0.03], [0.38, 2.2, Q, 0, 0, 0, 0.034, 0.03, 0.03]]));
  add(inst(new T.CylinderGeometry(0.007, 0.007, 0.075, 12).rotateX(Math.PI / 2), steel, [[-0.38, 2.56, Q + 0.05], [0.38, 2.2, Q + 0.05]]));
  const wheels = [[-0.38, 2.56, Q + 0.082], [0.38, 2.2, Q + 0.082]];
  add(inst(new T.TorusGeometry(0.052, 0.0075, 10, 36), red, wheels));
  add(inst(new T.BoxGeometry(0.1, 0.009, 0.007), red, wheels.flatMap(([x, y, z]) => [0, 1, 2].map((k) => [x, y, z, 0, 0, k * Math.PI / 3 + 0.2]))));

  // Remaining rivets
  [[0.385, 1.23], [0.385, 1.64], [0.945, 1.23], [0.945, 1.64], [1.045, 1.23], [1.045, 1.64]].forEach(([x, y]) => rivets.push([x, y, W]));
  add(inst(rivetGeo, brass, rivets));

  // ---- animation ----
  const state = root.userData.state = { cards: 0, power: 0, lever: 0, paper: 0 };
  let angle = 0.1, shown = null;
  root.userData.parts = { lever, knob, sheet, console: con };
  root.userData.tick = (time, dt) => {
    const p = clamp(state.power), cards = clamp(state.cards, 0, 15);
    angle += dt * (0.06 + p * 1.9); turn(angle);
    lamps.forEach((m, i) => {
      const on = clamp(cards - i), wave = 0.5 + 0.5 * Math.cos((i - time * 14) * (Math.PI * 2 / 7.5)), k = on * (1 - p * 0.55 + p * wave * 0.85);
      m.material.color.copy(lampOff).lerp(lampOn, on); m.material.emissiveIntensity = k * 1.15;
      halo.setColorAt(i, haloC.set('#ff8a14').multiplyScalar(k * 0.13));
    });
    halo.instanceColor.needsUpdate = true; halo.visible = cards > 0;
    if (shown === null) shown = cards / 15;
    shown += (cards / 15 - shown) * (1 - Math.exp(-dt * 7));
    needle.rotation.z = needleA(clamp(shown + Math.sin(time * 31) * 0.008 * p));
    valves.forEach(({ m, s }, i) => {
      const f = 1 + 0.12 * Math.sin(time * (5 + i) + i * 2) * p;
      m.material.emissiveIntensity = (0.3 + 1.0 * p) * f; s.material.opacity = (0.05 + 0.6 * p) * f;
    });
    furnace.emissiveIntensity = p * (0.6 + 0.12 * Math.sin(time * 7) + 0.1 * Math.sin(time * 17));
    beaconMat.emissiveIntensity = 0.05 + p * (0.7 + 0.7 * Math.sin(time * 6));
    roller.rotation.x = -state.paper * 13;
    lever.rotation.x = 0.05 + clamp(state.lever) * 0.97;
    sheet.position.y = 1.172 - 0.21 + clamp(state.paper) * 0.405;
    body.position.set(Math.sin(time * 47) * 0.0011 * p, Math.abs(Math.sin(time * 39)) * 0.0012 * p, 0);
  };
  root.userData.tick(0, 0); shown = null;
  return root;
}
