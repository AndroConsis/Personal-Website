// Furniture for the resume room. buildFurnitureTools holds geometry helpers shared by the builders below.
function buildFurnitureTools(kit) {
  const { T, C, mesh } = kit, V = (x, y, z) => new T.Vector3(x, y, z);
  // Instances from [{p:[x,y,z], r:[x,y,z] or q, s:number|[x,y,z], c:colour}].
  function inst(geo, material, list) {
    const m = new T.InstancedMesh(geo, material, list.length), o = new T.Object3D(), col = new T.Color();
    list.forEach(({ p, r = [0, 0, 0], q, s = 1, c }, i) => {
      o.position.set(...p);
      if (q) o.quaternion.copy(q); else o.rotation.set(...r);
      if (Array.isArray(s)) o.scale.set(...s); else o.scale.setScalar(s);
      o.updateMatrix(); m.setMatrixAt(i, o.matrix);
      if (c) m.setColorAt(i, col.set(c));
    });
    m.castShadow = m.receiveShadow = true;
    m.computeBoundingBox(); m.computeBoundingSphere();
    return m;
  }
  function merge(geos) {
    const out = new T.BufferGeometry(), parts = geos.map((g) => (g.index ? g.toNonIndexed() : g));
    for (const [n, k] of [['position', 3], ['normal', 3], ['uv', 2]]) {
      const a = new Float32Array(parts.reduce((t, g) => t + g.attributes[n].array.length, 0));
      let i = 0;
      for (const g of parts) { a.set(g.attributes[n].array, i); i += g.attributes[n].array.length; }
      out.setAttribute(n, new T.BufferAttribute(a, k));
    }
    return out;
  }
  // Surface from f(u, v) => [x,y,z]. weld: v wraps round, so smooth the seam.
  function surf(f, nu, nv, weld) {
    const p = [], uv = [], ix = [], g = new T.BufferGeometry(), w = nv + 1;
    for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) {
      p.push(...f(i / nu, j / nv)); uv.push(i / nu, j / nv);
      if (i < nu && j < nv) { const a = i * w + j, b = a + w; ix.push(a, b, a + 1, b, b + 1, a + 1); }
    }
    g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
    g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
    g.setIndex(ix); g.computeVertexNormals();
    if (weld) {
      const n = g.attributes.normal, a = V(), b = V();
      for (let i = 0; i <= nu; i++) {
        a.fromBufferAttribute(n, i * w); b.fromBufferAttribute(n, i * w + nv); a.add(b).normalize();
        n.setXYZ(i * w, a.x, a.y, a.z); n.setXYZ(i * w + nv, a.x, a.y, a.z);
      }
    }
    return g;
  }
  const pw = (v, e) => Math.sign(v) * Math.abs(v) ** e;
  // Soft upholstered block: a superellipsoid. Small e = boxier.
  const soft = (w, h, d, ev = 0.5, eh = 0.35) => surf((u, v) => {
    const a = -u * Math.PI * 2, b = (v - 0.5) * Math.PI, c = pw(Math.cos(b), ev);
    return [(w / 2) * c * pw(Math.cos(a), eh), (h / 2) * pw(Math.sin(b), ev), (d / 2) * c * pw(Math.sin(a), eh)];
  }, 72, 28);
  // Extruded shape with bevel, total depth d starting at z=0, bevel kept inside the outline.
  const slab = (shape, d, bevel = 0.004, seg = 2, curveSegments = 12) => {
    const g = new T.ExtrudeGeometry(shape, { depth: d - bevel * 2, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelOffset: -bevel, bevelSegments: seg, curveSegments });
    return g.translate(0, 0, bevel);
  };
  const shapeOf = (pts, Cls = T.Shape) => new Cls(pts.map((p) => new T.Vector2(...p)));
  // Outline of a cusped (multifoil) Rajput arch, anticlockwise from bottom left.
  function arch(hw, y0, spring, apex, foils = 4) {
    const base = (t) => { const a = t * Math.PI / 2; return [-hw * Math.cos(a) ** 0.95, spring + (apex - spring) * (0.86 * Math.sin(a) + 0.14 * t ** 3)]; };
    const left = [[-hw, y0]];
    for (let k = 0; k < foils; k++) {
      const a = base(k / foils), b = base((k + 1) / foils), dx = b[0] - a[0], dy = b[1] - a[1];
      const last = k === foils - 1, bulge = last ? 0.16 : 0.42;
      for (let i = 0; i < 10; i++) {
        const t = i / 10, s = Math.sin(t * Math.PI) ** 0.8 * bulge;
        left.push([a[0] + dx * t - dy * s, a[1] + dy * t + dx * s]);
      }
    }
    left.push([0, apex]);
    const right = left.slice(0, -1).reverse().map(([x, y]) => [-x, y]);
    return [...left, ...right].reverse();
  }
  // Board whose grain runs vertically.
  const vbox = (w, h, d, material, x, y, z, r) => { const m = kit.box(h, w, d, material, x, y, z, r); m.rotation.z = Math.PI / 2; return m; };
  // Wood with the grain running up a cylinder or an extruded upright.
  const woodV = (color, rough = 0.45, repeat = 1) => {
    const map = kit.woodTex.clone(); map.rotation = Math.PI / 2; map.repeat.set(repeat, repeat); map.needsUpdate = true;
    return new T.MeshStandardMaterial({ color, roughness: rough, map });
  };
  const lacquer = (color, extra) => new T.MeshPhysicalMaterial({ color, roughness: 0.42, clearcoat: 0.6, clearcoatRoughness: 0.18, ...extra });
  // 2D: a flower of n pointed petals.
  function flower(g, x, y, r, n, fill, { inner = 0.16, wide = 0.9, turn = 0, line } = {}) {
    for (let i = 0; i < n; i++) {
      g.save(); g.translate(x, y); g.rotate(turn + (i / n) * Math.PI * 2);
      const w = ((Math.PI * r) / n) * wide;
      g.beginPath(); g.moveTo(0, -r * inner); g.bezierCurveTo(w * 1.1, -r * 0.45, w, -r * 0.82, 0, -r); g.bezierCurveTo(-w, -r * 0.82, -w * 1.1, -r * 0.45, 0, -r * inner);
      g.fillStyle = fill; g.fill();
      if (line) { g.strokeStyle = line; g.lineWidth = Math.max(1, r * 0.035); g.stroke(); }
      g.restore();
    }
  }
  const dot = (g, x, y, r, fill) => { g.fillStyle = fill; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); };
  // 2D: pointed leaf from (x,y), length l, half width w, direction a (0 = up).
  function leaf(g, x, y, l, w, a, fill, bend = 0) {
    g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = fill;
    g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(w + bend, -l * 0.3, w + bend, -l * 0.75, bend * 1.5, -l); g.bezierCurveTo(-w + bend, -l * 0.7, -w, -l * 0.3, 0, 0); g.fill(); g.restore();
  }
  // 2D: block-print sprig (buti), about 2r tall, centred on x,y.
  function buti(g, x, y, r, { bloom, core, stem, turn = 0 }) {
    g.save(); g.translate(x, y); g.rotate(turn); g.lineCap = 'round';
    g.strokeStyle = stem; g.lineWidth = r * 0.07;
    g.beginPath(); g.moveTo(0, -r * 0.1); g.quadraticCurveTo(r * 0.1, r * 0.5, 0, r); g.stroke();
    for (const s of [-1, 1]) {
      leaf(g, 0, r * 0.9, r * 0.75, r * 0.13, s * 0.85, stem, -s * r * 0.06);
      leaf(g, r * 0.03, r * 0.5, r * 0.5, r * 0.1, s * 1.1, stem, -s * r * 0.05);
      g.beginPath(); g.moveTo(0, r * 0.55); g.quadraticCurveTo(s * r * 0.5, r * 0.3, s * r * 0.62, -r * 0.15); g.stroke();
      flower(g, s * r * 0.64, -r * 0.24, r * 0.17, 5, bloom); dot(g, s * r * 0.64, -r * 0.24, r * 0.045, core);
    }
    flower(g, 0, -r * 0.5, r * 0.5, 9, bloom, { wide: 0.8 }); flower(g, 0, -r * 0.5, r * 0.27, 9, core, { wide: 0.7, turn: 0.35 }); dot(g, 0, -r * 0.5, r * 0.09, bloom);
    g.restore();
  }
  return { V, inst, merge, surf, soft, slab, shapeOf, arch, vbox, woodV, lacquer, flower, dot, leaf, buti, mesh };
}

function buildDesk(kit) {
  const { T, C, box, brass, mat } = kit, { inst, lacquer, woodV } = buildFurnitureTools(kit);
  const g = kit.group(), wal = kit.wood(C.walnut, 0.42), teal = lacquer('#1a5b57'), inner = mat('#0f3533', 0.6);
  // Top: thick board, chamfered underside board, thin shadow line of brass between.
  g.add(box(2.6, 0.03, 0.87, wal, 0, 0.735, 0, 0.007), box(2.56, 0.005, 0.83, brass, 0, 0.7185, 0, 0.001), box(2.57, 0.014, 0.84, wal, 0, 0.71, 0, 0.005));
  // Pedestal
  const px = 0.88, pw = 0.66;
  g.add(box(pw, 0.6, 0.72, teal, px, 0.403, -0.02, 0.01), box(pw - 0.05, 0.03, 0.66, brass, px, 0.09, -0.02, 0.004));
  const heights = [0.13, 0.19, 0.23], fronts = [], rims = [], pulls = [], posts = [], plates = [];
  let y = 0.69;
  heights.forEach((h) => {
    const cy = y - h / 2;
    g.add(box(pw - 0.05, h, 0.018, teal, px, cy, 0.345, 0.005));
    fronts.push(h); y -= h + 0.012;
    // Recessed field framed by a fine brass bead.
    const iw = (pw - 0.05) / 2 - 0.026, ih = h / 2 - 0.024;
    for (const s of [-1, 1]) {
      rims.push({ p: [px, cy + s * ih, 0.3545], s: [iw * 2, 1, 1] }, { p: [px + s * iw, cy, 0.3545], r: [0, 0, Math.PI / 2], s: [ih * 2, 1, 1] });
      posts.push({ p: [px + s * 0.075, cy, 0.366], r: [Math.PI / 2, 0, 0] });
      plates.push({ p: [px + s * 0.075, cy, 0.3555], r: [Math.PI / 2, 0, 0] });
    }
    pulls.push({ p: [px, cy, 0.383], r: [0, 0, Math.PI / 2] });
  });
  g.add(inst(new T.CylinderGeometry(0.0016, 0.0016, 1, 8).rotateZ(Math.PI / 2), brass, rims));
  const bar = new T.LatheGeometry([[0, -0.1], [0.005, -0.099], [0.0075, -0.094], [0.005, -0.088], [0.0048, -0.08], [0.0062, -0.04], [0.007, 0], [0.0062, 0.04], [0.0048, 0.08], [0.005, 0.088], [0.0075, 0.094], [0.005, 0.099], [0, 0.1]].map((p) => new T.Vector2(...p)), 20);
  g.add(inst(bar, brass, pulls), inst(new T.CylinderGeometry(0.0045, 0.0055, 0.034, 14), brass, posts), inst(new T.CylinderGeometry(0.012, 0.0135, 0.004, 24), brass, plates));
  // Slim centre drawer in a walnut apron, spanning legs to pedestal.
  const ax = -0.34, aw = 1.78;
  g.add(box(aw, 0.085, 0.02, wal, ax, 0.662, 0.34, 0.004), box(aw, 0.085, 0.02, wal, ax, 0.662, -0.36, 0.004), box(0.02, 0.085, 0.7, wal, -1.21, 0.662, -0.01, 0.004));
  for (const x of [-0.755, 0.075]) {
    g.add(box(0.78, 0.062, 0.012, wal, x, 0.662, 0.353, 0.004));
    g.add(kit.mesh(new T.SphereGeometry(0.011, 24, 16), brass, x, 0.662, 0.372), kit.cyl(0.004, 0.009, 0.012, brass, x, 0.662, 0.362));
    g.children[g.children.length - 1].rotation.x = Math.PI / 2;
  }
  // Tapered, slightly splayed legs with brass sabots, and a stretcher.
  const legs = [], caps = [];
  for (const z of [0.3, -0.32]) {
    const r = [z > 0 ? -0.05 : 0.05, 0, -0.06];
    legs.push({ p: [-1.185, 0.366, z], r }); caps.push({ p: [-1.185, 0.366, z], r });
  }
  const leg = new T.CylinderGeometry(0.031, 0.0155, 0.63, 28, 1), sabot = new T.LatheGeometry([[0, -0.366], [0.012, -0.366], [0.0145, -0.36], [0.0175, -0.26], [0.0195, -0.255], [0.0195, -0.249], [0.0165, -0.246]].map((p) => new T.Vector2(...p)), 28);
  const legW = inst(leg, woodV(C.walnut), legs); g.add(legW, inst(sabot, brass, caps));
  g.add(inst(new T.LatheGeometry([[0, 0], [0.022, 0], [0.024, 0.006], [0.018, 0.012], [0.015, 0.05], [0.026, 0.075], [0, 0.076]].map((p) => new T.Vector2(...p)), 28), brass, [-1, 1].flatMap((sx) => [-1, 1].map((sz) => ({ p: [px + sx * 0.27, 0, -0.02 + sz * 0.29] })))));
  const st = kit.cyl(0.011, 0.011, 0.62, wal, -1.198, 0.2, -0.01, 20); st.rotation.x = Math.PI / 2; g.add(st);
  // Badge hook on the front edge at x = 1.05: rose, then an upturned J.
  const rose = kit.cyl(0.011, 0.012, 0.004, brass, 1.05, 0.735, 0.4365, 24); rose.rotation.x = Math.PI / 2;
  g.add(rose, kit.tube([[1.05, 0.735, 0.436], [1.05, 0.734, 0.441], [1.05, 0.728, 0.443], [1.05, 0.722, 0.444], [1.05, 0.7195, 0.447], [1.05, 0.7225, 0.4495], [1.05, 0.728, 0.45]], 0.0022, brass, false, 40), kit.ball(0.0033, brass, 1.05, 0.73, 0.45));
  return g;
}

