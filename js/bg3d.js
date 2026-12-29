/* 3D Moving Wallpaper Engine — transforms the attached 2D misty forest photo into a living 3D scene
   with pointer-driven parallax, continuous gentle camera drift, and floating depth-sorted light motes. */
window.AICrew = window.AICrew || {};

(function (ns) {
  let started = false;

  ns.init3DBackground = function () {
    if (started) return;
    started = true;

    const wallpaper = document.getElementById('bg3dWallpaper');
    const canvas = document.getElementById('bg3dCanvas');
    if (!wallpaper || !canvas) return;
    const ctx = canvas.getContext('2d');

    let targetX = 0;
    let targetY = 0;
    let curX = 0;
    let curY = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;

    function resize() {
      width = window.innerWidth;
      height = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    window.addEventListener('resize', resize);

    window.addEventListener('pointermove', (e) => {
      targetX = (e.clientX / width - 0.5) * 2;
      targetY = (e.clientY / height - 0.5) * 2;
    }, { passive: true });

    // Create depth-sorted forest firefly / bokeh particles
    const COUNT = 56;
    const particles = Array.from({ length: COUNT }, (_, i) => {
      const z = 0.25 + Math.random() * 0.95; // depth layer
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        z,
        r: (0.8 + Math.random() * 2.4) * z,
        vx: (Math.random() - 0.5) * 0.28 * z,
        vy: (-0.08 - Math.random() * 0.34) * z,
        phase: Math.random() * Math.PI * 2,
        hue: i % 3 === 0 ? 158 : i % 3 === 1 ? 142 : 178,
      };
    });

    const startTime = performance.now();

    function frame(now) {
      const t = (now - startTime) * 0.001;

      // Smooth damped interpolation
      curX += (targetX - curX) * 0.045;
      curY += (targetY - curY) * 0.045;

      // Gentle breathing 3D camera motion along the forest trail
      const driftX = Math.sin(t * 0.21) * 14;
      const driftY = Math.cos(t * 0.16) * 8;
      const breathScale = 1.13 + Math.sin(t * 0.19) * 0.025;
      const rotY = curX * 3.8 + Math.sin(t * 0.17) * 0.9;
      const rotX = -curY * 2.8 + Math.cos(t * 0.15) * 0.6;
      const tx = -curX * 26 + driftX;
      const ty = -curY * 18 + driftY;

      wallpaper.style.transform =
        `perspective(1200px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0) scale(${breathScale.toFixed(4)})`;

      // Render glowing atmospheric forest motes
      ctx.clearRect(0, 0, width, height);
      const isLight = document.documentElement.getAttribute('data-theme') === 'light';

      for (const p of particles) {
        p.x += p.vx + Math.sin(t * 0.6 + p.phase) * 0.12;
        p.y += p.vy;
        if (p.y < -20) {
          p.y = height + 20;
          p.x = Math.random() * width;
        }
        if (p.x < -20) p.x = width + 20;
        if (p.x > width + 20) p.x = -20;

        const px = p.x - curX * 36 * p.z;
        const py = p.y - curY * 24 * p.z;
        const pulse = 0.45 + 0.55 * Math.sin(t * 1.4 + p.phase);
        const alpha = (isLight ? 0.30 : 0.62) * pulse * p.z;

        const grad = ctx.createRadialGradient(px, py, 0, px, py, p.r * 5.2);
        if (isLight) {
          grad.addColorStop(0, `hsla(${p.hue}, 65%, 36%, ${alpha})`);
          grad.addColorStop(1, `hsla(${p.hue}, 65%, 36%, 0)`);
        } else {
          grad.addColorStop(0, `hsla(${p.hue}, 88%, 74%, ${alpha})`);
          grad.addColorStop(0.35, `hsla(${p.hue}, 78%, 58%, ${alpha * 0.45})`);
          grad.addColorStop(1, `hsla(${p.hue}, 78%, 50%, 0)`);
        }
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(px, py, p.r * 5.2, 0, Math.PI * 2);
        ctx.fill();
      }

      requestAnimationFrame(frame);
    }

    requestAnimationFrame(frame);
  };
})(window.AICrew);
