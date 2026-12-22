const ids = process.argv[2].split(',');
require('./open')({ viewport: { width: 1000, height: 640 } }, async (p, still) => {
  await p.click('#enter'); await p.evaluate(() => resumeRoom.stills(2, 0.2));
  for (const id of ids) { await p.evaluate((i) => { resumeRoom.close(); resumeRoom.inspect(i); resumeRoom.stills(2.4, 0.2); }, id); await still('f-' + id); }
});
