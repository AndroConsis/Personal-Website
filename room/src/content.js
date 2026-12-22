// Everything the room says. Edit the words here; the models live in the models-*.js files.
// Facts come from the master profile behind the latest resumes (Dec 2026) and the projects page of www.prateekrathore.com.
const LINKS = {
  linkedin: 'https://linkedin.com/in/prateek-rathore',
  github: 'https://github.com/AndroConsis',
};
// On the website, notes are sent to this Formspree form, which emails them on. The address is public by design.
const NOTES_ENDPOINT = 'https://formspree.io/f/mbgyplqo';
// Fifteen finds. Each earns one punched card. `code` is what the card's holes spell.
const FINDS = [
  { id: 'poster', name: 'Jaipur poster', code: 'RTU JAIPUR', title: 'It starts in Jaipur', meta: 'B.Tech / B.E., Rajasthan Technical University',
    text: 'I studied engineering in the pink city. The colour of these walls comes from there too.', clue: 'Something pink and framed, to the right of the window.' },
  { id: 'certificates', name: 'Framed certificates', code: 'CCAR', title: 'Claude Certified Architect', meta: 'Professional and Foundations, Oct 2026',
    text: 'Both levels of Anthropic\u2019s architect certification, valid until Oct 2027. Also on this wall:',
    list: ['Google Cloud Certified Partner Specialist, Gemini Enterprise Agent Development', 'Google Cloud Certified Partner Specialist, Gemini Enterprise Deployment', 'Google Cloud skill badges in agents, Gemini and Model Armor', 'AWS Certified Cloud Practitioner', 'Java and Spring Framework, Udemy', 'Android Development Training, Seed Infotech'], clue: 'A wall of frames, to the left of the window.' },
  { id: 'robot', name: 'Tin robot', code: 'SANGHA', title: 'First job: Android', meta: 'Sangha Technologies, Dec 2014 to Apr 2015', role: 'Junior Software Developer',
    text: 'My career begins with native Android apps, built alongside a close team.', clue: 'The first souvenir on the bookcase has a key in its side.' },
  { id: 'phones', name: 'Four old phones', code: 'CONSISTENZA', title: 'One app, four phones', meta: 'Consistenza Technologies, Jul 2015 to Aug 2016', role: 'Mobile App Developer',
    text: 'I built cross-platform apps for Android, iOS, Windows and BlackBerry. Yes, all four at once.', clue: 'Look for 2015 on the bookcase. One of them still has a keyboard.' },
  { id: 'bridge', name: 'Model bridge', code: 'EDUCO', title: 'Bridging web and native', meta: 'Educo Technology, Aug 2016 to Jan 2017', role: 'Software Engineer',
    text: 'I delivered hybrid mobile apps with PhoneGap and the Android SDK: web code on one bank, a native phone on the other.', clue: 'It crosses 2016 on the bookcase.' },
  { id: 'stethoscope', name: 'Stethoscope', code: 'KRIXI', title: 'Software with a pulse', meta: 'Krixi Solutions, Mar 2017 to Dec 2017', role: 'Software Analyst',
    text: 'I led the delivery of Android and cross-platform apps for healthcare products.', clue: 'A doctor would reach for it. The bookcase, 2017.' },
  { id: 'atom', name: 'Orbiting sculpture', code: 'FIGMD', title: 'Going deep on React', meta: 'FIGmd, Jan 2018 to Sep 2021', role: 'Senior Software Developer',
    list: ['Built and shipped cross-platform mobile and web apps for healthcare data, with React Native and React', 'Set up CI pipelines and kept a clean, testable architecture with Redux and MobX'], clue: 'It never stops moving. The bookcase, 2018.' },
  { id: 'badge', name: 'EXL ID card', code: 'EXL', title: 'Where I work today', meta: 'EXL Service, Oct 2021 to present', role: 'Engineering Manager',
    text: 'I own technical delivery of a cloud-native Azure data platform for a global payment solutions provider.',
    list: ['Lead and mentor teams of 4 to 7 engineers', 'Led GitHub Copilot adoption, evaluated Claude Code and supported MCP integration, so AI-assisted engineering is a team habit', 'Built GraphQL APIs on Azure Synapse, including Power BI metrics', 'Redesigned a bulk export service to handle very large datasets in limited memory'], clue: 'It hangs from the edge of the desk.' },
  { id: 'monitor', name: 'Desktop monitor', code: 'PAYPAL EDQ', title: 'Data you can trust', meta: 'Project: PayPal EDQ',
    text: 'UX and React components for an enterprise data quality dashboard.', tags: ['React'], small: 'The screen is an illustration, not the real product.', clue: 'It lights up the left side of the desk.' },
  { id: 'truck', name: 'Electric pickup', code: 'RIVIAN BI', title: 'The solo build', meta: 'Project: Rivian BI dashboard',
    text: 'I was the sole developer of this full-stack analytics application.', tags: ['React'], clue: 'Four wheels, no exhaust. Bookcase, middle shelf.' },
  { id: 'suitcase', name: 'Travel suitcase', code: 'MAKEMYTRIP', title: 'Rewards for travellers', meta: 'Project: MakeMyTrip Ambassador',
    text: 'A referral and rewards mobile app that brings in new users and keeps them engaged.', tags: ['React Native'], clue: 'Packed and waiting by the door behind you.' },
  { id: 'scanner', name: 'Barcode scanner', code: 'KARE NURSE', title: 'Fewer steps on the ward', meta: 'Project: Kare Nurse app',
    text: 'Hospital workflow automation through barcode scanning.', tags: ['Android'], clue: 'Follow the red line on the middle shelf.' },
  { id: 'globe', name: 'Desk globe', code: 'LOKAL', title: 'What is near me?', meta: 'Project: Lokal app',
    text: 'A location-based service discovery platform. The pin on the globe is Pune, where I live.', clue: 'Somebody has pinned Pune. Bookcase, middle shelf.' },
  { id: 'laptop', name: 'Laptop', code: 'TIDY', title: 'Tidy, my Mac app', meta: 'Published on the Mac App Store', role: 'Solo developer and designer',
    text: 'It clears junk and caches, maps your disk, finds large files and uninstalls apps. Nothing is removed without your approval.', tags: ['Swift', 'SwiftUI', 'App Sandbox'],
    links: [['Get Tidy', 'https://apps.apple.com/app/tidy-disk-space-cleaner/id6817651013?mt=12'], ['About Tidy', 'https://www.prateekrathore.com/tidy/']], clue: 'It is open on the desk.' },
  { id: 'phone', name: 'Phone on a stand', code: 'SCANBOX', title: 'ScanBox, my iPhone app', meta: 'Published on the App Store', role: 'Solo developer and designer',
    text: 'Frame just the text you need and it lands on your clipboard. It reads 13 languages, entirely on the device.', tags: ['Swift', 'SwiftUI', 'Vision'],
    links: [['Get ScanBox', 'https://apps.apple.com/app/scanbox-ocr-text-scanner/id6759466941']], clue: 'Small, bright and leaning, on the right of the desk.' },
];
// Things worth a look that do not earn a card.
const EXTRAS = [
  { id: 'note', name: 'Handwritten note', title: 'A note on the desk', meta: 'From Prateek',
    text: 'I am an engineering manager with 11+ years in software and close to 5 years leading teams, across banking data, healthcare and analytics. Everything I have worked on is somewhere in this room. Each thing you find earns a card. Feed all fifteen to the yellow machine.' },
  { id: 'telephone', name: 'Red telephone', title: 'Call, write, say hello', meta: '', text: '', contact: true },
  { id: 'pad', name: 'Sticky-note pad', title: 'Leave me a note', meta: '', notes: true },
  { id: 'board', name: 'Notes board', title: 'Leave me a note', meta: '', notes: true },
  { id: 'machine', name: 'The build machine', title: 'The build machine', meta: 'Everything I build with', machine: true },
];
const SKILLS = [
  ['Full stack', 'Java, Spring Boot, React, React Native, TypeScript, JavaScript, Node.js, Swift'],
  ['AI', 'Claude Code, GitHub Copilot, MCP integration, agentic workflows, Google ADK, Gemini Enterprise'],
  ['Data', 'GraphQL, REST APIs, Kafka, Azure Synapse, Data Factory, SQL, Redis, Power BI'],
  ['Cloud', 'Azure, AKS, KEDA, AWS, Terraform, containers, CI/CD'],
  ['Leadership', 'Mentoring, Agile and Scrum, stakeholder management, parallel delivery'],
];
