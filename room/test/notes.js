// The notes pad as each kind of visitor: node test/notes.js owner|visitor|refused|none|post|postfail
const assert = require('assert'), who = process.argv[2];
const fn = (who) => {
  if (['none', 'post', 'postfail'].includes(who)) return;
  const docs = { 'u-ann': { list: [{ id: 'a1', text: 'Loved the tin robot. We are hiring in Pune, call me?', name: 'Ann, ann@example.com', color: 'rose', at: 1797900000000 }, { id: 'a2', text: '<img src=x onerror="window.bad=1"> hello', name: '<b>x</b>', color: 'mint', at: 1797900050000 }] } };
  window.docs = docs; let hear = null; const snap = (id) => ({ id, exists: !!docs[id], data: () => docs[id], metadata: { fromCache: false } }), tell = () => hear?.({ docs: Object.keys(docs).map(snap) });
  const db = { doc: (p) => { const id = p.split('/')[1]; return { get: async () => snap(id), set: async (d) => { if (who === 'refused') throw { code: 'invalid_argument' }; docs[id] = d; tell(); }, delete: async () => { delete docs[id]; tell(); } }; }, collection: () => ({ onSnapshot: (f) => { hear = f; setTimeout(tell, 10); } }) };
  window.claude = { use: async (n) => (n === 'db' ? db : { id: async () => 'u-me', canEdit: async () => who === 'owner' }) };
};
const site = who.startsWith('post'); let got = null;
require('./open')({ form: site && 'https://formspree.io/f/testform', viewport: { width: 1100, height: 720 }, store: { fn, arg: who } }, async (p, still) => {
  if (site) await p.route('https://formspree.io/f/testform', (r) => { got = r.request().postDataJSON() ?? got; r.fulfill({ status: who === 'post' ? 200 : 429, headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' }, contentType: 'application/json', body: '{"ok":true}' }); });
  await p.click('#enter'); await p.waitForTimeout(300); if (who === 'owner') { console.log('cue:', await p.textContent('#cue')); }
  await p.evaluate(() => { resumeRoom.stills(2, 0.2); resumeRoom.inspect(resumeRoom.notes.state.owner ? 'board' : 'pad'); resumeRoom.stills(2.4, 0.2); });
  if (who === 'visitor' || who === 'owner') await still('n-' + who + '1');
  if (who === 'owner') { assert(!(await p.evaluate('window.bad'))); assert.equal(await p.locator('.slip').count(), 2); await p.locator('.slip button').first().click(); await p.locator('.slip button').first().click(); await p.waitForTimeout(200); assert.equal(await p.locator('.slip').count(), 1); console.log('owner reads and removes ok'); return; }
  await p.fill('#noteText', 'Beautiful room, Prateek! Let us talk about the platform role next week.'); await p.keyboard.press('KeyW'); await p.fill('#noteName', 'Meera, meera@example.com'); await p.locator('.paper.mint').click(); await p.click('#noteSend'); await p.waitForTimeout(400);
  await p.evaluate(() => resumeRoom.stills(2, 0.2)); await still('n-' + who + '2'); const said = await p.textContent('#noteSay'); console.log(who, '->', said);
  if (who === 'visitor') { assert(/on the board/.test(said)); assert.equal(await p.evaluate(() => docs['u-me'].list[0].color), 'mint'); assert.equal(await p.inputValue('#noteText'), ''); assert.equal(await p.evaluate(() => resumeRoom.notes.state.inbox.length), 0); }
  else if (who === 'post') { assert(/on the board/.test(said)); assert.equal(got.email, 'meera@example.com'); assert(/platform role/.test(got.message)); console.log('posted', JSON.stringify(got)); }
  else { assert(!/on the board/.test(said)); assert(/mailto:/.test(await p.getAttribute('#noteSay a', 'href'))); assert(await p.inputValue('#noteText')); }
});