function buildBookcase(kit) {
  const { T, C, box, brass, mat, rnd, canvas, texture } = kit, { inst, slab, shapeOf, arch, vbox, woodV, merge, surf, flower, dot, leaf, V } = buildFurnitureTools(kit);
  const g = kit.group(), wal = kit.wood(C.walnut, 0.48), walD = kit.wood(C.walnutDark, 0.55), PI = Math.PI;
  const shelfY = [0.5, 0.98, 1.46, 1.94], divX = [-1.2, -0.4, 0.4, 1.2], bays = [-1.6, -0.8, 0, 0.8, 1.6];
  // Back: tongue-and-groove teal boarding, with the strip-light spill painted into the emissive map.
  const H0 = 0.5, H1 = 2.2, boards = canvas(1024, 512, (c, w, h) => {
    c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 40; i++) {
      const x = (i * w) / 40; c.fillStyle = `rgba(0,20,20,${rnd(0, 0.12)})`; c.fillRect(x, 0, w / 40, h);
      c.fillStyle = 'rgba(0,15,15,.6)'; c.fillRect(x, 0, 2, h); c.fillStyle = 'rgba(255,255,255,.5)'; c.fillRect(x + 2, 0, 1, h);
    }
  }), glow = canvas(1024, 512, (c, w, h) => {
    c.fillStyle = '#000'; c.fillRect(0, 0, w, h);
    const Y = (y) => (1 - (y - H0) / (H1 - H0)) * h;
    [0.94, 1.42, 1.9, 2.17].forEach((y, i) => bays.forEach((bx) => {
      const x0 = ((bx - 0.4 + 2.02) / 4.04) * w, bw = (0.8 / 4.04) * w, top = Y(y), len = (0.4 / 1.7) * h;
      const gr = c.createLinearGradient(0, top, 0, top + len);
      gr.addColorStop(0, 'rgba(255,190,110,.85)'); gr.addColorStop(0.25, 'rgba(255,170,90,.36)'); gr.addColorStop(1, 'rgba(255,150,70,0)');
      c.fillStyle = gr; c.fillRect(x0, top, bw, Math.min(len, Y(i < 3 ? shelfY[i] : 1.94) - top));
      for (const s of [0, 1]) { const e = c.createLinearGradient(x0 + (s ? bw : 0), 0, x0 + (s ? bw - 40 : 40), 0); e.addColorStop(0, 'rgba(0,0,0,.6)'); e.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = e; c.fillRect(x0, top, bw, len); }
    }));
  });
  const back = new T.Mesh(new T.PlaneGeometry(4.04, H1 - H0), new T.MeshStandardMaterial({ color: '#1f6661', roughness: 0.7, map: texture(boards), emissive: '#ffffff', emissiveMap: texture(glow), emissiveIntensity: 0.32 }));
  back.position.set(0, (H0 + H1) / 2, 0.017); back.receiveShadow = true;
  g.add(back, box(4.04, 2.18, 0.014, walD, 0, 1.1, 0.008, 0));
  // Carcass
  for (const s of [-1, 1]) g.add(vbox(0.04, 2.15, 0.325, wal, s * 2.02, 1.115, 0.1725, 0.004));
  const vb = new T.BoxGeometry(1, 0.024, 0.29);
  g.add(inst(vb, wal, divX.flatMap((x) => [0.98, 1.46, 1.94, 2.18].map((t, i) => { const y0 = i ? shelfY[i] : 0.5, y1 = t - 0.03; return { p: [x, (y0 + y1) / 2, 0.16], r: [0, 0, PI / 2], s: [y1 - y0, 1, 1] }; }))));
  g.add(inst(new T.BoxGeometry(4.0, 0.028, 0.31), wal, shelfY.map((y) => ({ p: [0, y - 0.014, 0.17] }))));
  // Nosing on each board: a moulded lip that carries the plates and hides the strips.
  g.add(inst(new T.BoxGeometry(4.0, 0.042, 0.014), wal, shelfY.map((y) => ({ p: [0, y - 0.0215, 0.329] }))));
  g.add(inst(new T.CylinderGeometry(0.0035, 0.0035, 4.0, 10).rotateZ(PI / 2), wal, shelfY.flatMap((y) => [{ p: [0, y - 0.004, 0.3355] }, { p: [0, y - 0.0395, 0.3355] }])));
  g.add(inst(new T.BoxGeometry(0.74, 0.006, 0.012), new T.MeshStandardMaterial({ color: '#3a2412', emissive: '#ffc37a', emissiveIntensity: 2.4 }), bays.flatMap((x) => [0.948, 1.428, 1.908, 2.166].map((y) => ({ p: [x, y, 0.306] })))));
  // Cornice: stepped mouldings with a row of brass-tipped dentils, and a plinth.
  g.add(box(4.08, 0.03, 0.325, wal, 0, 2.185, 0.1725, 0.003), box(4.14, 0.02, 0.345, wal, 0, 2.21, 0.1725, 0.006), box(4.2, 0.03, 0.36, wal, 0, 2.235, 0.18, 0.008));
  g.add(inst(new T.BoxGeometry(0.022, 0.018, 0.012), walD, Array.from({ length: 80 }, (_, i) => ({ p: [-2.0 + (i * 4) / 79, 2.187, 0.34] }))));
  g.add(box(4.04, 0.07, 0.31, walD, 0, 0.035, 0.165, 0.004), box(4.06, 0.012, 0.335, brass, 0, 0.074, 0.1685, 0.002), box(4.0, 0.38, 0.26, walD, 0, 0.27, 0.15, 0));
  // Doors: walnut frame with a cusped arch cut-out over a teal panel.
  const dw = 0.388, dh = 0.368, frame = shapeOf([[-dw / 2, 0], [dw / 2, 0], [dw / 2, dh], [-dw / 2, dh]]);
  frame.holes.push(shapeOf(arch(0.135, 0.05, 0.215, 0.322, 4), T.Path));
  const doors = bays.flatMap((x) => [-1, 1].map((s) => [x + s * 0.197, s])), dy = 0.084;
  g.add(inst(slab(frame, 0.02, 0.003), woodV('#7a4d30', 0.45, 2.5), doors.map(([x]) => ({ p: [x, dy, 0.302] }))));
  const panelTex = texture(canvas(512, 512, (c, w, h) => {
    c.fillStyle = '#1b5a56'; c.fillRect(0, 0, w, h);
    const cx = w / 2; c.strokeStyle = '#c79a4b'; c.lineWidth = 3; c.lineCap = 'round';
    c.beginPath(); c.moveTo(cx, 430); c.bezierCurveTo(cx - 10, 340, cx + 10, 300, cx, 200); c.stroke();
    for (const s of [-1, 1]) for (const [y, l, a] of [[430, 150, 1.0], [370, 130, 0.9], [310, 100, 0.8]]) { leaf(c, cx, y, l, 17, s * a, '#c79a4b', -s * 14); leaf(c, cx, y - 6, l * 0.62, 6, s * a, '#1b5a56', -s * 8); }
    flower(c, cx, 165, 72, 10, '#c79a4b'); flower(c, cx, 165, 42, 10, '#7d2a2a', { turn: 0.3 }); dot(c, cx, 165, 12, '#e9c273');
  }));
  g.add(inst(new T.PlaneGeometry(0.32, 0.32), new T.MeshStandardMaterial({ map: panelTex, roughness: 0.5 }), doors.map(([x]) => ({ p: [x, dy + 0.185, 0.306] }))));
  g.add(inst(new T.LatheGeometry([[0.011, 0], [0.011, 0.002], [0.005, 0.004], [0.0045, 0.012], [0.01, 0.018], [0.0115, 0.024], [0.008, 0.03], [0, 0.032]].map((p) => new T.Vector2(...p)), 24).rotateX(PI / 2), brass, doors.map(([x, s]) => ({ p: [x - s * 0.17, dy + 0.2, 0.322] }))));
  // Year plates
  const yr = [2014, 2015, 2016, 2017, 2018];
  g.add(inst(box(0.15, 0.036, 0.004, brass, 0, 0, 0, 0.0015).geometry, brass, bays.map((x) => ({ p: [x, 1.4385, 0.3385] }))));
  g.add(inst(new T.SphereGeometry(0.0028, 10, 8), mat('#8a6528', 0.35, 1), bays.flatMap((x) => [-1, 1].map((s) => ({ p: [x + s * 0.067, 1.4385, 0.3405], s: [1, 1, 0.5] })))));
  yr.forEach((t, i) => { const p = kit.plate(String(t), 0.12, 0.031, bays[i], 1.4385, 0.3416, { scale: 0.86 }); p.material.roughness = 0.4; p.material.metalness = 0.35; g.add(p); });

  // Books. Unit book: x 0..1 thickness, y 0..1 height, z 0 (spine) to -1 (fore-edge); spine bulges to +0.05.
  const sp = Array.from({ length: 9 }, (_, i) => { const t = i / 8; return [t, 0.045 * Math.sin(t * PI)]; });
  const coverShape = shapeOf([...sp, [1, -1], [0.92, -1], [0.92, -0.04], [0.08, -0.04], [0.08, -1], [0, -1]].reverse());
  const up = (geo) => geo.rotateX(-PI / 2).scale(1, 1, -1);
  const fix = (geo) => { const p = geo.attributes.position; for (let i = 0; i < p.count; i += 3) { const a = [p.getX(i), p.getY(i), p.getZ(i)]; p.setXYZ(i, p.getX(i + 1), p.getY(i + 1), p.getZ(i + 1)); p.setXYZ(i + 1, ...a); } geo.computeVertexNormals(); return geo; };
  const flat = (shape, y0, y1) => fix(up(new T.ExtrudeGeometry(shape, { depth: y1 - y0, bevelEnabled: false })).translate(0, y0, 0));
  const cover = flat(coverShape, 0, 1);
  const bandShape = shapeOf([...sp.map(([x, z]) => [x * 1.04 - 0.02, z + 0.006]), [1.02, -0.03], [-0.02, -0.03]].reverse());
  const bands = merge([[0.1, 0.108], [0.12, 0.135], [0.82, 0.835], [0.847, 0.855]].map(([a, b]) => flat(bandShape, a, b)));
  const label = flat(bandShape, 0.62, 0.78);
  const pages = new T.BoxGeometry(0.86, 0.965, 0.93).translate(0.5, 0.5, -0.5);
  const spineCols = ['#1c4f4c', '#2c7a74', '#7d2a2a', '#9c3b33', '#c9862a', '#d9c7a2', '#e6d6b8', '#b5654f', '#5a3a28', '#22363a', '#6f7f5c', '#8e5a3c', '#3c5a6b', '#cf8069'];
  const books = [], pg = [], bd = [], lb = [];
  const put = (b) => {
    const e = { p: b.p, r: b.r, s: b.s }; books.push({ ...e, c: b.c }); pg.push(e);
    if (rnd() < 0.6) bd.push({ ...e, c: rnd() < 0.7 ? '#d9b061' : '#f0e2c4' }); if (rnd() < 0.35) lb.push({ ...e, c: ['#3a1414', '#12302f', '#e8d9b8', '#c28b35'][Math.floor(rnd(4))] });
  };
  let last = -1; const pick = () => { let i; do i = Math.floor(rnd(spineCols.length)); while (i === last); last = i; return spineCols[i]; };
  // Fill from x0 to x1 with upright books; the final `lean` of them lean on the rest.
  function run(x0, x1, y, hMin, hMax, lean) {
    let x = x0, prevH = hMax, series = 0, sh = 0, sc, st, sd;
    const leanRoom = lean ? 0.05 + lean * 0.04 : 0;
    while (true) {
      if (series <= 0) { series = rnd() < 0.35 ? 3 + Math.floor(rnd(3)) : 1; sh = rnd(hMin, hMax); sc = pick(); st = rnd(0.018, 0.045); sd = rnd(0.15, 0.21); }
      if (x + st > x1 - leanRoom) break;
      put({ p: [x, y, 0.3 - rnd(0.012)], s: [st, sh, sd], c: sc }); x += st + 0.0012; prevH = sh; series--;
    }
    if (!lean) return;
    const th = rnd(0.13, 0.2), h1 = rnd(hMin, hMax); let first = true;
    for (let i = 0; i < lean; i++) {
      const t = rnd(0.02, 0.034), h = first ? h1 : rnd(hMin, h1);
      x += first ? (h * Math.cos(th) <= prevH ? h * Math.sin(th) : prevH * Math.tan(th)) + 0.001 : 0;
      if (x + t > x1) break;
      put({ p: [x, y, 0.295], r: [0, 0, th], s: [t, h, 0.17], c: pick() }); x += t / Math.cos(th) + 0.001; first = false;
    }
  }
  // Lying books, spine out. Returns the top.
  function stack(xc, y, n, len = 0.23) {
    for (let i = 0; i < n; i++) {
      const t = rnd(0.02, 0.036), l = len - i * 0.012 - rnd(0.01);
      put({ p: [xc + l / 2, y, 0.295 - rnd(0.012)], r: [0, 0, PI / 2], s: [t, l, 0.17], c: pick() }); y += t + 0.0008;
    }
    return y;
  }
  const lo = [0.2, 0.33], hi = [0.13, 0.185], a = 0.383;
  run(-1.6 - a, -1.6 + 0.12, 0.5, ...lo, 2); run(-0.8 - 0.1, -0.8 + a, 0.5, ...lo, 0); run(-a, a, 0.5, ...lo, 3); run(0.8 - a, 0.8 + 0.08, 0.5, ...lo, 1); run(1.6 - a, 1.6 + 0.16, 0.5, ...lo, 2);
  const s1 = stack(-1.6 + 0.25, 0.5, 4), s2 = stack(0.8 + 0.24, 0.5, 3, 0.25), s3 = stack(0.8 + 0.22, 1.94, 2, 0.2);
  run(-1.6 - 0.12, -1.6 + a, 1.94, ...hi, 1); run(-0.8 - a, -0.8 + 0.1, 1.94, ...hi, 2); run(-0.17, a, 1.94, ...hi, 1); run(0.8 - a, 0.8 + 0.06, 1.94, ...hi, 1); run(1.6 - a, 1.6 + 0.05, 1.94, ...hi, 2);
  g.add(inst(cover, mat('#ffffff', 0.62), books), inst(pages, mat('#e9dcc0', 0.9), pg), inst(bands, mat('#ffffff', 0.35, 0.55), bd), inst(label, mat('#ffffff', 0.5), lb));

  // Jaipur blue pottery
  const pottery = (base, ink, ink2) => new T.MeshPhysicalMaterial({ roughness: 0.3, clearcoat: 0.8, clearcoatRoughness: 0.12, map: texture(canvas(1024, 512, (c, w, h) => {
    c.fillStyle = base; c.fillRect(0, 0, w, h);
    c.fillStyle = ink; [[20, 14], [44, 5], [460, 14], [440, 5]].forEach(([y, t]) => c.fillRect(0, y, w, t));
    for (let i = 0; i < 8; i++) {
      const x = (i + 0.5) * w / 8; c.strokeStyle = ink; c.lineWidth = 4;
      c.beginPath(); c.moveTo(x, 430); c.quadraticCurveTo(x + 10, 340, x, 230); c.stroke();
      for (const s of [-1, 1]) { leaf(c, x, 420, 100, 13, s * 0.75, ink, -s * 8); leaf(c, x, 350, 75, 10, s * 0.8, ink2, -s * 6); }
      flower(c, x, 200, 56, 9, ink); flower(c, x, 200, 30, 9, ink2, { turn: 0.3 }); dot(c, x, 200, 9, base);
      flower(c, i * w / 8, 110, 26, 6, ink2); dot(c, i * w / 8, 110, 7, ink); if (!i) { flower(c, w, 110, 26, 6, ink2); dot(c, w, 110, 7, ink); }
    }
  })) });
  const blue = pottery('#efe9da', '#1f4f8a', '#2c8a8a'), prof = (p, m, x, y, z) => g.add(kit.lathe(new T.CatmullRomCurve3(p.map(([a, b]) => V(a, b, 0))).getSpacedPoints(56).map((q) => [Math.max(0, q.x), q.y]), m, x, y, z, 48));
  prof([[0, 0], [0.034, 0], [0.036, 0.006], [0.034, 0.012], [0.062, 0.05], [0.074, 0.095], [0.066, 0.14], [0.036, 0.18], [0.024, 0.205], [0.023, 0.235], [0.036, 0.262], [0.037, 0.266], [0.032, 0.264], [0.018, 0.235], [0.018, 0.2]], blue, -0.8 - 0.25, 0.5, 0.2);
  prof([[0, 0], [0.026, 0], [0.028, 0.005], [0.05, 0.035], [0.056, 0.06], [0.046, 0.085], [0.024, 0.1], [0.022, 0.108], [0.028, 0.114], [0.024, 0.113], [0.018, 0.104]], pottery('#e2b04a', '#7d2a2a', '#17504d'), -1.6 + 0.25, s1, 0.21);
  // Brass: lota, footed bowl, armillary-like globe stand, small stupa box.
  prof([[0, 0], [0.026, 0], [0.027, 0.004], [0.02, 0.01], [0.046, 0.035], [0.05, 0.052], [0.044, 0.072], [0.024, 0.086], [0.022, 0.094], [0.033, 0.104], [0.032, 0.106], [0.019, 0.095]], brass, 0.8 + 0.24, s2, 0.2);
  prof([[0, 0], [0.035, 0], [0.036, 0.004], [0.014, 0.012], [0.01, 0.03], [0.016, 0.036], [0.05, 0.052], [0.075, 0.08], [0.078, 0.084], [0.073, 0.083], [0.048, 0.057], [0, 0.044]], brass, 0.8 + 0.22, s3, 0.2);
  prof([[0, 0], [0.05, 0], [0.052, 0.006], [0.05, 0.05], [0.054, 0.054], [0.054, 0.06], [0.048, 0.078], [0.03, 0.095], [0.01, 0.104], [0.006, 0.112], [0.01, 0.12], [0.006, 0.13], [0, 0.138]], brass, -0.28, 1.94, 0.2);
  const gx = 1.6 + 0.28; // globe-on-stand ornament
  prof([[0, 0], [0.05, 0], [0.052, 0.006], [0.02, 0.016], [0.009, 0.03], [0.012, 0.045], [0.007, 0.06], [0.007, 0.1]], brass, gx, 0.5, 0.2);
  g.add(kit.ball(0.062, mat('#1b5a56', 0.25), gx, 0.68, 0.2));
  const rings = [[0, 0.4, 0.4], [PI / 2.3, 0.3, 0], [0.1, PI / 2, 0.2]].map((r) => ({ p: [gx, 0.68, 0.2], r })); g.add(inst(new T.TorusGeometry(0.078, 0.0028, 10, 64), brass, rings));
  prof([[0, 0], [0.034, 0], [0.036, 0.006], [0.042, 0.06], [0.056, 0.105], [0.058, 0.11], [0.053, 0.11], [0.038, 0.06], [0, 0.05]], pottery('#8fb9ae', '#17504d', '#efe9da'), 1.6 + 0.26, 1.94, 0.2);
  // Trailing pothos over the left end, kept in the slice between the board edge and z = 0.36.
  const px = -1.6 - 0.27;
  prof([[0, 0], [0.045, 0], [0.047, 0.005], [0.06, 0.085], [0.064, 0.09], [0.064, 0.1], [0.058, 0.1], [0.052, 0.086], [0, 0.084]], blue, px, 1.94, 0.23);
  const leafG = surf((u, v) => { const t = u, s = v * 2 - 1, w = 0.5 * Math.sin(PI * Math.min(1, t * 1.0) ** 0.62) * (1 - t * 0.12); return [s * w, -t, 0.12 * Math.sin(t * PI) - 0.22 * s * s * w + 0.03]; }, 10, 6);
  const leaves = [], vines = [];
  const vine = (pts, n, z0) => {
    const c = new T.CatmullRomCurve3(pts.map((p) => V(...p))); vines.push(new T.TubeGeometry(c, 40, 0.0018, 6));
    for (let i = 1; i <= n; i++) { const t = i / n, p = c.getPoint(t), s = i % 2 ? 1 : -1; leaves.push({ p: [p.x, p.y, p.z], r: [rnd(-0.15, 0.1), rnd(-0.3, 0.3), s * rnd(0.5, 1.1) * (t > 0.97 ? 0.2 : 1)], s: [1, 1, 0.55].map((q) => q * rnd(0.034, 0.05) * (1 - t * 0.25)), c: ['#4f8a45', '#3b7440', '#7da653', '#2f6238'][Math.floor(rnd(4))] }); }
  };
  vine([[px - 0.02, 2.03, 0.23], [px - 0.06, 2.06, 0.3], [px - 0.09, 1.99, 0.342], [px - 0.1, 1.8, 0.339], [px - 0.13, 1.6, 0.339], [px - 0.11, 1.4, 0.339], [px - 0.14, 1.2, 0.339], [px - 0.13, 1.06, 0.339]], 22);
  vine([[px, 2.03, 0.24], [px - 0.03, 2.07, 0.3], [px - 0.05, 2.0, 0.342], [px - 0.07, 1.86, 0.339], [px - 0.06, 1.7, 0.339], [px - 0.09, 1.56, 0.339]], 13);
  vine([[px + 0.02, 2.03, 0.23], [px + 0.04, 2.08, 0.29], [px + 0.06, 2.02, 0.342], [px + 0.05, 1.92, 0.339], [px + 0.07, 1.82, 0.339]], 9);
  for (let i = 0; i < 26; i++) { const b = rnd(PI * 2), r = rnd(0.01, 0.055); leaves.push({ p: [px + Math.cos(b) * r, 2.04 + rnd(0.04), 0.23 + Math.sin(b) * r], r: [-1.1 * Math.sin(b), 0, 1.7 * Math.cos(b) + rnd(-0.3, 0.3)], s: rnd(0.04, 0.055), c: ['#4f8a45', '#3b7440', '#7da653'][i % 3] }); }
  g.add(kit.mesh(merge(vines), mat('#56733a', 0.7)), inst(leafG, mat('#ffffff', 0.45, 0, { side: T.DoubleSide }), leaves));
  return g;
}

