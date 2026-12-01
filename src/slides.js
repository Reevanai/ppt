// Section accents: 0 = intro/outro, 1 = air & water, 2 = ergonomics, 3 = health, 4 = workstation
export const SECTIONS = [
  { name: 'CHAPTER 14', acc: '#2D5BFF' },
  { name: '01 — AIR, WATER & CLEANLINESS', acc: '#0AA5BA' },
  { name: '02 — ERGONOMICS', acc: '#4C9A2A' },
  { name: '03 — HEALTH PROBLEMS', acc: '#6B4CFF' },
  { name: '04 — WORKPLACE REQUIREMENTS', acc: '#F2541B' },
];

// Card poses in slide pixels (1280x720). s = scale, r* in radians.
const R = (x, y, s, rx, ry, rz) => ({ x, y, s, rx, ry, rz });
const right = (v = 0) => [
  R(1010, 380, 0.86, 0.18, -0.55, 0.14),
  R(1000, 360, 0.9, -0.12, -0.42, -0.1),
  R(1020, 400, 0.82, 0.25, -0.65, 0.22),
  R(990, 370, 0.88, 0.05, -0.35, -0.18),
][v % 4];
const corner = (v = 0) => [
  R(1165, 118, 0.42, 0.2, -0.5, -0.28),
  R(1175, 112, 0.4, -0.15, -0.65, 0.22),
  R(1160, 122, 0.43, 0.3, -0.35, -0.12),
][v % 3];

const ul = (items) => `<ul class="list r">${items.map((t) => `<li>${t}</li>`).join('')}</ul>`;
const ol = (items) => `<ol class="nlist">${items.map((t, i) => `<li class="r"><span class="n">0${i + 1}</span><span>${t}</span></li>`).join('')}</ol>`;
const grid = (items, cols = 3) => `<div class="grid c${cols}">${items.map(([a, b]) => `<div class="cell r"><div class="ct">${a}</div><div class="cd">${b}</div></div>`).join('')}</div>`;
const table = (rows) => `<div class="tbl"><div class="tr th r"><span>warning sign</span><span>cause</span><span>how to avoid</span></div>${rows.map((r) => `<div class="tr r"><span class="w">${r[0]}</span><span>${r[1]}</span><span>${r[2]}</span></div>`).join('')}</div>`;
const spec = (cols) => `<div class="spec c${cols.length}">${cols.map(([t, items]) => `<div class="sc r"><div class="st">${t}</div>${items.map((i) => `<div class="si"><span class="tick"></span>${i}</div>`).join('')}</div>`).join('')}</div>`;

