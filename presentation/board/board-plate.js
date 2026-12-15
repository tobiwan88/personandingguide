/* TRMK · Real-board plate: layers exported from the crabby A3 KiCad file, shown as a single-ink silkscreen plate
   with a halftone thermal field around U5 (TPS61288 boost). Heat spread is illustrative; peak temperatures come from datasheet cases, not measurements. */
(() => {
  const D = window.TRMKBoardData;
  const NS = 'http://www.w3.org/2000/svg';
  const W = 65, H = 55, SP = 0.7;
  const u5 = D.parts.U5, l2 = D.parts.L2;
  // Datasheet sensitivity cases (crabby ecad-1s README): 40 C ambient, 1.6 A out, 90 % efficiency, all losses in U5.
  const STATES = [
    { peak: 103, sigma: 6.2 },  // standard board, 71.4 C/W
    { peak: 70,  sigma: 4.3 },  // evaluation-board copper, 33.6 C/W
  ];
  const AMB = 40;
  const field = (x, y, s) => {
    const g = (cx, cy, k) => k * Math.exp(-((x - cx) ** 2 + (y - cy) ** 2) / (2 * s.sigma ** 2));
    return AMB + (s.peak - AMB) * Math.min(1, g(u5[0], u5[1], 1) + g(l2[0], l2[1], 0.22));
  };

  function initBoardPlate(mount) {
    const dots = [];
    for (let y = SP / 2; y < H; y += SP) for (let x = SP / 2; x < W; x += SP) {
      const row = Math.round(y / SP);
      const xx = x + (row % 2 ? SP / 2 : 0);
      if (xx > W) continue;
      const t = STATES.map((s) => field(xx, y, s));
      if (Math.max(...t) > AMB + 4) dots.push({ x: xx, y, t });
    }
    const rOf = (T) => Math.max(0, Math.min(1, (T - AMB - 3) / (103 - AMB - 3))) * 0.36;
    const dotSvg = dots.map((d, i) => `<circle cx="${d.x.toFixed(2)}" cy="${d.y.toFixed(2)}" r="${rOf(d.t[0]).toFixed(3)}" data-i="${i}"/>`).join('');
    mount.innerHTML = `
      <svg viewBox="-6 -9 92 72" role="img" aria-label="Crabby A3 main board, top side, with illustrative heat around regulator U5" class="board-svg">
        <defs><filter id="boardInk" x="-1%" y="-1%" width="102%" height="102%">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="5"/><feDisplacementMap in="SourceGraphic" scale="0.12"/></filter></defs>
        <rect x="0" y="0" width="${W}" height="${H}" fill="#2A1F2D"/>
        <g color="#FFB703" opacity=".26">${D.layers.cu}</g>
        <g color="#FFB703" opacity=".5" filter="url(#boardInk)">${D.layers.mask}</g>
        <g class="heat" fill="#FFB703">${dotSvg}</g>
        <g color="#EFE6D6" opacity=".86">${D.layers.silk}</g>
        <g color="#EFE6D6" opacity=".7">${D.layers.edge}</g>
        <g class="dim" stroke="#6B5F5A" stroke-width=".12" fill="none">
          <path d="M0 -3.2V-6.2M${W} -3.2V-6.2M0 -4.7H${W}M-3.2 0H-6.2M-3.2 ${H}H-6.2M-4.7 0V${H}"/></g>
        <g font-family="'Fira Code', ui-monospace, monospace" font-size="1.7" fill="#6B5F5A">
          <text x="${W / 2}" y="-5.4" text-anchor="middle" paint-order="stroke" stroke="#F3EEE4" stroke-width="1.2">65 mm</text>
          <text transform="translate(-5.4 ${H / 2}) rotate(-90)" text-anchor="middle" paint-order="stroke" stroke="#F3EEE4" stroke-width="1.2">55 mm</text></g>
        <g class="lead" fill="none" stroke="#B5653A" stroke-width=".16" filter="url(#boardInk)">
          <path d="M${u5[0]} ${u5[1] + 2.4}V${H + 5}H${u5[0] + 9}"/></g>
        <g font-family="'IBM Plex Sans', sans-serif" font-size="2.15" fill="#2A1F2D">
          <text x="${u5[0] + 10}" y="${H + 5.7}">U5 · TPS61288 · 5 V servo-rail boost</text></g>
      </svg>`;
    const circles = Array.from(mount.querySelectorAll('.heat circle'));
    return {
      setThermalState(i) { circles.forEach((c, k) => c.style.r = rOf(dots[k].t[i]) + 'px'); },
      setActive() {},
    };
  }
  window.TRMKBoard = { initBoardPlate };
})();