function buildArmchair(kit) {
  const { T, C, brass, canvas, texture } = kit, { V, inst, surf, soft, buti, dot, flower, woodV } = buildFurnitureTools(kit);
  const g = kit.group(), PI = Math.PI;
  const nap = texture(canvas(512, 512, (c, w, h) => {
    c.fillStyle = '#808080'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 26000; i++) { const v = kit.rnd() < 0.5 ? 60 : 200; c.fillStyle = `rgba(${v},${v},${v},.22)`; c.fillRect(kit.rnd(w), kit.rnd(h), 1, 3); }
  }), 4, 3); nap.colorSpace = T.NoColorSpace;
  const velvet = new T.MeshPhysicalMaterial({ color: '#15524e', roughness: 0.78, sheen: 1, sheenRoughness: 0.38, sheenColor: new T.Color('#3f9d94'), bumpMap: nap, bumpScale: 0.6 });
  // Channel-tufted tub shell: a soft section swept round a U in plan.
  const half = [[0.335, 0.33], [0.345, 0.16], [0.342, -0.02], [0.315, -0.18], [0.235, -0.295], [0.12, -0.34]];
  const path = new T.CatmullRomCurve3([...half.map(([x, z]) => V(-x, 0, z)), V(0, 0, -0.35), ...[...half].reverse().map(([x, z]) => V(x, 0, z))]);
  path.arcLengthDivisions = 600; const len = path.getLength(), N = 21, y0 = 0.235, pw = (v, e) => Math.sign(v) * Math.abs(v) ** e;
  const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const at = (u, v, pad = 0) => {
    const p = path.getPointAt(u), t = path.getTangentAt(u), nx = -t.z, nz = t.x; // n points inward
    const d = Math.min(u, 1 - u) * len, R = 0.055, s = d < R ? Math.sqrt(Math.max(0, 1 - (1 - d / R) ** 2)) : 1;
    const bk = sm(0.17, 0.42, Math.min(u, 1 - u)), top = 0.585 + 0.245 * bk - 0.05 * (1 - s), th = (0.098 + 0.012 * bk) * s, hh = (top - y0) / 2;
    const f = v * PI * 2, cs = pw(Math.cos(f), 0.55), sn = pw(Math.sin(f), 0.42), k = (sn + 1) / 2;
    const ch = Math.abs(Math.sin(u * PI * N)) ** 0.55, side = Math.max(0, cs) * 0.9 + Math.max(0, sn) ** 4 * 0.5;
    const off = cs * (th / 2 + pad) - (1 - ch) * 0.013 * side * s - bk * 0.075 * k ** 1.5;
    return [p.x + nx * off, y0 + hh + sn * (hh + pad) - (1 - ch) * 0.007 * Math.max(0, sn) ** 6 * s, p.z + nz * off];
  };
  g.add(kit.mesh(surf((u, v) => at(u, v), N * 12, 48, true), velvet));
  // Seat: deck and a deep cushion with piping.
  g.add(kit.mesh(soft(0.62, 0.13, 0.64, 0.35, 0.3), velvet, 0, 0.285, 0.015));
  const seat = kit.mesh(soft(0.575, 0.175, 0.62, 0.55, 0.28), velvet, 0, 0.405, 0.055); g.add(seat);
  const pipe = []; for (let i = 0; i < 80; i++) { const a = (i / 80) * PI * 2; pipe.push([0.2885 * pw(Math.cos(a), 0.28), 0.405, 0.055 + 0.311 * pw(Math.sin(a), 0.28)]); }
  g.add(kit.tube(pipe, 0.0045, kit.mat('#0f3d3a', 0.7), true, 240));
  // Walnut rail and splayed legs in brass shoes.
  const wal = kit.wood(C.walnut, 0.4);
  g.add(kit.box(0.6, 0.035, 0.58, wal, 0, 0.212, 0.0, 0.012));
  const legs = [-1, 1].flatMap((x) => [-1, 1].map((z) => ({ p: [x * 0.275, 0.106, z * 0.255], r: [z * -0.14, 0, x * 0.14] })));
  g.add(inst(new T.CylinderGeometry(0.023, 0.013, 0.2, 24), woodV(C.walnut, 0.4), legs), inst(new T.CylinderGeometry(0.0155, 0.0138, 0.04, 24).translate(0, -0.083, 0), brass, legs));
  // Block-printed cushion
  const print = texture(canvas(1024, 1024, (c, w, h) => {
    c.fillStyle = '#d08a18'; c.fillRect(0, 0, w, h);
    const m = 70; c.strokeStyle = '#7d2a2a'; c.lineWidth = 10; c.strokeRect(m, m, w - 2 * m, h - 2 * m); c.lineWidth = 3; c.strokeRect(m + 62, m + 62, w - 2 * m - 124, h - 2 * m - 124);
    for (let i = 0; i <= 14; i++) { const t = m + 31 + (i * (w - 2 * m - 62)) / 14; for (const [x, y] of [[t, m + 31], [t, h - m - 31], [m + 31, t], [w - m - 31, t]]) { flower(c, x, y, 25, 6, '#7d2a2a'); dot(c, x, y, 6, '#f3e7d0'); } }
    for (let r = 0; r < 5; r++) for (let i = 0; i < 5 - (r % 2); i++) buti(c, 212 + i * 150 + (r % 2) * 75, 222 + r * 145, 62, { bloom: '#8a2c2a', core: '#f6e6c4', stem: '#17504d' });
    for (let i = 0; i < 5000; i++) { c.fillStyle = `rgba(${kit.rnd() < 0.5 ? '255,220,150' : '90,40,0'},.10)`; c.fillRect(kit.rnd(w), kit.rnd(h), 2, 2); }
  }));
  const S = 0.35, face = (s) => surf((u, v) => {
    const x = (s > 0 ? u : 1 - u) * 2 - 1, y = v * 2 - 1, e = Math.max(0, (1 - x ** 4) * (1 - y ** 4)) ** 0.55;
    const pk = 1 - 0.07 * (1 - y * y), pj = 1 - 0.07 * (1 - x * x);
    return [(x * pk * S) / 2, (y * pj * S) / 2, s * (0.066 * e + 0.0018 * Math.sin(x * 9 + y * 4) * e)];
  }, 40, 40);
  const cotton = new T.MeshStandardMaterial({ map: print, roughness: 0.88 }), cu = kit.group(kit.mesh(face(1), cotton), kit.mesh(face(-1), cotton));
  const edge = []; for (let k = 0; k < 4; k++) for (let i = 0; i < 12; i++) { const t = (i / 12) * 2 - 1, q = (1 - 0.07 * (1 - t * t)) * S / 2, a = (t * S) / 2; edge.push([[a, q, 0], [q, -a, 0], [-a, -q, 0], [-q, a, 0]][k]); }
  cu.add(kit.tube(edge, 0.004, kit.mat(C.oxblood, 0.8), true, 200));
  cu.position.set(0.045, 0.638, -0.135); cu.rotation.set(-0.27, -0.12, 0.09); g.add(cu);
  return g;
}