export const SLIDES = [
  // 1
  { sec: 0, pose: R(960, 365, 1.18, 0.22, -0.62, 0.3), cls: 'title', html: `
    <div class="eb r">INFORMATION TECHNOLOGY · CODE 402 · CLASS X</div>
    <h1>workplace<br><b>quality</b><br>measures</h1>
    <p class="r sub">chapter 14 · unit 4<br><span>maintain a healthy, safe and secure working environment</span></p>` },
  // 2
  { sec: 0, pose: corner(0), html: `
    <div class="eb r">OBJECTIVES</div>
    <h2>by the end, <b>you can</b></h2>
    <div class="two">${ol([
      'explain how air and water quality are monitored',
      'list the guidelines for clean air and water',
      'explain why workplace cleanliness matters',
      'describe ergonomics and its warning signs',
      'describe health problems of long computer use',
      'list safety requirements for a computer workplace',
    ])}</div>` },
  // 3
  { sec: 0, pose: right(0), cls: 'narrow', html: `
    <div class="eb r">WHY IT MATTERS</div>
    <h2>a healthy office<br>is a <b>productive</b> one</h2>
    <p class="r">in tech-driven workplaces, a safe, healthy space protects both people and performance.</p>
    ${ol(['monitoring air and water quality', 'preventing pain, eye strain, stress', 'good ergonomic practices'])}` },
  // 4
  { sec: 1, pose: corner(1), html: `
    <div class="eb r">AIR QUALITY</div>
    <h2>how we <b>monitor</b> air</h2>
    <div class="steps s5"><div class="sl"></div>${['identify pollutants', 'install monitors', 'analyse the data', 'report findings', 'take corrective action'].map((t, i) => `<div class="step r"><span class="dot">${i + 1}</span><span>${t}</span></div>`).join('')}</div>
    <div class="aqi ui r"><span class="lab">TRY IT · AQI METER</span><input type="range" min="0" max="400" value="60" class="arange" aria-label="air quality index"><b class="aval">AQI 60 · good</b></div>
    <div class="chips r"><span class="lab">WE MONITOR</span><span class="chip">particulate matter</span><span class="chip">gases: CO, NO₂</span><span class="chip">VOCs (fumes)</span></div>` },
  // 5
  { sec: 1, pose: corner(2), html: `
    <div class="eb r">WATER QUALITY</div>
    <h2>how we <b>test</b> water</h2>
    <div class="flow r"><span>collect samples</span><i>→</i><span>test in lab or field</span><i>→</i><span>evaluate</span><i>→</i><span>report &amp; fix</span></div>
    <div class="ph r">
      <div class="phbar"><div class="safe"><span>drinking water · pH 6.5 – 8.5</span></div><div class="pin"><b></b></div></div>
      <div class="phn">${Array.from({ length: 15 }, (_, i) => `<span style="left:${(i/14*100).toFixed(3)}%">${i}</span>`).join('')}</div>
      <div class="phl"><span>acidic</span><span>neutral</span><span>basic</span></div>
    </div>
    <div class="tester r ui"><span class="lab">TRY A SAMPLE</span><button data-ph="2.2" data-n="lemon juice">lemon juice</button><button data-ph="7.2" data-n="tap water">tap water</button><button data-ph="8.1" data-n="sea water">sea water</button><button data-ph="10" data-n="soap water">soap water</button><span class="verdict"></span></div>
    <div class="chips r"><span class="lab">WE CHECK</span><span class="chip">pH</span><span class="chip">turbidity</span><span class="chip">metals &amp; bacteria</span><span class="chip">dissolved oxygen</span></div>` },
  // 6
  { sec: 1, pose: corner(0), html: `
    <div class="eb r">GUIDELINES</div>
    <h2>keeping air <b>clean</b></h2>
    ${grid([
      ['reduce emissions', 'limit industry and vehicle pollution'],
      ['clean energy', 'solar, wind and hydro power'],
      ['efficiency', 'energy-saving technology'],
      ['monitoring', 'check air with reliable sensors'],
      ['awareness', 'public transport and carpooling'],
      ['compliance', 'follow air quality laws'],
    ])}` },
  // 7
  { sec: 1, pose: corner(1), html: `
    <div class="eb r">GUIDELINES</div>
    <h2>keeping water <b>safe</b></h2>
    ${grid([
      ['protect sources', 'stop industrial and farm runoff'],
      ['manage waste', 'dispose of hazards safely'],
      ['treat water', 'remove contaminants before use'],
      ['test regularly', 'pH, turbidity, harmful substances'],
      ['conserve', 'reduce demand and waste'],
      ['educate', 'safe chemical disposal, less use'],
    ])}` },
  // 8
  { sec: 1, pose: corner(2), html: `
    <div class="eb r">CLEANLINESS</div>
    <h2>a clean desk is<br>a <b>safe</b> desk</h2>
    <p class="r wide">fewer germs, slips and falls. tools easy to find, rules followed, better image and morale.</p>
    ${grid([
      ['fire safety', 'less clutter, less fire risk'],
      ['visibility', 'clean, lit areas, fewer errors'],
      ['maintenance', 'tidy storage, fewer breakdowns'],
      ['image', 'shows professionalism'],
    ], 4)}` },
  // 9
  { sec: 2, pose: right(1), cls: 'narrow', html: `
    <div class="eb r">OFFICE ERGONOMICS</div>
    <h2>fit the job<br><b>to the person</b></h2>
    <p class="r big">ergonomics is designing objects and spaces to fit the <em>capabilities and limits</em> of the human body.</p>
    ${ul(['safe and comfortable at work, home, in vehicles', 'posture, movement and tool use', 'anatomy, physiology, psychology, engineering', 'less strain, better performance'])}` },
  // 10
  { sec: 2, pose: corner(0), html: `
    <div class="eb r">EARLY WARNING SIGNS · 1 / 2</div>
    <h2>listen to your <b>body</b></h2>
    ${table([
      ['neck &amp; shoulder pain', 'monitor height; slouching', 'monitor at eye level'],
      ['lower back pain', 'poor chair support', 'lumbar support, sit upright'],
      ['wrist pain', 'bad keyboard &amp; mouse spot', 'wrist rests, wrists straight'],
      ['leg discomfort', 'no legroom; wrong height', 'legroom, adjust chair'],
    ])}` },
  // 11
  { sec: 2, pose: corner(1), html: `
    <div class="eb r">EARLY WARNING SIGNS · 2 / 2</div>
    <h2>more signs to <b>watch</b></h2>
    ${table([
      ['eye strain', 'glare; poor lighting', 'angle screen, fix lighting'],
      ['muscle strain', 'lifting the wrong way', 'lift properly, get help'],
      ['upper back burning', 'no upper back support', 'document holder at eye level'],
      ['RSI', 'overusing keyboard &amp; mouse', 'breaks, ergonomic devices'],
    ])}` },
  // 12
  { sec: 2, pose: R(1003, 362, 0.5, 0, -0.55, 0), person3d: true, cls: 'diagram', html: `
    <div class="eb r">HEALTH &amp; SAFETY TIPS</div>
    <h2>sit <b>right</b></h2>
    <button class="postbtn ui r"><span class="dot"></span><span class="t">show bad posture</span></button>
    ${ol(['monitor at eye level', 'elbows at 90°', 'wrists straight', 'lumbar support', 'feet flat on the floor'])}
    <div class="warn3d"><span>✗ neck bent forward</span><span>✗ back slouched, no lumbar support</span><span>✗ legs stretched, feet off the rest</span></div>` },
  // 13
  { sec: 3, pose: right(2), cls: 'narrow', html: `
    <div class="eb r">MUSCULOSKELETAL PROBLEMS</div>
    <h2>when muscles<br><b>complain</b></h2>
    <p class="r big">problems in the <em>muscles, joints, tendons, ligaments and nerves</em>.</p>
    ${ul(['neck and shoulder pain', 'sore lower back', 'wrist and hand discomfort', 'muscle fatigue and tension'])}` },
  // 14
  { sec: 3, pose: corner(2), html: `
    <div class="eb r">PREVENTION</div>
    <h2>small habits, <b>big</b> difference</h2>
    ${grid([
      ['take breaks', 'every 30–60 min: stand and move'],
      ['stretch', 'neck, shoulders, wrists, back'],
      ['ergonomic tools', 'keep wrists in a natural position'],
      ['document holder', 'keeps papers at eye level'],
      ['20-20-20 rule', 'rests the eyes regularly'],
      ['stay healthy', 'water, balanced diet, exercise'],
    ])}` },
  // 15
  { sec: 3, pose: corner(0), html: `
    <div class="eb r">OCCUPATIONAL OVERUSE SYNDROME</div>
    <h2><b>OOS</b>: when repetition hurts</h2>
    <p class="r wide">also called RSI or WRMSDs. pain in muscles, tendons, nerves and soft tissue from repetitive movement.</p>
    ${spec([
      ['causes', ['repetitive movements', 'awkward postures', 'sustained force']],
      ['symptoms', ['pain and stiffness', 'numbness', 'tingling']],
      ['prevention', ['ergonomic workstation', 'regular breaks', 'posture training']],
    ])}
    <p class="r foot">e.g. carpal tunnel, tendonitis, bursitis. treat: rest, physio, medical care.</p>` },
  // 16
  { sec: 3, pose: right(3), cls: 'narrow', html: `
    <div class="eb r">LEGS &amp; FEET</div>
    <h2>give your legs<br>a <b>break</b></h2>
    <p class="r">caused by long standing, poor footwear, overuse and posture.</p>
    ${ul(['footrest if the chair won’t adjust', 'keep frequent items within reach', 'every hour: stand, stretch, walk', 'leg and foot stretches at the desk'])}` },
  // 17
  { sec: 3, pose: corner(1), spin: true, html: `
    <div class="eb r">EYE STRAIN · COMPUTER VISION SYNDROME</div>
    <h2>the <b>20-20-20</b> rule</h2>
    <div class="twenty">
      <div class="r"><b class="cnt">20</b><span>minutes</span></div>
      <div class="r"><b class="cnt">20</b><span>feet away</span></div>
      <div class="r"><b class="cnt">20</b><span>seconds</span></div>
    </div>
    <button class="eyebtn ui r"><span class="fill"></span><span class="t">start a 20-second eye break</span></button>
    <p class="r wide">symptoms: dry eyes, blurred vision, headaches. also use indirect light, adjust brightness and font, use a matte screen filter, keep the screen an arm’s length away, blink often, try anti-glare glasses.</p>` },
  // 18
  { sec: 3, pose: corner(2), html: `
    <div class="eb r">HEADACHES</div>
    <h2>headaches have <b>causes</b></h2>
    ${spec([
      ['causes', ['badly set chair or monitor strains the neck', 'poor lighting or glare strains the eyes', 'long screen time without breaks']],
      ['how to avoid', ['feet flat, knees at 90°', 'monitor at eye level, back supported', 'stay hydrated, eat a balanced diet']],
    ])}` },
  // 19
  { sec: 3, pose: right(0), cls: 'narrow', html: `
    <div class="eb r">OBESITY</div>
    <h2>sitting still<br><b>adds up</b></h2>
    <p class="r">excess body fat from long sitting, little exercise and unhealthy eating.</p>
    ${ul(['breaks for stretches or short walks', 'desks that encourage movement', 'nutritious snacks and meals at work', 'workshops on nutrition and stress'])}` },
  // 20
  { sec: 3, pose: corner(0), html: `
    <div class="eb r">STRESS DISORDERS</div>
    <h2>stress is a <b>signal</b></h2>
    <p class="r wide">symptoms: short attention span, poor concentration, dizziness, burnout.</p>
    ${grid([
      ['short breaks', 'every 30–60 minutes'],
      ['exercise', 'walk, jog or yoga'],
      ['balanced diet', 'less caffeine, sugar'],
      ['relax', 'breathing, meditation'],
      ['boundaries', 'work ≠ home time'],
      ['get help', 'talk to a counsellor'],
      ['plan', 'prioritise, set real goals'],
      ['sleep & water', 'rest well, stay hydrated'],
    ], 4)}` },
  // 21
  { sec: 3, pose: corner(1), html: `
    <div class="eb r">LAPTOPS &amp; SLEEP</div>
    <h2>screens follow you <b>home</b></h2>
    ${spec([
      ['laptop injuries', ['joined screen and keyboard hurt posture', 'external keyboard and mouse', 'laptop stand, ergonomic chair']],
      ['sleeping problems', ['blue light blocks melatonin', 'no screens before bed', 'read, music, stretch or meditate']],
    ])}
    <p class="r foot">laptops are for short use. for long hours, set up like a desktop.</p>` },
  // 22
  { sec: 4, pose: R(925, 330, 0.6, 0.4, 0.9, 0), explode: true, cls: 'narrow', html: `
    <div class="eb r">HEALTH &amp; SAFETY REQUIREMENTS</div>
    <h2>a workstation<br>that <b>works</b></h2>
    <p class="r">we spend most of the day here. it must be safe, hygienic and secure.</p>
    ${ul(['space to change position', 'adequate lighting', 'adjustable window coverings', 'room enough when shared'])}` },
  // 23
  { sec: 4, pose: corner(2), html: `
    <div class="eb r">WORKSTATION · 1 / 4</div>
    <h2>screen &amp; <b>keyboard</b></h2>
    ${spec([
      ['display screen', ['modern LED, clear text', 'big enough to read easily', 'well-spaced characters and lines', 'stable image, no flicker', 'high refresh rate']],
      ['keyboard', ['tilts, separate from screen', 'room in front to rest hands', 'matte surface, no glare', 'clear, legible keys', 'prevents arm and hand fatigue']],
    ])}` },
  // 24
  { sec: 4, pose: corner(0), html: `
    <div class="eb r">WORKSTATION · 2 / 4</div>
    <h2>desk &amp; <b>chair</b></h2>
    ${spec([
      ['work surface', ['space for all equipment', 'low-reflectance surface', 'flexible screen placement', 'easy to adjust']],
      ['work chair', ['stable, easy to move', 'holds a comfortable position', 'adjustable height', 'feet flat, or a footrest']],
    ])}` },
  // 25
  { sec: 4, pose: corner(1), html: `
    <div class="eb r">WORKSTATION · 3 / 4</div>
    <h2>space &amp; <b>light</b></h2>
    ${spec([
      ['space', ['room to change position', 'space to move through the day', 'desk space for equipment', 'room to reach tools']],
      ['lighting', ['bright enough to see clearly', 'good screen-to-background contrast', 'no glare on screens', 'minimal reflections']],
    ])}` },
  // 26
  { sec: 4, pose: corner(2), html: `
    <div class="eb r">WORKSTATION · 4 / 4</div>
    <h2>glare, <b>noise</b> &amp; heat</h2>
    ${spec([
      ['glare', ['use daylight wisely', 'max light, min glare', 'blinds set intensity', 'no glare discomfort']],
      ['noise', ['keep equipment noise low', 'noise-cancelling earphones if needed']],
      ['heat', ['devices that stay cool', 'no discomfort from overheating']],
    ])}` },
  // 27
  { sec: 4, pose: corner(0), html: `
    <div class="eb r">CAUTIONS</div>
    <h2>before you <b>open it up</b></h2>
    <div class="rows">${[
      ['surge protector', 'shields parts from static electricity'],
      ['UPS backup', 'stable power during outages'],
      ['remove jewellery', 'metal rings and watches discharge static'],
      ['unplug first', 'before any maintenance or upgrade'],
      ['cooling', 'heat sinks fitted and working'],
    ].map(([a, b], i) => `<div class="row r"><span class="n">0${i + 1}</span><span class="a">${a}</span><span class="b">${b}</span></div>`).join('')}</div>` },
  // 28
  { sec: 4, pose: corner(1), cls: 'cords', html: `
    <div class="eb r">CORDS &amp; WIRES</div>
    <h2>mind the <b>cords</b></h2>
    ${ol(['secure cords where people walk', 'hazard tape on cords across paths', 'keep water away from electricity', 'never touch equipment with wet hands'])}
    <div class="tape r"><span>CAUTION · TRIP HAZARD · CAUTION · TRIP HAZARD · CAUTION · TRIP HAZARD · CAUTION · TRIP HAZARD · CAUTION</span></div>` },
  // 29
  { sec: 0, pose: corner(2), html: `
    <div class="eb r">SUMMARY</div>
    <h2>the chapter in <b>three</b> lines</h2>
    ${spec([
      ['air &amp; water', ['monitor quality', 'follow clean air and water guidelines', 'keep the workplace clean']],
      ['ergonomics &amp; health', ['fit the job to the person', 'act on warning signs', 'prevent OOS, eye strain, stress']],
      ['safe workstation', ['right screen, keyboard, desk, chair', 'good space and lighting', 'care with power and cords']],
    ])}` },
  // 30
  { sec: 0, pose: R(960, 365, 1.18, 0.22, -0.62, 0.3), spin: true, cls: 'title', html: `
    <div class="eb r">CHAPTER 14 · WORKPLACE QUALITY MEASURES</div>
    <h1>thank<br><b>you</b></h1>` },
];

