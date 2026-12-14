/* TRMK V2 · S+ Tier Interactive Keynote Coordinator (works via file:// and http://) */
(() => {
  const { initAcousticTerrain3D, initThermalPcb3D } = window.TRMK3D;
  const { initInteractivePpk2Scope, initInteractivePcbLoop } = window.TRMKViz;

  const stage = document.getElementById('deckStage');
  const slides = Array.from(document.querySelectorAll('.slide'));

  let slideIdx = 0;
  let stepIdx = 0;

  // 1. Responsive 1920x1080 stage scaling
  function fitStage() {
    const scale = Math.min(window.innerWidth / 1920, window.innerHeight / 1080);
    stage.style.transform = `scale(${scale})`;
  }
  window.addEventListener('resize', fitStage);
  fitStage();

  // 2. Mount Three.js 3D Stages (Slides 1 & 2)
  const acoustic3D = initAcousticTerrain3D(document.getElementById('forestField3dCanvas'));
  const thermal3D = initThermalPcb3D(document.getElementById('thermal3dCanvas'));

  // 3. Mount Interactive 2D Instruments (Slides 3 & 4)
  const ppk2Mount = document.getElementById('interactivePpk2Mount');
  const pcbMount = document.getElementById('interactivePcbMount');
  const ppk2Scope = ppk2Mount ? initInteractivePpk2Scope(ppk2Mount) : null;
  const pcbLoop = pcbMount ? initInteractivePcbLoop(pcbMount) : null;

  // Sync clicked iteration rows on Slide 4 with deck stepIdx
  if (pcbMount) {
    pcbMount.addEventListener('trmk:stepchange', (e) => {
      if (slideIdx === 3 && e.detail && typeof e.detail.step === 'number') {
        stepIdx = e.detail.step;
      }
    });
  }

  // Slide 2: Monumental Metric + Thermal 3D State
  const thermalButtons = Array.from(document.querySelectorAll('[data-thermal-btn]'));
  thermalButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      stepIdx = Number(btn.getAttribute('data-thermal-btn'));
      render();
    });
  });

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

    thermalButtons.forEach((b) => {
      b.classList.toggle('active', Number(b.getAttribute('data-thermal-btn')) === step);
    });
    thermal3D.setThermalState(step === 0 ? 0 : 1);
  }

  function maxStepsFor(idx) {
    return Number(slides[idx].getAttribute('data-steps') || '0');
  }

  function render() {
    slides.forEach((s, i) => s.classList.toggle('active', i === slideIdx));

    // Pause inactive WebGL loops for 60fps efficiency
    acoustic3D.setActive(slideIdx === 0);
    thermal3D.setActive(slideIdx === 1);

    if (slideIdx === 1) updateMetricSlide(stepIdx);
    if (slideIdx === 2 && ppk2Scope) ppk2Scope.triggerDraw();
    if (slideIdx === 3 && pcbLoop) pcbLoop.setStep(stepIdx);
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
