const phone = process.argv[2] === 'phone';
require('./open')(phone ? { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 } : {}, async (p, still) => {
  const n = phone ? 'p-' : 'd-';
  if (phone) await still('p-intro');
  await p.click('#enter'); await still(n + 'enter', 2.5);
  if (phone) { await p.evaluate(() => { resumeRoom.inspect('atom'); resumeRoom.stills(2.4, 0.2); }); await still('p-atom'); await p.evaluate(() => { resumeRoom.inspect('badge'); resumeRoom.stills(2.4, 0.2); }); await still('p-badge'); }
  await p.evaluate(() => { resumeRoom.inspect('machine'); resumeRoom.stills(2.4, 0.2); });
  await p.evaluate(() => resumeRoom.save.found.push('poster','certificates','robot','phones','bridge','stethoscope','atom','badge','monitor','truck','suitcase','scanner','globe','laptop','phone'));
  await p.evaluate(() => { resumeRoom.save.found = [...new Set(resumeRoom.save.found)]; resumeRoom.count(); resumeRoom.inspect('machine'); resumeRoom.stills(1.5, 0.2); });
  await p.click('[data-do=run]'); 
  await p.evaluate(() => resumeRoom.stills(2.9)); await still(n + 'fin1');
  await p.evaluate(() => resumeRoom.stills(5)); await still(n + 'fin2');
  await p.evaluate(() => resumeRoom.stills(3.5)); await still(n + 'fin3');
  await p.click('[data-do=close]'); await p.evaluate(() => { resumeRoom.stills(2); Object.assign(resumeRoom.eye, { x: 1.4, z: 3, yaw: 0.35, pitch: -0.25 }); }); await still(n + 'after');
  console.log(await p.evaluate(() => JSON.stringify(resumeRoom.renderer.info.render)), await p.textContent('#count'));
});
