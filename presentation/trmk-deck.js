/* ==========================================================================
   TRMK · S+ Interactive Virtual Presentation Engine (`trmk-deck.js`)
   Zero-dependency 1920×1080 Stage, Live Hardware/AI Labs, OBS & Presenter Sync
   ========================================================================== */

(() => {
  'use strict';

  const STAGE_W = 1920;
  const STAGE_H = 1080;

  const stageEl = document.getElementById('stage');
  const slides = Array.from(document.querySelectorAll('.slide'));
  const progressFill = document.getElementById('progressFill');
  const chromeSection = document.getElementById('chromeSection');
  const chromeSlideNum = document.getElementById('chromeSlideNum');
  const hudCounter = document.getElementById('hudCounter');
  const notesDrawer = document.getElementById('notesDrawer');
  const notesContent = document.getElementById('notesContent');
  const overviewModal = document.getElementById('overviewModal');
  const overviewGrid = document.getElementById('overviewGrid');
  const helpModal = document.getElementById('helpModal');
  const cameraDock = document.getElementById('cameraDock');
  const cameraVideo = document.getElementById('cameraVideo');
  const laserCanvas = document.getElementById('laserCanvas');

  let currentSlideIdx = 0;
  let laserEnabled = false;
  let cameraPosIdx = 0; // 0: BR, 1: TR, 2: BL
  let webcamStream = null;

  // BroadcastChannel for two-way sync with Presenter Console popup (`P` key)
  const syncChannel = ('BroadcastChannel' in window) ? new BroadcastChannel('trmk-deck-sync') : null;

  // Parse URL params (`?slide=2&hud=0&revealAll=1`)
  const params = new URLSearchParams(window.location.search);
  if (params.get('hud') === '0') {
    document.body.classList.add('hud-hidden');
  }
  if (params.get('obs') === '1') {
    document.body.classList.add('obs-transparent', 'hud-hidden');
  }
  const revealAllParam = params.get('revealAll') === '1';

  /* ------------------------------------------------------------------------
     1. Fixed 1920×1080 Proportional Stage Scaling
     ------------------------------------------------------------------------ */
  function updateStageScale() {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const scale = Math.min(vw / STAGE_W, vh / STAGE_H);
    document.documentElement.style.setProperty('--stage-scale', scale.toFixed(5));
  }
  window.addEventListener('resize', updateStageScale);
  updateStageScale();

  /* ------------------------------------------------------------------------
     2. Slide & Step-Fragment Navigation
     ------------------------------------------------------------------------ */
  function getFragments(slide) {
    return Array.from(slide.querySelectorAll('[data-step]')).sort(
      (a, b) => Number(a.dataset.step) - Number(b.dataset.step)
    );
  }

  function goToSlide(index, { revealAll = revealAllParam, broadcast = true } = {}) {
    const clamped = Math.max(0, Math.min(slides.length - 1, index));
    currentSlideIdx = clamped;

    slides.forEach((s, idx) => {
      s.classList.toggle('active', idx === clamped);
      s.classList.toggle('prev', idx < clamped);
      const frags = getFragments(s);
      if (idx === clamped && revealAll) {
        frags.forEach(f => f.classList.add('visible'));
      } else if (idx > clamped) {
        frags.forEach(f => f.classList.remove('visible'));
      } else if (idx < clamped) {
        frags.forEach(f => f.classList.add('visible'));
      }
    });

    const activeSlide = slides[clamped];
    const sectionName = activeSlide.dataset.section || '01 // ARCHITECTURE';
    const titleName = activeSlide.dataset.title || `Slide ${clamped + 1}`;
    const numStr = `${String(clamped + 1).padStart(2, '0')} / ${String(slides.length).padStart(2, '0')}`;

    if (chromeSection) chromeSection.textContent = sectionName;
    if (chromeSlideNum) chromeSlideNum.textContent = numStr;
    if (hudCounter) hudCounter.textContent = numStr;

    const pct = slides.length > 1 ? ((clamped + 1) / slides.length) * 100 : 100;
    if (progressFill) progressFill.style.width = `${pct}%`;

    // Update speaker notes
    const noteEl = activeSlide.querySelector('aside.notes');
    const noteHtml = noteEl ? noteEl.innerHTML : '<em>No speaker notes for this slide.</em>';
    if (notesContent) {
      notesContent.innerHTML = `<div style="font-family:var(--font-mono);font-size:12px;color:var(--trmk-yellow);margin-bottom:8px;">${sectionName} · ${titleName}</div><div style="font-size:14.5px;line-height:1.55;color:#EAE6F0;">${noteHtml}</div>`;
    }

    // Update URL hash quietly
    if (!params.has('slide')) {
      history.replaceState(null, '', `#slide-${clamped + 1}`);
    }

    // Highlight overview card
    document.querySelectorAll('.overview-card').forEach((c, idx) => {
      c.classList.toggle('current', idx === clamped);
    });

    if (broadcast && syncChannel) {
      const nextSlide = slides[clamped + 1];
      syncChannel.postMessage({
        type: 'STATE',
        index: clamped,
        total: slides.length,
        section: sectionName,
        title: titleName,
        nextTitle: nextSlide ? nextSlide.dataset.title : 'End of Deck',
        notes: noteHtml
      });
    }
  }

  function stepNext() {
    const activeSlide = slides[currentSlideIdx];
    const hiddenFrag = getFragments(activeSlide).find(f => !f.classList.contains('visible'));
    if (hiddenFrag) {
      hiddenFrag.classList.add('visible');
      return;
    }
    if (currentSlideIdx < slides.length - 1) {
      goToSlide(currentSlideIdx + 1, { revealAll: false });
    }
  }

  function stepPrev() {
    const activeSlide = slides[currentSlideIdx];
    const visibleFrags = getFragments(activeSlide).filter(f => f.classList.contains('visible'));
    if (visibleFrags.length > 0) {
      visibleFrags[visibleFrags.length - 1].classList.remove('visible');
      return;
    }
    if (currentSlideIdx > 0) {
      goToSlide(currentSlideIdx - 1, { revealAll: true });
    }
  }

  /* ------------------------------------------------------------------------
     3. Build Overview Grid
     ------------------------------------------------------------------------ */
  function buildOverview() {
    if (!overviewGrid) return;
    overviewGrid.innerHTML = '';
    slides.forEach((s, idx) => {
      const card = document.createElement('div');
      card.className = 'overview-card';
      card.innerHTML = `
        <div style="font-family:var(--font-mono);font-size:12px;color:#FFB703;margin-bottom:6px;">
          ${String(idx + 1).padStart(2, '0')} · ${s.dataset.section || ''}
        </div>
        <div style="font-family:var(--font-display);font-size:20px;font-weight:700;margin-bottom:6px;">
          ${s.dataset.title || `Slide ${idx + 1}`}
        </div>
        <div style="font-size:13px;color:rgba(247,246,242,0.68);">
          ${s.dataset.summary || ''}
        </div>
      `;
      card.addEventListener('click', () => {
        overviewModal.classList.remove('open');
        goToSlide(idx, { revealAll: true });
      });
      overviewGrid.appendChild(card);
    });
  }
  buildOverview();

  /* ------------------------------------------------------------------------
     4. Presenter Console Popup (`P` key) via BroadcastChannel
     ------------------------------------------------------------------------ */
  function openPresenterConsole() {
    const win = window.open('', 'TRMKPresenterConsole', 'width=920,height=640');
    if (!win) return;
    win.document.open();
    win.document.write(`<!DOCTYPE html>
<html><head><title>TRMK · Presenter Console</title>
<link href="https://fonts.googleapis.com/css2?family=Fira+Code:wght@500;600&family=Inter:wght@400;600&family=Sora:wght@700;800&display=swap" rel="stylesheet"/>
<style>
  body { margin:0; padding:28px; background:#17111E; color:#F7F6F2; font-family:'Inter',sans-serif; display:grid; grid-template-columns:1.25fr 0.75fr; gap:24px; height:100vh; box-sizing:border-box; }
  .box { background:#22182C; border:1px solid rgba(255,255,255,0.14); border-radius:18px; padding:24px; display:flex; flex-direction:column; }
  .mono { font-family:'Fira Code',monospace; }
  .timer { font-family:'Fira Code',monospace; font-size:52px; font-weight:600; color:#FFB703; margin:8px 0 16px; }
  button { background:rgba(255,255,255,0.1); color:#fff; border:1px solid rgba(255,255,255,0.2); padding:8px 14px; border-radius:8px; font-family:'Fira Code',monospace; cursor:pointer; margin-right:8px; }
  button:hover { background:#FFB703; color:#22182C; }
  #pNotes { font-size:18px; line-height:1.6; color:#E8E4F0; margin-top:14px; overflow-y:auto; flex:1; }
</style></head>
<body>
  <div class="box">
    <div class="mono" id="pMeta" style="color:#00A6FB;font-size:13px;">01 / 06</div>
    <h1 id="pTitle" style="font-family:'Sora',sans-serif;font-size:28px;margin:8px 0 4px;">Slide</h1>
    <div id="pNotes"></div>
    <div style="margin-top:16px;">
      <button onclick="ch.postMessage({type:'CMD',cmd:'PREV'})">← Prev</button>
      <button onclick="ch.postMessage({type:'CMD',cmd:'NEXT'})">Next Step / Slide →</button>
    </div>
  </div>
  <div style="display:flex;flex-direction:column;gap:24px;">
    <div class="box">
      <div class="mono" style="font-size:12px;color:#00A859;">ELAPSED TALK TIMER</div>
      <div class="timer" id="timer">00:00</div>
      <div>
        <button onclick="running=!running">Play / Pause</button>
        <button onclick="sec=0;renderT()">Reset</button>
      </div>
    </div>
    <div class="box" style="flex:1;">
      <div class="mono" style="font-size:12px;color:#FF5D8F;">UP NEXT</div>
      <div id="pNext" style="font-family:'Sora',sans-serif;font-size:22px;font-weight:700;margin-top:10px;">—</div>
    </div>
  </div>
<script>
  const ch = new BroadcastChannel('trmk-deck-sync');
  ch.onmessage = (e) => {
    if (e.data.type === 'STATE') {
      document.getElementById('pMeta').textContent = (e.data.index+1) + ' / ' + e.data.total + ' · ' + e.data.section;
      document.getElementById('pTitle').textContent = e.data.title;
      document.getElementById('pNotes').innerHTML = e.data.notes;
      document.getElementById('pNext').textContent = e.data.nextTitle;
    }
  };
  ch.postMessage({type:'REQUEST_STATE'});
  let sec = 0, running = true;
  function renderT(){
    const m = String(Math.floor(sec/60)).padStart(2,'0');
    const s = String(sec%60).padStart(2,'0');
    document.getElementById('timer').textContent = m + ':' + s;
  }
  setInterval(() => { if(running){ sec++; renderT(); } }, 1000);
<\/script></body></html>`);
    win.document.close();
  }

  if (syncChannel) {
    syncChannel.onmessage = (e) => {
      if (e.data.type === 'REQUEST_STATE') {
        goToSlide(currentSlideIdx, { broadcast: true });
      } else if (e.data.type === 'CMD') {
        if (e.data.cmd === 'NEXT') stepNext();
        if (e.data.cmd === 'PREV') stepPrev();
      }
    };
  }

  /* ------------------------------------------------------------------------
     5. Speaker Camera PiP Dock (`C` key) + Optional Live Browser Webcam
     ------------------------------------------------------------------------ */
  function toggleCameraDock() {
    cameraDock.classList.toggle('visible');
    document.getElementById('btnCam')?.classList.toggle('active', cameraDock.classList.contains('visible'));
  }

  function cycleCameraCorner() {
    cameraPosIdx = (cameraPosIdx + 1) % 3;
    cameraDock.classList.remove('pos-tr', 'pos-bl');
    if (cameraPosIdx === 1) cameraDock.classList.add('pos-tr');
    if (cameraPosIdx === 2) cameraDock.classList.add('pos-bl');
  }

  document.getElementById('cameraConnectTrigger')?.addEventListener('click', async () => {
    if (webcamStream) {
      webcamStream.getTracks().forEach(t => t.stop());
      webcamStream = null;
      cameraVideo.srcObject = null;
      cameraDock.classList.remove('has-stream');
      return;
    }
    try {
      webcamStream = await navigator.mediaDevices.getUserMedia({ video: { width: 640, height: 360 }, audio: false });
      cameraVideo.srcObject = webcamStream;
      cameraDock.classList.add('has-stream');
    } catch (_) {
      // Leave OBS placeholder active if user declines or has no camera
    }
  });

  /* ------------------------------------------------------------------------
     6. Signal Laser Pointer (`L` key)
     ------------------------------------------------------------------------ */
  const laserCtx = laserCanvas ? laserCanvas.getContext('2d') : null;
  const laserTrail = [];

  function toggleLaser() {
    laserEnabled = !laserEnabled;
    document.body.classList.toggle('laser-active', laserEnabled);
    document.getElementById('btnLaser')?.classList.toggle('active', laserEnabled);
    if (!laserEnabled) laserTrail.length = 0;
  }

  stageEl?.addEventListener('mousemove', (e) => {
    if (!laserEnabled) return;
    const rect = stageEl.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * STAGE_W;
    const y = ((e.clientY - rect.top) / rect.height) * STAGE_H;
    laserTrail.push({ x, y, life: 1.0 });
    if (laserTrail.length > 28) laserTrail.shift();
  });

  /* ------------------------------------------------------------------------
     7. Live Procedural Visualizers (Cover, Power Scope, Acoustic Lab, Bench)
     ------------------------------------------------------------------------ */
  // 7A. Cover Parametric Dot-Matrix Sine Wave & Twin Spectrograms
  const coverSineCanvas = document.getElementById('coverSineCanvas');
  const coverSpecTop = document.getElementById('coverSpecTop');
  const coverSpecBot = document.getElementById('coverSpecBot');

  function lerpColor(hexA, hexB, t) {
    const a = parseInt(hexA.slice(1), 16);
    const b = parseInt(hexB.slice(1), 16);
    const r = Math.round(((a >> 16) & 255) * (1 - t) + ((b >> 16) & 255) * t);
    const g = Math.round(((a >> 8) & 255) * (1 - t) + ((b >> 8) & 255) * t);
    const bl = Math.round((a & 255) * (1 - t) + (b & 255) * t);
    return `rgb(${r},${g},${bl})`;
  }

  function triadicColor(u) {
    if (u < 0.5) return lerpColor('#FFB703', '#00A859', u * 2);
    return lerpColor('#00A859', '#0077E6', (u - 0.5) * 2);
  }

  function spectrumColor(u) {
    if (u < 0.35) return lerpColor('#FFB703', '#FF5D8F', u / 0.35);
    if (u < 0.7) return lerpColor('#FF5D8F', '#00A859', (u - 0.35) / 0.35);
    return lerpColor('#00A859', '#0077E6', (u - 0.7) / 0.3);
  }

  function drawCoverSine(t) {
    if (!coverSineCanvas) return;
    const ctx = coverSineCanvas.getContext('2d');
    const W = coverSineCanvas.width;
    const H = coverSineCanvas.height;
    ctx.clearRect(0, 0, W, H);

    const cols = 46;
    const rows = 4;
    for (let c = 0; c < cols; c++) {
      const u = c / (cols - 1);
      const x = 28 + u * (W - 56);
      const centerWave = H * 0.5 + Math.sin(u * Math.PI * 2.35 - t * 1.4) * 68;
      const spread = 11 + Math.sin(u * Math.PI) * 6;
      const colColor = triadicColor(u);

      for (let r = 0; r < rows; r++) {
        const offset = (r - (rows - 1) / 2) * spread;
        const y = centerWave + offset;
        const radius = 3.6 + Math.sin(u * Math.PI) * 1.6 - Math.abs(r - 1.5) * 0.5;
        ctx.beginPath();
        ctx.arc(x, y, Math.max(2, radius), 0, Math.PI * 2);
        ctx.fillStyle = colColor;
        ctx.globalAlpha = 0.88 - Math.abs(r - 1.5) * 0.16;
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
  }

  function drawCoverSpectrogram(canvas, t, phaseOffset) {
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width;
    const H = canvas.height;
    ctx.clearRect(0, 0, W, H);

    const bars = 38;
    const barW = 5.5;
    const gap = (W - 36) / bars;
    for (let i = 0; i < bars; i++) {
      const u = i / (bars - 1);
      const x = 18 + i * gap;
      // Bell envelope with harmonic peaks matching the Brand Board
      const env = Math.sin(u * Math.PI);
      const harmonic =
        0.52 +
        0.28 * Math.sin(i * 0.85 + t * 2.2 + phaseOffset) +
        0.20 * Math.cos(i * 1.7 - t * 1.6);
      const h = Math.max(8, env * harmonic * (H * 0.88));
      const y = (H - h) / 2;

      ctx.fillStyle = spectrumColor(u);
      ctx.beginPath();
      ctx.roundRect(x, y, barW, h, 3);
      ctx.fill();
    }
  }

  // 7B. Slide 3: Interactive Edge AI Power & Quantization Simulator
  const quantConfigs = {
    FP32: { mult: 1.0, cycles: 4.2, sramKB: 196, label: 'FP32' },
    INT8: { mult: 0.28, cycles: 1.0, sramKB: 52, label: 'INT8' },
    INT4: { mult: 0.16, cycles: 0.62, sramKB: 28, label: 'INT4' },
    BIN1: { mult: 0.09, cycles: 0.35, sramKB: 12, label: '1-BIT' }
  };

  let simState = {
    quant: 'INT8',
    mhz: 64,
    hz: 2.0
  };

  function updateSimKPIs() {
    const q = quantConfigs[simState.quant];
    // Latency scales inversely with MHz and proportionally with cycle factor
    const latencyMs = (q.cycles * (64 / simState.mhz) * 2.4);
    // Active current scales with MHz (~55 uA/MHz) + NPU MAC activity
    const activeMa = (simState.mhz * 0.052) * (0.65 + 0.35 * q.mult);
    const sleepUa = 2.03;
    const dutyFrac = Math.min(0.95, (latencyMs / 1000) * simState.hz);
    const avgUa = sleepUa * (1 - dutyFrac) + (activeMa * 1000) * dutyFrac;
    const energyUj = activeMa * 1.8 * latencyMs; // at 1.8V rail
    // CR2032 usable capacity ~210 mAh
    const hours = (210 * 1000) / avgUa;
    const years = hours / (24 * 365);

    const elUa = document.getElementById('kpiAvgUa');
    const elLat = document.getElementById('kpiLatency');
    const elUj = document.getElementById('kpiEnergy');
    const elBat = document.getElementById('kpiBattery');

    if (elUa) elUa.textContent = avgUa < 100 ? `${avgUa.toFixed(1)} µA` : `${(avgUa / 1000).toFixed(2)} mA`;
    if (elLat) elLat.textContent = `${latencyMs.toFixed(1)} ms`;
    if (elUj) elUj.textContent = `${energyUj.toFixed(1)} µJ`;
    if (elBat) {
      elBat.textContent = years >= 1 ? `${years.toFixed(1)} yrs` : `${Math.max(1, Math.round(years * 12))} mos`;
    }

    const lblClock = document.getElementById('lblClockVal');
    const lblRate = document.getElementById('lblRateVal');
    const scopeMetaRight = document.getElementById('scopeMetaRight');
    if (lblClock) lblClock.textContent = `${simState.mhz} MHz`;
    if (lblRate) lblRate.textContent = `${simState.hz.toFixed(1)} Hz`;
    if (scopeMetaRight) {
      scopeMetaRight.textContent = `PEAK ${activeMa.toFixed(1)} mA · SLEEP 2.03 µA · ${q.sramKB} KB SRAM`;
    }

    simState._latencyMs = latencyMs;
    simState._activeMa = activeMa;
  }

  document.querySelectorAll('[data-quant]').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-quant]').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      simState.quant = btn.dataset.quant;
      updateSimKPIs();
    });
  });

  document.getElementById('sliderClock')?.addEventListener('input', (e) => {
    simState.mhz = Number(e.target.value);
    updateSimKPIs();
  });

  document.getElementById('sliderRate')?.addEventListener('input', (e) => {
    simState.hz = Number(e.target.value);
    updateSimKPIs();
  });

  updateSimKPIs();

  const powerScopeCanvas = document.getElementById('powerScopeCanvas');
  function drawPowerScope(t) {
    if (!powerScopeCanvas) return;
    const ctx = powerScopeCanvas.getContext('2d');
    const W = powerScopeCanvas.width;
    const H = powerScopeCanvas.height;
    ctx.clearRect(0, 0, W, H);

    // Subtle oscilloscope divisions
    ctx.strokeStyle = 'rgba(0, 166, 251, 0.12)';
    ctx.lineWidth = 1;
    for (let x = 0; x < W; x += 90) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
    }
    for (let y = 0; y < H; y += 66) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
    }

    const baseLineY = H - 44;
    const periodPx = Math.max(55, 520 / Math.sqrt(simState.hz));
    const pulseWidthPx = Math.max(8, Math.min(periodPx * 0.72, (simState._latencyMs || 2.4) * 5.2));
    const peakHeight = Math.min(H - 88, ((simState._activeMa || 3.3) / 10) * (H - 96) + 38);
    const scrollPx = (t * 120) % periodPx;

    // Area fill under trace
    const grad = ctx.createLinearGradient(0, baseLineY - peakHeight, 0, baseLineY);
    grad.addColorStop(0, 'rgba(255, 183, 3, 0.42)');
    grad.addColorStop(0.6, 'rgba(0, 168, 89, 0.18)');
    grad.addColorStop(1, 'rgba(0, 166, 251, 0.02)');

    ctx.beginPath();
    ctx.moveTo(0, baseLineY);
    for (let x = 0; x <= W; x += 2) {
      const phase = (x + scrollPx) % periodPx;
      let y = baseLineY - Math.sin(x * 0.2 + t * 9) * 1.4; // tiny 2.03uA floor ripple
      if (phase < pulseWidthPx) {
        const u = phase / pulseWidthPx;
        const ripple = Math.sin(u * 24 + t * 14) * 5;
        y = baseLineY - peakHeight * (0.88 + 0.12 * Math.sin(u * Math.PI)) + ripple;
      } else if (phase < pulseWidthPx + 8) {
        // capacitor tail decay
        const decay = 1 - (phase - pulseWidthPx) / 8;
        y = baseLineY - peakHeight * 0.25 * decay;
      }
      ctx.lineTo(x, y);
    }
    ctx.lineTo(W, baseLineY + 6);
    ctx.lineTo(0, baseLineY + 6);
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.fill();

    // Crisp signal stroke
    const strokeGrad = ctx.createLinearGradient(0, 0, W, 0);
    strokeGrad.addColorStop(0, '#FFB703');
    strokeGrad.addColorStop(0.5, '#00E676');
    strokeGrad.addColorStop(1, '#00A6FB');

    ctx.beginPath();
    for (let x = 0; x <= W; x += 2) {
      const phase = (x + scrollPx) % periodPx;
      let y = baseLineY - Math.sin(x * 0.2 + t * 9) * 1.4;
      if (phase < pulseWidthPx) {
        const u = phase / pulseWidthPx;
        const ripple = Math.sin(u * 24 + t * 14) * 5;
        y = baseLineY - peakHeight * (0.88 + 0.12 * Math.sin(u * Math.PI)) + ripple;
      } else if (phase < pulseWidthPx + 8) {
        const decay = 1 - (phase - pulseWidthPx) / 8;
        y = baseLineY - peakHeight * 0.25 * decay;
      }
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = strokeGrad;
    ctx.lineWidth = 3;
    ctx.stroke();
  }

  // 7C. Slide 4: Acoustic Spectrogram & Wake-Word Pipeline Lab
  const acousticPresets = {
    ambient: {
      probs: [96, 3, 1],
      verdict: 'SLEEP GATE CLOSED · 2.03 µA',
      verdictColor: '#00A859',
      profile: (u, t) => 0.08 + 0.05 * Math.sin(u * 9 + t * 2)
    },
    bearing: {
      probs: [4, 93, 3],
      verdict: 'ANOMALY IRQ · 4.2 kHz HARMONIC',
      verdictColor: '#FF5D8F',
      profile: (u, t) => {
        const peak1 = Math.exp(-Math.pow((u - 0.68) / 0.08, 2)) * (0.85 + 0.14 * Math.sin(t * 9));
        const peak2 = Math.exp(-Math.pow((u - 0.34) / 0.06, 2)) * 0.45;
        return 0.10 + peak1 + peak2;
      }
    },
    wakeword: {
      probs: [2, 4, 94],
      verdict: 'WAKE WORD "TRMK" · 1.8 ms INT8',
      verdictColor: '#FFB703',
      profile: (u, t) => {
        const formant1 = Math.exp(-Math.pow((u - 0.24) / 0.11, 2)) * (0.78 + 0.18 * Math.sin(t * 5));
        const formant2 = Math.exp(-Math.pow((u - 0.52) / 0.13, 2)) * (0.88 + 0.12 * Math.cos(t * 6));
        return 0.08 + formant1 + formant2;
      }
    }
  };

  let activeAcoustic = 'wakeword';
  function applyAcousticPreset(key) {
    activeAcoustic = key;
    const p = acousticPresets[key];
    document.querySelectorAll('[data-acoustic]').forEach(b => {
      b.classList.toggle('active', b.dataset.acoustic === key);
    });
    const [pAmb, pBear, pWake] = p.probs;
    const setBar = (idBar, idVal, val) => {
      const b = document.getElementById(idBar);
      const v = document.getElementById(idVal);
      if (b) b.style.width = `${val}%`;
      if (v) v.textContent = `${val}%`;
    };
    setBar('barAmbient', 'valAmbient', pAmb);
    setBar('barBearing', 'valBearing', pBear);
    setBar('barWake', 'valWake', pWake);
    const verd = document.getElementById('acousticVerdict');
    if (verd) {
      verd.textContent = p.verdict;
      verd.style.color = p.verdictColor;
    }
  }

  document.querySelectorAll('[data-acoustic]').forEach(btn => {
    btn.addEventListener('click', () => applyAcousticPreset(btn.dataset.acoustic));
  });
  applyAcousticPreset('wakeword');

  const acousticCanvas = document.getElementById('acousticLabCanvas');
  function drawAcousticLab(t) {
    if (!acousticCanvas) return;
    const ctx = acousticCanvas.getContext('2d');
    const W = acousticCanvas.width;
    const H = acousticCanvas.height;
    ctx.clearRect(0, 0, W, H);

    // Subtle grid
    ctx.strokeStyle = 'rgba(0, 166, 251, 0.11)';
    ctx.lineWidth = 1;
    for (let y = 50; y < H; y += 70) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
    }

    const preset = acousticPresets[activeAcoustic];
    const bands = 52;
    const gap = (W - 60) / bands;
    for (let i = 0; i < bands; i++) {
      const u = i / (bands - 1);
      const amp = Math.min(1, preset.profile(u, t) + 0.04 * Math.sin(i * 1.9 + t * 7));
      const barH = Math.max(10, amp * (H * 0.78));
      const x = 30 + i * gap;
      const y = (H - barH) / 2;

      ctx.fillStyle = spectrumColor(u);
      ctx.beginPath();
      ctx.roundRect(x, y, 8, barH, 4);
      ctx.fill();
    }
  }

  // 7D. Slide 5: Interactive Code + Silicon Memory Bench
  const benchStages = {
    dma: {
      lines: [1, 2, 3],
      sram: '16 KB / 256 KB (6%)', sramPct: 6,
      flash: '24 KB / 1 MB (2%)', flashPct: 8,
      power: '14.2 µA (DMA Autonomous, CPU Halted)', powerPct: 9,
      note: 'PDM microphone streams directly into ping-pong SRAM via DMA while Cortex-M55 sleeps.'
    },
    npu: {
      lines: [5, 6, 7, 8],
      sram: '52 KB / 256 KB (20%)', sramPct: 20,
      flash: '118 KB / 1 MB (12%)', flashPct: 24,
      power: '2.9 mA for 1.8 ms (INT8 SIMD MACs)', powerPct: 58,
      note: '4x packed INT8 dot-products execute in 1.8 ms; arena tensor memory is statically pinned.'
    },
    wfe: {
      lines: [10, 11],
      sram: '8 KB Retention (3%)', sramPct: 4,
      flash: 'XIP Powered Down', flashPct: 4,
      power: '2.03 µA Deep Retention Rail', powerPct: 3,
      note: 'Clocks gated within 4 µs of inference completion — returning to the 2.03 µA sleep floor.'
    }
  };

  function applyBenchStage(key) {
    const st = benchStages[key];
    if (!st) return;
    document.querySelectorAll('[data-bench]').forEach(b => {
      b.classList.toggle('active', b.dataset.bench === key);
    });
    document.querySelectorAll('#benchCodeBlock .code-line').forEach((ln, i) => {
      ln.classList.toggle('hl', st.lines.includes(i + 1));
    });
    document.getElementById('valBenchSram').textContent = st.sram;
    document.getElementById('barBenchSram').style.width = `${st.sramPct}%`;
    document.getElementById('valBenchFlash').textContent = st.flash;
    document.getElementById('barBenchFlash').style.width = `${st.flashPct}%`;
    document.getElementById('valBenchPower').textContent = st.power;
    document.getElementById('barBenchPower').style.width = `${st.powerPct}%`;
    document.getElementById('benchExplain').textContent = st.note;
  }

  document.querySelectorAll('[data-bench]').forEach(btn => {
    btn.addEventListener('click', () => applyBenchStage(btn.dataset.bench));
  });
  applyBenchStage('npu');

  /* ------------------------------------------------------------------------
     8. Main 60fps Animation Loop (only draws active slide's canvases + laser)
     ------------------------------------------------------------------------ */
  function tick(nowMs) {
    const t = nowMs * 0.001;

    if (currentSlideIdx === 0) {
      drawCoverSine(t);
      drawCoverSpectrogram(coverSpecTop, t, 0);
      drawCoverSpectrogram(coverSpecBot, t, 2.1);
    } else if (currentSlideIdx === 2) {
      drawPowerScope(t);
    } else if (currentSlideIdx === 3) {
      drawAcousticLab(t);
    }

    // Laser pointer render
    if (laserCtx && (laserEnabled || laserTrail.length > 0)) {
      laserCtx.clearRect(0, 0, STAGE_W, STAGE_H);
      for (let i = 0; i < laserTrail.length; i++) {
        const pt = laserTrail[i];
        pt.life -= 0.045;
        if (pt.life <= 0) continue;
        laserCtx.beginPath();
        laserCtx.arc(pt.x, pt.y, 10 * pt.life + 3, 0, Math.PI * 2);
        laserCtx.fillStyle = i === laserTrail.length - 1
          ? `rgba(255, 183, 3, ${pt.life})`
          : `rgba(255, 93, 143, ${pt.life * 0.65})`;
        laserCtx.fill();
      }
      while (laserTrail.length && laserTrail[0].life <= 0) laserTrail.shift();
    }

    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);

  /* ------------------------------------------------------------------------
     9. HUD Buttons & Global Keyboard Shortcuts
     ------------------------------------------------------------------------ */
  document.getElementById('btnPrev')?.addEventListener('click', stepPrev);
  document.getElementById('btnNext')?.addEventListener('click', stepNext);
  document.getElementById('btnOverview')?.addEventListener('click', () => overviewModal.classList.toggle('open'));
  document.getElementById('btnLaser')?.addEventListener('click', toggleLaser);
  document.getElementById('btnCam')?.addEventListener('click', toggleCameraDock);
  document.getElementById('btnNotes')?.addEventListener('click', () => {
    notesDrawer.classList.toggle('open');
    document.getElementById('btnNotes')?.classList.toggle('active', notesDrawer.classList.contains('open'));
  });
  document.getElementById('btnPresenter')?.addEventListener('click', openPresenterConsole);
  document.getElementById('btnHelp')?.addEventListener('click', () => helpModal.classList.toggle('open'));
  document.getElementById('btnFullscreen')?.addEventListener('click', () => {
    if (!document.fullscreenElement) document.documentElement.requestFullscreen?.();
    else document.exitFullscreen?.();
  });

  overviewModal?.addEventListener('click', (e) => {
    if (e.target === overviewModal) overviewModal.classList.remove('open');
  });
  helpModal?.addEventListener('click', (e) => {
    if (e.target === helpModal) helpModal.classList.remove('open');
  });

  window.addEventListener('keydown', (e) => {
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;

    switch (e.key) {
      case 'ArrowRight':
      case 'PageDown':
      case ' ':
        e.preventDefault();
        stepNext();
        break;
      case 'ArrowLeft':
      case 'PageUp':
        e.preventDefault();
        stepPrev();
        break;
      case 'o':
      case 'O':
        overviewModal.classList.toggle('open');
        break;
      case 'Escape':
        overviewModal.classList.remove('open');
        helpModal.classList.remove('open');
        notesDrawer.classList.remove('open');
        break;
      case 'l':
      case 'L':
        toggleLaser();
        break;
      case 'c':
        toggleCameraDock();
        break;
      case 'C':
        if (!cameraDock.classList.contains('visible')) toggleCameraDock();
        else cycleCameraCorner();
        break;
      case 'n':
      case 'N':
        notesDrawer.classList.toggle('open');
        document.getElementById('btnNotes')?.classList.toggle('active', notesDrawer.classList.contains('open'));
        break;
      case 'p':
      case 'P':
        openPresenterConsole();
        break;
      case 't':
      case 'T':
        document.body.classList.toggle('obs-transparent');
        break;
      case 'h':
      case 'H':
        document.body.classList.toggle('hud-hidden');
        break;
      case 'f':
      case 'F':
        if (!document.fullscreenElement) document.documentElement.requestFullscreen?.();
        else document.exitFullscreen?.();
        break;
      case '?':
        helpModal.classList.toggle('open');
        break;
      default:
        if (e.key >= '1' && e.key <= '9') {
          const num = Number(e.key) - 1;
          if (num < slides.length) goToSlide(num, { revealAll: true });
        }
    }
  });

  /* ------------------------------------------------------------------------
     10. Initial Slide Boot
     ------------------------------------------------------------------------ */
  let startIdx = 0;
  if (params.has('slide')) {
    startIdx = Math.max(0, Number(params.get('slide')) - 1);
  } else if (window.location.hash.startsWith('#slide-')) {
    startIdx = Math.max(0, Number(window.location.hash.replace('#slide-', '')) - 1);
  }
  goToSlide(startIdx, { revealAll: revealAllParam, broadcast: false });
})();
