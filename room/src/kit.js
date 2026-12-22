// Shared helpers for every model in the room. All sizes are in metres.
// Every other file is a plain script that adds global build functions taking this kit.
function makeKit(THREE, RoundedBoxGeometry, assets) {
  const T = THREE;
  const C = {
    pink: '#cf8069', teal: '#17504d', tealLight: '#2c7a74', marigold: '#e9a11c', cream: '#f3e7d0',
    walnut: '#6b4228', walnutDark: '#452818', oxblood: '#7d2a2a', brass: '#c79a4b', ink: '#1c2b2a', red: '#c8372d',
  };
  const cache = new Map();
  // Cached standard material. extra: any MeshStandardMaterial option (emissive, transparent, side...).
  function mat(color, rough = 0.6, metal = 0, extra) {
    const key = extra ? null : color + '|' + rough + '|' + metal;
    if (key && cache.has(key)) return cache.get(key);
    const m = new T.MeshStandardMaterial({ color, roughness: rough, metalness: metal, ...extra });
    if (key) cache.set(key, m);
    return m;
  }
  const brass = mat(C.brass, 0.28, 1), steel = mat('#b9bec0', 0.3, 1), dark = mat('#22201f', 0.5, 0.2);
  const canvas = (w, h, draw) => {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    draw(c.getContext('2d'), w, h);
    return c;
  };
  function texture(c, repeatX, repeatY) {
    const t = new T.CanvasTexture(c);
    t.colorSpace = T.SRGBColorSpace;
    t.anisotropy = 8;
    if (repeatX) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(repeatX, repeatY || repeatX); }
    return t;
  }
  // Seeded random, so the room is the same on every visit.
  let seed = 7;
  const rnd = (a = 1, b) => { seed = (seed * 16807) % 2147483647; const v = seed / 2147483647; return b === undefined ? v * a : a + v * (b - a); };
  const woodTex = texture(canvas(512, 512, (g, w, h) => {
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 170; i++) {
      const y = rnd(h), a = rnd(3, 12), p = rnd(6);
      g.strokeStyle = `rgba(40,18,6,${rnd(0.03, 0.16)})`; g.lineWidth = rnd(0.6, 3.5);
      g.beginPath();
      for (let x = 0; x <= w; x += 16) g.lineTo(x, y + Math.sin((x / w) * Math.PI * 2 + p) * a);
      g.stroke();
    }
  }), 1, 1);
  const wood = (color = C.walnut, rough = 0.5) => {
    const key = 'wood' + color + rough;
    if (!cache.has(key)) cache.set(key, new T.MeshStandardMaterial({ color, roughness: rough, map: woodTex }));
    return cache.get(key);
  };
  function mesh(geo, material, x = 0, y = 0, z = 0) {
    const m = new T.Mesh(geo, material);
    m.position.set(x, y, z);
    m.castShadow = m.receiveShadow = true;
    return m;
  }
  // Box centred at x,y,z. r is the edge radius; real objects always have one.
  const box = (w, h, d, material, x, y, z, r = 0.006) =>
    mesh(r ? new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.01, h / 2.01, d / 2.01)) : new T.BoxGeometry(w, h, d), material, x, y, z);
  // Upright cylinder centred at x,y,z.
  const cyl = (rTop, rBottom, h, material, x, y, z, seg = 32) => mesh(new T.CylinderGeometry(rTop, rBottom, h, seg), material, x, y, z);
  const ball = (r, material, x, y, z) => mesh(new T.SphereGeometry(r, 32, 24), material, x, y, z);
  // Tube through a list of [x,y,z] points.
  const tube = (points, r, material, closed = false, seg = 64) =>
    mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points.map((p) => new T.Vector3(...p)), closed), seg, r, 10, closed), material);
  // Lathe from [radius, y] pairs.
  const lathe = (points, material, x, y, z, seg = 48) => mesh(new T.LatheGeometry(points.map((p) => new T.Vector2(...p)), seg), material, x, y, z);
  // Flat picture facing +z. glow: true for screens (unlit), otherwise paper-like.
  function picture(w, h, tex, x, y, z, glow = false) {
    const m = mesh(new T.PlaneGeometry(w, h), glow
      ? new T.MeshBasicMaterial({ map: tex, toneMapped: false })
      : new T.MeshStandardMaterial({ map: tex, roughness: 0.85 }), x, y, z);
    m.castShadow = false;
    return m;
  }
  // Loads one of the embedded images: globe, tidyScreen, tidyIcon, scanboxScreen, scanboxIcon.
  function image(name) {
    const t = new T.TextureLoader().load(assets[name]);
    t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8;
    return t;
  }
  // Text on a small engraved plate.
  function plate(text, w, h, x, y, z, { bg = '#c79a4b', fg = '#2a1a0c', font = '"Rozha One", serif', scale = 0.6 } = {}) {
    const W = 512, H = Math.round((W * h) / w);
    return picture(w, h, texture(canvas(W, H, (g) => {
      g.fillStyle = bg; g.fillRect(0, 0, W, H);
      g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
      let s = H * scale; g.font = `${s}px ${font}`;
      const fit = (W * 0.88) / g.measureText(text).width;
      if (fit < 1) g.font = `${s * fit}px ${font}`;
      g.fillText(text, W / 2, H * 0.54);
    })), x, y, z);
  }
  const group = (...children) => { const g = new T.Group(); if (children.length) g.add(...children); return g; };
  return { T, THREE, C, mat, wood, woodTex, brass, steel, dark, canvas, texture, rnd, mesh, box, cyl, ball, tube, lathe, picture, image, plate, group };
}
