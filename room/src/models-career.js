// Shelf souvenirs from the first jobs, 2014 to 2021. Shared language: walnut, brass, teal, marigold, cream and oxblood enamel.

// Wind-up tin robot: the first job, native Android apps. 0.32 tall.
function buildRobot(kit) {
  const { T, C, brass, steel, box, cyl, ball, mesh, lathe, group, canvas, texture, picture } = kit;
  // Enamel over tin: scuffs along the edges (each box face maps 0..1) and a few hairline scratches.
  const enamel = (color, wear = 1) => new T.MeshStandardMaterial({
    roughness: 0.3, metalness: 0.12,
    map: texture(canvas(256, 256, (g, w) => {
      g.fillStyle = color; g.fillRect(0, 0, w, w);
      const shade = g.createLinearGradient(0, 0, 0, w);
      shade.addColorStop(0, 'rgba(255,240,210,.10)'); shade.addColorStop(1, 'rgba(30,14,4,.20)');
      g.fillStyle = shade; g.fillRect(0, 0, w, w);
      for (let i = 0; i < 46 * wear; i++) {
        const along = kit.rnd(w), off = Math.pow(kit.rnd(), 3) * 15, side = Math.floor(kit.rnd(4));
        const [x, y] = [[along, off], [along, w - off], [off, along], [w - off, along]][side];
        g.fillStyle = kit.rnd() < 0.7 ? 'rgba(196,180,150,.85)' : 'rgba(84,52,32,.7)';
        g.beginPath(); g.ellipse(x, y, kit.rnd(0.6, 4), kit.rnd(0.5, 1.8), side > 1 ? 1.57 : 0, 0, 7); g.fill();
      }
      g.lineWidth = 0.7; g.strokeStyle = 'rgba(255,240,215,.22)';
      for (let i = 0; i < 9 * wear; i++) { const x = kit.rnd(w), y = kit.rnd(w); g.beginPath(); g.moveTo(x, y); g.lineTo(x + kit.rnd(-28, 28), y + kit.rnd(-9, 9)); g.stroke(); }
    })),
  });
  const teal = enamel('#1f6a64'), red = enamel(C.oxblood), cream = enamel(C.cream, 0.7), g = group();
  const rivets = [];
  // Plinth with a brass bead and a name plate
  g.add(box(0.2, 0.018, 0.13, kit.wood(C.walnutDark, 0.4), 0, 0.009, 0, 0.004), box(0.186, 0.004, 0.116, brass, 0, 0.0185, 0, 0.0015));
  const label = kit.plate('Android', 0.06, 0.012, 0, 0.0092, 0.0662, { scale: 0.78 });
  label.material.metalness = 0.5; label.material.roughness = 0.4; g.add(label);

  for (const s of [-1, 1]) {
    // Feet, ribbed legs
    g.add(box(0.05, 0.022, 0.078, red, s * 0.033, 0.0315, 0.006, 0.008), box(0.052, 0.005, 0.08, steel, s * 0.033, 0.0232, 0.006, 0.002));
    const rib = [[0.0001, 0]]; for (let i = 0; i < 6; i++) { const y = i * 0.0095; rib.push([0.0165, y], [0.0185, y + 0.002], [0.0185, y + 0.006], [0.0165, y + 0.0085]); } rib.push([0.0001, 0.057]);
    g.add(lathe(rib, steel, s * 0.033, 0.042, 0, 32));
    rivets.push([s * 0.033 - 0.015, 0.0425, 0.03, 0.0022], [s * 0.033 + 0.015, 0.0425, 0.03, 0.0022]);
  }
  // Pelvis, body, belt, collar
  g.add(box(0.112, 0.018, 0.07, red, 0, 0.105, 0, 0.006), box(0.136, 0.112, 0.082, teal, 0, 0.169, 0, 0.011));
  g.add(box(0.139, 0.0045, 0.085, brass, 0, 0.1215, 0, 0.002), box(0.139, 0.0045, 0.085, brass, 0, 0.2175, 0, 0.002));
  g.add(lathe([[0.026, 0], [0.026, 0.004], [0.02, 0.006], [0.02, 0.009], [0.023, 0.011], [0.02, 0.013], [0.02, 0.016]], steel, 0, 0.224, 0));
  // Litho-printed chest panel
  const litho = texture(canvas(1024, 768, (c, w, h) => {
    c.fillStyle = C.cream; c.fillRect(0, 0, w, h);
    c.save(); c.beginPath(); c.rect(36, 36, w - 72, h - 72); c.clip();
    c.fillStyle = '#f0d9ac'; c.fillRect(0, 0, w, h);
    c.fillStyle = 'rgba(233,161,28,.55)';
    for (let i = 0; i < 24; i += 2) { c.beginPath(); c.moveTo(330, 350); c.arc(330, 350, 900, (i * Math.PI) / 12, ((i + 1) * Math.PI) / 12); c.fill(); }
    c.restore();
    c.strokeStyle = C.oxblood; c.lineWidth = 16; c.strokeRect(30, 30, w - 60, h - 60);
    c.strokeStyle = C.teal; c.lineWidth = 5; c.strokeRect(52, 52, w - 104, h - 104);
    // dial
    const disc = (x, y, r, f) => { c.fillStyle = f; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
    disc(330, 350, 222, C.ink); disc(330, 350, 206, C.brass); disc(330, 350, 190, '#fbf3e0');
    for (let i = 0; i <= 30; i++) {
      const a = Math.PI * (0.8 + (i / 30) * 1.4), long = i % 5 === 0;
      c.strokeStyle = i > 23 ? C.red : C.ink; c.lineWidth = long ? 9 : 4;
      c.beginPath(); c.moveTo(330 + Math.cos(a) * 172, 350 + Math.sin(a) * 172); c.lineTo(330 + Math.cos(a) * (long ? 132 : 150), 350 + Math.sin(a) * (long ? 132 : 150)); c.stroke();
    }
    c.save(); c.translate(330, 350); c.rotate(-0.72); c.fillStyle = C.oxblood; c.beginPath(); c.moveTo(-34, -11); c.lineTo(150, 0); c.lineTo(-34, 11); c.fill(); c.restore();
    disc(330, 350, 22, C.ink); disc(330, 350, 9, C.brass);
    c.fillStyle = C.teal; c.textAlign = 'center'; c.font = '600 44px Hind, sans-serif'; c.fillText('POWER', 330, 480);
    // phone, lamps and switches
    c.fillStyle = C.teal; c.beginPath(); c.roundRect(640, 118, 176, 330, 26); c.fill();
    c.fillStyle = '#fbf3e0'; c.fillRect(656, 156, 144, 236); disc(728, 420, 13, '#fbf3e0');
    c.fillStyle = C.marigold; c.fillRect(656, 156, 144, 46);
    c.fillStyle = C.tealLight; [230, 272, 314, 350].forEach((y, i) => c.fillRect(674, y, [108, 82, 100, 58][i], 16));
    [[C.red, 160], [C.marigold, 262], [C.tealLight, 364]].forEach(([f, y]) => { disc(894, y, 40, C.ink); disc(894, y, 32, f); disc(884, y - 11, 9, 'rgba(255,255,255,.75)'); });
    // title ribbon
    c.fillStyle = C.oxblood; c.fillRect(76, 590, w - 152, 106);
    c.fillStyle = C.cream; c.font = '78px "Rozha One", serif'; c.fillText('NATIVE  APPS', w / 2, 671);
    c.globalAlpha = 0.5; c.fillStyle = '#b3a17f';
    for (let i = 0; i < 70; i++) { const e = kit.rnd() < 0.5; c.beginPath(); c.ellipse(e ? kit.rnd(w) : (kit.rnd() < 0.5 ? kit.rnd(26) : w - kit.rnd(26)), e ? (kit.rnd() < 0.5 ? kit.rnd(24) : h - kit.rnd(24)) : kit.rnd(h), kit.rnd(1, 9), kit.rnd(1, 4), kit.rnd(3), 0, 7); c.fill(); }
  }));
  g.add(box(0.111, 0.0842, 0.004, brass, 0, 0.1695, 0.0415, 0.0015));
  const print = picture(0.106, 0.0795, litho, 0, 0.1695, 0.0446); print.material.roughness = 0.32; g.add(print);
  for (const x of [-0.0615, 0.0615]) for (const y of [0.1315, 0.169, 0.2075]) rivets.push([x, y, 0.0405, 0.0026]);

  // Head: enamel box, brow, eyes, speaker mouth, ear dials, aerial
  const head = group(); head.position.y = 0.239; g.add(head);
  head.add(box(0.092, 0.057, 0.068, cream, 0, 0.0285, 0, 0.011), box(0.08, 0.007, 0.056, red, 0, 0.0585, 0, 0.003));
  head.add(cyl(0.003, 0.006, 0.006, brass, 0, 0.0645, 0, 20), cyl(0.0012, 0.0012, 0.01, steel, 0, 0.071, 0, 10), ball(0.0042, kit.mat(C.red, 0.25), 0, 0.0768, 0));
  const glow = new T.MeshStandardMaterial({ color: '#ffbe55', emissive: '#ff9d1e', emissiveIntensity: 0.9, roughness: 0.15 });
  for (const s of [-1, 1]) {
    const cup = cyl(0.0148, 0.0148, 0.005, teal, s * 0.021, 0.035, 0.0352, 36); cup.rotation.x = Math.PI / 2;
    const bezel = mesh(new T.TorusGeometry(0.0128, 0.0024, 12, 40), brass, s * 0.021, 0.035, 0.0378);
    const eye = ball(0.0108, glow, s * 0.021, 0.035, 0.037); eye.scale.z = 0.5;
    const pupil = ball(0.0042, kit.mat(C.ink, 0.12), s * 0.021, 0.035, 0.0416); pupil.scale.z = 0.4;
    const ear = lathe([[0.0001, 0], [0.015, 0], [0.015, 0.004], [0.01, 0.006], [0.01, 0.009], [0.0001, 0.0105]], brass, s * 0.0455, 0.032, 0, 32); ear.rotation.z = -s * Math.PI / 2;
    head.add(cup, bezel, eye, pupil, ear);
    for (const y of [0.0075, 0.0495]) rivets.push([s * 0.039, 0.239 + y, 0.0335, 0.0021]);
  }
  const mouth = picture(0.044, 0.0105, texture(canvas(512, 122, (c, w, h) => {
    c.fillStyle = C.ink; c.fillRect(0, 0, w, h); c.fillStyle = C.brass;
    for (let i = 0; i < 9; i++) c.fillRect(20 + i * 54, 12, 34, h - 24);
  })), 0, 0.0115, 0.0352); mouth.material.roughness = 0.35; mouth.material.metalness = 0.4; head.add(mouth);

  // Arms: shoulder dial, upper arm, elbow pin, forearm, gripper
  for (const s of [-1, 1]) {
    const arm = group(); arm.position.set(s * 0.069, 0.2, 0); arm.rotation.x = s < 0 ? -0.35 : -0.6; g.add(arm);
    const hub = lathe([[0.0001, 0], [0.017, 0], [0.017, 0.007], [0.013, 0.0105], [0.0001, 0.012]], brass, 0, 0, 0, 36); hub.rotation.z = -s * Math.PI / 2;
    const elbow = cyl(0.009, 0.009, 0.021, brass, s * 0.0135, -0.043, 0, 28); elbow.rotation.z = Math.PI / 2;
    arm.add(hub, box(0.015, 0.05, 0.02, teal, s * 0.0135, -0.022, 0, 0.006), elbow);
    const fore = group(); fore.position.set(s * 0.0135, -0.043, 0); fore.rotation.x = s < 0 ? -0.55 : -0.85; arm.add(fore);
    const claw = mesh(new T.TorusGeometry(0.0115, 0.0036, 12, 36, Math.PI * 1.45), steel, 0, -0.063, 0); claw.rotation.z = -Math.PI * 0.225;
    fore.add(box(0.015, 0.04, 0.018, red, 0, -0.022, 0, 0.005), cyl(0.0112, 0.0125, 0.009, brass, 0, -0.046, 0, 28), claw);
  }
  // Wind-up key on the robot's left flank
  const key = group(); key.position.set(0.069, 0.139, -0.016); g.add(key);
  const shaft = cyl(0.0032, 0.0032, 0.022, brass, 0.01, 0, 0, 18); shaft.rotation.z = Math.PI / 2;
  const boss = cyl(0.008, 0.009, 0.004, steel, 0.001, 0, 0, 28); boss.rotation.z = Math.PI / 2;
  key.add(shaft, boss, box(0.005, 0.014, 0.008, brass, 0.021, 0, 0, 0.002));
  for (const s of [-1, 1]) { const loop = mesh(new T.TorusGeometry(0.0095, 0.0026, 12, 36), brass, 0.0215, s * 0.0145, 0); loop.rotation.y = Math.PI / 2; key.add(loop); }

  const pins = new T.InstancedMesh(new T.SphereGeometry(1, 14, 10), brass, rivets.length), m4 = new T.Matrix4();
  rivets.forEach(([x, y, z, r], i) => pins.setMatrixAt(i, m4.makeScale(r, r, r).setPosition(x, y, z)));
  pins.castShadow = pins.receiveShadow = true; g.add(pins);
  g.userData.tick = (time) => { key.rotation.x = time * 0.7; head.rotation.y = Math.sin(time * 0.5) * 0.09; };
  return g;
}

// Four 2015-era phones running the same little task list, in a slotted walnut stand.
function buildPhones(kit) {
  const { T, C, brass, steel, box, mesh, group, canvas, texture, picture } = kit;
  const g = group(), slotZ = 0.006, lean = -0.17;
  const slab = (w, h, d, r, material, bevel = 0.0016) => {
    const s = new T.Shape(), a = w / 2 - bevel, b = h / 2 - bevel, q = Math.max(r - bevel, 0.0005);
    s.moveTo(-a + q, -b); s.lineTo(a - q, -b); s.absarc(a - q, -b + q, q, -Math.PI / 2, 0); s.lineTo(a, b - q); s.absarc(a - q, b - q, q, 0, Math.PI / 2);
    s.lineTo(-a + q, b); s.absarc(-a + q, b - q, q, Math.PI / 2, Math.PI); s.lineTo(-a, -b + q); s.absarc(-a + q, -b + q, q, Math.PI, Math.PI * 1.5);
    const geo = new T.ExtrudeGeometry(s, { depth: d - bevel * 2, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 4, curveSegments: 14 });
    geo.translate(0, 0, -d / 2 + bevel);
    return mesh(geo, material);
  };
  // Stand: base, low front rail and taller back rail with a groove between them
  const walnut = kit.wood(C.walnut, 0.42);
  g.add(box(0.53, 0.016, 0.13, kit.wood(C.walnutDark, 0.42), 0, 0.008, 0, 0.004), box(0.522, 0.003, 0.122, brass, 0, 0.0168, 0, 0.001));
  g.add(box(0.516, 0.026, 0.05, walnut, 0, 0.0295, slotZ + 0.033, 0.004), box(0.516, 0.072, 0.034, walnut, 0, 0.0525, slotZ - 0.0285, 0.005), box(0.512, 0.022, 0.03, kit.wood(C.walnutDark, 0.42), 0, 0.0265, slotZ, 0));

  const items = ['Design', 'Build', 'Test', 'Release'], font = 'Hind, sans-serif';
  const text = (c, s, x, y, size, color, weight = 500, align = 'left') => { c.font = `${weight} ${size}px ${font}`; c.fillStyle = color; c.textAlign = align; c.textBaseline = 'middle'; c.fillText(s, x, y + size * 0.08); };
  const tick = (c, x, y, s, color, lw) => { c.strokeStyle = color; c.lineWidth = lw; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(x - s, y); c.lineTo(x - s * 0.25, y + s * 0.7); c.lineTo(x + s, y - s * 0.75); c.stroke(); };
  const status = (c, w, color) => {
    c.fillStyle = color; for (let i = 0; i < 4; i++) c.fillRect(20 + i * 11, 30 - i * 5, 7, 6 + i * 5);
    c.strokeStyle = color; c.lineWidth = 3; c.strokeRect(w - 56, 14, 34, 18); c.fillRect(w - 52, 18, 20, 10); c.fillRect(w - 21, 19, 4, 8);
  };
  const draw = {
    android(c, w, h) {
      c.fillStyle = '#f4f1ea'; c.fillRect(0, 0, w, h);
      c.fillStyle = '#0f3d3a'; c.fillRect(0, 0, w, 46); status(c, w, '#fff');
      c.shadowColor = 'rgba(0,0,0,.4)'; c.shadowBlur = 14; c.shadowOffsetY = 5; c.fillStyle = C.teal; c.fillRect(0, 46, w, 122); c.shadowColor = 'transparent';
      c.fillStyle = '#fff'; [88, 104, 120].forEach((y) => c.fillRect(30, y, 42, 6)); text(c, 'My tasks', 108, 108, 46, '#fff', 500);
      [90, 108, 126].forEach((y) => { c.beginPath(); c.arc(w - 34, y, 4.5, 0, 7); c.fill(); });
      items.forEach((t, i) => {
        const y = 236 + i * 122, done = i < 2;
        c.fillStyle = done ? C.tealLight : '#f4f1ea'; c.strokeStyle = done ? C.tealLight : '#7a7a74'; c.lineWidth = 5; c.beginPath(); c.roundRect(34, y - 21, 42, 42, 5); c.fill(); c.stroke();
        if (done) tick(c, 55, y, 12, '#fff', 6);
        text(c, t, 112, y, 42, done ? '#8b8a84' : '#24302f', 400); c.fillStyle = '#dcd7cc'; c.fillRect(112, y + 59, w, 2);
      });
      c.shadowColor = 'rgba(0,0,0,.45)'; c.shadowBlur = 18; c.shadowOffsetY = 8; c.fillStyle = C.marigold; c.beginPath(); c.arc(w - 88, h - 88, 56, 0, 7); c.fill(); c.shadowColor = 'transparent';
      c.fillStyle = '#fff'; c.fillRect(w - 112, h - 91, 48, 7); c.fillRect(w - 91.5, h - 112, 7, 48);
    },
    ios(c, w, h) {
      c.fillStyle = '#efece6'; c.fillRect(0, 0, w, h); c.fillStyle = '#fbf9f5'; c.fillRect(0, 0, w, 138); c.fillStyle = '#c9c4ba'; c.fillRect(0, 137, w, 2);
      c.fillStyle = '#222'; for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(24 + i * 15, 23, 5, 0, 7); c.fill(); }
      c.strokeStyle = '#222'; c.lineWidth = 2; c.strokeRect(w - 54, 15, 32, 16); c.fillRect(w - 51, 18, 22, 10);
      text(c, 'My tasks', w / 2, 92, 40, '#1d1d1d', 600, 'center'); text(c, 'Edit', 28, 92, 36, C.tealLight, 400); text(c, '+', w - 28, 88, 62, C.tealLight, 400, 'right');
      c.fillStyle = '#fff'; c.fillRect(0, 186, w, 432); c.fillStyle = '#d2cdc3'; c.fillRect(0, 185, w, 2); c.fillRect(0, 618, w, 2);
      items.forEach((t, i) => {
        const y = 240 + i * 108, done = i < 2;
        c.beginPath(); c.arc(56, y, 23, 0, 7); c.strokeStyle = done ? C.tealLight : '#bdb8ae'; c.lineWidth = 3.5; if (done) { c.fillStyle = C.tealLight; c.fill(); } c.stroke();
        if (done) tick(c, 56, y, 10, '#fff', 5);
        text(c, t, 104, y, 40, done ? '#96928a' : '#1d1d1d', 400); if (i < 3) { c.fillStyle = '#dcd7cd'; c.fillRect(104, y + 53, w, 2); }
        c.strokeStyle = '#c3beb4'; c.lineWidth = 5; c.beginPath(); c.moveTo(w - 40, y - 12); c.lineTo(w - 28, y); c.lineTo(w - 40, y + 12); c.stroke();
      });
      c.fillStyle = '#fbf9f5'; c.fillRect(0, h - 98, w, 98); c.fillStyle = '#c9c4ba'; c.fillRect(0, h - 99, w, 2);
      ['Tasks', 'Done', 'More'].forEach((t, i) => {
        const x = w * (i + 0.5) / 3, f = i ? '#98948b' : C.tealLight; c.strokeStyle = c.fillStyle = f; c.lineWidth = 4;
        if (i === 0) for (let k = 0; k < 3; k++) c.fillRect(x - 20, h - 80 + k * 13, 40, 5);
        if (i === 1) { c.beginPath(); c.arc(x, h - 66, 18, 0, 7); c.stroke(); tick(c, x, h - 66, 8, f, 4); }
        if (i === 2) [-14, 0, 14].forEach((d) => { c.beginPath(); c.arc(x + d, h - 66, 5, 0, 7); c.fill(); });
        text(c, t, x, h - 24, 22, f, 500, 'center');
      });
    },
    windows(c, w, h) {
      c.fillStyle = '#0b0b0b'; c.fillRect(0, 0, w, h); status(c, w, '#fff');
      const m = 16, gap = 10, u = (w - m * 2 - gap * 3) / 4, at = (i) => m + i * (u + gap), size = (n) => n * u + (n - 1) * gap, top = 58;
      const tile = (x, y, a, b, f) => { c.fillStyle = f; c.fillRect(at(x), top + y * (u + gap), size(a), size(b)); return [at(x), top + y * (u + gap), size(a), size(b)]; };
      let [x, y, tw, th] = tile(0, 0, 4, 2, C.tealLight);
      items.forEach((t, i) => { const yy = y + 42 + i * 44, d = i < 2; c.strokeStyle = '#fff'; c.lineWidth = 3; c.strokeRect(x + 22, yy - 13, 26, 26); if (d) tick(c, x + 35, yy, 8, '#fff', 4); text(c, t, x + 66, yy, 35, d ? 'rgba(255,255,255,.72)' : '#fff', 400); });
      text(c, 'My tasks', x + 22, y + th - 22, 25, '#fff', 500); text(c, '2', x + tw - 26, y + th - 40, 74, '#fff', 400, 'right');
      [x, y, tw, th] = tile(0, 2, 2, 2, C.marigold);
      c.strokeStyle = '#fff'; c.lineWidth = 7; c.strokeRect(x + tw / 2 - 44, y + th / 2 - 42, 88, 74); c.fillStyle = '#fff'; c.fillRect(x + tw / 2 - 44, y + th / 2 - 42, 88, 20); text(c, 'Calendar', x + 16, y + th - 22, 25, '#fff');
      [x, y, tw, th] = tile(2, 2, 1, 1, C.oxblood); c.strokeStyle = '#fff'; c.lineWidth = 6; c.strokeRect(x + 24, y + 34, tw - 48, th - 68); c.beginPath(); c.moveTo(x + 24, y + 34); c.lineTo(x + tw / 2, y + th / 2 + 6); c.lineTo(x + tw - 24, y + 34); c.stroke();
      [x, y, tw, th] = tile(3, 2, 1, 1, C.teal); c.beginPath(); c.arc(x + tw / 2, y + th / 2, 28, 0, 7); c.moveTo(x + tw / 2, y + th / 2 - 18); c.lineTo(x + tw / 2, y + th / 2); c.lineTo(x + tw / 2 + 13, y + th / 2 + 7); c.stroke();
      [x, y, tw, th] = tile(2, 3, 2, 1, C.pink); c.fillStyle = '#fff'; c.beginPath(); c.roundRect(x + 24, y + 26, 72, 48, 6); c.fill(); c.beginPath(); c.moveTo(x + 36, y + 70); c.lineTo(x + 36, y + 94); c.lineTo(x + 62, y + 70); c.fill(); text(c, 'Chat', x + tw - 18, y + th - 24, 25, '#fff', 500, 'right');
      [x, y, tw, th] = tile(0, 4, 1, 1, C.teal); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(x + 40, y + 30); c.lineTo(x + tw - 30, y + th / 2); c.lineTo(x + 40, y + th - 30); c.fill();
      [x, y, tw, th] = tile(1, 4, 1, 1, C.tealLight); c.strokeStyle = '#fff'; c.lineWidth = 7; c.beginPath(); c.arc(x + tw / 2 - 6, y + th / 2 - 6, 22, 0, 7); c.moveTo(x + tw / 2 + 11, y + th / 2 + 11); c.lineTo(x + tw / 2 + 30, y + th / 2 + 30); c.stroke();
      [x, y, tw, th] = tile(2, 4, 2, 2, C.walnut); c.fillStyle = '#f0cf9a'; c.beginPath(); c.arc(x + tw * 0.68, y + 66, 24, 0, 7); c.fill(); c.fillStyle = '#b98056'; c.beginPath(); c.moveTo(x, y + th); c.lineTo(x + 80, y + 82); c.lineTo(x + 140, y + 156); c.lineTo(x + 178, y + 116); c.lineTo(x + tw, y + 190); c.lineTo(x + tw, y + th); c.fill(); text(c, 'Photos', x + 16, y + th - 22, 25, '#fff');
      tile(0, 5, 2, 1, C.pink); text(c, 'Music', at(0) + 16, top + 5 * (u + gap) + u - 22, 25, '#fff');
      const by = h - 62; c.fillStyle = c.strokeStyle = '#fff'; c.lineWidth = 6; c.lineCap = 'round';
      c.beginPath(); c.moveTo(126, by); c.lineTo(78, by); c.moveTo(96, by - 17); c.lineTo(78, by); c.lineTo(96, by + 17); c.stroke();
      c.beginPath(); c.moveTo(w / 2 - 22, by); c.lineTo(w / 2, by - 19); c.lineTo(w / 2 + 22, by); c.moveTo(w / 2 - 15, by - 3); c.lineTo(w / 2 - 15, by + 18); c.lineTo(w / 2 + 15, by + 18); c.lineTo(w / 2 + 15, by - 3); c.stroke();
      c.beginPath(); c.arc(w - 98, by - 5, 14, 0, 7); c.moveTo(w - 108, by + 6); c.lineTo(w - 121, by + 20); c.stroke();
    },
    blackberry(c, w, h) {
      c.fillStyle = '#15191a'; c.fillRect(0, 0, w, h); c.fillStyle = '#000'; c.fillRect(0, 0, w, 44); status(c, w, '#ddd');
      const gr = c.createLinearGradient(0, 44, 0, 126); gr.addColorStop(0, C.tealLight); gr.addColorStop(1, C.teal); c.fillStyle = gr; c.fillRect(0, 44, w, 82); text(c, 'My tasks', 28, 86, 46, '#fff', 600);
      text(c, '2 left', w - 28, 86, 34, '#d6ece9', 400, 'right');
      items.forEach((t, i) => {
        const y = 176 + i * 88, d = i < 2, sel = i === 2;
        if (sel) { c.fillStyle = C.marigold; c.fillRect(0, y - 44, w, 88); }
        c.strokeStyle = sel ? '#1b1206' : '#a9b3b1'; c.lineWidth = 4; c.strokeRect(30, y - 19, 38, 38); if (d) tick(c, 49, y, 11, '#7fd0c8', 6);
        text(c, t, 100, y, 42, sel ? '#1b1206' : d ? '#8d9896' : '#f2f2ee', 500); c.fillStyle = '#2f3637'; if (!sel) c.fillRect(0, y + 43, w, 2);
      });
    },
  };
  const spots = [-0.189, -0.063, 0.063, 0.189], black = kit.mat('#121314', 0.12, 0.1);
  const stand = (i, name, h, ...parts) => {
    const p = group(...parts); parts.forEach((m) => { m.position.y += h / 2; });
    p.position.set(spots[i], 0.0385, slotZ + 0.002); p.rotation.x = lean; g.add(p);
    const label = kit.plate(name, 0.07, 0.0145, spots[i], 0.0295, slotZ + 0.0592, { scale: 0.76 });
    label.material.metalness = 0.5; label.material.roughness = 0.4; g.add(label);
    const holes = new T.InstancedMesh(new T.SphereGeometry(0.0013, 10, 8), steel, 2);
    [-0.0385, 0.0385].forEach((dx, k) => holes.setMatrixAt(k, new T.Matrix4().setPosition(spots[i] + dx, 0.0295, slotZ + 0.058))); g.add(holes);
    return p;
  };
  const screen = (w, h, name, y, z, px = 512) => picture(w, h, texture(canvas(px, Math.round((px * h) / w), draw[name])), 0, y, z, true);
  const pill = (w, h, x, y, z, m) => { const s = slab(w, h, 0.0012, h / 2, m, 0.0004); s.position.set(x, y, z); return s; };
  const lens = (r, x, y, z) => { const m = mesh(new T.CircleGeometry(r, 24), kit.mat('#26343f', 0.08, 0.5), x, y, z); m.castShadow = false; return m; };
  const side = (x, y, h) => box(0.0016, h, 0.0034, steel, x, y, 0, 0.0007);

  // 1. Android: slim dark slab, three touch keys below the screen
  const nav = picture(0.066, 0.009, texture(canvas(512, 70, (c, w, h) => {
    c.strokeStyle = '#eceae4'; c.lineWidth = 6; c.lineJoin = 'round';
    c.beginPath(); c.moveTo(118, 14); c.lineTo(80, 35); c.lineTo(118, 56); c.closePath(); c.stroke(); c.beginPath(); c.arc(256, 35, 21, 0, 7); c.stroke(); c.strokeRect(392, 16, 38, 38);
  })), 0, -0.0755, 0.0062, true);
  nav.material.transparent = true;
  const steelBand = kit.mat('#5b6063', 0.32, 1);
  const a1 = slab(0.0835, 0.170, 0.0095, 0.011, steelBand), a2 = slab(0.0805, 0.167, 0.0035, 0.0095, black, 0.0008); a2.position.z = 0.0037;
  stand(0, 'Android', 0.170, a1, a2, screen(0.075, 0.137, 'android', 0.0015, 0.0062), nav, pill(0.015, 0.0018, 0, 0.0775, 0.0055, steel), lens(0.0018, 0.018, 0.0775, 0.0061), side(0.0422, 0.03, 0.02));

  // 2. iOS: white face, silver body, round home button
  const white = kit.mat('#f2efe9', 0.18, 0);
  const i1 = slab(0.0815, 0.168, 0.009, 0.0135, kit.mat('#c9ccce', 0.3, 1)), i2 = slab(0.079, 0.1655, 0.0035, 0.0122, white, 0.0008); i2.position.z = 0.0034;
  const home = mesh(new T.TorusGeometry(0.0066, 0.0007, 10, 44), steel, 0, -0.0705, 0.0054), homeIn = mesh(new T.CircleGeometry(0.0063, 36), kit.mat('#e3dfd8', 0.35), 0, -0.0705, 0.0061);
  stand(1, 'iOS', 0.168, i1, i2, screen(0.0705, 0.1235, 'ios', 0.0005, 0.0059), home, homeIn, pill(0.0135, 0.0019, 0, 0.0705, 0.0052, kit.mat('#55585a', 0.5, 0.6)), lens(0.0018, -0.0145, 0.0705, 0.0061), side(0.0412, 0.045, 0.012));

  // 3. Windows: coloured polycarbonate shell, square shoulders, tiles
  const w1 = slab(0.0855, 0.171, 0.0115, 0.0055, kit.mat(C.marigold, 0.42), 0.003), w2 = slab(0.0795, 0.1655, 0.003, 0.003, black, 0.0007); w2.position.z = 0.0051;
  stand(2, 'Windows', 0.171, w1, w2, screen(0.0745, 0.1415, 'windows', -0.0005, 0.0072), pill(0.017, 0.0017, 0, 0.0765, 0.0065, steel), lens(0.0018, 0.022, 0.0765, 0.0071), side(0.0432, 0.02, 0.022));

  // 4. BlackBerry: short screen over a sculpted QWERTY keyboard
  const b1 = slab(0.0915, 0.158, 0.0115, 0.0125, kit.mat('#8f9496', 0.3, 1), 0.002), b2 = slab(0.088, 0.1545, 0.003, 0.0108, kit.mat('#17191a', 0.32, 0.1), 0.0007); b2.position.z = 0.005;
  const rows = ['QWERTYUIOP', 'ASDFGHJKL<', '^ZXCVBNM$>'], kw = 0.0081, rowY = [-0.0335, -0.0455, -0.0575], keyX = (k) => (k - 4.5) * (kw + 0.0003), keyZ = 0.0068;
  const keys = new T.InstancedMesh(box(kw - 0.0004, 0.0092, 0.003, black, 0, 0, 0, 0.0014).geometry, kit.mat('#26292a', 0.28, 0.1), 30), m4 = new T.Matrix4();
  rows.forEach((r, j) => [...r].forEach((_, k) => keys.setMatrixAt(j * 10 + k, m4.makeRotationY(k < 5 ? 0.1 : -0.1).setPosition(keyX(k), rowY[j], keyZ)))); keys.castShadow = keys.receiveShadow = true;
  const glyphs = picture(0.0844, 0.036, texture(canvas(1024, 437, (c, w, h) => {
    c.clearRect(0, 0, w, h); const sx = w / 0.0844, sy = h / 0.036;
    rows.forEach((r, j) => [...r].forEach((ch, k) => {
      const x = w / 2 + keyX(k) * sx, y = h / 2 - (rowY[j] + 0.0455) * sy;
      if (/[A-Z]/.test(ch)) { text(c, ch, x, y + 9, 60, '#f4f3ee', 600, 'center'); if (j < 2 || k < 8) text(c, '12345678900@#/:;()"?!,.&_'.charAt(j * 10 + k) || '', x + 25, y - 27, 28, '#e2a63a', 600, 'center'); }
      else { c.strokeStyle = '#f4f3ee'; c.lineWidth = 6; c.lineJoin = 'round'; c.beginPath(); if (ch === '<') { c.moveTo(x + 24, y - 14); c.lineTo(x - 6, y - 14); c.lineTo(x - 24, y); c.lineTo(x - 6, y + 14); c.lineTo(x + 24, y + 14); c.closePath(); } else if (ch === '^') { c.moveTo(x - 18, y + 4); c.lineTo(x, y - 16); c.lineTo(x + 18, y + 4); c.moveTo(x, y - 12); c.lineTo(x, y + 20); } else if (ch === '>') { c.moveTo(x + 18, y - 16); c.lineTo(x + 18, y + 6); c.lineTo(x - 18, y + 6); c.moveTo(x - 7, y - 5); c.lineTo(x - 18, y + 6); c.lineTo(x - 7, y + 17); } else { c.arc(x, y, 14, 0, 7); } c.stroke(); }
    }));
  })), 0, -0.0455, 0.0092); Object.assign(glyphs.material, { transparent: true, roughness: 0.6 });
  const frets = [-0.0275, -0.0395, -0.0515].map((y) => box(0.0855, 0.0009, 0.0016, steel, 0, y, 0.0068, 0.0004));
  const bar = pill(0.034, 0.0072, 0, -0.0688, 0.0071, kit.mat('#26292a', 0.28, 0.1)), pad = slab(0.0125, 0.0085, 0.0012, 0.0025, kit.mat('#2b2f30', 0.15, 0.4), 0.0004); pad.position.set(0, -0.0205, 0.0068);
  const calls = [-1, 1].map((s) => pill(0.019, 0.005, s * 0.026, -0.0205, 0.0068, kit.mat(s < 0 ? C.tealLight : C.oxblood, 0.35)));
  stand(3, 'BlackBerry', 0.158, b1, b2, screen(0.08, 0.0785, 'blackberry', 0.0265, 0.0071, 640), keys, glyphs, ...frets, bar, pad, ...calls, pill(0.017, 0.0017, 0, 0.0715, 0.0067, steel));
  return g;
}

