// Builds the room itself: walls, window, sky, lights, and where every object stands.
function buildRoom(kit, scene) {
  const { T, C, mat, wood, brass, box, cyl, mesh, canvas, texture, rnd, group, lathe } = kit;
  const W = 4, D = 3.5, H = 3.1; // half width, half depth, height
  const ticks = [], spots = {};
  const add = (o, x = 0, y = 0, z = 0, turn = 0, parent = scene) => {
    o.position.set(x, y, z); o.rotation.y = turn; parent.add(o);
    o.traverse((c) => c.userData.tick && ticks.push(c.userData.tick));
    return o;
  };

  // Surfaces
  // Limewash: thin chalky coats brushed on in crossing strokes, so the colour clouds and drifts
  const plaster = texture(canvas(768, 768, (g, size) => {
    // Drawn small and stretched over three metres of wall, which keeps every edge soft
    const w = 2048, h = 2048; g.scale(size / w, size / h);
    g.fillStyle = '#e4d8d0'; g.fillRect(0, 0, w, h);
    // Every mark is repeated across the edges, so the texture tiles without a seam
    const wrap = (x, y, r, draw) => { for (const ox of [-w, 0, w]) for (const oy of [-h, 0, h]) if (x + ox > -r && x + ox < w + r && y + oy > -r && y + oy < h + r) { g.save(); g.translate(x + ox, y + oy); draw(); g.restore(); } };
    for (let i = 0; i < 130; i++) {
      const r = rnd(150, 460), light = rnd() > 0.4, a = light ? rnd(0.14, 0.34) : rnd(0.08, 0.24), sx = rnd(0.6, 1.3), turn = rnd(3.1);
      wrap(rnd(w), rnd(h), r * 1.4, () => { g.rotate(turn); g.scale(sx, 1); const f = g.createRadialGradient(0, 0, 0, 0, 0, r), c = light ? '255,250,244' : '176,128,112'; f.addColorStop(0, `rgba(${c},${a})`); f.addColorStop(1, `rgba(${c},0)`); g.fillStyle = f; g.fillRect(-r, -r, r * 2, r * 2); });
    }
    g.lineCap = 'round';
    for (let i = 0; i < 1100; i++) {
      const turn = (rnd() > 0.5 ? 1 : -1) * rnd(0.2, 1.4), len = rnd(110, 260), wide = rnd(70, 150), light = rnd() > 0.4, a = rnd(0.012, 0.03), bristles = [];
      for (let b = 0; b < 8; b++) bristles.push([rnd(-0.5, 0.5) * wide, rnd(16, 54), rnd(-20, 20), rnd(-20, 20), rnd(-14, 14), rnd(0.5, 1.6)]);
      wrap(rnd(w), rnd(h), len, () => { g.rotate(turn); for (const [o, t, s, e, c, k] of bristles) { g.strokeStyle = light ? `rgba(255,252,248,${a * k * 1.5})` : `rgba(150,96,80,${a * k})`; g.lineWidth = t; g.beginPath(); g.moveTo(-len / 2 + s, o); g.quadraticCurveTo(0, o + c, len / 2 + e, o); g.stroke(); } });
    }
  }), 0.3, 0.3);
  const wall = new T.MeshStandardMaterial({ color: '#dc9c8c', map: plaster, bumpMap: plaster, bumpScale: 0.25, roughness: 1 });
  const ceilingMat = new T.MeshStandardMaterial({ color: '#e6d6c3', bumpMap: plaster, bumpScale: 0.5, roughness: 0.95 });
  const teal = mat('#17504d', 0.42), tealDeep = mat('#103c3a', 0.5);

  // Floor
  const tile = buildTileTexture(kit); tile.repeat.set((W * 2) / 0.5, (D * 2) / 0.5);
  const floor = mesh(new T.PlaneGeometry(W * 2, D * 2), new T.MeshStandardMaterial({ map: tile, color: '#dfd3c4', roughness: 0.38 }));
  floor.rotation.x = -Math.PI / 2; floor.castShadow = false; scene.add(floor);

  // North wall with a scalloped arch window
  const x0 = 1.4, y0 = 1.05, y1 = 1.98, y2 = 2.72;
  const arch = (path, grow = 0) => {
    const a = x0 + grow, b = y0 - grow, top = y2 + grow * 1.3, n = 9;
    path.moveTo(-a, b); path.lineTo(a, b); path.lineTo(a, y1);
    const at = (t) => [a * Math.cos(t * Math.PI), y1 + (top - y1) * Math.pow(Math.sin(t * Math.PI), 0.72)];
    for (let i = 1; i <= n; i++) {
      const [px, py] = at((i - 1) / n), [qx, qy] = at(i / n), mx = (px + qx) / 2, my = (py + qy) / 2;
      const l = Math.hypot(mx, my - y1) || 1, k = i === 5 ? 0.2 : 0.1;
      path.quadraticCurveTo(mx + (mx / l) * k, my + ((my - y1) / l) * k, qx, qy);
    }
    path.lineTo(-a, b);
    return path;
  };
  const north = new T.Shape([[-W - 0.3, 0], [W + 0.3, 0], [W + 0.3, H], [-W - 0.3, H]].map((p) => new T.Vector2(...p)));
  north.holes.push(arch(new T.Path()));
  scene.add(mesh(new T.ExtrudeGeometry(north, { depth: 0.3, bevelEnabled: false, curveSegments: 10 }), wall, 0, 0, -D - 0.3));
  const casing = arch(new T.Shape(), 0.11); casing.holes.push(arch(new T.Path()));
  scene.add(mesh(new T.ExtrudeGeometry(casing, { depth: 0.045, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 3, curveSegments: 10 }), teal, 0, 0, -D));
  const inner = arch(new T.Shape()); inner.holes.push(arch(new T.Path(), -0.05));
  scene.add(mesh(new T.ExtrudeGeometry(inner, { depth: 0.06, bevelEnabled: false, curveSegments: 10 }), teal, 0, 0, -D - 0.2));
  for (const x of [-0.7, 0, 0.7]) scene.add(box(0.04, x ? 1.52 : 1.72, 0.045, teal, x, x ? 1.8 : 1.9, -D - 0.17));
  for (const y of [1.98]) scene.add(box(2.8, 0.045, 0.05, teal, 0, y, -D - 0.17));
  scene.add(box(3.1, 0.05, 0.2, wood(C.walnut), 0, 1.02, -D + 0.06, 0.012));

  // Other walls and the ceiling
  const slab = (w, h, x, y, z, ry, m) => { const o = mesh(new T.BoxGeometry(w, h, 0.3), m, x, y, z); o.rotation.y = ry; scene.add(o); const uv = o.geometry.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w, uv.getY(i) * h); return o; };
  slab(D * 2, H, -W - 0.15, H / 2, 0, Math.PI / 2, wall);
  slab(D * 2, H, W + 0.15, H / 2, 0, -Math.PI / 2, wall);
  slab(W * 2 + 0.6, H, 0, H / 2, D + 0.15, Math.PI, wall);
  const top = slab(W * 2 + 0.6, D * 2 + 0.6, 0, H + 0.15, 0, 0, ceilingMat); top.rotation.x = Math.PI / 2;
  for (const x of [-2.4, 0, 2.4]) scene.add(box(0.16, 0.18, D * 2, wood(C.walnutDark), x, H - 0.09, 0, 0.012));

  // Teal wainscot, rail and cornice, on three clear runs of wall and behind the furniture
  const run = (len, x, z, ry, from = 0) => {
    const g = group(box(len, 0.86, 0.03, teal, 0, 0.45, 0.015, 0.004), box(len, 0.13, 0.05, tealDeep, 0, 0.065, 0.025, 0.01), box(len, 0.05, 0.06, teal, 0, 0.9, 0.03, 0.014), box(len, 0.09, 0.07, ceilingMat, 0, H - 0.045, 0.035, 0.02));
    const n = Math.round(len / 0.62), s = len / n;
    for (let i = 0; i < n; i++) {
      const cx = -len / 2 + s * (i + 0.5);
      g.add(box(s - 0.14, 0.54, 0.014, tealDeep, cx, 0.49, 0.031, 0.006), box(s - 0.22, 0.46, 0.02, teal, cx, 0.49, 0.036, 0.009));
    }
    g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g);
  };
  run(W * 2, 0, -D, 0); run(D * 2, -W, 0, Math.PI / 2); run(D * 2, W, 0, -Math.PI / 2); run(W * 2, 0, D, Math.PI);

  // Sky, hills and the town beyond the window. uDawn goes from 0 (before dawn) to 1 (sunrise).
  const sky = new T.ShaderMaterial({
    uniforms: { uDawn: { value: 0 }, uTime: { value: 0 } }, depthWrite: false, toneMapped: false,
    vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `
      varying vec2 v;uniform float uDawn,uTime;
      float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
      float n(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(h(vec2(i,1.)),h(vec2(i+1.,1.)),f);}
      float ridge(float x,float s,float o){return n(x*s+o)*.55+n(x*s*2.3+o*3.)*.3+n(x*s*6.+o)*.1;}
      void main(){
        vec2 p=vec2((v.x-.5)*2.,v.y);float y=clamp((p.y-.40)/.5,0.,1.);
        vec3 night=mix(vec3(.30,.33,.50),vec3(.035,.06,.17),pow(y,.55));
        vec3 mid=mix(vec3(.93,.52,.42),vec3(.20,.26,.50),pow(y,.6));
        vec3 day=mix(vec3(1.,.80,.47),vec3(.42,.66,.84),pow(y,.7));
        vec3 c=uDawn<.55?mix(night,mid,uDawn/.55):mix(mid,day,(uDawn-.55)/.45);
        vec2 g=floor(vec2(v.x*2.,v.y)*230.);float st=step(.9965,h(g))*(1.-smoothstep(.1,.5,uDawn))*smoothstep(.1,.5,y);
        c+=st*(.5+.5*sin(uTime*1.5+h(g+3.)*40.))*.8;
        vec2 s=vec2(-.13,mix(.36,.565,smoothstep(.4,1.,uDawn)));float d=length((p-s)*vec2(2.,1.));
        c+=vec3(1.,.62,.28)*exp(-d*9.)*uDawn*.8;c=mix(c,vec3(1.,.95,.78),smoothstep(.040,.036,d)*smoothstep(.45,.7,uDawn));
        for(int i=0;i<4;i++){float f=float(i);float top=.485-f*.032+ridge(p.x,2.2+f*1.5,f*7.+2.)*(.105-f*.016);
          vec3 hill=mix(mix(vec3(.17,.20,.36),vec3(.05,.08,.13),f/3.),mix(vec3(.88,.68,.62),vec3(.27,.33,.33),f/3.),smoothstep(.1,1.,uDawn));
          c=mix(c,hill,smoothstep(top+.0015,top-.0015,p.y));}
        vec2 q=vec2(v.x*150.,(p.y-.33)*170.);vec2 id=floor(q);float block=.375+.035*h(vec2(floor(v.x*34.),4.));
        if(p.y<block){vec3 b=mix(vec3(.035,.05,.09),vec3(.50,.36,.33),smoothstep(.2,1.,uDawn))*(.7+.5*h(vec2(floor(v.x*34.),9.)));
          float w=step(.62,h(id))*step(.3,fract(q.x))*step(.35,fract(q.y));c=b+w*mix(vec3(1.,.66,.30)*.85,vec3(.12,.08,.05),smoothstep(.3,.9,uDawn));}
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }`.replace('gl_FragColor=vec4(c,1.);', 'gl_FragColor=vec4(pow(c,vec3(2.2)),1.);'),
  });
  const view = new T.Mesh(new T.PlaneGeometry(26, 13), sky); view.position.set(0, 3.1, -13); scene.add(view);

  // Lights
  const sunDir = new T.Vector3(0.36, 0.46, -1).normalize();
  const sun = new T.DirectionalLight('#8fb0ff', 1);
  sun.position.copy(sunDir).multiplyScalar(10); sun.target.position.set(0, 0.5, -1); sun.position.add(sun.target.position);
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.normalBias = 0.02; sun.shadow.bias = -0.0002; sun.shadow.radius = 4;
  Object.assign(sun.shadow.camera, { left: -6.5, right: 6.5, top: 5.2, bottom: -5.2, near: 1, far: 22 });
  const hemi = new T.HemisphereLight('#9db4e8', '#7a4030', 0.5);
  scene.add(sun, sun.target, hemi);

  // Furniture
  add(buildRug(kit), -0.1, 0.004, 0.15);
  const desk = add(buildDesk(kit), 0, 0, -2.85);
  const chair = add(buildDeskChair(kit), -1.0, 0, -1.72, 2.5);
  add(buildFan(kit), 0, H - 0.18, 0.1);
  add(buildDoor(kit), 1.35, 0, D, Math.PI);
  add(buildArmchair(kit), -2.75, 0, 2.45, 2.35);
  add(buildSideTable(kit), -1.85, 0, 2.95);
  add(buildPlant(kit, 1.55), 3.35, 0, -2.85);
  add(buildPlant(kit, 1.15), -3.45, 0, -2.75, 1);
  const shelf = add(buildBookcase(kit), W - 0.03, 0, 0.1, -Math.PI / 2);
  const machine = add(buildMachine(kit), -W + 0.03, 0, -0.35, Math.PI / 2);

  // Finds. face: which way the object looks, for the close-up camera. size: what the close-up must fit.
  const place = (id, o, parent, x, y, z, turn, face, size) => { add(o, x, y, z, turn, parent); spots[id] = { object: o, face: new T.Vector3(...face).normalize(), size }; return o; };
  const N = [0, 0.05, 1], E = [-1, 0.14, 0];
  place('poster', buildPoster(kit), scene, 2.3, 1.78, -D + 0.002, 0, N, 1.45);
  place('certificates', buildCertificates(kit), scene, -2.42, 1.86, -D + 0.002, 0, N, 1.62);
  [['robot', buildRobot, -1.6, 0.36], ['phones', buildPhones, -0.8, 0.5], ['bridge', buildBridge, 0, 0.52], ['stethoscope', buildStethoscope, 0.8, 0.46], ['atom', buildAtom, 1.6, 0.4]]
    .forEach(([id, f, x, s]) => place(id, f(kit), shelf, x, 1.462, 0.18, 0, E, s));
  [['truck', buildTruck, -0.8, 0.5], ['scanner', buildScanner, 0, 0.42], ['globe', buildGlobe, 0.8, 0.4]]
    .forEach(([id, f, x, s]) => place(id, f(kit), shelf, x, 0.982, 0.18, 0, [-1, 0.25, 0], s));
  place('badge', buildBadge(kit), desk, 1.05, 0.715, 0.452, 0, [0, 0.12, 1], 0.3);
  place('monitor', buildMonitor(kit), desk, -0.42, 0.75, -0.16, 0.12, [0.12, 0.05, 1], 0.6);
  place('laptop', buildLaptop(kit), desk, 0.38, 0.75, 0.02, -0.1, [-0.1, 0.32, 1], 0.4);
  place('phone', buildPhoneStand(kit), desk, 0.8, 0.75, 0.05, -0.2, [-0.2, 0.25, 1], 0.2);
  place('suitcase', buildSuitcase(kit), scene, 2.75, 0, 3.0, Math.PI + 0.25, [-0.25, 0.3, -1], 0.72);
  place('note', buildNote(kit), desk, 0.03, 0.752, 0.24, 0.06, [0, 1, 0.42], 0.24);
  place('telephone', buildTelephone(kit), scene, -1.85, 0.55, 2.95, Math.PI - 0.1, [0.1, 0.6, -1], 0.3);
  spots.machine = { object: machine, face: new T.Vector3(1, 0.1, 0.06).normalize(), size: 2, look: new T.Vector3(-W + 0.35, 1.25, -0.35) };
  const lamp = add(buildLamp(kit), -1.0, 0.75, -0.12, 0.25, desk);
  add(buildCoffee(kit), 0.66, 0.75, 0.29, 0, desk);
  place('pad', buildPad(kit), desk, -0.27, 0.75, 0.27, 0.12, [0.1, 1, 0.5], 0.2);
  place('board', buildBoard(kit), scene, 3.38, 2.02, -D + 0.002, 0, N, 0.8);
  add(buildClock(kit), -0.55, 2.0, D - 0.002, Math.PI);

  // A few quiet pieces for the outer bays of the middle shelf
  const clay = mat('#c46b4a', 0.7), glaze = mat('#1f6f6b', 0.22), cream = mat('#efe2cc', 0.4);
  const vase = (pts, m, x, z, y = 0.982) => shelf.add(lathe(pts, m, x, y, z));
  vase([[0, 0], [0.06, 0], [0.095, 0.07], [0.09, 0.15], [0.035, 0.22], [0.032, 0.26], [0.048, 0.285], [0.04, 0.285], [0.024, 0.26]], glaze, -1.72, 0.19);
  vase([[0, 0], [0.045, 0], [0.075, 0.05], [0.05, 0.12], [0.03, 0.14], [0.04, 0.165], [0.03, 0.165]], clay, -1.5, 0.2);
  vase([[0, 0], [0.05, 0], [0.09, 0.09], [0.075, 0.18], [0.045, 0.215], [0.05, 0.24], [0.038, 0.24]], cream, 1.7, 0.18);
  vase([[0, 0], [0.05, 0.004], [0.012, 0.02], [0.012, 0.09], [0.045, 0.1], [0.085, 0.135], [0.08, 0.135], [0.04, 0.108], [0, 0.104]], brass, 1.47, 0.2);

  // Warm lamps
  const bulb = new T.Vector3(...lamp.userData.bulb).applyMatrix4((scene.updateMatrixWorld(true), lamp.matrixWorld));
  const spot = new T.SpotLight('#ffb765', 9, 6, 1.12, 0.75, 1.7);
  spot.position.copy(bulb); spot.target.position.set(bulb.x + 0.42, 0.7, -2.6); spot.castShadow = true; spot.shadow.mapSize.set(1024, 1024); spot.shadow.normalBias = 0.01; spot.shadow.camera.near = 0.05;
  const deskGlow = new T.PointLight('#ffa95c', 1.4, 5, 1.8); deskGlow.position.set(bulb.x + 0.3, 1.35, -2.35);
  const shelfGlow = new T.PointLight('#ffb876', 5, 6, 1.7); shelfGlow.position.set(2.35, 1.75, 0.1);
  const machineGlow = new T.PointLight('#ffb876', 5, 6, 1.7); machineGlow.position.set(-2.1, 2.2, -0.1);
  const doorGlow = new T.PointLight('#ffb070', 3.4, 5.5, 1.7); doorGlow.position.set(-0.4, 2.3, 2.5);
  scene.add(spot, spot.target, deskGlow, shelfGlow, machineGlow, doorGlow);

  // Soft contact shadows under everything that stands on the floor
  const blob = texture(canvas(128, 128, (g) => { const a = g.createRadialGradient(64, 64, 6, 64, 64, 64); a.addColorStop(0, 'rgba(18,6,4,.62)'); a.addColorStop(0.55, 'rgba(18,6,4,.34)'); a.addColorStop(1, 'rgba(18,6,4,0)'); g.fillStyle = a; g.fillRect(0, 0, 128, 128); }));
  const blobMat = new T.MeshBasicMaterial({ map: blob, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
  [[0, -2.9, 3.2, 1.5], [-3.6, -0.35, 1.4, 2.9], [3.8, 0.1, 1, 4.8], [-2.75, 2.45, 1.4, 1.4], [-1.85, 2.95, 0.7, 0.7], [-1.0, -1.72, 0.9, 0.9], [2.75, 3.0, 1, 0.6], [3.35, -2.85, 0.8, 0.8], [-3.45, -2.75, 0.7, 0.7]]
    .forEach(([x, z, w, d], i) => { const m = new T.Mesh(new T.PlaneGeometry(w, d), blobMat); m.rotation.x = -Math.PI / 2; m.position.set(x, 0.018 + i * 0.0003, z); scene.add(m); });

  // Sunbeam through the arch, and dust drifting in it
  const beamMat = new T.ShaderMaterial({
    uniforms: { uPower: { value: 0 } }, transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide,
    vertexShader: 'varying float k;attribute float along;void main(){k=along;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'varying float k;uniform float uPower;void main(){gl_FragColor=vec4(vec3(1.,.66,.34)*uPower*pow(1.-k,1.4),1.);}',
  });
  const beams = group(), ray = sunDir.clone().multiplyScalar(-5.2);
  for (let i = 0; i < 9; i++) {
    const x = -1.3 + i * 0.29, hgt = y2 - 0.12 - Math.pow(Math.abs(x) / x0, 2) * 0.62, g = new T.BufferGeometry();
    const p = [x, y0, -D, x + 0.2, y0, -D, x + 0.2, hgt, -D, x, hgt, -D];
    const far = p.map((v, j) => v + [ray.x, ray.y, ray.z][j % 3]);
    g.setAttribute('position', new T.Float32BufferAttribute([...p, ...far], 3)); g.setAttribute('along', new T.Float32BufferAttribute([0, 0, 0, 0, 1, 1, 1, 1], 1));
    g.setIndex([0, 4, 7, 0, 7, 3, 1, 5, 6, 1, 6, 2]);
    beams.add(new T.Mesh(g, beamMat));
  }
  scene.add(beams);
  const dustN = 260, dustPos = new Float32Array(dustN * 3), dustSeed = [];
  for (let i = 0; i < dustN; i++) { dustPos.set([rnd(-2.6, 1.8), rnd(0.2, 2.6), rnd(-3.2, 2)], i * 3); dustSeed.push(rnd(6.3)); }
  const dustGeo = new T.BufferGeometry(); dustGeo.setAttribute('position', new T.BufferAttribute(dustPos, 3));
  const dustMat = new T.PointsMaterial({ color: '#ffd9a0', size: 0.011, transparent: true, opacity: 0.3, depthWrite: false, blending: T.AdditiveBlending,
    map: texture(canvas(32, 32, (g) => { const a = g.createRadialGradient(16, 16, 0, 16, 16, 16); a.addColorStop(0, '#fff'); a.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = a; g.fillRect(0, 0, 32, 32); })) });
  scene.add(new T.Points(dustGeo, dustMat));

  // Marigold petals for the finale
  const petalGeo = new T.CircleGeometry(0.02, 14); petalGeo.scale(1, 1.5, 1);
  { const p = petalGeo.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, p.getY(i) ** 2 * 14); petalGeo.computeVertexNormals(); }
  const petals = new T.InstancedMesh(petalGeo, new T.MeshStandardMaterial({ color: '#ffffff', roughness: 0.8, side: T.DoubleSide }), 420);
  petals.visible = false; petals.frustumCulled = false;
  const petalData = Array.from({ length: 420 }, (_, i) => {
    petals.setColorAt(i, new T.Color(['#f39a0b', '#f7b51f', '#e8650f', '#ffcf4a'][i % 4]));
    return { x: rnd(-3.7, 3.2), z: rnd(-2.3, 3), y: H + rnd(0, 4.5), v: rnd(0.45, 0.8), a: rnd(6.3), s: rnd(1, 3) };
  });
  scene.add(petals);
  let petalTime = -1;

  const mix = (a, b, t) => a + (b - a) * t, cA = new T.Color(), cB = new T.Color();
  const tint = (light, a, b, t) => light.color.copy(cA.set(a)).lerp(cB.set(b), t);
  function setDawn(d) {
    const late = T.MathUtils.smoothstep(d, 0.4, 1);
    sky.uniforms.uDawn.value = d;
    tint(sun, '#7f9fff', '#ffb163', T.MathUtils.smoothstep(d, 0.05, 0.6)); sun.intensity = mix(1.5, 1.7, Math.min(1, d * 2)) + late * 13;
    tint(hemi, '#8ea4e6', '#ffd9b0', d); hemi.intensity = mix(0.75, 0.95, d);
    scene.environmentIntensity = mix(0.2, 0.36, d);
    const lamps = mix(1, 0.45, late);
    spot.intensity = 9 * lamps; deskGlow.intensity = 1.4 * lamps; shelfGlow.intensity = 5 * lamps; machineGlow.intensity = 5 * lamps; doorGlow.intensity = 3.4 * lamps;
    beamMat.uniforms.uPower.value = 0.012 + late * 0.075; beams.visible = true; dustMat.opacity = mix(0.25, 0.8, late);
  }
  const dummy = new T.Object3D();
  function tick(t, dt, calm, eye) {
    sky.uniforms.uTime.value = calm ? 0 : t;
    for (const f of ticks) f(calm ? 1 : t, calm ? 0 : dt);
    if (!calm) {
      for (let i = 0; i < dustN; i++) { dustPos[i * 3 + 1] += Math.sin(t * 0.3 + dustSeed[i]) * dt * 0.02; dustPos[i * 3] += Math.cos(t * 0.21 + dustSeed[i] * 2) * dt * 0.025; }
      dustGeo.attributes.position.needsUpdate = true;
    }
    if (petalTime >= 0) {
      petalTime += dt;
      petalData.forEach((p, i) => {
        const y = Math.max(0.024, p.y - petalTime * p.v), down = y <= 0.024, w = down ? p.a : petalTime * p.s + p.a;
        dummy.position.set(p.x + Math.sin(w) * 0.12, y, p.z + Math.cos(w * 0.8) * 0.12);
        dummy.rotation.set(down ? -Math.PI / 2 : w * 1.3, down ? 0 : w * 0.7, w); 
        dummy.scale.setScalar(Math.min(1, Math.max(0, dummy.position.distanceTo(eye) - 0.45))); dummy.updateMatrix(); petals.setMatrixAt(i, dummy.matrix);
      });
      petals.instanceMatrix.needsUpdate = true;
      if (petalTime > 14) petalTime = -1;
    }
  }
  scene.traverse((o) => { if (o.isMesh && o.material.transparent) o.castShadow = false; });
  return {
    spots, machine, shelf, sun, spot, setDawn, tick, floor,
    celebrate() { petals.visible = true; petalTime = 0; },
    bounds: { x: W - 0.35, z: D - 0.35 },
    // Things you cannot walk through: [centre x, centre z, half width, half depth]
    solids: [[0, -2.95, 1.35, 0.6], [-3.6, -0.35, 0.45, 1.2], [3.75, 0.1, 0.3, 2.15], [-2.75, 2.45, 0.45, 0.45], [-1.85, 2.95, 0.25, 0.25], [-1.0, -1.72, 0.28, 0.28], [2.75, 3.0, 0.35, 0.2], [3.35, -2.85, 0.3, 0.3], [-3.45, -2.75, 0.25, 0.25]],
  };
}
