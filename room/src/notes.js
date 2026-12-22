// Where visitors' notes go. On claude.ai they are kept in the page's own database: each person can
// read and write only their own, and the owner reads them all. On a website, set NOTES_ENDPOINT in
// content.js to a form-to-email address and they are posted there. With neither, the visitor gets an
// email to send, and nothing is ever called delivered unless it was saved.
function makeNotes(onChange) {
  const state = { mode: 'loading', owner: false, mine: [], inbox: [] };
  const late = (p, ms) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error('timeout')), ms))]);
  const clean = (n, doc) => ({ id: String(n?.id || ''), text: String(n?.text || '').slice(0, 280), name: String(n?.name || '').slice(0, 80), color: ['sun', 'rose', 'mint'].includes(n?.color) ? n.color : 'sun', at: Number(n?.at) || 0, doc });
  const read = (snap) => (snap.exists && Array.isArray(snap.data().list) ? snap.data().list.map((n) => clean(n, snap.id)) : []);
  const newest = (a, b) => b.at - a.at;
  let db = null, me = null;
  const ready = (async () => {
    await null; // let the caller finish setting up first
    // claude.ai blocks calls to other sites, so there the page's own store is always used
    if (NOTES_ENDPOINT && !window.claude?.use) { state.mode = 'post'; return onChange(state); }
    try {
      if (!window.claude?.use) throw new Error('no store');
      const [d, user] = await late(Promise.all([window.claude.use('db'), window.claude.use('user')]), 20000);
      me = d && user ? await user.id() : null;
      if (!me) throw new Error('no store');
      db = d; state.owner = (await user.canEdit()) === true;
      state.mode = 'db';
      if (state.owner) db.collection('notes').onSnapshot((s) => { state.inbox = s.docs.flatMap(read).sort(newest); onChange(state); }, () => {});
      else state.mine = read(await late(db.doc('notes/' + me).get(), 10000)).sort(newest);
    } catch { if (state.mode === 'loading') state.mode = 'none'; }
    onChange(state);
  })();
  const fresh = async (id) => {
    const snap = await late(db.doc('notes/' + id).get(), 10000);
    if (snap.metadata?.fromCache) throw new Error('not confirmed');
    return snap.exists && Array.isArray(snap.data().list) ? snap.data().list.map((n) => ({ ...n })) : [];
  };
  return {
    state, ready,
    async send({ text, name, color }) {
      const note = { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), text, name, color, at: Date.now() };
      if (state.mode === 'post') {
        const reply = name.match(/[^\s@,;<>()]+@[^\s@,;<>()]+\.[a-z]{2,}/i)?.[0]; // lets you answer the email directly
        const r = await late(fetch(NOTES_ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ name: name || 'No name', message: text, _subject: 'A new note from your room', ...(reply && { email: reply }) }) }), 15000);
        if (!r.ok) throw new Error('refused');
      } else if (state.mode === 'db') {
        const list = await fresh(me); if (list.length >= 20) throw new Error('full');
        await late(db.doc('notes/' + me).set({ list: [...list, note] }), 15000);
      } else throw new Error('no store');
      state.mine = [clean(note), ...state.mine]; onChange(state);
    },
    async remove(n) { const list = (await fresh(n.doc)).filter((x) => x.id !== n.id); await late(list.length ? db.doc('notes/' + n.doc).set({ list }) : db.doc('notes/' + n.doc).delete(), 15000); },
  };
}
