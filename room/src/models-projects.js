// Project and story objects: truck, scanner, globe, suitcase, telephone, clock.

// Die-cast pickup on a walnut plinth. With toolsOnly it returns the sculpting tools, which the scanner and
// telephone share (kept in here so that this file only adds build functions to the global scope).
function buildTruck(kit, toolsOnly) {
  const { T, C, mat, mesh, box, cyl, group } = kit;

  // Closed shape from [x, y, cornerRadius] points.
  function poly(points, Kind = T.Shape) {
    const s = new Kind(), n = points.length;
    points.forEach(([x, y, r = 0], i) => {
      const [px, py] = points[(i + n - 1) % n], [nx, ny] = points[(i + 1) % n];
      const a = Math.hypot(px - x, py - y), b = Math.hypot(nx - x, ny - y), q = Math.min(r, a * 0.49, b * 0.49);
      const go = (X, Y) => (i ? s.lineTo(X, Y) : s.moveTo(X, Y));
      if (!q) return go(x, y);
      go(x + ((px - x) / a) * q, y + ((py - y) / a) * q);
      s.quadraticCurveTo(x, y, x + ((nx - x) / b) * q, y + ((ny - y) / b) * q);
    });
    s.closePath();
    return s;
  }
  // Extrusion centred on z = 0; the bevel stays inside the outline and the total depth.
  const ext = (shape, depth, bevel = 0, steps = 4, curveSegments = 10) =>
    new T.ExtrudeGeometry(shape, { depth: depth - bevel * 2, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelOffset: -bevel, bevelSegments: steps, curveSegments })
      .translate(0, 0, bevel - depth / 2);
  // Splits long edges, bends the result with deform(vector), then smooths normals below the crease angle.
  function refine(geo, maxEdge, deform, crease = 40) {
    let p = Array.from((geo.index ? geo.toNonIndexed() : geo).attributes.position.array);
    const m2 = maxEdge * maxEdge;
    for (let pass = 0, split = true; split && pass < 14; pass++) {
      split = false;
      const out = [];
      for (let i = 0; i < p.length; i += 9) {
        const v = [p.slice(i, i + 3), p.slice(i + 3, i + 6), p.slice(i + 6, i + 9)];
        const d = [0, 1, 2].map((k) => { const a = v[k], b = v[(k + 1) % 3]; return (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2; });
        const k = d[0] >= d[1] && d[0] >= d[2] ? 0 : d[1] >= d[2] ? 1 : 2;
        if (d[k] <= m2) { out.push(...v[0], ...v[1], ...v[2]); continue; }
        split = true;
        const a = v[k], b = v[(k + 1) % 3], c = v[(k + 2) % 3], m = [0, 1, 2].map((j) => (a[j] + b[j]) / 2);
        out.push(...a, ...m, ...c, ...m, ...b, ...c);
      }
      p = out;
    }
    const V = new T.Vector3(), A = new T.Vector3(), B = new T.Vector3(), N = [], at = new Map();
    if (deform) for (let i = 0; i < p.length; i += 3) { V.set(p[i], p[i + 1], p[i + 2]); deform(V); p[i] = V.x; p[i + 1] = V.y; p[i + 2] = V.z; }
    const key = (i) => `${Math.round(p[i] * 2e4)},${Math.round(p[i + 1] * 2e4)},${Math.round(p[i + 2] * 2e4)}`;
    for (let i = 0; i < p.length; i += 9) {
      V.fromArray(p, i); A.fromArray(p, i + 3).sub(V); B.fromArray(p, i + 6).sub(V); A.cross(B);
      const f = { n: A.clone(), u: A.clone().normalize() };
      N.push(f);
      for (let k = 0; k < 9; k += 3) { const h = key(i + k); if (!at.has(h)) at.set(h, []); at.get(h).push(f); }
    }
    const cos = Math.cos((crease * Math.PI) / 180), normals = new Float32Array(p.length);
    for (let i = 0; i < p.length; i += 3) {
      const f = N[Math.floor(i / 9)];
      V.set(0, 0, 0);
      for (const g of at.get(key(i))) if (g.u.dot(f.u) > cos) V.add(g.n);
      V.normalize().toArray(normals, i);
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
    g.setAttribute('normal', new T.BufferAttribute(normals, 3));
    return g;
  }
  // Joins geometries that share a material into one.
  function fuse(list) {
    const parts = list.map((g) => (g.index ? g.toNonIndexed() : g)), out = new T.BufferGeometry();
    for (const name of ['position', 'normal']) {
      out.setAttribute(name, new T.Float32BufferAttribute(parts.flatMap((g) => Array.from(g.attributes[name].array)), 3));
    }
    return out;
  }
  // Smooth skin over stations [x, y, radiusInPlane, radiusZ, tilt], squarish when power < 1. from/to pick an arc.
  function loft(stations, { power = 0.8, rows = 60, seg = 48, from = 0, to = Math.PI * 2 } = {}) {
    const pos = [], idx = [], n = stations.length - 1, w = seg + 1;
    for (let i = 0; i <= rows; i++) {
      const f = (i / rows) * n, k = Math.min(n - 1, Math.floor(f)), u = f - k, S = (q) => stations[Math.max(0, Math.min(n, q))];
      const [x, y, ra, rz, tilt] = [0, 1, 2, 3, 4].map((j) => spline(S(k - 1)[j], S(k)[j], S(k + 1)[j], S(k + 2)[j], u));
      for (let m = 0; m <= seg; m++) {
        const a = from + (m / seg) * (to - from), c = Math.cos(a), s = Math.sin(a), e = Math.sign(c) * Math.abs(c) ** power * Math.max(ra, 0), z = Math.sign(s) * Math.abs(s) ** power * Math.max(rz, 0);
        pos.push(x + Math.cos(tilt) * e, y + Math.sin(tilt) * e, z);
      }
    }
    for (let i = 0; i < rows; i++) for (let m = 0; m < seg; m++) { const a = i * w + m, b = a + w; idx.push(a, a + 1, b, b, a + 1, b + 1); }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    return refine(g, 1, null, 60);
  }
  function spline(a, b, c, d, u) { const p = (c - a) / 2, q = (d - b) / 2; return (2 * b - 2 * c + p + q) * u ** 3 + (3 * c - 3 * b - 2 * p - q) * u * u + p * u + b; }
  if (toolsOnly) return { poly, ext, refine, fuse, loft };

  // The truck is modelled at full size in metres, nose to +x, then scaled down.
  const paint = new T.MeshPhysicalMaterial({ color: '#1c4a33', roughness: 0.38, metalness: 0.35, clearcoat: 1, clearcoatRoughness: 0.06 });
  const glass = new T.MeshPhysicalMaterial({ color: '#0b1213', roughness: 0.08, metalness: 0.2, clearcoat: 1, clearcoatRoughness: 0.03 });
  const clad = mat('#191b1b', 0.62, 0.1), seam = mat('#07100c', 0.8);
  const bend = (v) => {
    const side = Math.min(1, Math.abs(v.z) / 0.98);
    let k = 1;
    if (v.x > 1.7) k -= 0.06 * ((v.x - 1.7) / 1) ** 2;
    if (v.x < -1.9) k -= 0.045 * ((-1.9 - v.x) / 0.8) ** 2;
    if (v.y > 0.92) k -= 0.05 * (Math.min(v.y - 0.92, 0.38) / 0.38) ** 2;
    if (v.y > 1.28) k -= 0.27 * (v.y - 1.28);
    if (v.y < 0.75) k -= 0.05 * ((0.75 - v.y) / 0.35) ** 2;
    if (v.x > 2.1) v.x -= 0.15 * side ** 4 * Math.min(1, (v.x - 2.1) / 0.5);
    if (v.x < -2.4) v.x += 0.07 * side ** 4;
    v.z *= k;
  };
  const soft = (geo, crease) => refine(geo, 0.17, bend, crease);
  const at = (geo, x, y, z) => geo.translate(x, y, z);
  const axleF = 1.72, axleR = -1.62, wheelY = 0.42, archR = 0.5;
  const arch = (cx) => Array.from({ length: 21 }, (_, i) => { const a = Math.PI - (i / 20) * Math.PI; return [cx + Math.cos(a) * archR, 0.44 + Math.sin(a) * archR]; });

  const side = poly([
    [-2.52, 0.55, 0.1], ...arch(axleR), ...arch(axleF), [2.45, 0.46, 0.08], [2.69, 0.64, 0.12], [2.74, 0.8, 0.12], [2.74, 1.13, 0.12], [2.58, 1.215, 0.16],
    [1.3, 1.3, 0.4], [-2.7, 1.28, 0.05], [-2.72, 0.75, 0.12],
  ]);
  const middle = poly([
    [-0.95, 0.5], [2.45, 0.5, 0.08], [2.7, 0.64, 0.12], [2.752, 0.8, 0.12], [2.752, 1.138, 0.12], [2.585, 1.228, 0.16], [1.3, 1.315, 0.4], [-0.95, 1.29],
  ]);
  const skin = (s) => soft(at(ext(side, 0.2, 0.05), 0, 0, 0.88 * s));
  const tailgate = soft(at(new T.BoxGeometry(0.12, 0.66, 1.62), -2.63, 0.94, 0));
  const body = [skin(1), skin(-1), soft(ext(middle, 1.64, 0.012, 2)), tailgate];

  // Cab: dark glass volume, painted side frames with window openings, roof.
  const cabin = [[1.42, 1.24], [0.52, 1.83, 0.12], [-0.72, 1.83, 0.14], [-1.0, 1.24]];
  const frame = poly([[1.5, 1.24], [0.5, 1.87, 0.14], [-0.74, 1.87, 0.12], [-1.08, 1.24]]);
  frame.holes.push(
    poly([[1.19, 1.33, 0.05], [0.47, 1.79, 0.09], [0.27, 1.79, 0.03], [0.27, 1.33, 0.03]], T.Path),
    poly([[0.19, 1.33, 0.03], [0.19, 1.79, 0.03], [-0.62, 1.79, 0.09], [-0.87, 1.33, 0.06]], T.Path));
  const roof = poly([[0.62, 1.79, 0.02], [0.48, 1.885, 0.14], [0.1, 1.9, 0.3], [-0.7, 1.875, 0.1], [-0.8, 1.79, 0.02]]);
  body.push(...[1, -1].map((s) => soft(at(ext(frame, 0.07, 0.015, 2), 0, 0, 0.855 * s))), soft(ext(roof, 1.72, 0.04)));

  // Dark lower cladding, bed liner and arch lips.
  const lip = (cx) => {
    const s = new T.Shape();
    s.absarc(cx, 0.44, archR + 0.075, 0, Math.PI, false); s.absarc(cx, 0.44, archR - 0.015, Math.PI, 0, true);
    return ext(s, 0.07, 0.015, 2, 24);
  };
  const dark = [];
  for (const s of [1, -1]) {
    dark.push(soft(at(lip(axleF), 0, 0, 0.975 * s)), soft(at(lip(axleR), 0, 0, 0.975 * s)));
    dark.push(soft(at(new T.BoxGeometry(axleF - axleR - 1.12, 0.13, 0.1), (axleF + axleR) / 2, 0.47, 0.95 * s)));
    dark.push(soft(at(new T.BoxGeometry(1.66, 0.025, 0.12), -1.85, 1.287, 0.865 * s)));
    dark.push(soft(at(new T.BoxGeometry(1.62, 0.44, 0.02), -1.78, 1.06, 0.772 * s)));
  }
  dark.push(soft(at(ext(poly([[2.3, 0.44, 0.05], [2.55, 0.46, 0.08], [2.77, 0.66, 0.06], [2.77, 0.74, 0.02], [2.4, 0.74]]), 1.8, 0.03), 0, 0, 0)));
  dark.push(soft(at(new T.BoxGeometry(0.2, 0.17, 1.8), -2.65, 0.6, 0)));
  dark.push(at(new T.BoxGeometry(4.4, 0.3, 1.2), 0, 0.56, 0), at(new T.BoxGeometry(1.72, 0.06, 1.6), -1.78, 0.86, 0));
  for (let i = 0; i < 9; i++) dark.push(at(new T.BoxGeometry(1.6, 0.02, 0.05), -1.76, 0.898, -0.6 + i * 0.15));
  dark.push(soft(at(new T.BoxGeometry(0.02, 0.42, 1.56), -0.96, 1.06, 0)));

  dark.push(soft(at(new T.BoxGeometry(0.02, 0.42, 1.5), -2.562, 1.06, 0)));

  // Door shut lines and handles.
  const lines = [], handles = [];
  for (const s of [1, -1]) {
    for (const [x, y, h] of [[1.16, 0.93, 0.7], [0.23, 0.89, 0.78], [-0.94, 0.98, 0.6]]) lines.push(soft(at(new T.BoxGeometry(0.016, h, 0.012), x, y, 0.979 * s)));
    lines.push(soft(at(new T.BoxGeometry(2.1, 0.014, 0.012), 0.11, 0.56, 0.979 * s)));
    for (const x of [0.42, -0.66]) handles.push(soft(at(new T.BoxGeometry(0.24, 0.04, 0.03), x, 1.12, 0.985 * s)));
  }
  lines.push(soft(at(new T.BoxGeometry(0.012, 0.012, 1.6), 2.44, 1.226, 0)));

  // Lamps.
  const pill = (w, h, d) => {
    const s = new T.Shape(), r = w / 2, b = h / 2 - r;
    s.absarc(0, b, r, 0, Math.PI, false); s.absarc(0, -b, r, Math.PI, Math.PI * 2, false);
    return ext(s, d, 0.012, 3, 20).rotateY(Math.PI / 2);
  };
  const lamp = mat('#fff6e2', 0.35, 0, { emissive: '#ffe9c4', emissiveIntensity: 0.85 });
  const tail = mat('#a3150f', 0.3, 0, { emissive: '#c01208', emissiveIntensity: 0.6 });
  const housings = [], lights = [soft(at(new T.BoxGeometry(0.06, 0.045, 1.72), 2.728, 1.03, 0))];
  for (const s of [1, -1]) {
    housings.push(refine(at(pill(0.235, 0.41, 0.06), 2.735, 0.955, 0.66 * s), 0.17, bend));
    lights.push(refine(at(pill(0.16, 0.335, 0.06), 2.747, 0.955, 0.66 * s), 0.17, bend));
  }
  // Mirrors.
  const mirrors = [1, -1].flatMap((s) => [
    at(new kit.THREE.CapsuleGeometry(0.075, 0.1, 6, 14).rotateX(Math.PI / 2), 1.14, 1.4, 1.0 * s),
    at(new T.BoxGeometry(0.06, 0.05, 0.2), 1.14, 1.34, 0.9 * s),
  ]);
  const truck = group(
    mesh(fuse(body), paint), mesh(soft(ext(poly(cabin), 1.68, 0.03)), glass), mesh(fuse(dark), clad), mesh(fuse(lines), seam),
    mesh(fuse(handles), kit.steel), mesh(fuse(housings), glass), mesh(fuse(lights), lamp), mesh(fuse(mirrors), clad),
    mesh(soft(at(new T.BoxGeometry(0.05, 0.05, 1.86), -2.69, 1.13, 0)), tail));

  // Wheels: rounded tyre, ten-window alloy, dark barrel, cap.
  const tyre = new T.LatheGeometry([[0.29, -0.12], [0.36, -0.135], [0.4, -0.125], [0.417, -0.095], [0.42, -0.04], [0.42, 0.04], [0.417, 0.095], [0.4, 0.125], [0.36, 0.135], [0.29, 0.12]].map((p) => new T.Vector2(...p)), 56).rotateX(Math.PI / 2);
  const rimShape = new T.Shape(); rimShape.absarc(0, 0, 0.3, 0, Math.PI * 2);
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 + (i % 2 ? 0.055 : -0.055), pt = (r, d) => [Math.cos(a + d) * r, Math.sin(a + d) * r, 0.018];
    rimShape.holes.push(poly([pt(0.105, -0.13), pt(0.255, -0.215), pt(0.255, 0.215), pt(0.105, 0.13)], T.Path));
  }
  const rim = ext(rimShape, 0.05, 0.01, 2, 40), alloy = mat('#a9aeac', 0.32, 1), rubber = mat('#141414', 0.85);
  const tread = [];
  for (let i = 0; i < 48; i++) for (const s of [1, -1]) tread.push(new T.BoxGeometry(0.03, 0.012, 0.075).rotateY(0.45 * s).translate(0, 0.42, 0.062 * s).rotateZ(((i + (s > 0 ? 0.5 : 0)) / 48) * Math.PI * 2));
  const tyreGeo = fuse([tyre, ...tread]);
  for (const x of [axleF, axleR]) for (const s of [1, -1]) {
    const w = group(mesh(tyreGeo, rubber), mesh(rim, alloy, 0, 0, 0.105), mesh(new T.CylinderGeometry(0.29, 0.29, 0.15, 40).rotateX(Math.PI / 2), seam),
      mesh(new T.CylinderGeometry(0.05, 0.062, 0.03, 24).rotateX(Math.PI / 2), clad, 0, 0, 0.135));
    w.position.set(x, wheelY, 0.84 * s);
    w.rotation.set(0, s > 0 ? 0 : Math.PI, 0.3 * x);
    truck.add(w);
  }
  const plinthH = 0.074;
  truck.scale.setScalar(0.066);
  truck.rotation.y = -0.32;
  truck.position.y = plinthH;
  const g = group(truck,
    box(0.52, 0.016, 0.24, kit.wood(C.walnutDark), 0, 0.008, 0, 0.004),
    box(0.506, 0.05, 0.226, kit.wood(), 0, 0.038, 0, 0.004),
    box(0.51, 0.003, 0.23, kit.brass, 0, 0.0635, 0, 0.001),
    box(0.506, 0.011, 0.226, kit.wood(), 0, plinthH - 0.0055, 0, 0.004),
    box(0.206, 0.034, 0.003, kit.brass, 0, 0.039, 0.114, 0.0012),
    kit.plate('Rivian BI dashboard', 0.198, 0.027, 0, 0.039, 0.1166));
  const screws = [-0.0985, 0.0985].map((x) => mesh(new T.SphereGeometry(0.0018, 12, 8), mat('#8a6328', 0.3, 1), x, 0.039, 0.1156));
  g.add(...screws);
  return g;
}

// Handheld scanner in its cradle, reading a medicine carton, with a patient wristband in front.
function buildScanner(kit) {
  const { T, mat, mesh, box, group } = kit, { poly, ext, refine, loft } = buildTruck(kit, true);
  const white = mat('#f1f3f0', 0.34), teal = mat('#1f7f7c', 0.5), grip = mat('#165f5e', 0.72), black = mat('#141818', 0.35, 0.1);
  const g = group();

  // Gun: side profile, nose to +x, narrowing down the handle.
  const gun = group();
  const up = Math.PI / 2, head = [
    [-0.0555, 0.02, 0.0005, 0.0005, up], [-0.0545, 0.02, 0.009, 0.0085, up], [-0.049, 0.0205, 0.0185, 0.0175, up], [-0.036, 0.0215, 0.0265, 0.0245, up],
    [-0.01, 0.0215, 0.0305, 0.0285, up], [0.025, 0.0185, 0.029, 0.0285, up], [0.058, 0.0145, 0.028, 0.03, up], [0.08, 0.012, 0.0275, 0.0325, up]];
  gun.add(mesh(loft(head, { power: 0.72, rows: 70 }), white));
  const stem = [[-0.002, 0.02, 0.031, 0.022, 0], [-0.004, 0.002, 0.028, 0.0205, 0], [-0.0065, -0.02, 0.0235, 0.0192, 0], [-0.0085, -0.05, 0.0225, 0.0188, 0], [-0.0105, -0.08, 0.0232, 0.019, 0], [-0.0115, -0.104, 0.0238, 0.0195, 0]];
  gun.add(mesh(loft(stem, { power: 0.78 }), white));
  // Rubber overmould on the handle, and a teal line along each side of the head.
  const over = [[-0.0062, -0.0205, 0.021, 0.0165, 0], [-0.0063, -0.021, 0.0247, 0.0203, 0], [-0.007, -0.027, 0.0252, 0.0206, 0], [-0.0085, -0.048, 0.024, 0.0202, 0], [-0.0105, -0.078, 0.0246, 0.0204, 0], [-0.0115, -0.103, 0.0252, 0.0209, 0]];
  gun.add(mesh(loft(over, { power: 0.78 }), grip));
  const wide = head.slice(2).map(([x, y, a, z, q]) => [x, y, a + 0.0007, z + 0.0007, q]);
  for (const s of [1, -1]) gun.add(mesh(loft(wide, { power: 0.72, seg: 10, from: s * up - 0.075, to: s * up + 0.075 }), teal));
  // Nose: dark bumper frame and red window.
  const nose = group(box(0.012, 0.055, 0.066, black, 0, 0, 0, 0.005), box(0.004, 0.036, 0.05, mat('#4a0b0d', 0.06, 0.1, { emissive: '#e01b16', emissiveIntensity: 0.35 }), 0.0055, 0, 0, 0.0018));
  nose.position.set(0.0815, 0.0125, 0); nose.rotation.z = 0.14;
  gun.add(nose);
  // Trigger, status lamp, screw caps, grip ribs.
  gun.add(mesh(refine(ext(poly([[0.021, -0.012, 0.004], [0.036, -0.012, 0.005], [0.029, -0.032, 0.012], [0.032, -0.047, 0.005], [0.018, -0.047, 0.003]]), 0.017, 0.004, 3), 0.01), teal));
  gun.add(box(0.026, 0.004, 0.012, mat('#7fe3c0', 0.3, 0, { emissive: '#35c793', emissiveIntensity: 0.7 }), -0.006, 0.0522, 0, 0.0018));
  const ribs = new T.InstancedMesh(new T.CapsuleGeometry(0.0011, 0.026, 4, 8).rotateZ(Math.PI / 2), mat('#0f4a49', 0.8), 16);
  const M = new T.Matrix4();
  for (let i = 0; i < 16; i++) ribs.setMatrixAt(i, M.makeTranslation(-0.0095 + (i % 8) * 0.0002, -0.032 - (i % 8) * 0.0055, (i < 8 ? 1 : -1) * 0.0203));
  gun.add(ribs);
  gun.position.set(-0.114, 0.19, 0); gun.rotation.z = -0.2;
  g.add(gun);

  // Cradle: weighted foot, neck and an open cup holding the handle.
  const slab = (a, d) => poly([[-a, -d, 0.04], [a, -d, 0.04], [a, d, 0.04], [-a, d, 0.04]]);
  const foot = group(mesh(ext(slab(0.072, 0.061), 0.022, 0.007, 6, 16).rotateX(-Math.PI / 2), white, 0, 0.014, 0), mesh(ext(slab(0.069, 0.058), 0.005, 0.001, 2, 16).rotateX(-Math.PI / 2), teal, 0, 0.0025, 0));
  foot.position.x = -0.14;
  const cup = new T.Shape();
  cup.ellipse(0, 0, 0.041, 0.034, 0, Math.PI * 2); const bore = new T.Path(); bore.ellipse(0, 0, 0.033, 0.026, 0, Math.PI * 2, true); cup.holes.push(bore);
  const cupMesh = mesh(ext(cup, 0.09, 0.003, 3, 32).rotateX(-Math.PI / 2), white);
  cupMesh.position.set(-0.1445, 0.066, 0); cupMesh.rotation.z = -0.2;
  const band = mesh(new T.CylinderGeometry(1, 1, 0.007, 48, 1, true), teal); band.scale.set(0.0416, 1, 0.0346);
  band.position.set(-0.1385, 0.0954, 0); band.rotation.z = -0.2;
  const led = mesh(new T.SphereGeometry(0.0026, 12, 8), mat('#8fe9c8', 0.3, 0, { emissive: '#35c793', emissiveIntensity: 0.9 }), -0.098, 0.0252, 0.035);
  g.add(foot, cupMesh, band, led);
  // Lead from the foot, running off behind.
  g.add(kit.tube([[-0.205, 0.011, 0], [-0.214, 0.009, -0.02], [-0.207, 0.004, -0.06], [-0.18, 0.004, -0.095], [-0.12, 0.004, -0.105]], 0.0034, black));

  // A genuine Code 39 barcode reading PRATEEK.
  const code = { '*': '100101101101', P: '101101101001', R: '110101011001', A: '110101001011', T: '101011011001', E: '110101100101', K: '110101010011' };
  const bits = [...'*PRATEEK*'].map((c) => code[c]).join('0');
  const drawCode = (c, x, y, w, h) => { const unit = Math.floor(w / bits.length); x += Math.round((w - unit * bits.length) / 2); c.fillStyle = '#0c0f0f'; [...bits].forEach((b, i) => b === '1' && c.fillRect(x + i * unit, y, unit, h)); };
  const front = kit.canvas(840, 1024, (c, W, H) => {
    c.fillStyle = '#fbfaf5'; c.fillRect(0, 0, W, H);
    c.fillStyle = '#1f7f7c'; c.fillRect(0, 0, W, 300);
    c.fillStyle = '#2f9893'; c.beginPath(); c.moveTo(0, 300); c.bezierCurveTo(260, 200, 520, 380, W, 220); c.lineTo(W, 300); c.fill();
    c.fillStyle = '#fbfaf5'; c.font = '600 92px Hind'; c.textBaseline = 'alphabetic'; c.fillText('Medicine', 60, 140);
    c.font = '400 44px Hind'; c.fillText('Film-coated tablets', 62, 204);
    // Capsule drawing.
    c.save(); c.translate(690, 400); c.rotate(-0.6);
    c.beginPath(); c.roundRect(-92, -34, 184, 68, 34); c.fillStyle = '#e6ece8'; c.fill(); c.clip(); c.fillStyle = '#1f7f7c'; c.fillRect(-92, -34, 92, 68); c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(-92, -22, 184, 12); c.restore();
    c.fillStyle = '#24413f'; c.font = '500 38px Hind'; c.fillText('Scan before giving', 62, 398); c.font = '400 32px Hind'; c.fillStyle = '#54706d'; c.fillText('Match the patient to the medicine', 62, 446);
    c.strokeStyle = '#c7d3cf'; c.lineWidth = 3; c.beginPath(); c.roundRect(40, 500, W - 80, 440, 18); c.fillStyle = '#ffffff'; c.fill(); c.stroke();
    drawCode(c, 60, 540, W - 120, 300);
    c.fillStyle = '#0c0f0f'; c.textAlign = 'center'; c.font = '600 46px Hind'; c.letterSpacing = '22px'; c.fillText('PRATEEK', W / 2 + 10, 904);
  });
  const carton = group(box(0.172, 0.21, 0.06, mat('#f6f5ef', 0.7), 0, 0.105, 0, 0.0018), kit.picture(0.169, 0.206, kit.texture(front), 0, 0.105, 0.0311));
  carton.add(box(0.1725, 0.06, 0.0603, teal, 0, 0.178, -0.0006, 0.0018));
  const flap = box(0.168, 0.0006, 0.0008, mat('#b9c4c0', 0.9), 0, 0.2102, 0.012, 0); carton.add(flap);
  // Scan line: soft glow with a bright core, over the barcode.
  const beam = kit.texture(kit.canvas(512, 64, (c, W, H) => {
    const img = c.createImageData(W, H);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const d = Math.abs(y - 31.5) / 32, e = Math.min(1, Math.min(x, W - 1 - x) / 50), i = (y * W + x) * 4, core = d < 0.075 ? 1 : 0;
      img.data.set([255, core ? 70 : 24, core ? 50 : 16, 255 * e * Math.max(core, 0.55 * (1 - d) ** 3)], i);
    }
    c.putImageData(img, 0, 0);
  }));
  const line = mesh(new T.PlaneGeometry(0.158, 0.022), new T.MeshBasicMaterial({ map: beam, transparent: true, depthWrite: false, toneMapped: false }), 0, 0.066, 0.0325);
  line.castShadow = line.receiveShadow = false;
  carton.add(line);
  carton.position.set(0.112, 0, -0.03); carton.rotation.y = -0.24;
  g.add(carton);

  // Wristband: a loop with a printed label at the front.
  const strip = kit.canvas(1024, 96, (c, W, H) => {
    c.fillStyle = '#f7f8f4'; c.fillRect(0, 0, W, H); c.fillStyle = '#1f7f7c'; c.fillRect(0, 0, W, 9); c.fillRect(0, H - 9, W, 9);
    c.fillStyle = '#1c2b2a'; c.font = '600 40px Hind'; c.textBaseline = 'middle'; c.fillText('PATIENT', 400, 52); drawCode(c, 570, 22, 118, 52);
  });
  const loop = mesh(new T.CylinderGeometry(0.036, 0.036, 0.021, 72, 1, true, Math.PI), new T.MeshStandardMaterial({ map: kit.texture(strip), roughness: 0.45, side: T.DoubleSide }));
  loop.scale.z = 0.74; loop.position.set(0.04, 0.0106, 0.073); loop.rotation.y = 0.12;
  const snap = mesh(new T.CylinderGeometry(0.0055, 0.0055, 0.003, 24).rotateZ(Math.PI / 2), teal, 0.0762, 0.0106, 0.0685);
  g.add(loop, snap);

  g.userData.tick = (t) => { line.position.y = 0.0665 + Math.sin(t * 1.5) * 0.022; line.material.opacity = 0.9 + Math.sin(t * 9) * 0.08; };
  return g;
}

