// Camera, controls, finds and the finale.
async function startRoom(THREE, { RoundedBoxGeometry, RoomEnvironment }, assets) {
  const $ = (id) => document.getElementById(id);
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const all = [...FINDS, ...EXTRAS], byId = Object.fromEntries(all.map((f) => [f.id, f]));
  const clamp = THREE.MathUtils.clamp, smooth = (t) => t * t * t * (t * (t * 6 - 15) + 10);

  // Progress is remembered in this browser only.
  const save = { found: [], done: false };
  try { const s = JSON.parse(localStorage.getItem('resume-room')); if (s) { save.found = s.found.filter((id) => FINDS.some((f) => f.id === id)); save.done = !!s.done; } } catch {}
  const store = () => { try { localStorage.setItem('resume-room', JSON.stringify(save)); } catch {} };

  const step = async (label, share) => { $('load').textContent = label; $('bar').style.width = share + '%'; await new Promise((r) => setTimeout(r, 30)); };
  await step('Unpacking the lettering', 35);
  await Promise.race([Promise.all(['40px "Rozha One"', '400 20px Hind', '500 20px Hind', '600 20px Hind'].map((f) => document.fonts.load(f))).catch(() => {}), new Promise((r) => setTimeout(r, 4000))]);

  await step('Opening the shutters', 50);
  const renderer = new THREE.WebGLRenderer({ canvas: $('view'), antialias: true, powerPreference: 'high-performance' });
  const small = Math.min(innerWidth, innerHeight) < 600;
  let ratio = Math.min(devicePixelRatio, small ? 1.75 : 2);
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.shadowMap.autoUpdate = false;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.12;
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#1a1718');
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
  const camera = new THREE.PerspectiveCamera(62, 1, 0.03, 60);

  const reading = new THREE.PointLight('#fff0dc', 0, 4, 1.5); scene.add(reading); // a little extra light for close-ups
  await step('Arranging the furniture', 65);
  const kit = makeKit(THREE, RoundedBoxGeometry, assets);
  const room = buildRoom(kit, scene);
  const engine = room.machine.userData.state;
  room.machine.userData.setPaper(paperCanvas());

  await step('Putting the last things on the shelf', 85);
  scene.updateMatrixWorld(true);
  const hits = [];
  for (const [id, s] of Object.entries(room.spots)) {
    // Precise bounds; a rotated sphere's quick box is too large.
    const b = new THREE.Box3().setFromObject(s.object, true), size = b.getSize(new THREE.Vector3());
    s.center = s.look || b.getCenter(new THREE.Vector3());
    const pad = Math.max(0.05, 0.14 - Math.min(size.x, size.y, size.z)), hit = new THREE.Mesh(new THREE.BoxGeometry(size.x + pad, size.y + pad, size.z + pad));
    b.getCenter(hit.position); hit.visible = false; hit.userData.id = id; scene.add(hit); hit.updateMatrixWorld(); hits.push(hit);
  }

  // A small ring of light over each thing not found yet
  const sparkTex = kit.texture(kit.canvas(64, 64, (g) => {
    const a = g.createRadialGradient(32, 32, 0, 32, 32, 32); a.addColorStop(0, 'rgba(255,255,255,1)'); a.addColorStop(0.14, 'rgba(255,244,214,1)'); a.addColorStop(0.24, 'rgba(255,205,110,.45)'); a.addColorStop(1, 'rgba(255,180,70,0)');
    g.fillStyle = a; g.fillRect(0, 0, 64, 64);
  }));
  const sparks = {};
  for (const f of FINDS) {
    const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: sparkTex, transparent: true, depthWrite: false, toneMapped: false })), s = room.spots[f.id];
    const b = new THREE.Box3().setFromObject(s.object, true);
    m.position.set(s.center.x, f.id === 'badge' ? b.max.y - 0.1 : b.max.y + (f.id === 'poster' || f.id === 'certificates' ? 0.06 : 0.05), s.center.z).addScaledVector(s.face, 0.06);
    m.scale.setScalar(0.1); m.userData.phase = m.position.x * 3 + m.position.z; scene.add(m); sparks[f.id] = m;
  }

  // Camera: where it is (eye), where it wants to be when walking, and an optional glide
  const eye = { x: 0.95, y: 1.5, z: 3.0, yaw: 0.16, pitch: -0.045, fov: 62, ox: 0, oy: 0 };
  let glide = null, mode = 'intro', open = null, vw = 1, vh = 1, walkTo = null;
  const baseFov = () => (vw / vh < 0.8 ? 76 : vw / vh < 1.2 ? 68 : 62);
  const wide = () => vw > 820 || vw > vh * 1.25;
  const aim = (from, to) => { const d = new THREE.Vector3().subVectors(to, from); return { yaw: Math.atan2(-d.x, -d.z), pitch: Math.atan2(d.y, Math.hypot(d.x, d.z)) }; };
  const glideTo = (to, secs, then) => {
    const from = { ...eye }, end = { ...eye, ...to };
    while (end.yaw - from.yaw > Math.PI) end.yaw -= Math.PI * 2;
    while (end.yaw - from.yaw < -Math.PI) end.yaw += Math.PI * 2;
    glide = { from, to: end, t: 0, secs: calm ? 0.01 : secs, then };
  };
  const resize = () => {
    vw = innerWidth; vh = innerHeight; renderer.setPixelRatio(ratio); renderer.setSize(vw, vh, false); camera.aspect = vw / vh;
    if (mode === 'walk' || mode === 'intro') eye.fov = baseFov();
    if (open && mode === 'inspect') Object.assign(eye, closeUp(open));
  };
  function closeUp(id) {
    const s = room.spots[id], panel = $('panel').getBoundingClientRect(), fov = 42;
    const freeW = wide() ? vw - panel.width - 24 : vw, freeH = wide() ? vh : vh - panel.height;
    const fit = Math.min(freeW, freeH * 1.05) / vh, dist = Math.max(0.2, s.size / 2 / Math.tan((fov * Math.PI) / 360) / Math.max(0.2, fit) * 1.14);
    const p = s.center.clone().addScaledVector(s.face, dist);
    p.x = clamp(p.x, -3.85, 3.85); p.z = clamp(p.z, -3.4, 3.35); p.y = clamp(p.y, 0.25, 2.85);
    return { x: p.x, y: p.y, z: p.z, ...aim(p, s.center), fov, ox: wide() ? (vw - freeW) / 2 : 0, oy: wide() ? 0 : (vh - freeH) / 2 };
  }
  const blocked = (x, z) => room.solids.find(([cx, cz, hw, hd]) => Math.abs(x - cx) < hw + 0.24 && Math.abs(z - cz) < hd + 0.24);
  function settle(x, z) {
    for (let i = 0; i < 4; i++) {
      x = clamp(x, -room.bounds.x, room.bounds.x); z = clamp(z, -room.bounds.z, room.bounds.z);
      const s = blocked(x, z); if (!s) break;
      const [cx, cz, hw, hd] = s, dx = x - cx, dz = z - cz, px = hw + 0.25 - Math.abs(dx), pz = hd + 0.25 - Math.abs(dz);
      if (px < pz) x += (dx < 0 ? -1 : 1) * px; else z += (dz < 0 ? -1 : 1) * pz;
    }
    return { x, z };
  }
  const standAt = (id) => {
    const s = room.spots[id], f = new THREE.Vector3(s.face.x, 0, s.face.z).normalize();
    const p = settle(s.center.x + f.x * 1.45, s.center.z + f.z * 1.45), y = 1.6;
    return { ...p, y, ...aim(new THREE.Vector3(p.x, y, p.z), s.center), fov: baseFov(), ox: 0, oy: 0 };
  };

  // Sound: a few small noises, made on the spot
  let audio = null, muted = false;
  const wake = () => { if (!audio) try { audio = new (window.AudioContext || window.webkitAudioContext)(); } catch {} audio?.resume?.(); };
  const tone = (f, at, len, vol, type = 'sine') => {
    if (!audio || muted) return;
    const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + at;
    o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(g).connect(audio.destination); o.start(t); o.stop(t + len + 0.05);
  };
  const tap = (at, vol = 0.12, freq = 1800) => {
    if (!audio || muted) return;
    const n = audio.createBuffer(1, 1600, audio.sampleRate), d = n.getChannelData(0); for (let i = 0; i < 1600; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / 220);
    const s = audio.createBufferSource(), f = audio.createBiquadFilter(), g = audio.createGain(); f.type = 'bandpass'; f.frequency.value = freq; g.gain.value = vol * 3;
    s.buffer = n; s.connect(f).connect(g).connect(audio.destination); s.start(audio.currentTime + at);
  };
  const bell = (at = 0) => { tone(1318, at, 1.6, 0.09); tone(2637, at, 0.9, 0.035); tone(3520, at, 0.5, 0.02); };

  // Heads-up display
  const track = $('track');
  track.innerHTML = FINDS.map(() => '<i></i>').join('');
  let dawn = 0, dawnGoal = 0;
  const count = (say) => {
    const n = save.found.length; engine.cards = n;
    [...track.children].forEach((c, i) => c.classList.toggle('on', i < n));
    $('count').textContent = save.done ? 'All done. Explore as you like.' : n === 15 ? 'All 15 cards. Now feed the yellow machine.' : `${n} of 15 cards`;
    dawnGoal = save.done ? 1 : (n / 15) * 0.5;
    $('clue').hidden = save.done;
    for (const f of FINDS) sparks[f.id].visible = !save.found.includes(f.id);
    if (say) $('live').textContent = say;
  };

  // The detail card
  const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  // Real punched-card code (IBM 029): the holes spell the name.
  const punch = (word) => {
    const rows = ['12', '11', '0', '1', '2', '3', '4', '5', '6', '7', '8', '9'], cols = 24;
    let holes = '', blanks = '';
    for (let c = 0; c < cols; c++) {
      const ch = word[c] || ' ', i = ch.charCodeAt(0) - 65, set = ch === ' ' ? [] : i < 9 ? ['12', i + 1 + ''] : i < 18 ? ['11', i - 8 + ''] : ['0', i - 16 + ''];
      rows.forEach((r, y) => { const at = `x="${10 + c * 13}" y="${20 + y * 7.4}" width="6" height="5"`; if (set.includes(r)) holes += `<rect ${at} rx="1"/>`; else blanks += `<rect ${at} rx="1"/>`; });
    }
    return `<svg class="punch" viewBox="0 0 326 114" role="img" aria-label="Punched card that spells ${esc(word)}"><g class="blank">${blanks}</g><g class="hole">${holes}</g><g class="word">${[...word].map((l, c) => `<text x="${13 + c * 13}" y="13">${esc(l)}</text>`).join('')}</g></svg>`;
  };
  const links = (list) => `<p class="links">${list.map(([t, u], i) => `<a class="btn${i ? ' quiet' : ''}" href="${u}" target="_blank" rel="noopener">${t}</a>`).join('')}</p>`;
  const contact = (clock = true) => {
    const now = new Intl.DateTimeFormat('en-IN', { timeZone: 'Asia/Kolkata', hour: 'numeric', minute: '2-digit', weekday: 'long' }).format(new Date());
    return `${clock ? `<p>It is ${esc(now)} in Pune right now.</p>` : ""}<dl><dt>Email</dt><dd><a href="mailto:p.rathore.2903@gmail.com">p.rathore.2903@gmail.com</a></dd><dt>Phone</dt><dd><a href="tel:+919527053469">+91 95270 53469</a></dd><dt>Elsewhere</dt><dd><a href="${LINKS.linkedin}" target="_blank" rel="noopener">LinkedIn</a> and <a href="${LINKS.github}" target="_blank" rel="noopener">GitHub</a></dd></dl>`;
  };
  const skills = () => `<dl>${SKILLS.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl>`;
  // Sticky notes for Prateek
  const EMAIL = 'p.rathore.2903@gmail.com';
  let draft = { text: '', name: '', color: 'sun' };
  try { draft = { ...draft, ...JSON.parse(localStorage.getItem('resume-room-draft')) }; } catch {}
  const board = room.spots.board.object.userData;
  const notes = makeNotes((s) => { board.show(s.owner ? s.inbox : s.mine); renderer.shadowMap.needsUpdate = true; paintNotes(); });
  const noteForm = () => `<div id="inbox"></div><form id="noteForm" autocomplete="off">
    <label for="noteText">Your note</label><textarea id="noteText" maxlength="280" rows="4" required placeholder="Say hello, or tell me what you liked"></textarea>
    <label for="noteName">Your name, and how to reach you if you want a reply</label><input id="noteName" maxlength="80">
    <fieldset><legend>Paper</legend>${[['sun', 'Yellow'], ['rose', 'Pink'], ['mint', 'Green']].map(([v, l]) => `<label class="paper ${v}"><input type="radio" name="color" id="c-${v}" value="${v}"><span>${l}</span></label>`).join('')}</fieldset>
    <p class="links"><button class="btn" id="noteSend">Stick it on the board</button></p><p id="noteSay" role="status"></p></form>`;
  const say = (text, offer) => {
    const p = $('noteSay'); if (!p) return; p.textContent = text;
    if (offer) {
      const t = $('noteText').value.trim(), n = $('noteName').value.trim(), row = document.createElement('span'); row.className = 'links';
      const a = document.createElement('a'); a.className = 'btn'; a.textContent = 'Write it as an email'; a.href = `mailto:${EMAIL}?subject=${encodeURIComponent('A note from your room')}&body=${encodeURIComponent(t + (n ? '\n\n' + n : ''))}`;
      const c = document.createElement('button'); c.type = 'button'; c.className = 'btn quiet'; c.textContent = 'Copy the note'; c.onclick = () => navigator.clipboard.writeText(t + (n ? '\n\n' + n : '')).then(() => (c.textContent = 'Copied'), () => (c.textContent = 'Could not copy'));
      row.append(a, c); p.append(row);
    }
  };
  function paintNotes() {
    const box = $('inbox'), s = notes.state; if (!box) return;
    box.replaceChildren(); $('noteSend').disabled = s.mode === 'loading';
    if (!s.owner) { const p = document.createElement('p'); p.textContent = s.mode === 'none' ? 'Write it here, then send it to me by email.' : 'It comes straight to me. Other visitors cannot read it.'; box.append(p); if (s.mode === 'none') $('noteSend').textContent = 'Get it ready to send'; return; }
    $('ptitle').textContent = 'Notes for you'; const h = document.createElement('p'); h.className = 'role'; h.textContent = s.inbox.length ? `${s.inbox.length} ${s.inbox.length === 1 ? 'note' : 'notes'} for you` : 'No notes for you yet'; box.append(h);
    for (const n of s.inbox) {
      const d = document.createElement('article'); d.className = 'slip ' + n.color;
      const t = document.createElement('p'); t.textContent = n.text; const f = document.createElement('p'); f.className = 'small';
      f.textContent = [n.name || 'No name', n.at ? new Date(n.at).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' }) : ''].filter(Boolean).join(', ');
      const b = document.createElement('button'); b.className = 'text'; b.type = 'button'; b.textContent = 'Take it down';
      b.onclick = () => { if (b.dataset.sure) { b.disabled = true; notes.remove(n).catch(() => { b.disabled = false; b.textContent = 'Could not remove it. Try again'; }); } else { b.dataset.sure = 1; b.textContent = 'Delete this note for good?'; } };
      d.append(t, f, b); box.append(d);
    }
  }
  function bindNotes() {
    const form = $('noteForm'), text = $('noteText'), name = $('noteName'); text.value = draft.text; name.value = draft.name; ($('c-' + draft.color) || $('c-sun')).checked = true;
    form.oninput = () => { draft = { text: text.value, name: name.value, color: form.elements.color.value }; try { localStorage.setItem('resume-room-draft', JSON.stringify(draft)); } catch {} };
    form.onsubmit = async (e) => {
      e.preventDefault(); const t = text.value.trim(); if (!t) return text.focus();
      if (notes.state.mode === 'none') return say(`Ready. Send it to ${EMAIL}.`, true);
      const send = $('noteSend'); send.disabled = true; say('Sticking it up');
      try {
        await notes.send({ text: t, name: name.value.trim(), color: form.elements.color.value });
        draft = { ...draft, text: '' }; try { localStorage.setItem('resume-room-draft', JSON.stringify(draft)); } catch {}
        tap(0.7, 0.2, 900); if ($('noteForm') !== form) return;
        text.value = ''; say('Thank you. Your note is on the board, and Prateek can read it.');
        if (mode === 'inspect' && open !== 'board') { open = 'board'; glideTo(closeUp('board'), 1.4); }
      } catch (err) { if ($('noteForm') === form) say(err.message === 'full' ? 'You have filled your part of the board. You can still email me this one.' : `Your note could not be saved here. You can send it to ${EMAIL} instead.`, true); }
      send.disabled = false;
    };
    paintNotes();
  }
  function fill(f, isNew) {
    let h = f.code ? punch(f.code) : '';
    h += `<h2 id="ptitle" tabindex="-1">${f.title}</h2>`;
    if (f.role) h += `<p class="role">${f.role}</p>`;
    if (f.meta) h += `<p class="meta">${f.meta}</p>`;
    if (f.text) h += `<p>${f.text}</p>`;
    if (f.list) h += `<ul>${f.list.map((l) => `<li>${l}</li>`).join('')}</ul>`;
    if (f.tags) h += `<p class="tags">${f.tags.join(', ')}</p>`;
    if (f.contact) h += contact();
    if (f.links) h += links(f.links);
    if (f.small) h += `<p class="small">${f.small}</p>`;
    if (f.notes) h += noteForm();
    if (f.machine) {
      const n = save.found.length;
      h += skills();
      h += save.done ? '<p class="links"><button class="btn" data-do="run">Run it again</button><button class="btn quiet" data-do="resume">Read the résumé</button></p>'
        : n === 15 ? '<p>All fifteen cards are in. Go on, pull the lever.</p><p class="links"><button class="btn" data-do="run">Pull the lever</button></p>'
          : `<p>It has ${n} of 15 cards. It runs best with all of them, but it will not tell anyone if you start early.</p><p class="links"><button class="btn quiet" data-do="run">Pull the lever anyway</button></p>`;
    }
    const left = FINDS.length - save.found.length;
    h += `<p class="foot">${isNew ? `<b>New card.</b> ${left ? left + ' to go.' : 'That was the last one. The yellow machine is ready.'} ` : ''}<button class="text" data-do="close">Back to the room</button></p>`;
    $('body').innerHTML = h;
    if (f.notes) bindNotes();
  }
  function inspect(id) {
    if (mode === 'show') return;
    const f = byId[id], isNew = !!f.code && !save.found.includes(id);
    if (isNew) { save.found.push(id); store(); }
    open = id; mode = 'inspect'; walkTo = null; hover = null;
    fill(f, isNew); document.body.classList.add('reading'); $('panel').hidden = false; $('panel').scrollTop = 0; $('prompt').hidden = true;
    $('cue').hidden = true;
    const to = closeUp(id), far = Math.hypot(to.x - eye.x, to.z - eye.z);
    glideTo(to, clamp(0.9 + far * 0.22, 1, 2));
    count(isNew ? `${f.name}. Card ${save.found.length} of 15.` : f.name);
    if (isNew) { tap(0.25); tap(0.33, 0.1, 2400); tone(660, 0.45, 0.35, 0.05); tone(990, 0.55, 0.5, 0.045); } else tap(0, 0.05);
    if (id === 'telephone') { room.spots.telephone.object.userData.ring = 1; for (let i = 0; i < 14; i++) tone(i % 2 ? 1180 : 940, 0.5 + i * 0.055, 0.09, 0.03, 'triangle'); setTimeout(() => (room.spots.telephone.object.userData.ring = 0), 1500); }
    setTimeout(() => $('ptitle')?.focus({ preventScroll: true }), 60);
  }
  function close() {
    if (mode !== 'inspect' && mode !== 'finale') return;
    const id = open; $('panel').hidden = true; document.body.classList.remove('reading'); open = null; mode = 'walk';
    glideTo(id ? standAt(id) : { ox: 0, oy: 0, fov: baseFov() }, 0.9); $('view').focus({ preventScroll: true });
  }

  // The finale: cards in, lever down, sunrise, résumé out
  let show = null;
  function run() {
    $('panel').hidden = true; document.body.classList.remove('reading'); document.body.classList.add('showing'); open = null; mode = 'show';
    // A tall screen cannot hold the machine and the window together, so it watches the machine first and then turns
    const p = vw / vh > 1 ? { x: 1.7, y: 1.55, z: 1.75 } : { x: 0.6, y: 1.6, z: 0.9 };
    glideTo({ ...p, ...aim(new THREE.Vector3(p.x, p.y, p.z), vw / vh > 1 ? new THREE.Vector3(-2.15, 1.42, -2.3) : new THREE.Vector3(-3.6, 1.25, -0.5)), fov: vw / vh > 1 ? 62 : 80, ox: 0, oy: 0 }, 2.2);
    show = { t: 0, bell: false, petals: false }; engine.paper = 0;
    for (let i = 0; i < 22; i++) tap(2.5 + i * 0.16, 0.05 + (i % 2) * 0.03, 500 + (i % 4) * 240);
    tone(62, 2.3, 4.5, 0.06, 'triangle'); tap(2.2, 0.2, 300);
  }
  function runShow(dt) {
    const s = show; s.t += calm ? dt * 4 : dt;
    const r = (a, b) => smooth(clamp((s.t - a) / (b - a), 0, 1));
    engine.lever = r(1.9, 2.4) - r(6.4, 7.2); engine.power = r(2.2, 3.4) - r(7, 9) * 0.75; engine.paper = r(4.4, 6.6); dawnGoal = 1;
    if (s.t > 2.2 && dawn < 1) { dawn = Math.min(1, dawn + dt * (calm ? 2 : 0.2)); }
    if (s.t > 6.5 && !s.bell) { s.bell = true; bell(0); bell(0.35); if (!calm) room.celebrate();
      if (vw <= vh) glideTo({ x: 0.7, z: 2.4, ...aim(new THREE.Vector3(0.7, 1.6, 2.4), new THREE.Vector3(-0.3, 1.45, -3.5)) }, 2.2); }
    if (s.t > 9 && !s.end) {
      s.end = true; save.done = true; store(); count('Your copy of the résumé is ready.'); mode = 'finale'; document.body.classList.remove('showing'); document.body.classList.add('reading');
      $('body').innerHTML = `<h2 id="ptitle" tabindex="-1">Good morning. Your copy is ready.</h2><p class="role">Prateek Rathore, Engineering Manager</p><p>From a first Android app to leading a banking data platform, with two Claude architect certifications and two apps of my own along the way. If you are building something, I would like to hear about it.</p>
        <p class="links"><a class="btn" href="mailto:p.rathore.2903@gmail.com">Email me</a><button class="btn quiet" data-do="resume">Read the résumé</button></p>${contact(false)}<p class="foot"><button class="text" data-do="close">Stay a while</button><button class="text" data-do="again">Start over</button></p>`;
      $('panel').hidden = false; $('panel').scrollTop = 0;
      const pr = $('panel').getBoundingClientRect(); glideTo(wide() ? { ox: pr.width / 2 } : { oy: pr.height / 2 }, 1.2); $('ptitle').focus({ preventScroll: true });
    }
    if (s.t > 9.5) { show = null; engine.lever = 0; engine.power = 0.25; }
  }

  // Input: drag to look, click to go, keys to walk
  const keys = new Set(), view = $('view'), ray = new THREE.Raycaster(), mouse = new THREE.Vector2();
  let drag = null, hover = null, cursor = null;
  const ringGeo = new THREE.RingGeometry(0.11, 0.14, 48), ring = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color: '#ffd98a', transparent: true, opacity: 0.8, depthWrite: false }));
  ring.rotation.x = -Math.PI / 2; ring.visible = false; scene.add(ring);
  const pick = (x, y) => {
    mouse.set((x / vw) * 2 - 1, -(y / vh) * 2 + 1); ray.setFromCamera(mouse, camera);
    const h = ray.intersectObjects(hits)[0], f = ray.intersectObject(room.floor)[0];
    return h ? { id: h.object.userData.id } : f ? { floor: f.point } : {};
  };
  view.addEventListener('pointerdown', (e) => { if (mode !== 'walk') return; drag = { x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, moved: false, id: e.pointerId }; try { view.setPointerCapture(e.pointerId); } catch {} });
  view.addEventListener('pointermove', (e) => {
    cursor = e.pointerType === 'mouse' ? [e.clientX, e.clientY] : null;
    if (!drag || e.pointerId !== drag.id || mode !== 'walk') return;
    if (!drag.moved && Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) < 7) return;
    drag.moved = true; if (glide) glide = null;
    const k = ((eye.fov * Math.PI) / 180 / vh) * (e.pointerType === 'mouse' ? 1.25 : 1.5);
    eye.yaw += (e.clientX - drag.x) * k; eye.pitch = clamp(eye.pitch + (e.clientY - drag.y) * k, -1.2, 1.1);
    drag.x = e.clientX; drag.y = e.clientY; hideCue();
  });
  const up = (e) => {
    const d = drag; drag = null; if (!d || d.moved || mode !== 'walk' || e.type === 'pointercancel') return;
    const p = pick(e.clientX, e.clientY);
    if (p.id) inspect(p.id); else if (p.floor) { walkTo = settle(p.floor.x, p.floor.z); ring.position.set(walkTo.x, 0.03, walkTo.z); hideCue(); }
  };
  view.addEventListener('pointerup', up); view.addEventListener('pointercancel', up);
  view.addEventListener('pointerleave', () => (cursor = null));
  const hideCue = () => { $('cue').hidden = true; };
  const moves = { KeyW: 1, KeyA: 1, KeyS: 1, KeyD: 1, ArrowUp: 1, ArrowDown: 1, ArrowLeft: 1, ArrowRight: 1 };
  addEventListener('keydown', (e) => {
    if ($('resume').open || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.code === 'Escape') return close();
    if (mode !== 'walk') return;
    if (moves[e.code]) { keys.add(e.code); walkTo = null; if (glide) glide = null; hideCue(); if (e.code.startsWith('Arrow')) e.preventDefault(); }
    else if ((e.code === 'KeyE' || (e.code === 'Enter' && document.activeElement === view)) && near) { e.preventDefault(); inspect(near); }
  });
  addEventListener('keyup', (e) => keys.delete(e.code)); addEventListener('blur', () => keys.clear());
  $('prompt').onclick = () => near && inspect(near);
  $('panel').addEventListener('click', (e) => {
    const d = e.target.closest('[data-do]')?.dataset.do; if (!d) return; wake();
    if (d === 'close') close(); if (d === 'run') run(); if (d === 'resume') readResume();
    if (d === 'again') { save.found = []; save.done = false; store(); engine.paper = 0; engine.power = 0; count('Starting over.'); close(); }
  });
  $('x').onclick = close;
  const readResume = () => { keys.clear(); $('resume').showModal(); };
  document.querySelectorAll('[data-resume]').forEach((b) => (b.onclick = readResume));
  $('resumeClose').onclick = () => $('resume').close();
  $('sound').onclick = () => { muted = !muted; wake(); $('sound').textContent = muted ? 'Sound off' : 'Sound on'; $('sound').setAttribute('aria-pressed', !muted); };
  $('clue').onclick = () => {
    if (mode !== 'walk') return;
    const next = FINDS.find((f) => !save.found.includes(f.id)), id = next ? next.id : 'machine', s = room.spots[id];
    walkTo = null; const p = standAt(id), at = settle(p.x * 0.55 + eye.x * 0.45, p.z * 0.55 + eye.z * 0.45);
    glideTo({ ...at, ...aim(new THREE.Vector3(at.x, 1.6, at.z), s.center) }, 1.3);
    $('cue').textContent = next ? next.clue : 'All fifteen cards are yours. The big yellow machine is waiting.'; $('cue').hidden = false;
  };
  $('enter').onclick = () => {
    wake(); tap(0, 0.15, 260); mode = 'walk'; document.body.classList.remove('intro'); $('start').hidden = true; $('hud').hidden = false;
    glideTo({ x: 0.55, y: 1.6, z: 1.9, yaw: 0.08, pitch: -0.1, fov: baseFov() }, 1.8);
    $('cue').textContent = matchMedia('(pointer: coarse)').matches ? 'Drag to look around. Tap the floor to walk, or tap anything that catches your eye.' : 'Drag to look around. Walk with W A S D or click the floor. Click anything that catches your eye.';
    if (notes.state.owner && notes.state.inbox.length) $('cue').textContent = `You have ${notes.state.inbox.length} ${notes.state.inbox.length === 1 ? 'note' : 'notes'} on the board, to the right of the Jaipur poster.`;
    $('cue').hidden = false; view.focus({ preventScroll: true });
  };

  let near = null, frames = 0, slow = 0, last = performance.now(), shadowWait = 0;
  const v = new THREE.Vector3(), dir = new THREE.Vector3();
  function update(dt, time) {
    if (glide) {
      const g = glide; g.t += dt / g.secs; const k = smooth(Math.min(1, g.t));
      for (const a in g.to) eye[a] = g.from[a] + (g.to[a] - g.from[a]) * k;
      if (g.t >= 1) { glide = null; g.then?.(); }
    } else if (mode === 'walk') {
      const has = (a, b) => keys.has(a) || keys.has(b);
      eye.yaw += ((keys.has('ArrowLeft') ? 1 : 0) - (keys.has('ArrowRight') ? 1 : 0)) * dt * 1.9;
      let f = (has('KeyW', 'ArrowUp') ? 1 : 0) - (has('KeyS', 'ArrowDown') ? 1 : 0), s = (keys.has('KeyD') ? 1 : 0) - (keys.has('KeyA') ? 1 : 0);
      let x = 0, z = 0; const sin = Math.sin(eye.yaw), cos = Math.cos(eye.yaw);
      if (f || s) { const l = Math.hypot(f, s); x = (-sin * f + cos * s) / l; z = (-cos * f - sin * s) / l; }
      else if (walkTo) { const dx = walkTo.x - eye.x, dz = walkTo.z - eye.z, l = Math.hypot(dx, dz); if (l < 0.06) walkTo = null; else { x = dx / l; z = dz / l; } }
      const px = eye.x, pz = eye.z;
      if (x || z) { const n = settle(eye.x + x * dt * 1.9, eye.z + z * dt * 1.9); eye.x = n.x; eye.z = n.z; if (walkTo && Math.hypot(n.x - px, n.z - pz) < dt * 0.25) walkTo = null; }
      eye.y += (1.6 - eye.y) * Math.min(1, dt * 6);
    }
    ring.visible = !!walkTo && mode === 'walk';
    const sway = mode === 'intro' && !calm ? Math.sin(time * 0.22) : 0;
    camera.position.set(eye.x + sway * 0.12, eye.y, eye.z); camera.rotation.set(eye.pitch, eye.yaw + sway * 0.025, 0, 'YXZ');
    camera.fov = eye.fov; camera.setViewOffset(vw, vh, eye.ox, eye.oy, vw, vh); camera.updateMatrixWorld();

    const shine = mode === 'inspect' && open !== 'machine' ? 0.9 * clamp(camera.position.distanceTo(room.spots[open].center), 0.25, 1.4) ** 1.5 : 0;
    reading.intensity += (shine - reading.intensity) * Math.min(1, dt * 4); reading.position.copy(camera.position); reading.position.y += 0.25;
    const before = dawn; if (show) runShow(dt); if (!show) dawn += (dawnGoal - dawn) * Math.min(1, dt * (calm ? 60 : 0.9));
    if (Math.abs(before - dawn) > 0.0001) room.setDawn(dawn);
    if (frames === 0 || (show && (shadowWait += dt) > 0.12)) { renderer.shadowMap.needsUpdate = true; shadowWait = 0; }
    room.tick(time, dt, calm, camera.position);
    for (const id in sparks) { const m = sparks[id]; if (m.visible) { const d = m.position.distanceTo(camera.position); m.material.opacity = (0.5 + 0.35 * Math.sin(time * 2.2 + m.userData.phase)) * (open === id ? 0 : 1); m.scale.setScalar(0.05 + d * 0.022); } }

    // What can be read from here? The mouse wins, then whatever is close and ahead.
    near = null; let label = '';
    if (mode === 'walk' && !glide && !drag?.moved) {
      camera.getWorldDirection(dir); let best = 0.8;
      for (const id in room.spots) {
        const s = room.spots[id]; v.subVectors(s.center, camera.position); const d = v.length(); v.divideScalar(d);
        const dot = v.dot(dir); if (d < 2.3 && dot > best) { best = dot; near = id; }
      }
      hover = cursor && !drag ? pick(...cursor).id || null : null; if (hover) near = hover;
      if (near) label = byId[near].name;
    }
    view.style.cursor = mode !== 'walk' ? 'default' : drag?.moved ? 'grabbing' : hover ? 'pointer' : 'grab';
    const pr = $('prompt');
    if (label) {
      v.copy(room.spots[near].center); const top = sparks[near]?.position.y ?? v.y + room.spots[near].size * 0.3; v.y = top; v.project(camera);
      if (pr.dataset.id !== near) { pr.dataset.id = near; $('pname').textContent = label; }
      pr.style.transform = `translate(-50%,-100%) translate(${clamp(((v.x + 1) / 2) * vw, 110, vw - 110)}px,${clamp(((1 - v.y) / 2) * vh - 14, 120, vh - 130)}px)`; pr.hidden = false;
    } else pr.hidden = true;
  }
  function frame(now) {
    if (api.paused) return;
    const dt = Math.min(0.05, (now - last) / 1000), real = now - last; last = now;
    update(dt, now / 1000); renderer.render(scene, camera); frames++;
    // Drop resolution on slow machines so walking stays smooth
    if (frames > 20 && real < 400 && !document.hidden) { slow = slow * 0.95 + real * 0.05; if (slow > 30 && ratio > 0.8 && frames % 60 === 0) { ratio = Math.max(0.75, ratio * 0.8); slow = 16; resize(); } }
    requestAnimationFrame(frame);
  }
  const api = (window.resumeRoom = { paused: false, eye, save, inspect, close, run, count, room, notes, renderer, scene, setDawn(d) { dawn = dawnGoal = d; room.setDawn(d); renderer.shadowMap.needsUpdate = true; }, stills(secs, dt = 0.05) { for (let t = 0; t < secs; t += dt) update(dt, 5 + t); renderer.shadowMap.needsUpdate = true; renderer.render(scene, camera); }, resume() { api.paused = false; last = performance.now(); requestAnimationFrame(frame); } });
  addEventListener('resize', resize); resize();
  count(); dawn = dawnGoal; room.setDawn(dawn); if (save.done) engine.paper = 1;
  await step('Warming up the lamps', 95);
  renderer.compile(scene, camera); renderer.shadowMap.needsUpdate = true; renderer.render(scene, camera);
  $('loading').hidden = true; $('enter').hidden = false; $('enter').textContent = save.found.length ? 'Back into the room' : 'Step inside';
  requestAnimationFrame(frame);
}

