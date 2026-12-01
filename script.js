/* ==============================================================================
   APEX HYPERCAR - JAVASCRIPT CONTROLLER
   ============================================================================== */
'use strict';

document.addEventListener('DOMContentLoaded', () => {
  // 1. Color Customizer Swatches
  const swatches = document.querySelectorAll('.swatch');
  const gradMid = document.getElementById('gradMid');
  const stageGlow = document.getElementById('stageGlow');
  const colorBadge = document.getElementById('selectedColorBadge');

  swatches.forEach(swatch => {
    swatch.addEventListener('click', () => {
      swatches.forEach(s => s.classList.remove('active'));
      swatch.classList.add('active');

      const color = swatch.getAttribute('data-color');
      const glow = swatch.getAttribute('data-glow');
      const name = swatch.getAttribute('data-name');

      if (gradMid) gradMid.setAttribute('stop-color', color);
      if (stageGlow) stageGlow.style.background = `radial-gradient(circle, ${glow}44, transparent 70%)`;
      if (colorBadge) colorBadge.textContent = name;
    });
  });

  // 2. Telemetry Range Simulator
  const speedSlider = document.getElementById('speedSlider');
  const speedDisplay = document.getElementById('speedDisplay');
  const calcRange = document.getElementById('calcRange');
  const calcDownforce = document.getElementById('calcDownforce');
  const calcEfficiency = document.getElementById('calcEfficiency');
  const modeButtons = document.querySelectorAll('.mode-btn');

  let currentModeFactor = 1.0;

  function updateSimulator() {
    const speed = parseInt(speedSlider.value, 10);
    speedDisplay.textContent = `${speed} km/h`;

    // Mathematical aerodynamic models
    const baseRange = 850;
    // Aerodynamic drag increases with square of speed
    const dragPenalty = Math.pow(speed / 100, 1.8) * 45;
    const estimatedRange = Math.round((baseRange - dragPenalty) * currentModeFactor);
    const downforce = Math.round(Math.pow(speed / 100, 2) * 190 * (currentModeFactor > 1.0 ? 0.9 : 1.3));
    const efficiency = (98 - (speed / 350) * 8).toFixed(1);

    calcRange.textContent = Math.max(280, estimatedRange);
    calcDownforce.textContent = downforce;
    calcEfficiency.textContent = efficiency;
  }

  if (speedSlider) {
    speedSlider.addEventListener('input', updateSimulator);
  }

  modeButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      modeButtons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const mode = btn.getAttribute('data-mode');

      if (mode === 'range') currentModeFactor = 1.05;
      else if (mode === 'balanced') currentModeFactor = 0.95;
      else if (mode === 'track') currentModeFactor = 0.78;

      updateSimulator();
    });
  });

  // 3. Reservation Modal Dialog
  const openReserveBtn = document.getElementById('openReserveBtn');
  const closeReserveBtn = document.getElementById('closeReserveBtn');
  const reserveModal = document.getElementById('reserveModal');

  if (openReserveBtn && reserveModal) {
    openReserveBtn.addEventListener('click', () => reserveModal.classList.add('open'));
  }
  if (closeReserveBtn && reserveModal) {
    closeReserveBtn.addEventListener('click', () => reserveModal.classList.remove('open'));
  }

  // --- Dynamic Wind Tunnel Aerodynamic Streamlines Canvas ---
  const canvas = document.getElementById('bgCanvas');
  if (canvas) {
    const ctx = canvas.getContext('2d');
    let w = canvas.width = window.innerWidth;
    let h = canvas.height = window.innerHeight;

    window.addEventListener('resize', () => {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    });

    const streams = [];
    const streamCount = 55;
    for (let i = 0; i < streamCount; i++) {
      streams.push({
        x: Math.random() * w,
        y: Math.random() * h,
        len: Math.random() * 80 + 30,
        speed: Math.random() * 5 + 4,
        color: Math.random() > 0.4 ? 'rgba(255, 85, 0, ' : 'rgba(0, 229, 255, ',
        alpha: Math.random() * 0.5 + 0.2
      });
    }

    function animateWindTunnel() {
      ctx.clearRect(0, 0, w, h);

      streams.forEach(s => {
        ctx.beginPath();
        ctx.moveTo(s.x, s.y);
        ctx.lineTo(s.x - s.len, s.y);
        ctx.strokeStyle = s.color + s.alpha + ')';
        ctx.lineWidth = 1.2;
        ctx.stroke();

        s.x -= s.speed;
        if (s.x < -s.len) {
          s.x = w + s.len;
          s.y = Math.random() * h;
        }
      });

      requestAnimationFrame(animateWindTunnel);
    }
    animateWindTunnel();
  }
});