function buildDeskChair(kit) {
  const { T, C, brass, canvas, texture, tube } = kit, { V, inst, surf, soft } = buildFurnitureTools(kit);
  const g = kit.group(), top = kit.group(), PI = Math.PI, wal = kit.wood(C.walnut, 0.4);
  // Five-star base on brass castors
  const arms = Array.from({ length: 5 }, (_, i) => (i / 5) * PI * 2 + PI / 2);
  const armG = surf((u, v) => { const a = v * PI * 2, w = 0.021 - 0.008 * u, h = 0.017 - 0.006 * u; return [0.02 + u * 0.215, 0.115 - 0.035 * u ** 1.6 + Math.sign(Math.sin(a)) * Math.abs(Math.sin(a)) ** 0.7 * h, Math.sign(Math.cos(a)) * Math.abs(Math.cos(a)) ** 0.7 * w]; }, 14, 24, true);
  g.add(inst(armG, wal, arms.map((a) => ({ p: [0, 0, 0], r: [0, a, 0] }))));
  const at = (r, y, a) => [Math.cos(a) * r, y, -Math.sin(a) * r];
  g.add(inst(new T.SphereGeometry(0.0165, 20, 14), brass, arms.map((a) => ({ p: at(0.234, 0.08, a), s: [1, 0.85, 1] }))), inst(new T.CylinderGeometry(0.005, 0.005, 0.035, 12), brass, arms.map((a) => ({ p: at(0.234, 0.058, a) }))));
  const wheel = new T.CylinderGeometry(0.0225, 0.0225, 0.013, 28).rotateX(PI / 2);
  g.add(inst(wheel, kit.dark, arms.flatMap((a) => [-1, 1].map((s) => { const p = at(0.246, 0.0225, a); return { p: [p[0] + Math.sin(a) * s * 0.011, p[1], p[2] + Math.cos(a) * s * 0.011], r: [0, a, 0] }; }))), inst(new T.CylinderGeometry(0.009, 0.009, 0.037, 20).rotateX(PI / 2), brass, arms.map((a) => ({ p: at(0.246, 0.0225, a), r: [0, a, 0] }))));
  g.add(kit.lathe([[0, 0.085], [0.034, 0.088], [0.04, 0.1], [0.04, 0.128], [0.03, 0.142], [0.02, 0.15], [0.02, 0.25], [0.023, 0.252], [0.023, 0.262], [0.014, 0.264], [0.014, 0.37], [0.03, 0.378], [0.06, 0.39], [0, 0.392]], brass, 0, 0, 0));
  // Seat: walnut dish with a tan leather pad
  const leather = new T.MeshPhysicalMaterial({ color: '#8a4a26', roughness: 0.5, clearcoat: 0.15, clearcoatRoughness: 0.5 });
  const grain = texture(canvas(512, 512, (c, w, h) => { c.fillStyle = '#999'; c.fillRect(0, 0, w, h); for (let i = 0; i < 5200; i++) { c.strokeStyle = `rgba(30,30,30,${kit.rnd(0.1, 0.35)})`; c.beginPath(); c.arc(kit.rnd(w), kit.rnd(h), kit.rnd(2, 5), kit.rnd(6), kit.rnd(6)); c.stroke(); } }), 4, 2); grain.colorSpace = T.NoColorSpace;
  leather.bumpMap = grain; leather.bumpScale = 0.5;
  top.add(kit.mesh(soft(0.49, 0.045, 0.47, 0.5, 0.45), wal, 0, 0.408, 0.015), kit.mesh(soft(0.465, 0.075, 0.445, 0.6, 0.45), leather, 0, 0.437, 0.018));
  const pw = (v, e) => Math.sign(v) * Math.abs(v) ** e, seam = Array.from({ length: 60 }, (_, i) => { const a = (i / 60) * PI * 2; return [0.2 * pw(Math.cos(a), 0.45), 0.4665, 0.018 + 0.19 * pw(Math.sin(a), 0.45)]; });
  top.add(tube(seam, 0.0022, kit.mat('#5e2f17', 0.7), true, 160));
  // Curved back: bent walnut hoop round woven cane
  const R = 0.36, zc = 0.165, bend = (x, y, off = 0) => { const a = x / R; return [Math.sin(a) * (R + off), y, zc - Math.cos(a) * (R + off) - (y - 0.45) * 0.17]; };
  const hw = 0.225, y0 = 0.545, y1 = 0.832, hoop = Array.from({ length: 72 }, (_, i) => { const a = (i / 72) * PI * 2; return bend(hw * pw(Math.cos(a), 0.5), (y0 + y1) / 2 + ((y1 - y0) / 2) * pw(Math.sin(a), 0.5)); });
  top.add(tube(hoop, 0.0155, wal, true, 200));
  const cane = texture(canvas(1024, 1024, (c, w) => {
    const n = 16, s = w / n; c.lineCap = 'butt';
    const line = (x0, yy0, x1, yy1, t, col) => { c.strokeStyle = '#6e4a1e'; c.lineWidth = t + 3; c.beginPath(); c.moveTo(x0, yy0); c.lineTo(x1, yy1); c.stroke(); c.strokeStyle = col; c.lineWidth = t; c.stroke(); };
    for (let i = -n; i <= 2 * n; i++) { line(i * s, 0, i * s + w, w, 9, '#d2a868'); line(i * s, w, i * s + w, 0, 9, '#dcb679'); }
    for (let i = 0; i <= n; i++) for (const d of [-7, 7]) { const p = (i + 0.5) * s + d; line(p, 0, p, w, 7, '#e6c48a'); line(0, p, w, p, 7, '#e0bb7e'); }
  }), 2, 1.25);
  const caneG = surf((u, v) => { const a = u * PI * 2, k = 1 - v; return bend(hw * k * pw(Math.cos(a), 0.5), (y0 + y1) / 2 + k * ((y1 - y0) / 2) * pw(Math.sin(a), 0.5)); }, 72, 10);
  { const p = caneG.attributes.position, uv = caneG.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, Math.atan2(p.getX(i), zc - p.getZ(i)) / 1.2 + 0.5, (p.getY(i) - y0) / 0.29); }
  top.add(kit.mesh(caneG, new T.MeshStandardMaterial({ map: cane, roughness: 0.6, side: T.DoubleSide, alphaTest: 0.4, transparent: true })));
  // Bent supports from under the seat to the hoop, and slim arms.
  for (const s of [-1, 1]) {
    top.add(tube([[s * 0.1, 0.392, -0.05], [s * 0.115, 0.392, -0.2], [s * 0.12, 0.42, -0.232], bend(s * 0.12, 0.5, 0.012), bend(s * 0.12, 0.57, 0.004)], 0.0115, wal));
    top.add(tube([bend(s * 0.225, 0.69), [s * 0.243, 0.665, -0.09], [s * 0.256, 0.65, 0.02], [s * 0.255, 0.635, 0.12], [s * 0.247, 0.59, 0.16], [s * 0.235, 0.5, 0.145], [s * 0.222, 0.41, 0.12]], 0.0125, wal));
    top.add(kit.ball(0.0075, brass, ...bend(s * 0.226, 0.69, 0.014)));
  }
  g.add(top);
  return g;
}