// Desk globe with a pin on Pune.
function buildGlobe(kit) {
  const { T, C, mesh, group } = kit, { ext } = buildTruck(kit, true), rad = Math.PI / 180;
  const R = 0.116, cy = 0.2, wood = kit.wood(C.walnut, 0.38);
  const g = group(
    kit.lathe([[0, 0], [0.084, 0], [0.087, 0.003], [0.087, 0.009], [0.082, 0.013], [0.078, 0.014], [0.074, 0.02], [0.056, 0.027], [0.03, 0.031], [0.022, 0.034], [0, 0.034]], wood, 0, 0, 0, 72),
    kit.lathe([[0.0788, 0.0125], [0.0805, 0.0145], [0.0788, 0.0165], [0.076, 0.016]], kit.brass, 0, 0, 0, 72),
    kit.lathe([[0.024, 0.033], [0.024, 0.037], [0.012, 0.041], [0.0075, 0.047], [0.0095, 0.052], [0.0125, 0.056], [0.0095, 0.061], [0.0075, 0.066], [0.011, 0.07], [0.011, 0.078], [0, 0.078]], kit.brass, 0, 0, 0, 40));
  // The ring stands still; the ball turns inside it on the tilted axis.
  const tilt = group(); tilt.position.y = cy; tilt.rotation.z = -23.4 * rad;
  const s = new T.Shape(); s.absarc(0, 0, 0.131, 0, Math.PI * 2); const h = new T.Path(); h.absarc(0, 0, 0.1215, 0, Math.PI * 2, true); s.holes.push(h);
  tilt.add(mesh(ext(s, 0.007, 0.0012, 2, 80), kit.brass));
  const marks = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), kit.mat('#3a2610', 0.6), 72), o = new T.Object3D();
  for (let i = 0; i < 72; i++) {
    const a = i * 5 * rad, long = i % 6 === 0, len = long ? 0.0055 : 0.003;
    o.position.set(Math.cos(a) * (0.1228 + len / 2), Math.sin(a) * (0.1228 + len / 2), 0.0033); o.rotation.z = a; o.scale.set(len, long ? 0.0009 : 0.0006, 0.0009); o.updateMatrix(); marks.setMatrixAt(i, o.matrix);
  }
  tilt.add(marks);
  for (const e of [1, -1]) {
    const cap = kit.lathe([[0.0085, 0], [0.0085, 0.003], [0.005, 0.0055], [0.0045, 0.009], [0.006, 0.0125], [0.004, 0.0165], [0, 0.0175]], kit.brass, 0, 0.13 * e, 0, 28);
    if (e < 0) cap.rotation.x = Math.PI;
    tilt.add(cap, kit.cyl(0.0025, 0.0025, 0.02, kit.brass, 0, 0.122 * e, 0, 16), kit.lathe([[0.013, 0], [0.012, 0.0016], [0.004, 0.0024], [0, 0.0024]], kit.brass, 0, 0, 0, 28));
    const collar = tilt.children[tilt.children.length - 1]; collar.position.y = (R - 0.0006) * e; if (e < 0) collar.rotation.x = Math.PI;
  }
  const ball = group(mesh(new T.SphereGeometry(R, 96, 64), new T.MeshPhysicalMaterial({ map: kit.image('globe'), roughness: 0.5, clearcoat: 0.6, clearcoatRoughness: 0.25 })));
  // SphereGeometry puts longitude L at (cos L, -sin L) in x, z.
  const lat = 18.5 * rad, lon = 73.9 * rad;
  const n = new T.Vector3(Math.cos(lat) * Math.cos(lon), Math.sin(lat), -Math.cos(lat) * Math.sin(lon));
  const pin = group(kit.cyl(0.0007, 0.0004, 0.022, kit.steel, 0, 0.0105, 0, 10), kit.ball(0.0052, kit.mat(C.red, 0.22), 0, 0.0245, 0),
    mesh(new T.TorusGeometry(0.0042, 0.0006, 8, 32).rotateX(Math.PI / 2), kit.mat(C.red, 0.4), 0, 0.0006, 0));
  pin.scale.setScalar(1.25); pin.position.copy(n).multiplyScalar(R); pin.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), n);
  ball.add(pin);
  tilt.add(ball); g.add(tilt);
  const rest = -Math.PI / 2 - lon;
  ball.rotation.y = rest;
  for (const part of g.children) { part.scale.setScalar(1.055); part.position.y *= 1.055; }
  g.userData.tick = (t) => { ball.rotation.y = rest + Math.sin(t * 0.35) * 0.16; };
  return g;
}