// ---------- inserted slides ----------
const NODES = {
  c: [640, 420, 'workplace quality', 'c'],
  h1: [330, 315, 'air & water', 'h'], h2: [950, 315, 'ergonomics', 'h'], h3: [345, 540, 'health', 'h'], h4: [935, 540, 'workstation', 'h'],
  a1: [150, 245, 'air quality', 'l'], a2: [150, 395, 'water & pH', 'l'], a3: [470, 230, 'cleanliness', 'l'],
  b1: [800, 228, 'definition', 'l'], b2: [1135, 268, 'warning signs', 'l'], b3: [1135, 400, 'sit right', 'l'],
  c1: [150, 480, 'eye strain', 'l'], c2: [165, 600, 'stress & sleep', 'l'], c3: [520, 610, 'OOS', 'l'],
  d1: [1090, 470, 'screen & keys', 'l'], d2: [1050, 605, 'desk & chair', 'l'], d3: [760, 610, 'cautions', 'l'],
};
const EDGES = [['c', 'h1'], ['c', 'h2'], ['c', 'h3'], ['c', 'h4'], ['h1', 'a1'], ['h1', 'a2'], ['h1', 'a3'], ['h2', 'b1'], ['h2', 'b2'], ['h2', 'b3'], ['h3', 'c1'], ['h3', 'c2'], ['h3', 'c3'], ['h4', 'd1'], ['h4', 'd2'], ['h4', 'd3']];
const ep = ([a, b]) => { const [x1, y1] = NODES[a], [x2, y2] = NODES[b]; const mx = (x1 + x2) / 2 + (y2 - y1) * 0.18, my = (y1 + y2) / 2 - (x2 - x1) * 0.12; return `M${x1} ${y1} Q${mx} ${my} ${x2} ${y2}`; };
const netSvg = `<svg class="net r" viewBox="0 0 1280 720" aria-hidden="true">
  <g class="edges">${EDGES.map((e, i) => `<path d="${ep(e)}" class="${e[0] === 'c' ? 'e1' : 'e2'}"/>`).join('')}</g>
  <g class="pulses">${EDGES.map((e, i) => `<circle r="${e[0] === 'c' ? 6 : 4}"><animateMotion dur="${e[0] === 'c' ? 1.8 : 2.6}s" begin="${(i * 0.23).toFixed(2)}s" repeatCount="indefinite" path="${ep(e)}"/></circle>`).join('')}</g>
  <g class="nodes">${Object.entries(NODES).map(([k, [x, y, t, kind]]) => `<g transform="translate(${x} ${y})"><g class="nd ${kind}"><circle r="${kind === 'c' ? 74 : kind === 'h' ? 16 : 8}"/>${kind === 'c' ? `<text y="-6">workplace</text><text y="22">quality</text>` : `<text y="${kind === 'h' ? 46 : 30}">${t}</text>`}</g></g>`).join('')}</g>
</svg>`;
export const EXTRA = {
  map: { sec: 0, pose: R(1165, 118, 0.38, 0.2, -0.5, -0.28), bot: { x: 1205, y: 360, yaw: -0.6 }, tpl: { a: { x: -30, y: 735, s: 0.8 }, b: { x: 1320, y: 735, s: 0.8 } }, cls: 'mapslide', react: '!', propName: 'molecule',
    note: 'Here is the whole chapter as one network. Everything connects to workplace quality. Four big branches: air and water, ergonomics, health problems, and the workstation itself. Watch how each branch splits into the smaller topics we will cover, one by one.',
    html: `<div class="eb r">CHAPTER MAP</div><h2>one chapter, <b>one network</b></h2>${netSvg}` },
};

