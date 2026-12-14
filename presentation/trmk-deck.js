/* TRMK V2 · S+ No-Card Presentation Engine */
(() => {
  const stage = document.getElementById('deckStage');
  const slides = Array.from(document.querySelectorAll('.slide'));
  const hud = document.getElementById('deckHud');

  let slideIdx = 0;
  let stepIdx = 0;

  // Responsive 1920x1080 scaling
  function fitStage() {
    const scale = Math.min(window.innerWidth / 1920, window.innerHeight / 1080);
    stage.style.transform = `scale(${scale})`;
  }
  window.addEventListener('resize', fitStage);
  fitStage();

  // Realistic PPK2 Current Trace (uA / mA profile) rendered from JSON array
  const ppk2TraceData = [
    { t: 0, ma: 0.002 }, { t: 8, ma: 0.002 }, { t: 14, ma: 0.002 },
    { t: 18, ma: 2.1 },  { t: 22, ma: 14.6 }, { t: 26, ma: 18.4 },
    { t: 30, ma: 15.2 }, { t: 34, ma: 4.8 },  { t: 38, ma: 0.002 },
    { t: 54, ma: 0.002 }, { t: 60, ma: 0.002 }, { t: 64, ma: 9.4 },
    { t: 68, ma: 12.1 }, { t: 72, ma: 8.8 },  { t: 76, ma: 0.002 },
    { t: 100, ma: 0.002 }
  ];

  function buildScopePath() {
    const pathEl = document.getElementById('ppk2Path');
    if (!pathEl) return;
    const W = 1712;
    const H = 500;
    const padBottom = 64;
    const maxMa = 20;
    const pts = ppk2TraceData.map((d) => {
      const x = (d.t / 100) * W;
      const y = H - padBottom - (d.ma / maxMa) * (H - padBottom - 40);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    });
    pathEl.setAttribute('d', 'M ' + pts.join(' L '));
  }
  buildScopePath();

  // Monumental Metric counter animation (103 °C -> 38 °C)
  function updateMetricSlide(step) {
    const el = document.getElementById('metricValue');
    const note = document.getElementById('metricStateLabel');
    if (!el || !note) return;
    if (step === 0) {
      el.textContent = '103 °C';
      el.classList.remove('resolved');
      note.textContent = 'REV_A2 // AP2112K LDO @ 200 mA';
    } else {
      el.textContent = '38 °C';
      el.classList.add('resolved');
      note.textContent = 'REV_A3 // BUCK + THERMAL REDESIGN';
    }
  }

  // Animated System Trace fragment steps (0..3)
  const traceCaptions = [
    'STEP 01 // CODE — Agent schreibt Firmware oder PCB-Diff.',
    'STEP 02 // FLASH — Build & Flash direkt auf reale Hardware.',
    'STEP 03 // MEASURE — PPK2 / Spektrogramm liefert echte Messwerte.',
    'STEP 04 // FIX — Loop iteriert bis Sleep-Strom und DRC passen.'
  ];

  function updateTraceSlide(step) {
    const nodes = document.querySelectorAll('[data-trace-step]');
    nodes.forEach((n) => {
      const s = Number(n.getAttribute('data-trace-step'));
      n.classList.toggle('trace-dim', s > step);
    });
    const cap = document.getElementById('traceCaptionText');
    if (cap) cap.textContent = traceCaptions[Math.min(step, traceCaptions.length - 1)];
  }

  function maxStepsFor(idx) {
    return Number(slides[idx].getAttribute('data-steps') || '0');
  }

  function render() {
    slides.forEach((s, i) => s.classList.toggle('active', i === slideIdx));
    if (slideIdx === 1) updateMetricSlide(stepIdx);
    if (slideIdx === 3) updateTraceSlide(stepIdx);

    const maxS = maxStepsFor(slideIdx);
    const stepStr = maxS > 0 ? ` · STEP ${stepIdx + 1}/${maxS + 1}` : '';
    hud.textContent = `0${slideIdx + 1} / 0${slides.length}${stepStr}`;
  }

  function next() {
    if (stepIdx < maxStepsFor(slideIdx)) {
      stepIdx++;
    } else if (slideIdx < slides.length - 1) {
      slideIdx++;
      stepIdx = 0;
    }
    render();
  }

  function prev() {
    if (stepIdx > 0) {
      stepIdx--;
    } else if (slideIdx > 0) {
      slideIdx--;
      stepIdx = maxStepsFor(slideIdx);
    }
    render();
  }

  window.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight' || e.key === ' ') {
      e.preventDefault();
      next();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      prev();
    } else if (e.key === 'Home') {
      slideIdx = 0; stepIdx = 0; render();
    } else if (e.key === 'End') {
      slideIdx = slides.length - 1; stepIdx = maxStepsFor(slideIdx); render();
    }
  });

  render();
})();