// Suspension bridge between a browser window (web) and a phone (native): hybrid apps with PhoneGap.
function buildBridge(kit) {
  const { T, C, brass, box, cyl, ball, mesh, group, canvas, texture, picture, tube } = kit;
  const g = group(), walnut = kit.wood(C.walnut, 0.42), darkWood = kit.wood(C.walnutDark, 0.42), pale = kit.wood('#c08a55', 0.5);
  // Tray with a teal resin river
  g.add(box(0.54, 0.024, 0.016, darkWood, 0, 0.012, 0.087, 0.004), box(0.54, 0.024, 0.016, darkWood, 0, 0.012, -0.087, 0.004));
  g.add(box(0.016, 0.024, 0.17, darkWood, -0.262, 0.012, 0, 0.004), box(0.016, 0.024, 0.17, darkWood, 0.262, 0.012, 0, 0.004));
  const river = mesh(new T.BoxGeometry(0.52, 0.016, 0.166), new T.MeshStandardMaterial({ roughness: 0.12, metalness: 0.15, map: texture(canvas(1024, 330, (c, w, h) => {
    const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#14514f'); gr.addColorStop(0.5, '#2f8a83'); gr.addColorStop(1, '#17605c'); c.fillStyle = gr; c.fillRect(0, 0, w, h);
    c.lineCap = 'round';
    for (let i = 0; i < 90; i++) { const x = kit.rnd(w), y = kit.rnd(h), l = kit.rnd(30, 130); c.strokeStyle = `rgba(214,240,232,${kit.rnd(0.08, 0.38)})`; c.lineWidth = kit.rnd(1, 3); c.beginPath(); c.moveTo(x, y); c.bezierCurveTo(x + l * 0.3, y - 7, x + l * 0.6, y + 7, x + l, y); c.stroke(); }
  })) }), 0, 0.008, 0); g.add(river);

  const deckY = (x) => 0.112 + 0.012 * (1 - (x / 0.172) ** 2), dz = 0.034, towerX = 0.098, towerTop = 0.29;
  // Piers with brass trim and labels
  for (const s of [-1, 1]) {
    g.add(box(0.094, 0.092, 0.13, walnut, s * 0.218, 0.0625, 0, 0.005), box(0.098, 0.006, 0.134, brass, s * 0.218, 0.1095, 0, 0.002));
    const p = kit.plate(s < 0 ? 'Web' : 'Native', 0.056, 0.02, s * 0.218, 0.063, 0.0662, { scale: 0.72 }); p.material.metalness = 0.5; p.material.roughness = 0.4; g.add(p);
  }
  const plate = kit.plate('PhoneGap', 0.075, 0.0135, 0, 0.0122, 0.0962, { scale: 0.8 }); plate.material.metalness = 0.5; plate.material.roughness = 0.4; g.add(plate);

  // Web side: a browser window as a solid enamel block
  g.add(box(0.09, 0.076, 0.022, kit.mat(C.cream, 0.35), -0.218, 0.1505, -0.012, 0.005));
  const page = picture(0.084, 0.07, texture(canvas(768, 640, (c, w, h) => {
    c.fillStyle = '#fbf6ea'; c.fillRect(0, 0, w, h); c.fillStyle = C.teal; c.fillRect(0, 0, w, 104);
    [C.red, C.marigold, C.cream].forEach((f, i) => { c.fillStyle = f; c.beginPath(); c.arc(48 + i * 46, 52, 15, 0, 7); c.fill(); });
    c.fillStyle = '#fbf6ea'; c.beginPath(); c.roundRect(200, 26, 530, 52, 26); c.fill();
    c.fillStyle = C.teal; c.font = '500 34px Hind, sans-serif'; c.textBaseline = 'middle'; c.fillText('index.html', 232, 55);
    c.fillStyle = C.oxblood; c.font = '600 150px Hind, sans-serif'; c.fillText('</>', 48, 252);
    c.fillStyle = C.pink; c.beginPath(); c.roundRect(440, 156, 280, 212, 12); c.fill(); c.fillStyle = C.marigold; c.beginPath(); c.arc(640, 224, 32, 0, 7); c.fill();
    c.fillStyle = C.teal; c.beginPath(); c.moveTo(440, 368); c.lineTo(530, 240); c.lineTo(600, 330); c.lineTo(640, 290); c.lineTo(720, 368); c.fill();
    c.fillStyle = '#b5a684'; [[48, 330, 320], [48, 420, 672], [48, 466, 610], [48, 512, 400]].forEach(([x, y, l]) => { c.beginPath(); c.roundRect(x, y, l, 20, 10); c.fill(); });
    c.fillStyle = C.marigold; c.beginPath(); c.roundRect(520, 536, 200, 66, 12); c.fill();
  })), -0.218, 0.1505, 0.0002); page.material.roughness = 0.4; g.add(page);
  // Native side: a phone standing on its block
  const phone = group(); phone.position.set(0.218, 0.1125, -0.012); g.add(phone);
  phone.add(box(0.05, 0.007, 0.03, darkWood, 0, 0.0035, 0, 0.003), box(0.054, 0.1, 0.011, kit.mat('#17191a', 0.25, 0.3), 0, 0.056, 0, 0.0052), box(0.0555, 0.086, 0.006, brass, 0, 0.056, 0, 0.002));
  phone.add(picture(0.046, 0.078, texture(canvas(512, 868, (c, w, h) => {
    c.fillStyle = '#fbf6ea'; c.fillRect(0, 0, w, h); c.fillStyle = C.teal; c.fillRect(0, 0, w, 130); c.fillStyle = '#fbf6ea'; [50, 68, 86].forEach((y) => c.fillRect(34, y, 48, 7));
    c.fillStyle = C.oxblood; c.font = '600 120px Hind, sans-serif'; c.fillText('</>', 34, 254);
    c.fillStyle = C.pink; c.beginPath(); c.roundRect(34, 300, w - 68, 230, 14); c.fill(); c.fillStyle = C.marigold; c.beginPath(); c.arc(372, 372, 36, 0, 7); c.fill();
    c.fillStyle = C.teal; c.beginPath(); c.moveTo(34, 530); c.lineTo(160, 380); c.lineTo(260, 480); c.lineTo(330, 430); c.lineTo(w - 34, 530); c.fill();
    c.fillStyle = '#c9bda3'; [580, 626, 672].forEach((y, i) => { c.beginPath(); c.roundRect(34, y, [444, 410, 280][i], 20, 10); c.fill(); });
    c.fillStyle = C.marigold; c.beginPath(); c.roundRect(34, 740, w - 68, 84, 14); c.fill();
  })), 0, 0.058, 0.0068, true));
  const button = mesh(new T.CircleGeometry(0.0026, 24), brass, 0, 0.0122, 0.0066); phone.add(button);

  // Towers: tapered walnut legs, brass caps, two cross beams
  for (const s of [-1, 1]) {
    for (const z of [-1, 1]) { const leg = box(0.274, 0.013, 0.012, walnut, s * towerX, 0.15, z * 0.043, 0.003); leg.rotation.z = Math.PI / 2; g.add(leg); }
    g.add(box(0.017, 0.012, 0.1, darkWood, s * towerX, 0.262, 0, 0.003), box(0.013, 0.008, 0.086, darkWood, s * towerX, 0.21, 0, 0.002), box(0.012, 0.008, 0.086, darkWood, s * towerX, 0.106, 0, 0.002));
    for (const z of [-1, 1]) g.add(box(0.018, 0.005, 0.017, brass, s * towerX, 0.2885, z * 0.043, 0.0015), ball(0.0055, brass, s * towerX, 0.296, z * 0.043));
  }
  // Deck: girders and planks
  const N = 41, planks = new T.InstancedMesh(box(0.0074, 0.0045, 0.072, pale, 0, 0, 0, 0.0012).geometry, pale, N), m4 = new T.Matrix4(), tint = new T.Color();
  for (let i = 0; i < N; i++) { const x = -0.169 + (i / (N - 1)) * 0.338; planks.setMatrixAt(i, m4.makeRotationZ(Math.atan((-0.024 * x) / 0.172 ** 2)).setPosition(x, deckY(x), 0)); planks.setColorAt(i, tint.setScalar(kit.rnd(0.72, 1.05))); }
  planks.castShadow = planks.receiveShadow = true; g.add(planks);
  const edge = (z, dy, r, m) => tube([-0.172, -0.1, 0, 0.1, 0.172].map((x) => [x, deckY(x) + dy, z]), r, m);
  for (const z of [-0.031, 0.031]) g.add(edge(z, -0.005, 0.003, brass));
  // Main cables run over saddles just inside the caps; hangers drop to the deck
  const cableY = (x) => Math.abs(x) < towerX ? 0.146 + (towerTop - 0.012 - 0.146) * (x / towerX) ** 2 : 0.278 + ((Math.abs(x) - towerX) / (0.174 - towerX)) * (0.114 - 0.278);
  const hang = [];
  for (const z of [-dz, dz]) {
    const mid = []; for (let i = 0; i <= 20; i++) { const x = -towerX + (i / 20) * towerX * 2; mid.push([x, cableY(x), z]); }
    g.add(tube(mid, 0.0019, brass));
    for (const s of [-1, 1]) { g.add(tube([[s * towerX, 0.278, z], [s * (towerX + 0.036), 0.2, z], [s * 0.174, 0.114, z]], 0.0019, brass, false, 24), ball(0.0042, brass, s * towerX, 0.2775, z)); }
    for (let i = -9; i <= 9; i++) hang.push([i * 0.0094, z]);
    for (const s of [-1, 1]) for (const x of [0.11, 0.122, 0.134, 0.146, 0.158]) hang.push([s * x, z]);
  }
  const wires = new T.InstancedMesh(new T.CylinderGeometry(0.0008, 0.0008, 1, 8), brass, hang.length);
  hang.forEach(([x, z], i) => { const a = deckY(x), b = cableY(x); wires.setMatrixAt(i, m4.makeScale(1, b - a, 1).setPosition(x, (a + b) / 2, z)); }); wires.castShadow = true; g.add(wires);

  // Folded paper boat
  const P = { a: [-0.036, 0.021, 0], b: [0.036, 0.021, 0], k: [-0.018, 0, 0], l: [0.018, 0, 0], s: [0, 0.013, 0.013], t: [0, 0.013, -0.013], p: [0, 0.041, 0], m: [-0.02, 0.012, 0], n: [0.02, 0.012, 0] };
  const faces = ['aks', 'kls', 'lbs', 'akt', 'klt', 'lbt', 'pms', 'psn', 'pmt', 'ptn'], geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(faces.flatMap((f) => [...f].flatMap((v) => P[v])), 3)); geo.computeVertexNormals();
  const boat = mesh(geo, new T.MeshStandardMaterial({ color: '#f7eedb', roughness: 0.9, side: T.DoubleSide }), 0, 0.0145, 0.045); boat.rotation.y = 0.35; g.add(boat);
  g.userData.tick = (time) => { boat.rotation.z = Math.sin(time * 1.1) * 0.045; boat.position.x = Math.sin(time * 0.23) * 0.035; };
  return g;
}