EXTRA.demo = { sec: 2, pose: R(1003, 300, 0.5, 0, -0.55, 0), head: true, demo: 'monitor', cls: 'diagram demo', react: '?', propName: 'chair',
  tpl: { a: { x: -30, y: 735, s: 0.8 }, b: { x: 640, y: 770, s: 0.8 } },
  note: 'Let us try it live. I can drag this slider to move the monitor up and down. When the screen is too low, the neck bends forward and strains. When the top of the screen is at eye level, the neck stays relaxed. That is the position we want.',
  html: `<div class="eb r">TRY IT · LIVE DEMO</div>
    <h2>find your <b>eye level</b></h2>
    <p class="r">drag to move the monitor. the top of the screen should meet your eye line.</p>
    <div class="mctl ui r"><input type="range" min="-100" max="100" value="-80" class="mrange" aria-label="monitor height"><div class="mread"><span class="ang">neck angle 0°</span><span class="stat">neck strain</span></div></div>
    <svg class="fig r" viewBox="0 0 1280 720" aria-hidden="true">
      <g class="ln">
        <line x1="700" y1="650" x2="1230" y2="650"/>
        <line x1="880" y1="470" x2="1200" y2="470"/><line x1="1180" y1="470" x2="1180" y2="650"/>
        <rect x="868" y="458" width="72" height="9" rx="2"/><circle cx="815" cy="292" r="26"/>
        <line class="neck" x1="812" y1="320" x2="798" y2="500"/>
        <line x1="808" y1="350" x2="822" y2="450"/><line x1="822" y1="450" x2="880" y2="456"/>
        <line x1="798" y1="502" x2="905" y2="508"/><line x1="905" y1="508" x2="910" y2="640"/><line x1="910" y1="642" x2="955" y2="642"/>
        <line x1="762" y1="370" x2="770" y2="522" class="chair"/><line x1="765" y1="522" x2="880" y2="522" class="chair"/>
        <line x1="820" y1="522" x2="820" y2="605" class="chair"/><line x1="772" y1="612" x2="868" y2="612" class="chair"/>
      </g>
      <line class="eyeline" x1="842" y1="292" x2="1003" y2="292"/>
      <line class="sight" x1="842" y1="294" x2="1003" y2="300"/>
    </svg>` };
