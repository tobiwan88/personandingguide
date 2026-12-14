/* TRMK V2 · S+ Tier Keynote Engine */
(() => {
  const stage = document.getElementById('deckStage');
  const slides = Array.from(document.querySelectorAll('.slide'));

  let slideIdx = 0;
  let stepIdx = 0;

  function fitStage() {
    const scale = Math.min(window.innerWidth / 1920, window.innerHeight / 1080);
    stage.style.transform = `scale(${scale})`;
  }
  window.addEventListener('resize', fitStage);
  fitStage();

  // =========================================================================
  // SLIDE 3: Realistic Log-Scale PPK2 Acquisition (1 uA .. 100 mA, 0 .. 500 ms)
  // Computed directly from data -> SVG coordinates so callouts never drift.
  // =========================================================================
  function buildPpk2Scope() {
    const svg = document.getElementById('ppk2Svg');
    if (!svg) return;

    const plotLeft = 110;
    const plotRight = 1680;
    const plotTop = 36;
    const plotBottom = 468;
    const plotW = plotRight - plotLeft;
    const plotH = plotBottom - plotTop;

    // 5 log decades: 1 uA (1e-3 mA) to 100 mA (1e2 mA)
    const minLog = -3; // 0.001 mA = 1 uA
    const maxLog = 2;  // 100 mA
    const tMax = 500;  // ms

    const xOf = (t) => plotLeft + (t / tMax) * plotW;
    const yOf = (ma) => {
      const lg = Math.log10(Math.max(ma, 0.001));
      const norm = (lg - minLog) / (maxLog - minLog);
      return plotBottom - norm * plotH;
    };

    // Deterministic realistic PPK2 current profile (mA)
    const samples = [];
    for (let i = 0; i <= 140; i++) {
      const t = (i / 140) * tMax;
      const jitter = Math.sin(i * 12.9898) * 0.04 + Math.cos(i * 7.233) * 0.03;
      let ma = 0.00203 * (1 + jitter * 1.6); // 2.03 µA deep sleep floor

      if (t >= 110 && t < 126) {
        // Wake-up + MEMS mic bias ramp
        ma = 1.8 + (t - 110) * 0.45 + jitter * 0.4;
      } else if (t >= 126 && t <= 322) {
        // 196ms audio capture + INT8 Cortex-M inference burst
        const burstEnv = (t > 240 && t < 292) ? 18.4 : 11.2;
        ma = burstEnv + Math.sin(t * 0.45) * 1.4 + jitter * 1.2;
      } else if (t > 322 && t <= 338) {
        // Tail down to sleep
        const u = (t - 322) / 16;
        ma = 11.0 * Math.pow(0.0002, u);
      }
      samples.push({ t, ma });
    }

    // Build path
    const pathEl = document.getElementById('ppk2Path');
    const d = samples
      .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${xOf(p.t).toFixed(1)},${yOf(p.ma).toFixed(1)}`)
      .join(' ');
    pathEl.setAttribute('d', d);

    // Find exact peak & sleep anchor points from the actual array
    let peakPt = samples[0];
    for (const s of samples) if (s.ma > peakPt.ma) peakPt = s;
    const sleepPt = samples.find((s) => s.t >= 415) || samples[samples.length - 1];

    // Anchor PEAK callout directly to peakPt
    const px = xOf(peakPt.t);
    const py = yOf(peakPt.ma);
    const peakDot = document.getElementById('peakDot');
    const peakLeader = document.getElementById('peakLeader');
    const peakLabel = document.getElementById('peakLabel');
    peakDot.setAttribute('cx', px.toFixed(1));
    peakDot.setAttribute('cy', py.toFixed(1));
    peakLeader.setAttribute('d', `M ${px.toFixed(1)},${py.toFixed(1)} L ${(px + 34).toFixed(1)},${(py - 34).toFixed(1)} H ${(px + 130).toFixed(1)}`);
    peakLabel.setAttribute('x', (px + 140).toFixed(1));
    peakLabel.setAttribute('y', (py - 28).toFixed(1));

    // Anchor SLEEP callout directly to sleepPt
    const sx = xOf(sleepPt.t);
    const sy = yOf(sleepPt.ma);
    const sleepDot = document.getElementById('sleepDot');
    const sleepLeader = document.getElementById('sleepLeader');
    const sleepLabel = document.getElementById('sleepLabel');
    const sleepLine = document.getElementById('sleepCursorLine');
    sleepDot.setAttribute('cx', sx.toFixed(1));
    sleepDot.setAttribute('cy', sy.toFixed(1));
    sleepLeader.setAttribute('d', `M ${sx.toFixed(1)},${sy.toFixed(1)} L ${(sx - 30).toFixed(1)},${(sy - 46).toFixed(1)} H ${(sx - 130).toFixed(1)}`);
    sleepLabel.setAttribute('x', (sx - 142).toFixed(1));
    sleepLabel.setAttribute('y', (sy - 40).toFixed(1));
    sleepLine.setAttribute('y1', sy.toFixed(1));
    sleepLine.setAttribute('y2', sy.toFixed(1));

    // Anchor Δt vertical cursors (110 ms .. 322 ms -> Δt = 212 ms)
    const c1 = xOf(110).toFixed(1);
    const c2 = xOf(322).toFixed(1);
    document.getElementById('cursorStart').setAttribute('x1', c1);
    document.getElementById('cursorStart').setAttribute('x2', c1);
    document.getElementById('cursorEnd').setAttribute('x1', c2);
    document.getElementById('cursorEnd').setAttribute('x2', c2);
    document.getElementById('cursorSpan').setAttribute('x1', c1);
    document.getElementById('cursorSpan').setAttribute('x2', c2);
    document.getElementById('cursorLabel').setAttribute('x', ((Number(c1) + Number(c2)) / 2).toFixed(1));
  }
  buildPpk2Scope();

  // Slide 2: Monumental Metric (103 °C -> 38 °C)
  function updateMetricSlide(step) {
    const el = document.getElementById('metricValue');
    const delta = document.getElementById('metricDelta');
    const state = document.getElementById('metricStateLabel');
    if (!el) return;
    if (step === 0) {
      el.textContent = '103 °C';
      el.classList.remove('resolved');
      delta.textContent = 'REV_A2 // AP2112K LDO @ 200 mA';
      state.textContent = 'THERMAL LIMIT EXCEEDED';
    } else {
      el.textContent = '38 °C';
      el.classList.add('resolved');
      delta.textContent = 'REV_A3 // BUCK CONVERTER · −65 K';
      state.textContent = 'VERIFIED ON BENCH';
    }
  }

  // Slide 4: PCB System Trace + Agent Iteration Log
  function updateTraceSlide(step) {
    document.querySelectorAll('[data-trace-step]').forEach((el) => {
      const s = Number(el.getAttribute('data-trace-step'));
      el.classList.toggle('trace-dim', s > step);
    });
    document.querySelectorAll('[data-log-step]').forEach((row) => {
      const s = Number(row.getAttribute('data-log-step'));
      row.classList.toggle('dim', s > step);
    });
    const u4Pin = document.getElementById('u4Pin1');
    if (u4Pin) {
      u4Pin.setAttribute('fill', step >= 3 ? '#00A859' : '#0077E6');
    }
  }

  function maxStepsFor(idx) {
    return Number(slides[idx].getAttribute('data-steps') || '0');
  }

  function render() {
    slides.forEach((s, i) => s.classList.toggle('active', i === slideIdx));
    if (slideIdx === 1) updateMetricSlide(stepIdx);
    if (slideIdx === 3) updateTraceSlide(stepIdx);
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
