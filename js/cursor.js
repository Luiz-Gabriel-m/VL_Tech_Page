/* ==========================================================================
   CUSTOM CURSOR — Mouse Follower Suave com Lerp e Reações Interativas
   - Segue a posição do cursor em 60/120fps via requestAnimationFrame / quickTo
   - Expande e ganha glow ao passar por links, botões, cards e inputs
   - Desativa automaticamente em dispositivos touch (pointer: coarse)
   ========================================================================== */

export function initCustomCursor() {
  // Desativa em dispositivos touch / mobile
  if (!window.matchMedia('(pointer: fine)').matches) return null;

  let cursor = document.getElementById('customCursor');
  if (!cursor) {
    cursor = document.createElement('div');
    cursor.id = 'customCursor';
    cursor.className = 'custom-cursor';
    cursor.setAttribute('aria-hidden', 'true');
    const ringEl = document.createElement('div');
    ringEl.className = 'custom-cursor__ring';
    const dotEl = document.createElement('div');
    dotEl.className = 'custom-cursor__dot';
    cursor.append(ringEl, dotEl);
    document.body.appendChild(cursor);
  }

  const ring = cursor.querySelector('.custom-cursor__ring');
  const dot = cursor.querySelector('.custom-cursor__dot');

  let mouseX = -100;
  let mouseY = -100;
  let ringX = -100;
  let ringY = -100;
  let isVisible = false;

  let rafId = null;
  let lastCursorTime = performance.now();

  function renderLoop(now) {
    const dt = Math.min(Math.max((now - lastCursorTime) / 1000, 0.001), 0.05);
    lastCursorTime = now;

    const dx = mouseX - ringX;
    const dy = mouseY - ringY;

    if (Math.abs(dx) < 0.15 && Math.abs(dy) < 0.15) {
      ringX = mouseX;
      ringY = mouseY;
      if (ring) {
        ring.style.transform = `translate3d(${ringX.toFixed(1)}px, ${ringY.toFixed(1)}px, 0)`;
      }
      rafId = null;
      return;
    }

    const step = 1 - Math.exp(-14 * dt);
    ringX += dx * step;
    ringY += dy * step;

    if (ring) {
      ring.style.transform = `translate3d(${ringX.toFixed(1)}px, ${ringY.toFixed(1)}px, 0)`;
    }

    rafId = requestAnimationFrame(renderLoop);
  }

  function wakeLoop() {
    if (!rafId) {
      lastCursorTime = performance.now();
      rafId = requestAnimationFrame(renderLoop);
    }
  }

  const onMouseMove = (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;

    if (!isVisible) {
      isVisible = true;
      cursor.classList.add('is-visible');
      ringX = mouseX;
      ringY = mouseY;
      if (ring) {
        ring.style.transform = `translate3d(${ringX}px, ${ringY}px, 0)`;
      }
    }

    if (dot) {
      dot.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0)`;
    }

    wakeLoop();
  };

  window.addEventListener('mousemove', onMouseMove, { passive: true });

  // Estados de clique e hover
  const onMouseDown = () => cursor.classList.add('is-pressed');
  const onMouseUp = () => cursor.classList.remove('is-pressed');
  const onMouseLeave = () => {
    cursor.classList.remove('is-visible');
    isVisible = false;
  };
  const onMouseEnter = () => {
    cursor.classList.add('is-visible');
    isVisible = true;
  };

  window.addEventListener('mousedown', onMouseDown);
  window.addEventListener('mouseup', onMouseUp);
  document.addEventListener('mouseleave', onMouseLeave);
  document.addEventListener('mouseenter', onMouseEnter);

  // Detecção delegada de elementos interativos para expansão do cursor
  const INTERACTIVE_SELECTOR = 'a, button, input, textarea, select, [role="button"], .fan-card, .brand-showcase-card, .brand-card__cta, .service-hcard, .diferencial-cylinder-stage, .faq-trigger, .scrolly-step, .menu-toggle, .founder-toggle-btn, .portfolio-card-3d, .partner-badge, .hardware-blade-unit, .hardware-inspect-btn, .tech-modal__close-btn, .tech-modal__tab, .tech-rail-action-btn, .badge-card-3d, .badge-nav-btn, .badge-flip-action-btn, .btn--badge-wa, .btn--badge-linkedin';

  const onMouseOver = (e) => {
    const target = e.target instanceof Element ? e.target.closest(INTERACTIVE_SELECTOR) : null;
    if (target) {
      cursor.classList.add('is-hover');
    }
  };

  const onMouseOut = (e) => {
    const target = e.target instanceof Element ? e.target.closest(INTERACTIVE_SELECTOR) : null;
    if (target) {
      cursor.classList.remove('is-hover');
    }
  };

  document.addEventListener('mouseover', onMouseOver);
  document.addEventListener('mouseout', onMouseOut);

  return {
    destroy: () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mouseup', onMouseUp);
      document.removeEventListener('mouseleave', onMouseLeave);
      document.removeEventListener('mouseenter', onMouseEnter);
      document.removeEventListener('mouseover', onMouseOver);
      document.removeEventListener('mouseout', onMouseOut);
      cursor.remove();
    }
  };
}