// Upright leather suitcase with travel stickers.
function buildSuitcase(kit) {
  const { T, C, mat, mesh, box, group } = kit, { poly, ext, fuse } = buildTruck(kit, true);
  const W = 0.612, H = 0.512, D = 0.196, R = 0.034, y0 = 0.006 + H / 2;
  const grain = kit.texture(kit.canvas(512, 512, (c, w, h) => {
    c.fillStyle = '#8a8a8a'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 5200; i++) { const v = kit.rnd(70, 190) | 0; c.fillStyle = `rgba(${v},${v},${v},.5)`; c.beginPath(); c.ellipse(kit.rnd(w), kit.rnd(h), kit.rnd(2, 6), kit.rnd(1.5, 4), kit.rnd(3), 0, 7); c.fill(); }
    c.strokeStyle = 'rgba(40,40,40,.35)'; c.lineWidth = 1.2;
    for (let i = 0; i < 160; i++) { let x = kit.rnd(w), y = kit.rnd(h); c.beginPath(); c.moveTo(x, y); for (let k = 0; k < 5; k++) c.lineTo((x += kit.rnd(-22, 22)), (y += kit.rnd(-22, 22))); c.stroke(); }
  }), 2, 1.7);
  const wear = kit.texture(kit.canvas(512, 512, (c, w, h) => {
    const r = c.createRadialGradient(w / 2, h / 2, 130, w / 2, h / 2, 370); r.addColorStop(0, '#ffffff'); r.addColorStop(1, '#a08a84'); c.fillStyle = r; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 70; i++) { c.strokeStyle = `rgba(${kit.rnd() < 0.5 ? '255,225,200' : '50,15,10'},${kit.rnd(0.05, 0.2)})`; c.lineWidth = kit.rnd(0.6, 1.8); const x = kit.rnd(w), y = kit.rnd(h); c.beginPath(); c.moveTo(x, y); c.lineTo(x + kit.rnd(-60, 60), y + kit.rnd(-14, 14)); c.stroke(); }
  }));
  const hide = new T.MeshStandardMaterial({ color: '#6e2222', roughness: 0.5, map: wear, bumpMap: grain, bumpScale: 0.35 });
  const tan = new T.MeshStandardMaterial({ color: '#7a4a26', roughness: 0.58, bumpMap: grain, bumpScale: 0.4 }), thread = mat('#e6cf9f', 0.8), oldBrass = mat('#b98d42', 0.32, 1);
  const g = group(box(W, H, D, hide, 0, y0, 0, R));

  // Piping either side of the opening seam, with a dark gap between.
  const ring = (w, h, r, hole, z, depth, material) => {
    const rr = (a, b, q, K) => poly([[-a / 2, -b / 2, q], [a / 2, -b / 2, q], [a / 2, b / 2, q], [-a / 2, b / 2, q]], K);
    const s = rr(w, h, r * 1.5, T.Shape); s.holes.push(rr(w - hole * 2, h - hole * 2, r * 1.3, T.Path));
    return mesh(ext(s, depth, Math.min(depth / 2.2, 0.0025), 3, 12), material, 0, y0, z);
  };
  g.add(ring(W + 0.004, H + 0.004, R, 0.012, 0.0, 0.03, tan), ring(W + 0.0052, H + 0.0052, R, 0.012, 0, 0.0022, mat('#1d0d0a', 0.8)));

  // Straps wrap the whole case; stitches run along both edges of the front and top.
  const strapX = [-0.2, 0.2], sw = 0.036, st = 0.0045, stitches = [];
  for (const x of strapX) {
    const rr = (o, q, K) => { const a = D / 2 + o, b = H / 2 + o; return poly([[-a, -b, q], [a, -b, q], [a, b, q], [-a, b, q]], K); };
    const s = rr(st, R * 1.55, T.Shape); s.holes.push(rr(-0.004, R * 1.4, T.Path));
    const strap = mesh(ext(s, sw, 0.0014, 2, 14).rotateY(Math.PI / 2), tan, x, y0, 0);
    g.add(strap);
    for (const e of [-1, 1]) {
      for (let y = -0.205; y <= 0.206; y += 0.0088) stitches.push([x + e * 0.0138, y0 + y, D / 2 + st + 0.0002, 0]);
      for (let z = -0.055; z <= 0.056; z += 0.0088) stitches.push([x + e * 0.0138, y0 + H / 2 + st + 0.0002, z, 1]);
    }
    // Buckle: frame, prong, keeper loop, holes.
    const f = poly([[-0.026, -0.02, 0.008], [0.026, -0.02, 0.008], [0.026, 0.02, 0.008], [-0.026, 0.02, 0.008]]);
    f.holes.push(poly([[-0.0205, -0.0145, 0.005], [0.0205, -0.0145, 0.005], [0.0205, 0.0145, 0.005], [-0.0205, 0.0145, 0.005]], T.Path));
    const bz = D / 2 + st + 0.003, by = 0.375;
    const prong = mesh(new T.CapsuleGeometry(0.0016, 0.032, 6, 12), oldBrass, x, by, bz + 0.002); prong.rotation.x = 0.06;
    const holes = [0.05, 0.075, 0.1].map((d) => new T.CylinderGeometry(0.0024, 0.0024, 0.0008, 16).rotateX(Math.PI / 2).translate(x, by - d, D / 2 + st + 0.0003));
    g.add(mesh(ext(f, 0.005, 0.0018, 3), oldBrass, x, by, bz), prong, box(sw + 0.006, 0.013, 0.007, tan, x, by - 0.032, D / 2 + st, 0.002), mesh(fuse(holes), mat('#20100a', 0.9)));
  }
  const O = new T.Object3D(), sew = new T.InstancedMesh(new T.CapsuleGeometry(0.0007, 0.0044, 3, 6), thread, stitches.length);
  stitches.forEach(([x, y, z, top], i) => { O.position.set(x, y, z); O.rotation.x = top ? Math.PI / 2 : 0; O.updateMatrix(); sew.setMatrixAt(i, O.matrix); });
  g.add(sew);

  // Brass corners follow the rounded body; rivets hold them.
  // Each is cast outwards from a point inside the corner onto a skin 1.8 mm above the leather.
  const c = 0.05, out = 0.0018, corners = [], rivets = [], Rr = R + out, half = [W / 2, H / 2, D / 2], K = 16;
  const skinAt = (p) => { const q = p.map((v, i) => v - half[i] + R); return Math.hypot(...q.map((v) => Math.max(v, 0))) + Math.min(Math.max(...q), 0) - Rr; };
  for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) {
    const sign = [x, y, z], ps = [], ns = [], hit = (i, j) => {
      const d = [i, j, K - i - j], l = Math.hypot(...d); let lo = 0, hi = 0.12;
      for (let k = 0; k < 26; k++) { const m = (lo + hi) / 2; if (skinAt(d.map((v, a) => half[a] - c + (v / l) * m)) < 0) lo = m; else hi = m; }
      const p = d.map((v, a) => half[a] - c + (v / l) * lo), q = p.map((v, a) => Math.max(0, v - half[a] + R)), ql = Math.hypot(...q) || 1;
      ps.push(p[0] * x, y0 + p[1] * y, p[2] * z); ns.push(...q.map((v, a) => (v / ql) * sign[a]));
    };
    const tri = (...v) => (x * y * z > 0 ? v : v.reverse()).forEach((e) => hit(...e));
    for (let i = 0; i < K; i++) for (let j = 0; j < K - i; j++) { tri([i, j], [i + 1, j], [i, j + 1]); if (j < K - i - 1) tri([i + 1, j], [i + 1, j + 1], [i, j + 1]); }
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(ps, 3)); geo.setAttribute('normal', new T.Float32BufferAttribute(ns, 3)); corners.push(geo);
  }
  g.add(mesh(fuse(corners), oldBrass));
  for (const x of [-1, 1]) for (const y of [-1, 1]) rivets.push([x * (W / 2 - 0.041), y0 + y * (H / 2 - 0.041), D / 2 + 0.002]);
  const rv = new T.InstancedMesh(new T.SphereGeometry(0.0032, 14, 10), mat('#8f6a2c', 0.3, 1), rivets.length);
  rivets.forEach((p, i) => { O.position.set(...p); O.rotation.set(0, 0, 0); O.updateMatrix(); rv.setMatrixAt(i, O.matrix); });
  g.add(rv);

  // Latches across the seam on top, and the carrying handle.
  const top = 0.006 + H;
  for (const x of [-0.125, 0.125]) {
    g.add(box(0.044, 0.006, 0.062, oldBrass, x, top + 0.0035, 0, 0.0025), box(0.024, 0.007, 0.036, kit.brass, x, top + 0.0085, 0.004, 0.003), mesh(new T.CylinderGeometry(0.0055, 0.0055, 0.003, 24), mat('#8f6a2c', 0.3, 1), x, top + 0.0128, 0.009));
  }
  for (const x of [-0.072, 0.072]) {
    const loop = mesh(new T.TorusGeometry(0.0115, 0.0024, 10, 28), oldBrass, x, top + 0.013, 0); loop.rotation.y = Math.PI / 2;
    g.add(box(0.022, 0.006, 0.034, oldBrass, x, top + 0.003, 0, 0.002), loop);
  }
  const handle = kit.tube([[-0.072, top + 0.02, 0], [-0.066, top + 0.034, 0], [-0.045, top + 0.045, 0], [0, top + 0.049, 0], [0.045, top + 0.045, 0], [0.066, top + 0.034, 0], [0.072, top + 0.02, 0]], 0.0085, tan);
  handle.scale.z = 1.35;
  g.add(handle);

  // Stickers: small original travel prints, each cut to its own outline.
  const cream = '#f4e6c8', sky = '#e9b65f', teal = '#1f6a66', red = '#c4472f', ink = '#1c2b2a', S = 384;
  const cut = {
    circle: (q, i) => q.arc(192, 192, 184 - i, 0, 7), wide: (q, i) => q.roundRect(8 + i, 74 + i, 368 - 2 * i, 236 - 2 * i, 26 - i / 2),
    tall: (q, i) => q.roundRect(66 + i, 8 + i, 252 - 2 * i, 368 - 2 * i, 20 - i / 2), oval: (q, i) => q.ellipse(192, 192, 184 - i, 128 - i, 0, 0, 7),
    crest: (q, i) => { q.moveTo(44 + i, 24 + i); q.lineTo(340 - i, 24 + i); q.lineTo(340 - i, 210); q.quadraticCurveTo(330 - i, 320 - i, 192, 368 - i * 1.3); q.quadraticCurveTo(54 + i, 320 - i, 44 + i, 210); q.closePath(); },
  };
  const word = (q, text, x, y, size, fill) => { q.fillStyle = fill; q.font = `${size}px "Rozha One", serif`; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(text, x, y); };
  const path = (q, fill, ...pts) => { q.fillStyle = fill; q.beginPath(); pts.forEach((p) => q.lineTo(...p)); q.closePath(); q.fill(); };
  const disc = (q, fill, x, y, r) => { q.fillStyle = fill; q.beginPath(); q.arc(x, y, r, 0, 7); q.fill(); };
  const sticker = (kind, w, x, y, turn, lift, paint) => {
    const art = kit.canvas(S, S, (q) => {
      q.beginPath(); cut[kind](q, 0); q.fillStyle = cream; q.fill();
      q.save(); q.beginPath(); cut[kind](q, 13); q.clip(); paint(q); q.restore();
      q.beginPath(); cut[kind](q, 13); q.strokeStyle = ink; q.lineWidth = 3; q.stroke();
      q.globalCompositeOperation = 'source-atop';
      for (let i = 0; i < 26; i++) { q.strokeStyle = `rgba(255,244,220,${kit.rnd(0.12, 0.45)})`; q.lineWidth = kit.rnd(0.6, 2); const a = kit.rnd(S), b = kit.rnd(S); q.beginPath(); q.moveTo(a, b); q.lineTo(a + kit.rnd(-46, 46), b + kit.rnd(-22, 22)); q.stroke(); }
      q.fillStyle = 'rgba(120,70,20,.10)'; q.fillRect(0, 0, S, S);
    });
    const m = mesh(new T.PlaneGeometry(w, w), new T.MeshStandardMaterial({ map: kit.texture(art), roughness: 0.7, transparent: true, alphaTest: 0.35 }), x, y, D / 2 + lift);
    m.rotation.z = turn; m.castShadow = false; g.add(m);
  };
  // Palm beach
  sticker('circle', 0.148, -0.098, 0.37, 0.12, 0.0013, (q) => {
    q.fillStyle = sky; q.fillRect(0, 0, S, S); disc(q, red, 250, 170, 62);
    q.fillStyle = teal; q.fillRect(0, 218, S, 80); q.strokeStyle = cream; q.lineWidth = 4; for (const y of [238, 258]) { q.beginPath(); for (let x = 0; x <= S; x += 8) q.lineTo(x, y + Math.sin(x / 15) * 4); q.stroke(); }
    q.fillStyle = '#f0d49a'; q.beginPath(); q.ellipse(150, 330, 290, 66, -0.06, 0, 7); q.fill();
    q.strokeStyle = '#5a3420'; q.lineWidth = 13; q.lineCap = 'round'; q.beginPath(); q.moveTo(122, 300); q.quadraticCurveTo(124, 200, 158, 122); q.stroke();
    for (const [dx, dy] of [[-96, 16], [-74, -42], [-6, -66], [66, -42], [90, 18], [44, 58], [-44, 62]]) { q.fillStyle = '#134845'; q.beginPath(); q.moveTo(158, 122); q.quadraticCurveTo(158 + dx * 0.5, 122 + dy * 0.6 - 34, 158 + dx, 122 + dy); q.quadraticCurveTo(158 + dx * 0.5, 122 + dy * 0.6 - 6, 158, 122); q.fill(); }
    word(q, 'BEACH', 205, 328, 40, ink);
  });
  // Mountains
  sticker('crest', 0.142, 0.092, 0.352, -0.09, 0.0013, (q) => {
    q.fillStyle = '#cfe0d6'; q.fillRect(0, 0, S, S); disc(q, sky, 268, 116, 34);
    path(q, '#3c8079', [20, 270], [120, 130], [190, 220], [250, 150], [370, 280]); path(q, teal, [60, 300], [196, 92], [330, 300]);
    path(q, cream, [196, 92], [156, 153], [178, 146], [192, 166], [210, 142], [236, 154]); path(q, '#123f3c', [20, 390], [20, 280], [110, 236], [200, 290], [290, 244], [370, 286], [370, 390]);
    word(q, 'HILLS', 192, 308, 42, cream); word(q, 'HIGH ROAD', 192, 62, 30, ink);
  });
  // Train
  sticker('wide', 0.168, -0.092, 0.225, -0.07, 0.0016, (q) => {
    q.fillStyle = teal; q.fillRect(0, 0, S, S); disc(q, '#2c7f79', 192, 300, 180);
    q.fillStyle = cream; for (const [x, y, r] of [[96, 118, 16], [124, 106, 20], [156, 104, 15]]) disc(q, cream, x, y, r);
    q.fillStyle = red; q.beginPath(); q.roundRect(74, 164, 130, 56, 10); q.fill(); q.fillRect(196, 130, 74, 90); q.fillRect(88, 134, 22, 34); q.fillStyle = sky; q.fillRect(188, 120, 92, 13); q.fillRect(82, 126, 34, 11); q.fillRect(212, 146, 42, 32);
    q.fillStyle = red; q.fillRect(282, 146, 100, 74); q.fillStyle = sky; q.fillRect(298, 160, 30, 26); q.fillRect(338, 160, 30, 26); path(q, ink, [74, 206], [48, 236], [74, 236]);
    for (const [x, r] of [[100, 18], [146, 18], [194, 18], [244, 22], [308, 16], [352, 16]]) { disc(q, ink, x, 244 - r, r); disc(q, sky, x, 244 - r, r * 0.42); }
    q.fillStyle = cream; q.fillRect(0, 246, S, 5); word(q, 'NIGHT TRAIN', 192, 276, 34, cream);
  });
  // Monument arch
  sticker('tall', 0.15, 0.078, 0.176, 0.07, 0.0019, (q) => {
    q.fillStyle = '#e8b9a0'; q.fillRect(0, 0, S, S); disc(q, cream, 192, 128, 66);
    q.fillStyle = '#a8432f'; q.fillRect(96, 130, 192, 168); q.fillRect(84, 118, 216, 16); q.fillRect(112, 94, 160, 26);
    for (const x of [104, 280]) { q.fillRect(x - 13, 82, 26, 220); q.beginPath(); q.arc(x, 82, 15, Math.PI, 0); q.fill(); q.fillRect(x - 2, 54, 4, 16); }
    q.fillStyle = '#5b1f1a'; q.beginPath(); q.moveTo(150, 298); q.lineTo(150, 202); q.quadraticCurveTo(154, 166, 192, 150); q.quadraticCurveTo(230, 166, 234, 202); q.lineTo(234, 298); q.fill();
    q.fillStyle = sky; q.beginPath(); q.moveTo(162, 298); q.lineTo(162, 208); q.quadraticCurveTo(166, 180, 192, 166); q.quadraticCurveTo(218, 180, 222, 208); q.lineTo(222, 298); q.fill();
    q.fillStyle = cream; for (let x = 122; x < 270; x += 20) q.fillRect(x, 101, 10, 12);
    q.fillStyle = teal; q.fillRect(0, 298, S, 90); word(q, 'OLD GATE', 192, 332, 38, cream);
  });
  // Aeroplane
  sticker('oval', 0.152, -0.118, 0.105, 0.1, 0.0013, (q) => {
    q.fillStyle = '#d95a3a'; q.fillRect(0, 0, S, S); for (let i = 0; i < 9; i++) path(q, 'rgba(244,230,200,.16)', [192, 340], [i * 60 - 80, 40], [i * 60 - 50, 40]);
    q.save(); q.translate(196, 160); q.rotate(-0.3); q.scale(0.86, 0.86); q.fillStyle = cream;
    q.beginPath(); q.ellipse(0, 0, 112, 15, 0, 0, 7); q.fill(); path(q, cream, [22, -4], [-34, -84], [-58, -84], [-26, -2]); path(q, cream, [22, 4], [-34, 84], [-58, 84], [-26, 2]); path(q, cream, [-78, -4], [-108, -36], [-122, -36], [-104, 0], [-122, 36], [-108, 36], [-78, 4]); path(q, ink, [86, -8], [100, -5], [100, 5], [86, 8]); q.restore();
    word(q, 'BY AIR', 192, 276, 38, ink);
  });
  // Compass
  sticker('circle', 0.082, 0.262, 0.262, -0.2, 0.0013, (q) => {
    q.fillStyle = teal; q.fillRect(0, 0, S, S); disc(q, cream, 192, 192, 128); disc(q, teal, 192, 192, 116);
    for (let i = 0; i < 8; i++) { q.save(); q.translate(192, 192); q.rotate((i * Math.PI) / 4); const l = i % 2 ? 70 : 142; path(q, i % 2 ? sky : cream, [0, -l], [20, -20], [0, 0]); path(q, i % 2 ? '#b47a22' : sky, [0, -l], [-20, -20], [0, 0]); q.restore(); }
    disc(q, red, 192, 192, 15);
  });

  // Luggage tag hung from the handle, resting on the front.
  const tag = group(), shape = poly([[-0.067, -0.033, 0.008], [0.048, -0.033, 0.01], [0.069, -0.014, 0.006], [0.069, 0.014, 0.006], [0.048, 0.033, 0.01], [-0.067, 0.033, 0.008]]);
  const eye = new T.Path(); eye.absarc(0.0585, 0, 0.0036, 0, Math.PI * 2, true); shape.holes.push(eye);
  const paper = kit.canvas(768, 384, (q, w, h) => {
    q.fillStyle = '#f5ead0'; q.fillRect(0, 0, w, h); q.strokeStyle = C.oxblood; q.lineWidth = 5; q.strokeRect(20, 20, w - 40, h - 40);
    word(q, 'Ambassador', w / 2, h / 2 - 14, 124, ink); q.strokeStyle = '#b08a55'; q.lineWidth = 4; q.beginPath(); q.moveTo(90, 292); q.lineTo(w - 90, 292); q.stroke();
  });
  tag.add(mesh(ext(shape, 0.004, 0.0012, 2), tan), kit.picture(0.104, 0.052, kit.texture(paper), -0.0095, 0, 0.0028), mesh(new T.TorusGeometry(0.0045, 0.0011, 8, 24), kit.brass, 0.0585, 0, 0.002));
  const ez = D / 2 + 0.0072;
  tag.position.set(0.004, 0.448, ez); tag.rotation.z = 0.16;
  g.add(tag, kit.tube([[0.0615, 0.4575, ez + 0.001], [0.066, 0.478, ez + 0.0015], [0.062, 0.505, ez - 0.001], [0.052, top + 0.008, D / 2 - 0.02], [0.046, top + 0.02, 0.03], [0.04, top + 0.05, 0.014], [0.038, top + 0.0605, 0], [0.036, top + 0.048, -0.0135], [0.04, top + 0.032, -0.004], [0.047, top + 0.024, 0.02], [0.056, top + 0.009, D / 2 - 0.018], [0.0665, 0.503, ez - 0.001], [0.0705, 0.478, ez + 0.0015], [0.0625, 0.4575, ez + 0.0005]], 0.0014, tan, false, 160));
  return g;
}