export const QUIZ = [
  { q: 'safe drinking water usually has a pH between…', a: ['2 and 4', '6.5 and 8.5', '9 and 11', '12 and 14'], c: 1 },
  { q: 'the 20-20-20 rule: every 20 minutes, look 20 feet away for…', a: ['5 seconds', '20 seconds', '2 minutes', '20 minutes'], c: 1 },
  { q: 'which device keeps power stable during an outage?', a: ['surge protector', 'heat sink', 'battery backup (UPS)', 'document holder'], c: 2 },
];
EXTRA.quiz = { sec: 0, pose: R(1165, 118, 0.38, 0.2, -0.5, -0.28), cls: 'quizslide', react: '?', propName: 'clock', bot: { x: 1195, y: 610, yaw: -0.6 }, tpl: { a: { x: -40, y: 740, s: 0.7 }, b: { x: 1330, y: 400, s: 0.8 } },
  note: 'Quick check before we finish! I will read each question and you shout out the answer. Then I will click it to see if the class got it right.',
  html: `<div class="eb r">QUICK CHECK</div><h2>pop <b>quiz</b></h2>
    <div class="quiz ui r"><div class="qtop"><span class="qn">question 1 / 3</span><span class="qdots"><i></i><i></i><i></i></span></div>
    <div class="qq"></div><div class="qa"></div><div class="qres"></div></div>` };
