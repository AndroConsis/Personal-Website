// Opens the built page with a stopped draw loop. steps: async (page, still) => {}
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), root = path.join(__dirname, '..');
module.exports = async (opts, steps) => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), c = await b.newContext({ viewport: { width: 1280, height: 720 }, ...opts, store: undefined, form: undefined }), p = await c.newPage();
  p.on('console', (m) => /GL Driver/.test(m.text()) || console.log('LOG', m.text())); p.on('pageerror', (e) => console.log('ERR', e.stack));
  // Tests never reach the real form: opts.form is the address the page gets instead ('' for none)
  const page = fs.readFileSync(path.join(root, 'dist/index.html'), 'utf8').replace(/const NOTES_ENDPOINT = '[^']*'/, `const NOTES_ENDPOINT = '${opts.form || ''}'`);
  await p.route('**/formspree.io/**', (r) => r.abort());
  await p.route('http://room.test/**', (r) => r.fulfill({ contentType: 'text/html', body: page }));
  await p.route('https://cdn.jsdelivr.net/npm/three@0.183.1/**', (r) => r.fulfill({ contentType: 'text/javascript', headers: { 'access-control-allow-origin': '*' }, body: fs.readFileSync(path.join(root, 'lib/node_modules/three', new URL(r.request().url()).pathname.split('three@0.183.1')[1])) }));
  if (opts.store) await p.addInitScript(opts.store.fn, opts.store.arg);
  await p.goto('http://room.test/', { waitUntil: 'domcontentloaded' });
  await p.waitForFunction('window.resumeRoom && !document.getElementById("enter").hidden', null, { timeout: 120000 });
  await p.evaluate(() => (resumeRoom.paused = true));
  const still = async (name, secs = 0.1) => { await p.evaluate((s) => resumeRoom.stills(s), secs); await p.waitForTimeout(700); await p.evaluate(() => resumeRoom.stills(0.05)); await p.screenshot({ path: path.join(root, 'shots', name + '.jpg'), type: 'jpeg', quality: 88, timeout: 60000 }); };
  try { await steps(p, still); } finally { await b.close(); }
};