// Stethoscope draped over an enamel medicine tin: healthcare apps.
function buildStethoscope(kit) {
  const { T, C, brass, steel, box, ball, mesh, group, canvas, texture, picture, tube, lathe, cyl } = kit;
  const g = group(), W = 0.23, D = 0.135, tz = -0.025, lidTop = 0.176;
  const V = (p) => new T.Vector3(...p);
  // Rounded-rectangle prism standing on y
  const prism = (w, d, h, r, bevel, material, y) => {
    const s = new T.Shape(), a = w / 2 - bevel, b = d / 2 - bevel, q = r - bevel;
    s.moveTo(-a + q, -b); s.lineTo(a - q, -b); s.absarc(a - q, -b + q, q, -Math.PI / 2, 0); s.lineTo(a, b - q); s.absarc(a - q, b - q, q, 0, Math.PI / 2);
    s.lineTo(-a + q, b); s.absarc(-a + q, b - q, q, Math.PI / 2, Math.PI); s.lineTo(-a, -b + q); s.absarc(-a + q, -b + q, q, Math.PI, Math.PI * 1.5);
    const geo = new T.ExtrudeGeometry(s, { depth: h - bevel * 2, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: bevel > 0.01 ? 28 : 5, curveSegments: 24 });
    geo.rotateX(-Math.PI / 2); geo.translate(0, bevel, 0);
    return mesh(geo, material, 0, y, tz);
  };
  const cream = kit.mat('#f1e4ca', 0.22, 0.05), teal = kit.mat('#1d5f5a', 0.24, 0.08), edge = kit.mat(C.ink, 0.35);
  g.add(prism(W, D, 0.124, 0.026, 0.003, cream, 0.003), prism(W + 0.004, D + 0.004, 0.008, 0.028, 0.002, teal, 0));
  g.add(prism(W + 0.007, D + 0.007, 0.05, 0.029, 0.018, teal, lidTop - 0.05 + 0.0), prism(W + 0.0095, D + 0.0095, 0.005, 0.03, 0.002, brass, 0.123));
  // Front print and raised heart
  const print = picture(0.172, 0.098, texture(canvas(1024, 583, (c, w, h) => {
    c.fillStyle = '#f1e4ca'; c.fillRect(0, 0, w, h);
    c.strokeStyle = C.teal; c.lineWidth = 9; c.beginPath(); c.roundRect(14, 14, w - 28, h - 28, 46); c.stroke();
    c.strokeStyle = C.brass; c.lineWidth = 4; c.beginPath(); c.roundRect(32, 32, w - 64, h - 64, 34); c.stroke();
    // pulse line either side of the heart
    c.strokeStyle = C.tealLight; c.lineWidth = 9; c.lineJoin = c.lineCap = 'round';
    for (const s of [-1, 1]) { c.beginPath(); [[176, 0], [240, 0], [262, -30], [290, 0], [310, 0], [330, 26], [356, -92], [384, 58], [402, 0], [434, 0]].forEach(([x, y]) => c.lineTo(w / 2 + s * x, 222 + y)); c.stroke(); }
    c.fillStyle = C.teal; c.textAlign = 'center'; c.font = '82px "Rozha One", serif'; c.fillText('Healthcare apps', w / 2, 500);
  })), 0, 0.066, tz + D / 2 + 0.0011); print.material.roughness = 0.24; g.add(print);
  const h = new T.Shape(); h.moveTo(0, -0.0195); h.bezierCurveTo(-0.004, -0.0145, -0.0215, -0.005, -0.0215, 0.007); h.bezierCurveTo(-0.0215, 0.0185, -0.0055, 0.0215, 0, 0.0095); h.bezierCurveTo(0.0055, 0.0215, 0.0215, 0.0185, 0.0215, 0.007); h.bezierCurveTo(0.0215, -0.005, 0.004, -0.0145, 0, -0.0195);
  const heart = mesh(new T.ExtrudeGeometry(h, { depth: 0.0008, bevelEnabled: true, bevelThickness: 0.003, bevelSize: 0.003, bevelSegments: 8, curveSegments: 24 }), kit.mat('#b3302a', 0.16, 0.05), 0, 0.077, tz + D / 2 + 0.0035); g.add(heart);
  // Clasp and hinges
  g.add(box(0.026, 0.02, 0.004, brass, 0, 0.1275, tz + D / 2 + 0.0065, 0.0018), ball(0.0036, brass, 0, 0.125, tz + D / 2 + 0.0095));

  // Tubing: chestpiece, loop on the shelf, up the right side, across the lid, down the left to the headset
  const rubber = kit.mat(C.oxblood, 0.38, 0.02), r = 0.0056, hx = -0.196, hz = 0.012;
  const chest = [0.1, 0.0285, tz + D / 2 + 0.021];
  const joint = [-0.142, 0.1735, hz - 0.01];
  g.add(tube([[chest[0] + 0.024, 0.0263, chest[2] - 0.0072], [chest[0] + 0.036, 0.0258, chest[2] - 0.007], [0.158, 0.0145, 0.066], [0.192, 0.0062, 0.069], [0.222, 0.0062, 0.036], [0.212, 0.0062, -0.016], [0.176, 0.03, -0.038], [0.142, 0.085, -0.036], [0.1295, 0.14, -0.032], [0.114, 0.173, -0.028], [0.083, lidTop + r, -0.02], [0.03, lidTop + r, 0.004], [-0.03, lidTop + r, -0.028], [-0.085, lidTop + r, -0.022], [-0.118, 0.1795, -0.009], joint], r, rubber, false, 220));
  const jm = ball(0.0098, rubber, ...joint); jm.scale.set(1.25, 0.9, 0.95); jm.rotation.z = 0.4; g.add(jm);
  for (const s of [-1, 1]) {
    const x = (d) => hx + s * d;
    g.add(tube([joint, [-0.163 + s * 0.006, 0.167 + s * 0.002, hz - 0.004], [x(0.013) + 0.004, 0.1545, hz], [x(0.0148), 0.144, hz], [x(0.017), 0.132, hz]], 0.0046, rubber, false, 48));
    // Binaural: polished tube bowing out and turning in to the ear tip
    const pts = [[x(0.0165), 0.138, hz], [x(0.021), 0.118, hz], [x(0.036), 0.092, hz], [x(0.046), 0.064, hz + 0.002], [x(0.043), 0.04, hz + 0.006], [x(0.031), 0.022, hz + 0.012], [x(0.0215), 0.0145, hz + 0.016]];
    g.add(tube(pts, 0.0027, steel, false, 80));
    const dir = V(pts[6]).sub(V(pts[5])).normalize(), up = V([0, 1, 0]);
    const tip = lathe([[0.0001, -0.002], [0.0042, -0.002], [0.0068, 0.0015], [0.0072, 0.0045], [0.0058, 0.0085], [0.003, 0.011], [0.0001, 0.0116]], kit.mat('#2a2523', 0.45), ...pts[6], 28); tip.quaternion.setFromUnitVectors(up, dir);
    const cuffDir = V(pts[1]).sub(V(pts[0])).normalize(), cuff = cyl(0.0052, 0.0052, 0.01, brass, ...pts[0], 24); cuff.quaternion.setFromUnitVectors(up, cuffDir);
    g.add(tip, cuff);
  }
  // Leaf spring between the binaurals
  const spring = tube([[hx - 0.023, 0.114, hz], [hx - 0.016, 0.1, hz], [hx, 0.0945, hz], [hx + 0.016, 0.1, hz], [hx + 0.023, 0.114, hz]], 0.0024, steel, false, 40); g.add(spring);

  // Chestpiece leaning on the tin: bell behind, diaphragm in front
  const cp = group(); cp.position.set(...chest); cp.rotation.x = Math.PI / 2 - 0.3; g.add(cp);
  cp.add(lathe([[0.0001, -0.017], [0.0125, -0.017], [0.0145, -0.015], [0.011, -0.011], [0.0075, -0.007], [0.009, -0.003], [0.022, -0.0005], [0.0265, 0.002], [0.0275, 0.005], [0.0265, 0.0075], [0.0235, 0.0082]], steel, 0, 0, 0, 64));
  const ring = mesh(new T.TorusGeometry(0.0252, 0.0022, 12, 64), edge, 0, 0.0068, 0); ring.rotation.x = Math.PI / 2; cp.add(ring);
  const face = mesh(new T.CircleGeometry(0.0245, 56), new T.MeshStandardMaterial({ roughness: 0.3, metalness: 0.1, map: texture(canvas(512, 512, (c, w) => {
    c.fillStyle = '#c9bb9d'; c.fillRect(0, 0, w, w); const ringAt = (rad, lw, f) => { c.strokeStyle = f; c.lineWidth = lw; c.beginPath(); c.arc(w / 2, w / 2, rad, 0, 7); c.stroke(); };
    ringAt(226, 14, C.teal); ringAt(204, 4, C.brass); ringAt(140, 3, '#a89873'); ringAt(74, 3, '#a89873');
  })) }), 0, 0.0079, 0); face.rotation.x = -Math.PI / 2; cp.add(face);
  const stem = cyl(0.0042, 0.0042, 0.026, steel, 0.02, -0.0075, 0, 24); stem.rotation.z = Math.PI / 2; cp.add(stem);
  return g;
}

