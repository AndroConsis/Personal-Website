// Real mouse, keys and touch, with the draw loop running slowly in software
const assert = require('assert');
require('./open')({ viewport: { width: 640, height: 400 } }, async (p) => {
  const eye = () => p.evaluate(() => ({ ...resumeRoom.eye })), step = (s) => p.evaluate((s) => resumeRoom.stills(s, 0.1), s);
  await p.click('#enter'); await step(2.5);
  let a = await eye(); await p.mouse.move(300, 120); await p.mouse.down(); await p.mouse.move(400, 130, { steps: 4 }); await p.mouse.up(); let b = await eye();
  assert(b.yaw > a.yaw + 0.1, 'drag turns'); console.log('drag ok');
  await p.keyboard.down('KeyW'); await step(0.8); await p.keyboard.up('KeyW'); a = await eye(); assert(Math.hypot(a.x - b.x, a.z - b.z) > 0.5, 'W walks'); console.log('walk ok');
  await p.keyboard.down('KeyW'); await step(6); await p.keyboard.up('KeyW'); a = await eye(); assert(Math.abs(a.x) < 3.7 && Math.abs(a.z) < 3.2, 'walls hold'); console.log('walls ok', a.x.toFixed(2), a.z.toFixed(2));
  await p.evaluate(() => Object.assign(resumeRoom.eye, { x: 0.5, z: 1.5, yaw: 0, pitch: -0.4 })); await step(0.1);
  await p.mouse.click(500, 330); await step(3); b = await eye(); assert(Math.hypot(b.x - 0.5, b.z - 1.5) > 0.3, 'click floor walks'); console.log('floor click ok', b.x.toFixed(2), b.z.toFixed(2));
  await p.evaluate(() => Object.assign(resumeRoom.eye, { x: 2.2, z: -1.4, yaw: 0, pitch: 0 })); await p.mouse.move(5, 5); await step(0.1);
  console.log('prompt:', await p.textContent('#pname'), await p.isVisible('#prompt')); await p.keyboard.press('KeyE'); await step(2);
  console.log('panel:', await p.textContent('#ptitle'), '|', await p.textContent('#count')); await p.keyboard.press('Escape'); await step(1.2); assert(!(await p.isVisible('#panel'))); console.log('esc ok');
  await p.click('#clue'); await step(1.5); console.log('clue:', await p.textContent('#cue'));
  await p.click('#tools [data-resume]'); assert(await p.isVisible('#rname')); await p.screenshot({ path: 'shots/resume.jpg', type: 'jpeg' }); await p.click('#resumeClose'); console.log('resume ok');
  await p.reload(); await p.waitForFunction('window.resumeRoom && !document.getElementById("enter").hidden', null, { timeout: 90000 }); console.log('after reload:', await p.textContent('#enter'), await p.evaluate(() => resumeRoom.save.found.length));
});