// Red rotary telephone. userData.ring = 1 makes it ring.
function buildTelephone(kit) {
  const { T, mat, mesh, group } = kit, { poly, ext, refine } = buildTruck(kit, true);
  const red = new T.MeshPhysicalMaterial({ color: '#a8150f', roughness: 0.24, clearcoat: 0.8, clearcoatRoughness: 0.08 });
  const black = mat('#171514', 0.45), g = group();
  // Side profile (z forward, y up) extruded across x, then waisted towards the top.
  const F = [0.106, 0.026], B = [0.022, 0.1];
  const waist = (y) => 1 - 0.34 * Math.min(1, Math.max(0, (y - 0.012) / 0.09)) ** 0.8;
  const profile = poly([[-0.1, 0.005], [0.108, 0.005], [F[0] + 0.001, F[1] - 0.001, 0.02], [B[0], B[1], 0.022], [-0.06, 0.1, 0.03], [-0.09, 0.062, 0.05], [-0.101, 0.024, 0.02]]);
  g.add(mesh(refine(ext(profile, 0.184, 0.014, 7, 14).rotateY(-Math.PI / 2), 0.012, (v) => { v.x *= waist(v.y); }, 55), red));
  const feet = [[-0.07, -0.08], [0.07, -0.08], [-0.07, 0.085], [0.07, 0.085]].map(([x, z]) => kit.cyl(0.009, 0.01, 0.006, black, x, 0.003, z, 20));
  g.add(...feet);

  // Dial on the sloping front.
  const dial = group(), slope = Math.atan2(F[0] - B[0], B[1] - F[1]);
  dial.position.set(0, (F[1] + B[1]) / 2 + 0.0005, (F[0] + B[0]) / 2 + 0.0005); dial.rotation.x = -slope;
  const round = (pts, m, z = 0) => { const o = mesh(new T.LatheGeometry(pts.map((p) => new T.Vector2(...p)), 72).rotateX(Math.PI / 2), m); o.position.z = z; return o; };
  const face = kit.canvas(768, 768, (c, w) => {
    c.fillStyle = '#f3e7d0'; c.fillRect(0, 0, w, w); c.fillStyle = '#1c1512'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '600 92px Hind';
    for (let i = 0; i < 10; i++) { const a = ((62 + i * 30) * Math.PI) / 180, r = (0.0335 / 0.0465) * 384; c.fillText(String((i + 1) % 10), 384 + Math.cos(a) * r, 392 - Math.sin(a) * r); }
  });
  const plate = mesh(new T.CircleGeometry(0.0465, 72), new T.MeshStandardMaterial({ map: kit.texture(face), roughness: 0.45 }), 0, 0, 0.0036);
  const wheel = new T.Shape(); wheel.absarc(0, 0, 0.0445, 0, Math.PI * 2);
  for (let i = 0; i < 10; i++) { const a = ((62 + i * 30) * Math.PI) / 180, h = new T.Path(); h.absarc(Math.cos(a) * 0.0335, Math.sin(a) * 0.0335, 0.0074, 0, Math.PI * 2, true); wheel.holes.push(h); }
  const finger = mesh(ext(wheel, 0.003, 0.0009, 3, 28), mat('#aeb2b1', 0.3, 1), 0, 0, 0.0078);
  const stop = mesh(ext(poly([[-0.0022, 0, 0.001], [0.0022, 0, 0.001], [0.0016, 0.021, 0.0012], [-0.0016, 0.021, 0.0012]]), 0.0022, 0.0006, 2), kit.steel, Math.cos(0.17) * 0.05, Math.sin(0.17) * 0.05, 0.0108);
  stop.rotation.z = Math.PI / 2 + 0.17;
  dial.add(round([[0.0535, -0.002], [0.052, 0.006], [0.0495, 0.0078], [0.0475, 0.0068], [0.0465, 0.002]], black), plate, finger, stop,
    round([[0.0215, 0.009], [0.0205, 0.0112], [0.0185, 0.0118], [0, 0.0118]], kit.brass),
    round([[0.0172, 0.0118], [0.0165, 0.0126], [0, 0.0128]], mat('#f3e7d0', 0.4)), round([[0.0045, 0.0126], [0.0035, 0.0138], [0, 0.0141]], kit.brass));
  g.add(dial);

  // Cradle: two saddles with upturned horns, and the hook buttons.
  const hz = -0.026, saddle = poly([[-0.034, 0, 0.003], [0.034, 0, 0.003], [0.031, 0.031, 0.004], [0.023, 0.031, 0.004], [0.0155, 0.0135, 0.012], [-0.0155, 0.0135, 0.012], [-0.023, 0.031, 0.004], [-0.031, 0.031, 0.004]]);
  for (const x of [-0.043, 0.043]) g.add(mesh(refine(ext(saddle, 0.014, 0.004, 4).rotateY(-Math.PI / 2), 0.02), red, x, 0.0965, hz), kit.cyl(0.0045, 0.0045, 0.008, kit.steel, x * 0.55, 0.103, hz, 20));

  // Handset: arched grip swelling into the two caps, which hang either side of the cradle.
  const hand = group(), N = 60, M = 28, pos = [], idx = [];
  for (let i = 0; i <= N; i++) {
    const u = (i / N) * 2 - 1, a = Math.abs(u), x = u * 0.107, end = Math.sqrt(Math.max(0, 1 - Math.max(0, (a - 0.8) / 0.2) ** 2));
    const y = 0.0085 * (1 - a ** 2.2) - 0.0035, ry = (0.0105 + 0.003 * a ** 4) * end + 0.0001, rz = (0.0125 + 0.0125 * (1 / (1 + Math.exp(-(a - 0.66) * 16)))) * end + 0.0001;
    for (let k = 0; k <= M; k++) { const t = (k / M) * Math.PI * 2, c = Math.cos(t), s = Math.sin(t); pos.push(x, y + Math.sign(s) * Math.abs(s) ** 0.85 * ry, Math.sign(c) * Math.abs(c) ** 0.85 * rz); }
  }
  for (let i = 0; i < N; i++) for (let k = 0; k < M; k++) { const a = i * (M + 1) + k, b = a + M + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const gripGeo = new T.BufferGeometry(); gripGeo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); gripGeo.setIndex(idx); gripGeo.computeVertexNormals();
  hand.add(mesh(gripGeo, red));
  for (const s of [-1, 1]) {
    const cap = group(kit.lathe([[0.0252, -0.0125], [0.0255, -0.008], [0.0248, 0.003], [0.0225, 0.0085], [0.0175, 0.0115], [0, 0.013]], red, 0, 0, 0), kit.lathe([[0, -0.0245], [0.02, -0.0262], [0.0255, -0.025], [0.0268, -0.022], [0.0268, -0.0145], [0.0262, -0.0125], [0.025, -0.0122]], red, 0, 0, 0), kit.lathe([[0.0253, -0.013], [0.0258, -0.0124], [0.0253, -0.0118]], black, 0, 0, 0));
    cap.position.set(s * 0.09, -0.003, 0); cap.rotation.z = s * 0.1;
    hand.add(cap);
  }
  hand.position.set(0, 0.133, hz);
  g.add(hand);

  // Coiled cord from the left cap, swinging forward and back under itself to the rear of the body.
  const run = new T.CatmullRomCurve3([[-0.093, 0.107, -0.03], [-0.103, 0.082, -0.02], [-0.1105, 0.05, 0.008], [-0.112, 0.021, 0.04], [-0.111, 0.0095, 0.07], [-0.1, 0.0068, 0.096], [-0.1, 0.0068, 0.1]].map((p) => new T.Vector3(...p)));
  const path = new T.CatmullRomCurve3([...run.points.slice(0, 4), new T.Vector3(-0.1105, 0.0068, 0.046), new T.Vector3(-0.109, 0.0068, 0.0), new T.Vector3(-0.108, 0.0068, -0.05), new T.Vector3(-0.1, 0.0068, -0.09), new T.Vector3(-0.084, 0.012, -0.092)]);
  class Coil extends T.Curve {
    getPoint(t, out = new T.Vector3()) {
      const p = path.getPointAt(t), d = path.getTangentAt(t), n = new T.Vector3(1, 0, 0).addScaledVector(d, -d.x).normalize(), b = d.clone().cross(n), a = t * Math.PI * 2 * 46, r = 0.0045 * Math.min(1, t * 22, (1 - t) * 22);
      return out.copy(p).addScaledVector(n, Math.cos(a) * r).addScaledVector(b, Math.sin(a) * r);
    }
  }
  g.add(mesh(new T.TubeGeometry(new Coil(), 900, 0.0014, 7), mat('#8f1410', 0.4)));

  g.userData.ring = 0;
  g.userData.tick = (t) => {
    const on = g.userData.ring ? 1 : 0;
    hand.position.y = 0.133 + on * Math.abs(Math.sin(t * 47)) * 0.0011;
    hand.rotation.z = on * Math.sin(t * 61) * 0.011; hand.rotation.y = on * Math.sin(t * 53) * 0.007;
  };
  return g;
}