function buildFan(kit) {
  const { T, C, brass, lathe } = kit, { inst, slab, lacquer, surf } = buildFurnitureTools(kit);
  const g = kit.group(), rotor = kit.group(), teal = lacquer('#1b5d59', { clearcoat: 0.9 }), PI = Math.PI;
  g.add(lathe([[0, 0], [0.062, 0], [0.064, -0.004], [0.06, -0.02], [0.044, -0.045], [0.022, -0.06], [0.014, -0.063]].reverse(), teal, 0, 0, 0), lathe([[0.0645, -0.003], [0.067, -0.006], [0.0645, -0.01], [0.062, -0.006]].reverse(), brass, 0, 0, 0));
  g.add(kit.cyl(0.0105, 0.0105, 0.26, brass, 0, -0.17, 0, 24), lathe([[0.012, -0.29], [0.024, -0.285], [0.05, -0.262], [0.052, -0.257], [0.03, -0.24], [0.012, -0.232]], teal, 0, 0, 0));
  // Motor housing: domed lacquer drum with brass bands and vent slots.
  rotor.add(lathe([[0, -0.412], [0.07, -0.41], [0.1, -0.398], [0.113, -0.378], [0.115, -0.345], [0.106, -0.322], [0.08, -0.306], [0.03, -0.297], [0, -0.297]], teal, 0, 0, 0, 64));
  rotor.add(lathe([[0.113, -0.374], [0.119, -0.37], [0.119, -0.353], [0.113, -0.349]], brass, 0, 0, 0, 64));
  rotor.add(lathe([[0, -0.45], [0.012, -0.448], [0.018, -0.44], [0.014, -0.433], [0.04, -0.428], [0.06, -0.417], [0.064, -0.409], [0.05, -0.405]], brass, 0, 0, 0, 48));
  // Pressed-sheet blade: slim cambered section, broad rounded tip.
  const X0 = 0.185, X1 = 0.65, wide = (u) => (0.05 + 0.017 * Math.sin(Math.min(1, u * 1.15) * PI / 2)) * Math.min(1, Math.max(0, 1 - Math.max(0, (u - 0.86) / 0.14) ** 2.6)) ** 0.42 * Math.min(1, 0.55 + u * 9);
  const sheet = (u, z) => -2.6 * z * z;
  const blade = surf((u0, v) => { const u = 1 - (1 - u0) ** 2.4, a = -v * PI * 2, c = Math.cos(a), z = Math.sign(c) * Math.abs(c) ** 0.8 * wide(u); return [X0 + (X1 - X0) * u, sheet(u, z) + Math.sin(a) * 0.0032 * (u >= 1 ? 0 : 1), z]; }, 60, 36, true);
  const iron = new T.Shape(); iron.moveTo(0.1, -0.017); iron.lineTo(0.17, -0.014); iron.bezierCurveTo(0.2, -0.014, 0.2, -0.042, 0.235, -0.04); iron.bezierCurveTo(0.26, -0.036, 0.26, -0.012, 0.295, 0); iron.bezierCurveTo(0.26, 0.012, 0.26, 0.036, 0.235, 0.04); iron.bezierCurveTo(0.2, 0.042, 0.2, 0.014, 0.17, 0.014); iron.lineTo(0.1, 0.017);
  const ironG = slab(iron, 0.006, 0.0018).rotateX(-PI / 2), a3 = [0, 1, 2].map((i) => (i / 3) * PI * 2 + 0.3);
  const q = (a, pitch = 0.17) => new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), a).multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(1, 0, 0), pitch));
  rotor.add(inst(blade, lacquer('#1b5d59', { clearcoat: 0.35 }), a3.map((a) => ({ p: [0, -0.362, 0], q: q(a) }))), inst(ironG, brass, a3.map((a) => ({ p: [0, -0.3705, 0], q: q(a) }))));
  const scr = []; a3.forEach((a) => [[0.235, 0.026], [0.235, -0.026], [0.272, 0]].forEach(([x, z]) => scr.push({ p: new T.Vector3(x, -0.0015, z).applyQuaternion(q(a)).add(new T.Vector3(0, -0.37, 0)).toArray(), q: q(a) })));
  rotor.add(inst(new T.SphereGeometry(0.0055, 14, 10).scale(1, 0.6, 1), kit.steel, scr));
  // Pinstripe near each tip, following the camber.
  const pin = []; for (let i = 0; i <= 16; i++) { const z = -0.058 + i * 0.00725; pin.push([0.6 - 5 * z * z, sheet(0, z), z]); }
  const pinG = kit.tube(pin, 0.0014, brass, false, 30).geometry; rotor.add(inst(pinG, brass, a3.flatMap((a) => [{ p: [0, -0.3655, 0], q: q(a) }, { p: [0, -0.3585, 0], q: q(a) }])));
  g.add(rotor);
  g.userData.tick = (time) => { rotor.rotation.y = -time * 1.5; };
  return g;
}