// Desk sculpture of three enamelled orbits around a glowing core: React. 0.36 tall.
function buildAtom(kit) {
  const { T, C, brass, cyl, ball, mesh, group, lathe } = kit;
  const g = group(), cy = 0.22, A = 0.146, B = 0.054, half = 0.0062;
  // Turned base
  g.add(lathe([[0.0001, 0], [0.077, 0], [0.079, 0.002], [0.079, 0.012], [0.076, 0.016], [0.0001, 0.016]], kit.wood(C.walnutDark, 0.38), 0, 0, 0, 72));
  g.add(lathe([[0.0001, 0.0155], [0.071, 0.0155], [0.0725, 0.0175], [0.071, 0.0195], [0.0001, 0.0195]], brass, 0, 0, 0, 72));
  g.add(lathe([[0.0001, 0.019], [0.064, 0.019], [0.064, 0.026], [0.058, 0.033], [0.04, 0.038], [0.026, 0.043], [0.0001, 0.044]], kit.wood(C.walnut, 0.38), 0, 0, 0, 72));
  g.add(lathe([[0.0001, 0.043], [0.019, 0.043], [0.019, 0.046], [0.011, 0.05], [0.0062, 0.06], [0.0045, 0.08], [0.0038, 0.105], [0.0048, 0.119], [0.0085, 0.125], [0.0085, 0.13], [0.004, 0.136], [0.0022, 0.15], [0.0018, 0.2]], brass, 0, 0, 0, 40));
  // Orbits: brass bands with an enamel inlay on both faces
  const band = (w, depth, bevel) => {
    const s = new T.Shape(); s.absellipse(0, 0, A + w - bevel, B + w - bevel, 0, Math.PI * 2);
    const hole = new T.Path(); hole.absellipse(0, 0, A - w + bevel, B - w + bevel, 0, Math.PI * 2); s.holes.push(hole);
    const geo = new T.ExtrudeGeometry(s, { depth: depth - bevel * 2, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 4, curveSegments: 96 });
    geo.translate(0, 0, -depth / 2 + bevel); return geo;
  };
  const outer = band(half, 0.0075, 0.0018), inlay = band(half - 0.0021, 0.0089, 0.0008);
  const enamel = new T.MeshStandardMaterial({ color: '#197a77', roughness: 0.16, metalness: 0.1, emissive: '#0b4a48', emissiveIntensity: 0.35 });
  const bead = new T.MeshStandardMaterial({ color: C.marigold, roughness: 0.16, metalness: 0.15, emissive: C.marigold, emissiveIntensity: 0.18 });
  const electrons = [];
  [[0, 0], [Math.PI / 3, 0.17], [-Math.PI / 3, -0.17]].forEach(([turn, tilt], i) => {
    const orbit = group(mesh(outer, brass), mesh(inlay, enamel)); orbit.position.y = cy; orbit.rotation.set(tilt, 0, turn, 'ZXY'); g.add(orbit);
    for (const half2 of [0, Math.PI]) { const e = group(ball(0.0094, bead, 0, 0, 0)); const collar = mesh(new T.TorusGeometry(0.0094, 0.0013, 10, 36), brass); e.add(collar); orbit.add(e); electrons.push({ e, phase: i * 1.05 + half2 }); }
  });
  // Core: softly lit glass with a brass equator
  const core = ball(0.026, new T.MeshStandardMaterial({ color: '#4fb3ab', emissive: '#3fb8ae', emissiveIntensity: 0.6, roughness: 0.18 }), 0, cy, 0); core.castShadow = false;
  g.add(core, cyl(0.007, 0.01, 0.004, brass, 0, cy - 0.0265, 0, 28));
  const label = kit.plate('React', 0.034, 0.0092, 0, 0.0072, 0.0806, { scale: 0.86 }); label.material.metalness = 0.5; label.material.roughness = 0.4; g.add(label, kit.box(0.0355, 0.0104, 0.0055, brass, 0, 0.0072, 0.0767, 0.001));
  g.userData.tick = (time) => {
    electrons.forEach(({ e, phase }) => { const t = time * 0.55 + phase; e.position.set(Math.cos(t) * A, Math.sin(t) * B, 0); e.children[1].rotation.set(0, Math.PI / 2, 0); e.rotation.z = Math.atan2(Math.cos(t) * B, -Math.sin(t) * A); });
    core.material.emissiveIntensity = 0.6 + Math.sin(time * 1.2) * 0.12;
  };
  return g;
}