// Wall clock showing the real time in Pune.
function buildClock(kit) {
  const { T, C, mat, mesh, group } = kit, { poly, ext, fuse } = buildTruck(kit, true);
  const round = (pts, m) => mesh(new T.LatheGeometry(pts.map((p) => new T.Vector2(...p)), 96).rotateX(Math.PI / 2), m);
  const face = kit.canvas(1024, 1024, (c, W) => {
    const r = c.createRadialGradient(512, 470, 80, 512, 512, 520); r.addColorStop(0, '#fbf2de'); r.addColorStop(0.8, '#f3e7d0'); r.addColorStop(1, '#dcc9a4');
    c.fillStyle = r; c.fillRect(0, 0, W, W); c.translate(512, 512);
    c.strokeStyle = c.fillStyle = C.ink; c.lineWidth = 3; for (const q of [482, 452]) { c.beginPath(); c.arc(0, 0, q, 0, 7); c.stroke(); }
    for (let i = 0; i < 60; i++) { c.save(); c.rotate((i * Math.PI) / 30); if (i % 5) c.fillRect(-2.5, -482, 5, 30); else c.fillRect(-7, -484, 14, 34); c.restore(); }
    c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.font = '122px "Rozha One", serif';
    for (let i = 1; i <= 12; i++) {
      const a = (i * Math.PI) / 6, m = c.measureText(String(i)), up = m.actualBoundingBoxAscent, dn = m.actualBoundingBoxDescent;
      c.fillText(String(i), Math.sin(a) * 372 + (m.actualBoundingBoxLeft - m.actualBoundingBoxRight) / 2, -Math.cos(a) * 372 + (up - dn) / 2);
    }
    c.fillStyle = C.oxblood; c.font = '58px "Rozha One", serif'; c.fillText('Pune', 0, 190);
    c.strokeStyle = C.brass; c.lineWidth = 3; c.beginPath(); c.moveTo(-54, 214); c.lineTo(54, 214); c.stroke();
  });
  const g = group(
    round([[0, 0], [0.152, 0], [0.162, 0.004], [0.166, 0.014]], mat('#5a3a1c', 0.5, 0.6)),
    round([[0.165, 0.01], [0.17, 0.015], [0.17, 0.021], [0.1675, 0.027], [0.1625, 0.0335], [0.156, 0.036], [0.151, 0.0345], [0.149, 0.03], [0.1475, 0.0285], [0.146, 0.0145]], kit.brass),
    mesh(new T.CircleGeometry(0.148, 96), new T.MeshPhysicalMaterial({ map: kit.texture(face), roughness: 0.35, clearcoat: 0.5, clearcoatRoughness: 0.2 }), 0, 0, 0.015));
  const blue = mat('#1a2422', 0.32, 0.6);
  const leaf = (len, w) => poly([[-0.0028, -0.024, 0.002], [0.0028, -0.024, 0.002], [0.0022, len * 0.35], [w, len * 0.66, 0.008], [0.0009, len, 0.0006], [-0.0009, len, 0.0006], [-w, len * 0.66, 0.008], [-0.0022, len * 0.35]]);
  const hour = mesh(ext(leaf(0.082, 0.0095), 0.0016, 0.0005, 2), blue, 0, 0, 0.0185), minute = mesh(ext(leaf(0.127, 0.0068), 0.0016, 0.0005, 2), blue, 0, 0, 0.0212);
  const counter = new T.Shape(); counter.absarc(0, -0.034, 0.0062, 0, Math.PI * 2);
  const second = mesh(fuse([ext(poly([[-0.0014, -0.034], [0.0014, -0.034], [0.0008, 0.132], [-0.0008, 0.132]]), 0.0009), ext(counter, 0.0009, 0.0002, 1, 24)]), mat(C.red, 0.4), 0, 0, 0.0236);
  const glass = mesh(new T.SphereGeometry(0.62, 64, 12, 0, Math.PI * 2, 0, Math.asin(0.15 / 0.62)).rotateX(Math.PI / 2), new T.MeshStandardMaterial({ color: '#ffffff', transparent: true, opacity: 0.1, roughness: 0.05, depthWrite: false }), 0, 0, 0.0285 - Math.sqrt(0.62 ** 2 - 0.15 ** 2));
  glass.castShadow = false;
  g.add(hour, minute, second, round([[0.0075, 0.015], [0.0075, 0.0255], [0.0055, 0.0275], [0, 0.028]], kit.brass), glass);

  // Offset between Pune wall time and UTC, asked of Intl once (India has no clock changes).
  const now = new Date(Math.floor(Date.now() / 1000) * 1000), part = {};
  for (const p of new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric' }).formatToParts(now)) part[p.type] = +p.value;
  const offset = Date.UTC(part.year, part.month - 1, part.day, part.hour, part.minute, part.second) - now;
  const turn = Math.PI * 2;
  g.userData.tick = () => {
    const s = ((Date.now() + offset) / 1000) % 43200, whole = Math.floor(s), f = s - whole;
    // The second hand steps with a small overshoot.
    const step = f < 0.22 ? 1 - Math.exp(-f * 26) * Math.cos(f * 58) : 1;
    second.rotation.z = -((whole - 1 + step) / 60) * turn;
    minute.rotation.z = -(s / 3600) * turn; hour.rotation.z = -(s / 43200) * turn;
  };
  g.userData.tick();
  return g;
}