function buildDoor(kit) {
  const { T, C, brass, box, canvas, texture } = kit, { inst, slab, shapeOf, arch, vbox, lacquer, flower, leaf, dot, merge } = buildFurnitureTools(kit);
  const g = kit.group(), PI = Math.PI, W = 0.65, H = 2.3, hw = 0.475, spring = 1.52, apex = 2.02;
  // Relief drawn as a height map: white high, black low. Canvas maps to 1.3 x 2.3 m, drawn at 1 unit = 1 mm.
  const K = 1536 / 2300;
  const relief = canvas(Math.round(1300 * K), 1536, (c) => {
    c.scale(K, K); c.fillStyle = '#777'; c.fillRect(0, 0, 1300, 2300);
    const X = (x) => 650 + x, Y = (y) => 2300 - y, hi = '#fff', lo = '#222';
    // Running vine up each jamb, across the lintel.
    const vine = (len, step) => { for (let i = 0; i < len / step; i++) { const y = -(i + 0.5) * step, s = i % 2 ? 1 : -1;
      c.strokeStyle = hi; c.lineWidth = 7; c.beginPath(); c.moveTo(-s * 14, y + step / 2); c.quadraticCurveTo(s * 34, y, -s * -14, y - step / 2); c.stroke();
      flower(c, -s * 14, y, 24, 7, hi); dot(c, -s * 14, y, 7, lo); leaf(c, s * 10, y + 8, 38, 9, s * 1.0, '#ddd', s * 4); leaf(c, s * 10, y + 20, 34, 8, -s * 2.4, '#ddd'); } };
    for (const s of [-1, 1]) {
      c.save(); c.translate(X(s * 562), Y(170)); c.scale(s, 1); vine(1960, 70); c.restore();
      c.strokeStyle = lo; c.lineWidth = 9; for (const o of [512, 612]) { c.beginPath(); c.moveTo(X(s * o), Y(150)); c.lineTo(X(s * o), Y(2140)); c.stroke(); }
      // Spandrel: a big lotus with curling leaves.
      const fx = X(s * 335), fy = Y(1995);
      flower(c, fx, fy, 88, 12, '#ddd', { line: '#333' }); flower(c, fx, fy, 56, 12, hi, { turn: 0.26, line: '#333' }); dot(c, fx, fy, 15, '#444'); dot(c, fx, fy, 9, hi);
      for (const [a, l] of [[0.35, 150], [0.75, 165], [1.95, 170], [2.35, 210]]) leaf(c, fx + Math.sin(s * a) * 88, fy - Math.cos(a) * 88, l * 0.6, 18, s * a, hi, s * 10);
      flower(c, X(s * 120), Y(2090), 34, 8, hi, { line: '#333' }); dot(c, X(s * 120), Y(2090), 9, lo);
      flower(c, X(s * 455), Y(1790), 30, 8, hi, { line: '#333' });
    }
    c.save(); c.translate(X(-612), Y(2215)); c.rotate(PI / 2); vine(1224, 72); c.restore();
    c.strokeStyle = lo; c.lineWidth = 9; c.beginPath(); c.moveTo(X(-612), Y(2160)); c.lineTo(X(612), Y(2160)); c.stroke();
    flower(c, X(0), Y(2095), 46, 10, hi, { line: '#333' }); dot(c, X(0), Y(2095), 12, lo);
  });
  const uvFix = (t) => { t.wrapS = t.wrapT = T.ClampToEdgeWrapping; return t; };
  const bump = uvFix(texture(relief)); bump.colorSpace = T.NoColorSpace;
  // Same drawing toned to dark grooves and rubbed high points.
  const tone = uvFix(texture(canvas(relief.width, relief.height, (c, w, h) => {
    c.fillStyle = '#6f452b'; c.fillRect(0, 0, w, h); c.globalAlpha = 0.45; for (let i = 0; i < 300; i++) { const x = kit.rnd(w); c.fillStyle = kit.rnd() < 0.5 ? 'rgba(40,18,8,.3)' : 'rgba(170,110,70,.18)'; c.fillRect(x, 0, kit.rnd(1, 4), h); } c.globalAlpha = 1;
    c.globalCompositeOperation = 'overlay'; c.globalAlpha = 0.5; c.drawImage(relief, 0, 0);
  })));
  const map = (geo) => { const p = geo.attributes.position, uv = geo.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) + W) / (2 * W), p.getY(i) / H); return geo; };
  const carved = new T.MeshStandardMaterial({ map: tone, bumpMap: bump, bumpScale: 9, roughness: 0.5 });
  const wal = kit.wood('#5d3823', 0.48);
  const outer = shapeOf([[-W + 0.012, 0], ...arch(hw, 0, spring, apex, 5).reverse(), [W - 0.012, 0], [W - 0.012, H - 0.03], [-W + 0.012, H - 0.03]]);
  g.add(kit.mesh(map(slab(outer, 0.076, 0.006, 3)), carved));
  // Two stepped arch mouldings inside the opening.
  const band = (a, b, d, m, bev = 0.004) => { const o = shapeOf([...arch(hw + a, 0, spring, apex + a * 1.1, 5), ...arch(hw - b, 0, spring, apex - b * 1.1, 5).reverse()]); return kit.mesh(slab(o, d, bev, 3), m); };
  g.add(band(0.012, 0.012, 0.09, wal, 0.006), band(-0.012, 0.022, 0.062, kit.wood('#7a4d30', 0.45)));
  // Beads along the arch.
  const aps = arch(hw + 0.004, 0.17, spring, apex + 0.005, 5);
  const beads = []; { let acc = 0; for (let i = 1; i < aps.length; i++) { const [x0, y0] = aps[i - 1], [x1, y1] = aps[i], L = Math.hypot(x1 - x0, y1 - y0); while (acc < L) { const t = acc / L; beads.push({ p: [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, 0.0895], s: [1, 1, 0.8] }); acc += 0.026; } acc -= L; } }
  g.add(inst(new T.SphereGeometry(0.0062, 10, 6), brass, beads));
  // Cornice and plinth blocks
  g.add(box(1.28, 0.022, 0.09, wal, 0, 2.264, 0.045, 0.006), box(1.3, 0.028, 0.1, wal, 0, 2.286, 0.05, 0.009));
  g.add(inst(new T.SphereGeometry(0.0125, 16, 12), wal, Array.from({ length: 36 }, (_, i) => ({ p: [-0.6 + (i * 1.2) / 35, 2.247, 0.078], s: [1, 0.9, 1] }))));
  for (const s of [-1, 1]) g.add(box(0.172, 0.13, 0.088, wal, s * 0.564, 0.065, 0.044, 0.008), box(0.176, 0.018, 0.1, wal, s * 0.562, 0.139, 0.05, 0.007));
  const lotus = new T.LatheGeometry([[0, 0.012], [0.006, 0.011], [0.009, 0.007], [0.012, 0.005], [0.014, 0]].reverse().map((p) => new T.Vector2(...p)), 20).rotateX(PI / 2);
  const petal = new T.SphereGeometry(1, 14, 10).scale(0.009, 0.02, 0.006).translate(0, 0.027, 0);
  const ros = [[-0.564, 0.065], [0.564, 0.065], [-0.335, 1.995], [0.335, 1.995]].flatMap(([x, y], k) => Array.from({ length: 10 }, (_, i) => ({ p: [x, y, k < 2 ? 0.0875 : 0.0745], r: [0, 0, (i / 10) * PI * 2], s: k < 2 ? 1 : 0.62, x, y })));
  g.add(inst(petal, brass, ros), inst(lotus, brass, ros.filter((_, i) => i % 10 === 0).map(({ p, s }) => ({ p, s }))));
  g.add(box(0.95, 0.02, 0.088, wal, 0, 0.01, 0.044, 0.005));

  // Leaves: teal lacquered, aged at the edges.
  const paint = texture(canvas(512, 1024, (c, w, h) => {
    c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 260; i++) { const x = kit.rnd(w); c.fillStyle = `rgba(0,25,25,${kit.rnd(0.02, 0.12)})`; c.fillRect(x, 0, kit.rnd(1, 4), h); }
    for (let i = 0; i < 90; i++) { c.fillStyle = `rgba(255,240,200,${kit.rnd(0.1, 0.3)})`; c.fillRect(kit.rnd(w), kit.rnd(h), 1.5, kit.rnd(6, 34)); }
  }));
  const teal = lacquer('#1d6a65', { map: paint, roughness: 0.55, clearcoat: 0.12, clearcoatRoughness: 0.4 }), deep = lacquer('#154b48', { map: paint, roughness: 0.55, clearcoat: 0.12, clearcoatRoughness: 0.4 });
  g.add(box(0.97, 2.03, 0.02, kit.mat('#0e3331', 0.7), 0, 1.03, 0.011, 0));
  const lw = 0.468, rows = [[0.12, 0.5], [0.56, 1.0], [1.06, 1.5]], studs = [];
  const leafShape = () => { const s = shapeOf([[0, 0], [lw, 0], [lw, 1.98], [0, 1.98]]); return s; };
  const rect = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
  const frame = leafShape(), m = 0.065; rows.forEach(([a, b]) => frame.holes.push(shapeOf(rect(m, a, lw - 2 * m, b - a), T.Path)));
  frame.holes.push(shapeOf(rect(m, 1.56, lw - 2 * m, 0.38), T.Path));
  const fg = slab(frame, 0.022, 0.004, 3); { const uv = fg.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 2, uv.getY(i) / 2); }
  g.add(inst(fg, teal, [-1, 1].map((s) => ({ p: [s * 0.002 + (s < 0 ? -lw : 0), 0.021, 0.022] }))));
  // Raised, fielded panels: a low pyramid with flat top.
  const panel = (w, h) => new T.ExtrudeGeometry(shapeOf(rect(-w / 2 + 0.03, -h / 2 + 0.03, w - 0.06, h - 0.06)), { depth: 0.001, bevelEnabled: true, bevelSize: 0.028, bevelThickness: 0.013, bevelSegments: 1 });
  const upUV = (geo) => { const P = geo.attributes.position, uv = geo.attributes.uv; for (let i = 0; i < P.count; i++) uv.setXY(i, P.getX(i) * 2 + 0.5, P.getY(i) / 2 + 0.5); return geo; };
  const pwid = lw - 2 * m, all = [...rows, [1.56, 1.94]], cxs = [-1, 1].map((s) => s * (0.002 + lw / 2));
  const lowP = all.filter((r) => Math.abs(r[1] - r[0] - 0.38) < 0.01), midP = all.filter((r) => Math.abs(r[1] - r[0] - 0.44) < 0.01);
  for (const [set, h] of [[lowP, 0.38], [midP, 0.44]]) g.add(inst(upUV(panel(pwid, h)), deep, set.flatMap(([a, b]) => cxs.map((x) => ({ p: [x, 0.021 + (a + b) / 2, 0.028] })))));
  // Brass: studs on every rail, strap bands, centre bead, rosettes in panels.
  const railY = [0.06, 0.53, 1.03, 1.53];
  for (const x of cxs) { for (const y of railY) for (let i = 0; i < 6; i++) studs.push({ p: [x - 0.19 + i * 0.076, 0.021 + y, 0.0445] }); for (const [a, b] of all) for (const s of [-1, 1]) for (let i = 1; i < 4; i++) studs.push({ p: [x + s * 0.2015, 0.021 + a + ((b - a) * i) / 4, 0.0445], s: 0.62 }); }
  g.add(inst(new T.LatheGeometry([[0.0165, 0], [0.0165, 0.002], [0.012, 0.004], [0.0115, 0.008], [0.007, 0.014], [0.002, 0.017], [0, 0.0172]].map((p) => new T.Vector2(...p)), 24).rotateX(PI / 2), brass, studs));
  const pr = all.slice(0, 3).flatMap(([a, b]) => cxs.map((x) => [x, 0.021 + (a + b) / 2])); 
  g.add(inst(petal, brass, pr.flatMap(([x, y]) => Array.from({ length: 8 }, (_, i) => ({ p: [x, y, 0.0425], r: [0, 0, (i / 8) * PI * 2], s: [0.95, 0.95, 0.5] })))), inst(lotus, brass, pr.map(([x, y]) => ({ p: [x, y, 0.0425], s: 0.9 }))));
  const ast = vbox(0.022, 1.96, 0.012, deep, 0, 1.005, 0.05, 0.005); g.add(ast);
  // Ring handles hung from lotus bosses.
  const bossP = [[0.034, 0], [0.034, 0.003], [0.026, 0.006], [0.024, 0.011], [0.013, 0.018], [0.01, 0.024], [0, 0.026]].map((p) => new T.Vector2(...p)), hx = 0.0365;
  g.add(inst(new T.LatheGeometry(bossP, 32).rotateX(PI / 2), brass, [-1, 1].map((s) => ({ p: [s * hx * 1.25, 1.051, 0.0445] }))));
  g.add(inst(new T.TorusGeometry(0.036, 0.0048, 14, 56), brass, [-1, 1].map((s) => ({ p: [s * hx * 1.25, 1.018, 0.066], r: [0.12, 0, 0] }))));
  g.add(inst(new T.SphereGeometry(0.0078, 16, 12), brass, [-1, 1].map((s) => ({ p: [s * hx * 1.25, 0.982, 0.063] }))));
  return g;
}

