(() => {
// TRMK · Standalone, illustrative hardware instruments for the 1712 px keynote stage.
const paper = '#F3EEE4', ink = '#2A1F2D', muted = '#6B5F5A';
const gold = '#FFB703', fault = '#2A1F2D', pass = '#0063C2', bus = '#0063C2';
const dim = 'rgba(239,230,214,0.68)', cursor = '#FFB703';
const ease = 'cubic-bezier(0.22, 1, 0.36, 1)';
const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const repeat = (count, draw) => Array.from({ length: count }, (_, i) => draw(i)).join('');
const fmt = n => Number(n.toFixed(3));

function mount(host, name, styles, content) {
  host.innerHTML = `
    <style>
      .trmk-viz { width:100%; min-width:0; font:500 20px/1.3 'Fira Code',ui-monospace,monospace;
        font-variant-numeric:tabular-nums; container-type:inline-size }
      .trmk-viz > svg { width:100%; height:auto; display:block; font-family:inherit }
      .trmk-viz button { appearance:none; padding:0; margin:0; background:none; border:0;
        color:inherit; font:inherit; text-align:left; cursor:pointer; border-radius:0 }
      .trmk-viz button:focus-visible { outline:2px solid currentColor; outline-offset:4px }
      .slide:not(.active) .trmk-viz { visibility:hidden }
      ${styles}
      @media (prefers-reduced-motion: reduce) {
        .trmk-viz button, .trmk-viz button::before { transition:none !important }
      }
    </style>
    <div class="trmk-viz ${name}">${content}</div>`;
  const root = host.lastElementChild;
  // Let the deck own navigation keys, while Space still activates a focused button.
  root.addEventListener('keydown', event => {
    if (event.key === ' ' && event.target.matches('button')) event.stopPropagation();
  });
  return root;
}

const modes = [
  { name: 'FP32 baseline', avg: '18.4 mA', max: 64.2, sleep: 45.2, start: 52, dt: 380, days: 3 },
  { name: 'INT8 quantized', avg: '4.71 µA', max: 18.4, sleep: 2.03, start: 110, dt: 212, days: 142 },
  { name: 'Event triggered', avg: '2.48 µA', max: 14.1, sleep: 1.85, start: 180, dt: 94, days: 310 }
];

const left = 106, right = 1674, top = 64, bottom = 494;
const xOf = ms => fmt(left + ms * (right - left) / 500);
const yOf = ua => fmt(bottom - Math.log10(ua) * (bottom - top) / 5);

// Use nonuniform sample spacing to retain both edges, the exact peak and the sleep reference.
function profile({ start, dt, sleep, max }) {
  const end = start + dt, peak = max * 1000;
  const samples = [];
  function add(t, ua) {
    samples.push({ x: xOf(t), y: yOf(ua), t, ua });
  }
  const noise = i => Math.sin(2.36 * i) * 0.057 + Math.cos(5.07 * i) * 0.035;
  for (let i = 0; i < 24; i++) add((start - 0.6) * i / 23, sleep * (1 + noise(i)));
  for (let i = 0; i <= 104; i++) {
    // Bias ramp, sample acquisition, compute bursts, writeback and power-down.
    let fraction;
    if (i < 9) fraction = 0.045 + i * 0.027;
    else if (i < 56) fraction = 0.28 + (i % 9 < 2 ? 0.19 : 0) + 0.036 * Math.sin(i);
    else if (i < 85) fraction = 0.82 - (i % 6 === 0 ? 0.29 : 0) + 0.055 * Math.cos(i);
    else if (i < 98) fraction = 0.31 - (i % 4 === 1 ? 0.17 : 0);
    else fraction = 0.21 * Math.pow(0.55, i - 98);
    add(start + dt * i / 104, i === 68 ? peak : peak * fraction * (1 + noise(i)));
  }
  const sleepIndex = samples.length + 3;
  for (let i = 0; i < 31; i++) {
    add(end + 0.6 + (500 - end - 0.6) * i / 30, sleep * (i === 3 ? 1 : 1 + noise(i + 24)));
  }
  return { samples, sleep: samples[sleepIndex] };
}

// Integrate the same log-linear segments as the scrubber. µA · ms = nC.
// AVG and life are scenario-level estimates, independent of this short window.
function windowCharge(samples) {
  let nc = 0;
  for (let i = 1; i < samples.length; i++) {
    const a = samples[i - 1], b = samples[i];
    const mean = a.ua === b.ua ? a.ua : (b.ua - a.ua) / Math.log(b.ua / a.ua);
    nc += (b.t - a.t) * mean;
  }
  return nc / 1e6; // mC
}

function graticule() {
  const labels = ['1 µA', '10 µA', '100 µA', '1 mA', '10 mA', '100 mA'];
  let major = '', minor = '', ticks = '', text = '';
  labels.forEach((value, i) => {
    const y = yOf(10 ** i);
    major += `M${left} ${y}H${right}`;
    ticks += `M${left - 8} ${y}h8`;
    text += `<text x="${left - 17}" y="${y + 6}" text-anchor="end">${value}</text>`;
    if (i < 5) {
      for (let n = 2; n < 10; n++) {
        const yy = yOf(n * 10 ** i);
        ticks += `M${left - 4} ${yy}h4`;
        if (n === 2 || n === 5) minor += `M${left} ${yy}H${right}`;
      }
    }
  });
  for (let ms = 0; ms <= 500; ms += 10) {
    const x = xOf(ms);
    ticks += `M${x} ${bottom}v${ms % 50 ? 5 : 10}`;
    if (ms % 50 === 0) {
      major += `M${x} ${top}V${bottom}`;
      text += `<text x="${x}" y="529" text-anchor="middle">${ms} ms</text>`;
    } else minor += `M${x} ${top}V${bottom}`;
  }
  return `<g stroke="${paper}" stroke-width="1">
    <path d="${minor}" opacity=".065"/><path d="${major}" opacity=".16"/>
    <path d="${ticks}" opacity=".52"/></g><g fill="${dim}" font-size="17">${text}</g>`;
}

function leader(point, color, label) {
  return `<g transform="translate(${point.x} ${point.y})">
    <path d="M0 0l34 -34h16" stroke="${color}" stroke-width="2"/>
    <circle r="6" fill="${color}" stroke="${ink}" stroke-width="2"/>
    <text x="58" y="-28" fill="${paper}" font-size="18" font-weight="600">${label}</text>
  </g>`;
}

const scopeStyles = `
  .trmk-scope { color:${paper}; background:${ink} }
  .trmk-scope .modes, .trmk-scope .meters { display:flex; align-items:baseline }
  .trmk-scope .modes { gap:3cqw; margin-bottom:1.6cqw; font-size:1.17cqw; color:${dim} }
  .trmk-scope .modes button { border-bottom:2px solid transparent; padding:.65cqw 0;
    transition:color 220ms ${ease}, border-color 220ms ${ease} }
  .trmk-scope .modes button:hover, .trmk-scope .modes button[aria-pressed=true] { color:${paper} }
  .trmk-scope .modes button[aria-pressed=true] { border-color:${gold} }
  .trmk-scope .modes span { margin-left:auto; font-size:.99cqw }
  .trmk-scope .meters { margin-top:1.35cqw; justify-content:flex-start; gap:2.4cqw; font-size:1.05cqw; color:${dim} }
  .trmk-scope .meters small { margin-right:.6cqw; opacity:.8; font-size:.9cqw }
  .trmk-scope .meters span:last-child { order:-1; margin-right:auto; color:${gold}; font-size:4.6cqw; font-weight:600; line-height:1 }
  .trmk-scope .meters span:last-child small { font-size:1.05cqw; color:${dim}; opacity:1 }
  .trmk-scope .scrub-target { cursor:crosshair; touch-action:pan-y }
`;

function initInteractivePpk2Scope(containerEl) {
  const root = mount(containerEl, 'trmk-scope', scopeStyles, `
    <div class="modes" role="group" aria-label="Acquisition mode">
      ${modes.map(m => `<button type="button">${m.name}</button>`).join('')}
      <span>500 ms window</span>
    </div>
    <svg viewBox="0 0 1712 544" fill="none" role="img">
      ${graticule()}
      <g class="data"></g>
      <g class="probe" visibility="hidden" pointer-events="none">
        <path stroke="${paper}" stroke-width="1.5" d="M0 ${top}V${bottom}"/>
        <circle r="6" stroke="${paper}" stroke-width="2.5" fill="${ink}"/>
        <text font-size="18" fill="${paper}" stroke="${ink}" stroke-width="7" paint-order="stroke"></text>
      </g>
      <rect class="scrub-target" x="${left}" y="${top}" width="${right-left}" height="${bottom-top}" fill="transparent"/>
    </svg>
    <div class="meters" aria-live="polite"></div>`);
  const buttons = [...root.querySelectorAll('button')];
  const svg = root.querySelector('svg'), data = svg.querySelector('.data');
  const target = svg.querySelector('.scrub-target'), probe = svg.querySelector('.probe');
  const readout = probe.querySelector('text');
  let samples, draw, active;

  function triggerDraw() {
    draw?.cancel();
    if (reduceMotion() || !data.animate || probe.getAttribute('visibility') === 'visible') return;
    draw = data.animate([{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)' }],
      { duration: 1200, easing: ease });
  }

  function setMode(index) {
    if (!Number.isInteger(index) || !modes[index] || active === index) return;
    active = index;
    buttons.forEach((button, i) => button.setAttribute('aria-pressed', i === index));
    const mode = modes[index];
    const capture = profile(mode);
    samples = capture.samples;
    const peak = samples.reduce((a, b) => a.ua > b.ua ? a : b);
    const sleep = capture.sleep;
    const a = xOf(mode.start), b = xOf(mode.start + mode.dt), mid = (a + b) / 2;
    const d = samples.map((p, i) => `${i ? 'L' : 'M'}${p.x} ${p.y}`).join('');
    data.innerHTML = `
      <path d="M${a} 27V${bottom}M${b} 27V${bottom}" stroke="${dim}" stroke-dasharray="6 6"/>
      <path d="M${a} 26H${mid - 78}M${mid + 78} 26H${b}M${a + 9} 20l-9 6 9 6M${b - 9} 20l9 6 -9 6" stroke="${paper}" stroke-width="1.5"/>
      <text x="${mid}" y="33" fill="${paper}" text-anchor="middle">Δt ${mode.dt} ms</text>
      <path d="M${left} ${sleep.y}H${right}" stroke="${cursor}" stroke-dasharray="8 6" stroke-width="1.5"/>
      <path class="wave" d="${d}" stroke="${gold}" stroke-linejoin="round" stroke-width="3.5"/>
      ${leader(peak, gold, `PEAK ${mode.max} mA`)}
      ${leader(sleep, cursor, `SLEEP ${mode.sleep} µA`)}`;
    svg.setAttribute('aria-label', `${mode.name}, ${mode.dt} ms active, peak ${mode.max} mA, sleep ${mode.sleep} µA`);
    const qmc = windowCharge(samples);
    const avgUa = mode.sleep + qmc * 1000 / 600;
    const lifeDays = 16000 / avgUa / 24;
    root.querySelector('.meters').innerHTML = `
      <span title="Average over a 10-minute cycle with one wake-up"><small>avg, 1 wake / 10 min</small>${avgUa.toFixed(2)} µA</span>
      <span><small>peak</small>${mode.max} mA</span>
      <span title="Integrated charge over the 500 ms window"><small>Q per wake</small>${qmc.toFixed(2)} mC</span>
      <span title="16 mAh cell, no self-discharge"><small>est. life, 16 mAh cell</small>${Math.round(lifeDays)} days</span>`;
    if (probe.getAttribute('visibility') === 'visible') scrub(probeX);
    triggerDraw();
  }

  let probeX;
  function scrub(x) {
    draw?.cancel();
    probeX = Math.max(left, Math.min(right, x));
    const i = samples.findIndex(p => p.x >= probeX);
    const a = samples[Math.max(0, i - 1)], b = samples[i];
    const u = i === 0 ? 0 : (probeX - a.x) / (b.x - a.x);
    const y = a.y + (b.y - a.y) * u;
    const ua = a.ua * (b.ua / a.ua) ** u;
    const current = ua >= 1000 ? (ua / 1000).toFixed(1) + ' mA' : ua.toFixed(2) + ' µA';
    const flip = probeX > right - 360;
    probe.setAttribute('transform', `translate(${probeX} 0)`);
    probe.setAttribute('visibility', 'visible');
    probe.querySelector('circle').setAttribute('cy', y);
    readout.setAttribute('x', flip ? -14 : 14);
    readout.setAttribute('text-anchor', flip ? 'end' : 'start');
    // Keep the text clear of both the compute ripple and the sleep leader.
    readout.setAttribute('y', y < 250 ? y + 90 : y - 72);
    readout.textContent = `t = ${Math.round(a.t + u * (b.t - a.t))} ms // I = ${current}`;
  }
  function pointer(event) {
    const matrix = svg.getScreenCTM();
    if (matrix) scrub(new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse()).x);
  }
  target.addEventListener('pointermove', pointer);
  target.addEventListener('pointerdown', pointer);
  for (const type of ['pointerleave', 'pointercancel']) {
    target.addEventListener(type, () => probe.setAttribute('visibility', 'hidden'));
  }
  buttons.forEach((button, index) => button.addEventListener('click', () => {
    setMode(index);
    containerEl.dispatchEvent(new CustomEvent('trmk:modechange', {
      bubbles: true, detail: { index, ...modes[index] }
    }));
  }));
  setMode(1);
  return { setMode, triggerDraw };
}

const iterations = [
  { patch: 'Baseline', current: 45.2, issue: 'UART clock leak', detail: '+43 µA',
    action: 'Gate the UART before sleep', pin: 0, states: ['active', 'clock', 'stuck high'] },
  { patch: 'Gate UART', current: 11.8, issue: 'I2C pull-up floating', detail: 'SCL',
    action: 'Restore the I2C pull-up', pin: 1, states: ['active', 'noisy', 'retrigger'] },
  { patch: 'Bias SCL', current: null, issue: 'Pad clearance (DRC)', detail: '0.12mm',
    action: 'Increase pad clearance', pin: 2, states: ['halted', 'idle', 'no capture'] },
  { patch: 'Fix gap', current: 2.03, issue: 'Verified', detail: '2.03 µA',
    action: 'Capture clean, export the board', states: ['idle', 'gated', 'sleep'] }
];

const centers = [175, 629, 1083, 1537];
const chipNames = ['Agent', 'Flash', 'Scope', 'Verify'];
const spline = 'calcMode="spline" keyTimes="0;1" keySplines="0.22 1 0.36 1"';

function footprint(x, i) {
  const pins = repeat(6, n => `M-131 ${75 + 18*n}h15M116 ${75 + 18*n}h15`)
    + repeat(10, n => `M${18*n - 81} 48v12M${18*n - 81} 180v12`);
  return `<g class="chip" transform="translate(${x} 0)" style="transition:opacity 420ms ${ease}">
    <text y="25" fill="${ink}" font-size="21">U${i + 1} · ${chipNames[i]}</text>
    <path d="${pins}" stroke="${ink}" stroke-width="4"/>
    <path d="M-116 73l13 -13H116V180H-116Z" fill="${paper}" stroke="${ink}" stroke-width="2.5"/>
    <circle class="pin-one" cx="-98" cy="79" r="5" fill="${bus}"/>
    <g class="silk"></g>
  </g>`;
}

function packet(d, delay, color = bus) {
  if (reduceMotion()) return '';
  return `<circle r="5.5" fill="${color}" stroke="${paper}" stroke-width="1.5">
    <animateMotion path="${d}" dur="1200ms" begin="-${delay}ms" repeatCount="indefinite" ${spline}/>
  </circle>`;
}

// Differential pair with equal-length 45° jogs. The via on the upper lane is
// also the physical test point used by the failure annotation.
function pair(x, i) {
  const mid = x + 227;
  const lane = (y, inset) => `M${x+131} ${y}h${37+inset}l25 25h${68-2*inset}l25 -25H${x+323}`;
  const plus = lane(111, 4), minus = lane(129, -4);
  return `<g>
    <path d="${plus} ${minus}" stroke="${bus}" stroke-width="3.5" stroke-linejoin="miter"/>
    <circle cx="${mid}" cy="136" r="6" stroke="${bus}" stroke-width="3" fill="${paper}"/>
    <circle cx="${mid}" cy="154" r="6" stroke="${bus}" stroke-width="3" fill="${paper}"/>
    ${packet(plus, 1000 - 300*i)}${packet(minus, 940 - 300*i)}
  </g>`;
}

function faultMarker(row) {
  if (row.pin == null) return '';
  const x = centers[row.pin] + 227;
  return `<g transform="translate(${x} 136)" stroke="${fault}">
    <path d="M0 -10V-38l-18 -18v-14" stroke-width="2" stroke-dasharray="5 4"/>
    <circle r="10" stroke-width="2.5" fill="${paper}"/>
    <circle r="4" fill="${fault}" stroke="none"/>
    <g fill="${fault}" stroke="none" font-size="17" font-weight="600">
      <text y="-103">${row.issue}</text><text y="-81">${row.detail}</text>
    </g>
  </g>`;
}

function sparkline(current) {
  if (current == null) {
    return `<path d="M-82 109H82" stroke="${muted}" stroke-dasharray="5 6" stroke-width="2"/>
      <text y="154" fill="${fault}" font-size="23">DRC error</text>`;
  }
  // Common linear gain across captures. The same pulse train collapses toward the floor.
  const period = [0, .04, 0, .02, 0, .12, .78, .51, 1, .84, .93, .38, .32, .03, 0, .04];
  const d = repeat(81, i => `${i ? 'L' : 'M'}${i*3} ${fmt(48 - period[i%16] * current)}`);
  return `<svg x="-84" y="79" width="168" height="52" viewBox="0 0 168 52" overflow="hidden">
      <path d="${d}" stroke="${bus}" stroke-width="2.5">
        ${reduceMotion() ? '' : `<animateTransform attributeName="transform" type="translate"
          values="0 0;-48 0" dur="1200ms" repeatCount="indefinite" ${spline}/>`}
      </path>
    </svg>
    <text y="159" fill="${ink}" font-size="25" font-weight="600">${current} µA</text>`;
}

function chipLabels(row, step) {
  const ok = step === 3, halted = row.current == null;
  const caption = (title, detail) => `<text y="119" font-size="28" font-weight="600" fill="${ink}">${title}</text>
    <text y="151" font-size="17" fill="${muted}">${detail}</text>`;
  return [
    caption(row.patch, `Iteration ${step+1}`),
    caption(halted ? 'Hold' : 'Flash', halted ? 'DRC block' : 'SWD → MCU'),
    sparkline(row.current),
    `<text y="129" font-size="21" font-weight="600" fill="${ok ? pass : fault}">${ok ? 'pass · 2.03 µA' : halted ? 'fail · DRC' : `fail · ${row.current} µA`}</text>`
  ];
}

// Eight 16-bit windows per channel. Flat sections represent idle or gated lines.
function logicBits(step) {
  const low = '0'.repeat(16), high = '1'.repeat(16), clock = '10'.repeat(8);
  const data = '1001101110100100', noise = '1101000010111010';
  if (step === 2) return [low.repeat(8), high.repeat(8), low.repeat(8)];
  const swd = data + low + data + (step === 3 ? low.repeat(5) : low + data + low + data + low);
  if (step === 0) return [swd, (clock + high).repeat(4), high.repeat(8)];
  if (step === 1) return [swd, (noise + clock + noise + high).repeat(2), (high + low + noise + low).repeat(2)];
  return [swd, high + clock + high.repeat(6), high.repeat(2) + '1111000000000000' + low.repeat(5)];
}

function analyzer(step) {
  const bits = logicBits(step);
  const channels = ['SWDIO', 'I2C_SCL', 'SLEEP_IRQ'];
  const grid = repeat(17, i => `M${176 + 83*i} 286v134`);
  const lanes = channels.map((name, i) => {
    const y = 316 + 44*i;
    const alert = (step === 0 && i === 2) || (step === 1 && i === 1);
    const color = alert ? fault : step === 2 ? muted : bus;
    const samples = bits[i];
    let d = `M176 ${samples[0] === '1' ? -11 : 11}`;
    for (let j = 1; j < samples.length; j++) {
      if (samples[j] !== samples[j-1]) d += `H${176 + j * 10.375}V${samples[j] === '1' ? -11 : 11}`;
    }
    return `<g transform="translate(0 ${y})">
      <text x="0" y="6" fill="${ink}">${name}</text>
      <path d="M176 11H1504" stroke="${ink}" opacity=".14"/>
      <path d="${d}H1504" stroke="${color}" stroke-width="2.5"${alert ? ' stroke-dasharray="6 4"' : ''}/>
      <text x="1712" y="6" fill="${alert ? fault : muted}" text-anchor="end">${iterations[step].states[i]}</text>
    </g>`;
  }).join('');
  return `<g text-anchor="start" font-size="18">
    <path d="${grid}" stroke="${ink}" opacity=".14" stroke-dasharray="3 4"/>
    <text y="276" fill="${muted}" font-size="16">Logic analyzer</text>
    <path d="M176 270H1504" stroke="${ink}" opacity=".24"/>
    <text x="1712" y="276" font-size="16" text-anchor="end" fill="${muted}">Iteration ${step+1} · 3 channels</text>
    ${lanes}
  </g>`;
}

const pcbStyles = `
  .trmk-pcb { color:${ink} }
  .trmk-pcb .iterations { margin-top:2cqw; padding-top:.9cqw; border-top:1px solid rgba(42,31,45,.14) }
  .trmk-pcb .iterations button { display:grid; align-items:center; width:100%; min-height:3.1cqw;
    grid-template-columns:2.6% 12% 9% 19% 23% 1fr; color:${muted}; font-size:1.2cqw;
    transition:color 220ms ${ease} }
  .trmk-pcb .iterations button::before { content:'→'; opacity:0; color:${bus}; transition:opacity 220ms ${ease} }
  .trmk-pcb .iterations button:hover::before { opacity:.58 }
  .trmk-pcb .iterations button[aria-pressed=true]::before { opacity:1 }
  .trmk-pcb .iterations button[aria-pressed=true] { color:${ink}; font-weight:600 }
  .trmk-pcb .iterations button[aria-pressed=true] span:first-child,
  .trmk-pcb .iterations button:hover span:first-child { color:${bus} }
  .trmk-pcb .iterations span:nth-child(2) { color:${ink}; text-decoration:line-through }
  .trmk-pcb .iterations button:last-child span:nth-child(2) { color:${pass}; text-decoration:none; font-weight:600 }
  .trmk-pcb .iterations span:last-child { font-size:1.1cqw }
`;

function initInteractivePcbLoop(containerEl) {
  const feedback = 'M1546 192v15l-24 24H190l-24 -24v-15';
  const root = mount(containerEl, 'trmk-pcb', pcbStyles, `
    <svg viewBox="0 0 1712 430" fill="none" text-anchor="middle" role="img">
      ${centers.slice(0, 3).map(pair).join('')}
      <path d="${feedback}M159 201l7 -9 7 9" stroke="${muted}" stroke-width="2"/>
      ${packet(feedback, 110, muted)}
      <text x="856" y="218" fill="${muted}" font-size="17" class="feedback"></text>
      ${centers.map(footprint).join('')}
      <g class="diagnostics"></g>
    </svg>
    <div class="iterations" role="group" aria-label="Iteration log">
      ${iterations.map((row, i) => `
        <button type="button" data-log-step="${i}">
          <span>Iteration ${i+1}</span><span>${i === 3 ? 'pass' : 'fail'}</span>
          <span>${row.current == null ? 'DRC 0.12 mm' : `sleep ${row.current} µA`}</span>
          <span>${row.issue}</span><span>${row.action}</span>
        </button>`).join('')}
    </div>`);
  const svg = root.querySelector('svg');
  const silk = svg.querySelectorAll('.silk');
  const pin = svg.querySelectorAll('.pin-one')[3];
  const buttons = [...root.querySelectorAll('button')];
  let active;
  function setStep(step) {
    if (!Number.isInteger(step) || !iterations[step] || active === step) return;
    active = step;
    const row = iterations[step];
    buttons.forEach((button, i) => { button.setAttribute('aria-pressed', i === step); button.style.opacity = i > step ? '.38' : ''; });
    chipLabels(row, step).forEach((label, i) => { silk[i].innerHTML = label; });
    pin.setAttribute('fill', step === 3 ? pass : bus);
    svg.querySelectorAll('.chip').forEach((chip, i) => { chip.style.opacity = i === step ? 1 : 0.38; });
    svg.querySelector('.feedback').textContent = step === 3 ? 'verified · loop closed' : `retry · ${iterations[step+1].patch.toLowerCase()}`;
    svg.querySelector('.diagnostics').innerHTML = faultMarker(row) + analyzer(step);
    svg.setAttribute('aria-label', `Iteration ${step+1}, ${row.issue}, ${row.detail}. ${row.action}. SWDIO, I2C_SCL, SLEEP_IRQ: ${row.states.join(', ')}.`);
  }
  buttons.forEach((button, step) => button.addEventListener('click', () => {
    setStep(step);
    // The host can sync its ArrowLeft/ArrowRight fragment index without a second key handler.
    containerEl.dispatchEvent(new CustomEvent('trmk:stepchange', { bubbles: true, detail: { step } }));
  }));
  setStep(0);
  return { setStep };
}

window.TRMKViz = { initInteractivePpk2Scope, initInteractivePcbLoop };
})();