// The sheet the machine prints
function paperCanvas() {
  const c = document.createElement('canvas'), W = (c.width = 720), H = (c.height = 1008), g = c.getContext('2d');
  g.fillStyle = '#fffaf0'; g.fillRect(0, 0, W, H); g.fillStyle = '#17504d'; g.fillRect(0, 0, W, 26);
  g.fillStyle = '#1c2b2a'; g.font = '68px "Rozha One",serif'; g.fillText('Prateek Rathore', 48, 122);
  g.font = '500 30px Hind,sans-serif'; g.fillText('Engineering Manager, Claude Certified Architect', 50, 168);
  let y = 236;
  for (const f of ['badge', 'atom', 'stethoscope', 'bridge', 'phones', 'robot'].map((id) => FINDS.find((x) => x.id === id))) {
    const [co, ...when] = f.meta.split(', '); g.fillStyle = '#17504d'; g.font = '600 28px Hind,sans-serif'; g.fillText(co, 50, y);
    g.textAlign = 'right'; g.fillStyle = '#5b6a68'; g.font = '400 23px Hind,sans-serif'; g.fillText(when.join(', '), W - 50, y); g.textAlign = 'left';
    g.fillStyle = '#1c2b2a'; g.font = '400 24px Hind,sans-serif'; g.fillText(f.role, 50, y + 33); y += 88;
  }
  g.fillStyle = '#17504d'; g.fillRect(50, y - 26, W - 100, 2); y += 22;
  for (const [a, b] of SKILLS) { g.fillStyle = '#17504d'; g.font = '600 22px Hind,sans-serif'; g.fillText(a, 50, y); g.fillStyle = '#1c2b2a'; g.font = '400 20px Hind,sans-serif'; g.fillText(b, 170, y, W - 220); y += 37; }
  return c;
}