function buildRug(kit) {
  const { T, C, canvas, texture, rnd } = kit, { inst, flower, dot, leaf, buti } = buildFurnitureTools(kit);
  const g = kit.group(), PI = Math.PI, L = 2.64, D = 2.0, ox = '#701f20', pink = '#d98d78', mari = '#e3a02c', cream = '#f0e2c6', teal = '#1f5652';
  const art = canvas(1536, Math.round((1536 * D) / L), (c, w, h) => {
    c.fillStyle = ox; c.fillRect(0, 0, w, h);
    // Rows of motif along all four sides of an inset rectangle, turned outward.
    const round = (inset, pad, n, m, f) => {
      const side = (len, count, place) => { const step = (len - 2 * (inset + pad)) / count; for (let i = 0; i < count; i++) for (const s of [0, 1]) { c.save(); place(inset + pad + (i + 0.5) * step, s); f(c, i, step); c.restore(); } };
      side(w, n, (t, s) => { c.translate(t, s ? h - inset : inset); c.rotate(s ? PI : 0); });
      side(h, m, (t, s) => { c.translate(s ? w - inset : inset, t); c.rotate(s ? PI / 2 : -PI / 2); });
    };
    const rect = (i, col, lw) => { c.strokeStyle = col; c.lineWidth = lw; c.strokeRect(i, i, w - 2 * i, h - 2 * i); }, fill = (i, col) => { c.fillStyle = col; c.fillRect(i, i, w - 2 * i, h - 2 * i); };
    // Outer guard: scallops
    rect(14, mari, 4);
    round(48, 0, 44, 33, (k) => { k.fillStyle = pink; k.beginPath(); k.arc(0, 0, 15, PI, 0); k.fill(); dot(k, 0, -5, 5, ox); });
    rect(50, cream, 4);
    // Main border: cream with alternating lotus and paired leaves on a wave.
    fill(58, cream); rect(64, teal, 3);
    round(118, 44, 15, 10, (k, i, st) => {
      k.strokeStyle = teal; k.lineWidth = 5; k.beginPath(); k.moveTo(-st / 2, 0); k.bezierCurveTo(-st / 4, i % 2 ? 26 : -26, st / 4, i % 2 ? 26 : -26, st / 2, 0); k.stroke();
      const s = i % 2 ? 1 : -1; for (const d of [-1, 1]) { leaf(k, d * 6, s * 18, 36, 8, d * 1.15 + (s > 0 ? 0 : 0), teal, 0); leaf(k, d * 30, s * 12, 26, 6, s > 0 ? d * 2.5 : d * 0.6, mari); }
      flower(k, 0, s * 2, 34, 10, ox); flower(k, 0, s * 2, 21, 10, pink, { turn: 0.3 }); dot(k, 0, s * 2, 7, mari);
    });
    for (const x of [118, w - 118]) for (const y of [118, h - 118]) { flower(c, x, y, 42, 12, teal); flower(c, x, y, 27, 8, mari); dot(c, x, y, 8, ox); }
    rect(172, teal, 3);
    // Inner guard
    fill(178, ox); round(196, -11, 54, 38, (k) => { k.fillStyle = mari; k.beginPath(); k.moveTo(0, -8); k.lineTo(8, 0); k.lineTo(0, 8); k.lineTo(-8, 0); k.fill(); });
    fill(212, '#d4866f'); rect(214, cream, 5);
    // Field: half-drop butis inside an ogee lattice.
    c.save(); c.beginPath(); c.rect(218, 218, w - 436, h - 436); c.clip();
    const nx = 10, ny = 6, sx = (w - 436) / nx, sy = (h - 436) / ny;
    for (let j = 0; j <= ny * 2; j++) for (let i = -1; i <= nx; i++) {
      const x = 218 + (i + (j % 2 ? 1 : 0.5)) * sx, y = 218 + (j * sy) / 2;
      c.strokeStyle = 'rgba(243,226,198,.75)'; c.lineWidth = 2.5; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(x, y - sy / 2); c.bezierCurveTo(x + s * sx * 0.12, y - sy * 0.22, x + s * sx * 0.5, y - sy * 0.25, x + (s * sx) / 2, y); c.stroke(); }
      dot(c, x + sx / 2, y, 5, cream);
      buti(c, x, y + 2, 33, j % 2 ? { bloom: ox, core: mari, stem: '#54201f' } : { bloom: cream, core: ox, stem: ox });
    }
    c.restore();
    // Central medallion: cusped, layered lotus.
    const cx = w / 2, cy = h / 2, lob = (r, n, col, d = 0.09) => { c.fillStyle = col; c.beginPath(); for (let i = 0; i <= 360; i++) { const a = (i / 360) * PI * 2, q = r * (1 - d + d * Math.abs(Math.cos((a * n) / 2)) ** 0.6 * 2 - d); c.lineTo(cx + Math.sin(a) * q * 1.22, cy - Math.cos(a) * q); } c.fill(); };
    const ell = (f) => { c.save(); c.translate(cx, cy); c.scale(1.22, 1); f(); c.restore(); };
    lob(262, 16, cream); lob(250, 16, ox);
    ell(() => { for (let i = 0; i < 16; i++) { c.save(); c.rotate((i / 16) * PI * 2); flower(c, 0, -196, 21, 7, mari); dot(c, 0, -196, 5, ox); leaf(c, 0, -166, 26, 6, 0, pink); c.restore(); c.save(); c.rotate(((i + 0.5) / 16) * PI * 2); dot(c, 0, -206, 5, cream); c.restore(); } });
    lob(160, 16, mari, 0.05); lob(151, 16, cream, 0.05);
    ell(() => { flower(c, 0, 0, 138, 16, pink, { line: ox }); flower(c, 0, 0, 104, 16, ox, { turn: PI / 16 }); flower(c, 0, 0, 78, 12, mari, { line: ox }); flower(c, 0, 0, 48, 12, cream, { turn: PI / 12 }); dot(c, 0, 0, 17, ox); dot(c, 0, 0, 8, mari); });
    // Hand-printed unevenness and weave.
    for (let i = 0; i < 240; i++) { const x = rnd(w), y = rnd(h), r = rnd(30, 130), q = c.createRadialGradient(x, y, 0, x, y, r); const v = rnd() < 0.5 ? '255,240,215' : '50,15,10'; q.addColorStop(0, `rgba(${v},.045)`); q.addColorStop(1, `rgba(${v},0)`); c.fillStyle = q; c.fillRect(x - r, y - r, 2 * r, 2 * r); }
    for (let y = 0; y < h; y += 3) { c.fillStyle = `rgba(30,8,4,${rnd(0.04, 0.11)})`; c.fillRect(0, y, w, 1); }
    for (let i = 0; i < 30000; i++) { c.fillStyle = rnd() < 0.5 ? 'rgba(255,240,215,.16)' : 'rgba(40,10,5,.14)'; c.fillRect(rnd(w), rnd(h), rnd(2, 5), 1); }
  });
  const rib = texture(canvas(64, 64, (c) => { for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { const q = c.createLinearGradient(0, y * 8, 0, y * 8 + 8); q.addColorStop(0, '#222'); q.addColorStop(0.5, (x + y) % 2 ? '#fff' : '#bbb'); q.addColorStop(1, '#222'); c.fillStyle = q; c.fillRect(x * 8, y * 8, 8, 8); } }), 82, 62); rib.colorSpace = T.NoColorSpace;
  g.add(kit.box(L, 0.0115, D, kit.mat('#5e1f1e', 0.95), 0, 0.00575, 0, 0.004));
  const top = kit.mesh(new T.PlaneGeometry(L - 0.004, D - 0.004).rotateX(-PI / 2), new T.MeshStandardMaterial({ map: texture(art), roughness: 0.95, bumpMap: rib, bumpScale: 1.2 }), 0, 0.0126, 0); top.castShadow = false; g.add(top);
  // Fringe: knotted cotton tassels
  const strands = [], knots = [], n = 100;
  for (const s of [-1, 1]) for (let i = 0; i < n; i++) {
    const z = -D / 2 + 0.012 + (i * (D - 0.024)) / (n - 1); knots.push({ p: [s * (L / 2 + 0.008), 0.0055, z], s: [1.2, 0.85, 1.15] });
    for (let k = -1; k <= 1; k++) strands.push({ p: [s * (L / 2 + 0.008), 0.004, z + k * 0.0028], r: [0, (s > 0 ? 0 : PI) + k * 0.05 + rnd(-0.07, 0.07), 0], s: [rnd(0.9, 1), 1, 1] });
  }
  const cot = kit.mat('#eadbbd', 0.95), sg = new T.CylinderGeometry(0.0015, 0.0011, 0.071, 6, 3).rotateZ(PI / 2).translate(0.0355, 0, 0), P = sg.attributes.position;
  for (let i = 0; i < P.count; i++) { P.setZ(i, P.getZ(i) + 0.002 * Math.sin(P.getX(i) * 60)); P.setY(i, P.getY(i) - P.getX(i) * 0.03); }
  g.add(inst(sg, cot, strands), inst(new T.SphereGeometry(0.0055, 10, 8), cot, knots));
  return g;
}

