// Puts src/ and assets/ together into one page: node build.js [output file]
const fs = require('fs'), path = require('path'), at = (...p) => path.join(__dirname, ...p);
const img = (f) => `data:image/${f.endsWith('png') ? 'png' : 'jpeg'};base64,` + fs.readFileSync(at('assets', f)).toString('base64');
const images = { globe: img('globe.jpg'), tidyScreen: img('tidy-screen.jpg'), tidyIcon: img('tidy-icon.png'), scanboxScreen: img('scanbox-screen.jpg'), scanboxIcon: img('scanbox-icon.png') };
const files = ['content.js', 'kit.js', 'models-machine.js', 'models-career.js', 'models-projects.js', 'models-desk.js', 'models-furniture.js', 'room.js', 'notes.js', 'main.js'];
const scripts = files.map((f) => `<script>\n// ${f}\n${fs.readFileSync(at('src', f), 'utf8')}</script>`).join('\n') + `\n<script>const ROOM_IMAGES = ${JSON.stringify(images)};</script>`;
const out = process.argv[2] ? path.resolve(process.argv[2]) : at('dist/index.html');
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, fs.readFileSync(at('src/page.html'), 'utf8').replace('<!--SCRIPTS-->', () => scripts));
console.log(out, Math.round(fs.statSync(out).size / 1024) + ' KB');