function buildPlant(kit, height = 1.3) {
  const { T, brass, mat, rnd, canvas, texture } = kit, { V, inst, merge, surf } = buildFurnitureTools(kit);
  const g = kit.group(), PI = Math.PI, k = height / 1.3, potH = 0.27;
  // Hand-beaten brass pot
  const beat = texture(canvas(512, 256, (c, w, h) => { c.fillStyle = '#888'; c.fillRect(0, 0, w, h); for (let r = 0; r < 13; r++) for (let i = 0; i < 26; i++) { const x = ((i + (r % 2) / 2) * w) / 26, y = (r * h) / 12; for (const o of [0, w]) { const q = c.createRadialGradient(x + o, y, 0, x + o, y, 12); q.addColorStop(0, '#333'); q.addColorStop(1, 'rgba(136,136,136,0)'); c.fillStyle = q; c.fillRect(x + o - 12, y - 12, 24, 24); } } }), 2, 1); beat.colorSpace = T.NoColorSpace;
  const pot = kit.group(); pot.scale.setScalar(k); g.add(pot);
  pot.add(kit.lathe([[0, 0], [0.095, 0], [0.1, 0.004], [0.098, 0.012], [0.09, 0.018]], brass, 0, 0, 0), kit.lathe([[0.09, 0.016], [0.13, 0.045], [0.158, 0.095], [0.168, 0.145], [0.162, 0.195], [0.147, 0.228]], new T.MeshStandardMaterial({ color: '#c79a4b', metalness: 1, roughness: 0.3, bumpMap: beat, bumpScale: 2.5 }), 0, 0, 0, 64));
  pot.add(kit.lathe([[0.147, 0.226], [0.15, 0.232], [0.147, 0.238], [0.15, 0.246], [0.168, 0.262], [0.17, 0.267], [0.166, potH], [0.158, 0.264], [0.142, 0.244], [0.138, 0.225]], brass, 0, 0, 0, 64));
  const soil = kit.cyl(0.139, 0.139, 0.01, mat('#2d2018', 1), 0, 0.232, 0, 40); pot.add(soil);
  pot.add(inst(new T.DodecahedronGeometry(0.009, 0), mat('#4a372a', 1), Array.from({ length: 60 }, () => { const a = rnd(PI * 2), r = Math.sqrt(rnd()) * 0.128; return { p: [Math.cos(a) * r, 0.239, Math.sin(a) * r], r: [rnd(6), rnd(6), 0], s: rnd(0.5, 1.2) }; })));
  // Areca fronds: arching canes, each carrying two ranks of folded leaflets.
  const canes = [], leaves = [], base = potH * k - 0.035 * k, room = height - base - 0.08 * k, nF = 17, q = new T.Matrix4();
  const greens = ['#5c9a45', '#4a8a3f', '#6fa94c', '#3c7a3c', '#85b655'];
  for (let f = 0; f < nF; f++) {
    const t = f / (nF - 1), az = f * 2.39996 + 0.4, spread = (0.07 + 0.36 * t) * k, top = room * (0.985 - 0.42 * t ** 1.4), r0 = (0.02 + 0.055 * t) * k, dx = Math.cos(az), dz = Math.sin(az);
    const P = (r, y) => V(dx * r, base + y, dz * r), droop = (0.05 + 0.17 * t) * k;
    const c = new T.CatmullRomCurve3([P(r0, 0), P(r0 + spread * 0.12, top * 0.4), P(r0 + spread * 0.36, top * 0.78), P(r0 + spread * 0.68, top * 0.965), P(r0 + spread * 1.08, top - droop * 0.5)]);
    canes.push(surf((u, v) => { const p = c.getPoint(u), a = -v * PI * 2, r = (0.0062 * (1 - u) + 0.0012) * k; return [p.x + Math.cos(a) * r, p.y + Math.sin(a) * r * 0.35, p.z + Math.sin(a) * r]; }, 28, 7, true));
    const n = 19, tint = greens[f % 5];
    for (let i = 0; i < n; i++) for (const s of [-1, 1]) {
      const u = 0.42 + 0.575 * (i / (n - 1)), p = c.getPoint(u), tan = c.getTangent(u), side = V(-dz, 0, dx).multiplyScalar(s), run = tan.x * dx + tan.z * dz, nrm = V(-dx * tan.y, run, -dz * tan.y).normalize();
      const e = i / (n - 1), out = side.clone().multiplyScalar(1.02 - e * 0.62).addScaledVector(tan, 0.55 + e * 0.7).addScaledVector(nrm, 0.28).normalize();
      const zAx = nrm.clone().addScaledVector(out, -nrm.dot(out)).normalize(), xAx = V().crossVectors(out, zAx);
      q.makeBasis(xAx, out, zAx);
      leaves.push({ p: p.toArray(), q: new T.Quaternion().setFromRotationMatrix(q), s: [rnd(0.95, 1.15) * k, (0.55 + 0.45 * Math.sin(PI * (0.12 + e * 0.8))) * rnd(0.92, 1.08) * k, k], c: rnd() < 0.25 ? greens[Math.floor(rnd(5))] : tint });
    }
  }
  // Leaflet along +y, normal +z: V-folded, tip falling. Vertex colour: pale rib and base, dark margin.
  const lf = surf((u, v) => { const s = v * 2 - 1, w = 0.0115 * Math.sin(PI * Math.min(1, 0.06 + u * 0.94) ** 0.6) ** 0.8 * (1 - 0.15 * u); return [s * w, u * 0.215 * (1 - 0.12 * u * u), Math.abs(s) * w * 0.55 - 0.075 * u ** 2.1]; }, 10, 4), col = [], uv = lf.attributes.uv, A = new T.Color('#d9ee9c'), B = new T.Color('#5f8f62'), m = new T.Color();
  for (let i = 0; i < uv.count; i++) { m.lerpColors(A, B, Math.min(1, Math.abs(uv.getY(i) * 2 - 1) * 0.9 + uv.getX(i) * 0.25)); col.push(m.r, m.g, m.b); }
  lf.setAttribute('color', new T.Float32BufferAttribute(col, 3));
  g.add(kit.mesh(merge(canes), mat('#a7a84a', 0.5)), inst(lf, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.42, side: T.DoubleSide }), leaves));
  return g;
}

function buildSideTable(kit) {
  const { T, C, brass, canvas, texture } = kit, { inst, flower, dot, woodV } = buildFurnitureTools(kit);
  const g = kit.group(), PI = Math.PI, wal = woodV(C.walnut, 0.42);
  g.add(kit.lathe([[0, 0.528], [0.205, 0.528], [0.214, 0.525], [0.222, 0.529], [0.225, 0.537], [0.222, 0.545], [0.215, 0.5488], [0, 0.5488]], brass, 0, 0, 0, 96));
  // Engraved tray face
  const eng = canvas(1024, 1024, (c, w) => {
    const m = w / 2; c.fillStyle = '#fff'; c.fillRect(0, 0, w, w); c.save(); c.translate(m, m); const ink = '#94703f';
    const ring = (r, l) => { c.strokeStyle = ink; c.lineWidth = l; c.beginPath(); c.arc(0, 0, r, 0, PI * 2); c.stroke(); };
    [[496, 5], [484, 2], [404, 3], [396, 1.5], [262, 3], [254, 1.5], [120, 2.5]].forEach((a) => ring(...a));
    for (let i = 0; i < 36; i++) { c.save(); c.rotate((i / 36) * PI * 2); flower(c, 0, -444, 30, 8, ink, { wide: 0.6 }); dot(c, 0, -444, 5, '#fff'); c.rotate(PI / 36); dot(c, 0, -444, 4, ink); c.restore(); }
    c.strokeStyle = ink; c.lineWidth = 2.5; for (let i = 0; i < 24; i++) { c.save(); c.rotate((i / 24) * PI * 2); c.beginPath(); c.moveTo(0, -264); c.bezierCurveTo(44, -300, 44, -350, 0, -394); c.bezierCurveTo(-44, -350, -44, -300, 0, -264); c.stroke(); flower(c, 0, -326, 22, 6, ink, { wide: 0.6 }); c.restore(); }
    flower(c, 0, 0, 248, 16, 'rgba(0,0,0,0)', { line: ink, wide: 1 }); flower(c, 0, 0, 180, 16, 'rgba(122,90,52,.28)', { line: ink, turn: PI / 16 }); flower(c, 0, 0, 96, 12, '#fff', { wide: 0.7, line: ink }); dot(c, 0, 0, 16, ink); c.restore();
  });
  const face = kit.mesh(new T.CircleGeometry(0.213, 96).rotateX(-PI / 2), new T.MeshStandardMaterial({ color: '#e3b768', metalness: 1, roughness: 0.38, map: texture(eng) }), 0, 0.55, 0); face.castShadow = false; g.add(face);
  // Three crossing walnut legs, bound at the waist.
  const legs = [], feet = [], Y = new T.Vector3(0, 1, 0);
  for (let i = 0; i < 3; i++) { const a = (i / 3) * PI * 2 + 0.5, b = a + 2.35, A = new T.Vector3(Math.cos(a) * 0.185, 0.0095, Math.sin(a) * 0.185), B = new T.Vector3(Math.cos(b) * 0.16, 0.527, Math.sin(b) * 0.16), d = B.clone().sub(A); legs.push({ p: A.clone().add(B).multiplyScalar(0.5).toArray(), q: new T.Quaternion().setFromUnitVectors(Y, d.clone().normalize()), s: [1, d.length(), 1] }); feet.push({ p: A.toArray(), q: legs[i].q }); }
  g.add(inst(new T.CylinderGeometry(0.013, 0.0095, 1, 24), wal, legs), inst(new T.CylinderGeometry(0.0125, 0.0105, 0.045, 24).translate(0, 0.0235, 0), brass, feet));
  const waist = kit.mesh(new T.TorusGeometry(0.083, 0.005, 14, 72).rotateX(PI / 2), brass, 0, 0.27, 0); g.add(waist);
  g.add(kit.mesh(new T.TorusGeometry(0.17, 0.005, 12, 72).rotateX(PI / 2), brass, 0, 0.522, 0));
  return g;
}

function buildTileTexture(kit) {
  const { canvas, texture, rnd } = kit, { flower, dot, leaf } = buildFurnitureTools(kit);
  const PI = Math.PI, cream = '#eadcc0', teal = '#1f5a56', ox = '#742624', S = 512;
  const t = texture(canvas(1024, 1024, (c) => {
    for (let ty = 0; ty < 2; ty++) for (let tx = 0; tx < 2; tx++) {
      c.save(); c.translate(tx * S, ty * S); c.beginPath(); c.rect(0, 0, S, S); c.clip();
      c.fillStyle = cream; c.fillRect(0, 0, S, S);
      // Quarter roundels in the corners: four tiles complete a wheel.
      for (const [x, y] of [[0, 0], [S, 0], [0, S], [S, S]]) {
        dot(c, x, y, 212, teal); dot(c, x, y, 200, cream); dot(c, x, y, 190, ox);
        flower(c, x, y, 184, 16, cream, { inner: 0.45, wide: 0.86 }); flower(c, x, y, 166, 16, teal, { inner: 0.5, wide: 0.5 });
        dot(c, x, y, 92, cream); dot(c, x, y, 84, teal); flower(c, x, y, 76, 8, cream, { wide: 0.8 }); flower(c, x, y, 50, 8, ox, { wide: 0.55 }); dot(c, x, y, 13, cream);
      }
      // Centre star with leaves reaching to the edges.
      const m = S / 2; c.save(); c.translate(m, m);
      for (let i = 0; i < 4; i++) { c.save(); c.rotate((i * PI) / 2);
        leaf(c, 0, -96, 118, 30, 0, teal); leaf(c, 0, -112, 82, 13, 0, cream); dot(c, 0, -232, 15, ox); dot(c, 0, -256, 9, teal);
        for (const s of [-1, 1]) { leaf(c, s * 12, -104, 84, 15, s * 0.62, ox, -s * 8); }
        c.restore(); }
      const star = (r, r2, col, turn) => { c.fillStyle = col; c.beginPath(); for (let i = 0; i < 16; i++) { const a = turn + (i / 16) * PI * 2, q = i % 2 ? r2 : r; c.lineTo(Math.sin(a) * q, -Math.cos(a) * q); } c.fill(); };
      star(122, 90, teal, 0); star(110, 81, cream, 0); star(98, 72, ox, 0); dot(c, 0, 0, 64, cream);
      flower(c, 0, 0, 60, 8, teal, { wide: 0.85 }); flower(c, 0, 0, 36, 8, ox, { wide: 0.8, turn: PI / 8 }); dot(c, 0, 0, 10, cream);
      c.restore();
      // Each tile cast slightly differently; pigment blotches and foot wear.
      c.fillStyle = `rgba(${rnd() < 0.5 ? '255,235,200' : '70,45,30'},${rnd(0.02, 0.07)})`; c.fillRect(0, 0, S, S);
      for (let i = 0; i < 60; i++) { const x = rnd(S), y = rnd(S), r = rnd(20, 110), q = c.createRadialGradient(x, y, 0, x, y, r), v = rnd() < 0.55 ? '245,228,200' : '60,40,30'; q.addColorStop(0, `rgba(${v},.07)`); q.addColorStop(1, `rgba(${v},0)`); c.fillStyle = q; c.fillRect(x - r, y - r, r * 2, r * 2); }
      for (let i = 0; i < 1500; i++) { c.fillStyle = rnd() < 0.6 ? 'rgba(248,235,210,.22)' : 'rgba(50,30,20,.16)'; const r = rnd(0.5, 1.7); c.fillRect(rnd(S), rnd(S), r, r); }
      c.lineWidth = 0.8; for (let i = 0; i < 14; i++) { const x = rnd(S), y = rnd(S), a = rnd(6.3), l = rnd(15, 60); c.strokeStyle = 'rgba(250,238,215,.2)'; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); c.stroke(); }
      // Eased edge and grout
      c.strokeStyle = 'rgba(60,40,28,.16)'; c.lineWidth = 12; c.strokeRect(0, 0, S, S); c.strokeStyle = '#a8957a'; c.lineWidth = 5; c.strokeRect(0, 0, S, S);
      c.restore();
    }
  }), 1, 1);
  return t;
}
