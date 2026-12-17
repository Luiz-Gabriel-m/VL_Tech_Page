/* ==========================================================================
   SITES PORTAL SHOWCASE — Editorial Minimalista Premium (Sem Ruído / Sem Caixas)
   - Palco limpo com alto respiro visual após atravessar o Glyph Portal "SITES"
   - 4 formatos com troca sedosa (opacity/y via GSAP): Landing Pages,
     Institucionais, Sites 3D e Performance 99+
   - Zero innerHTML · Zero WebGL extra · 100% GPU compositor
   ========================================================================== */

import { gsap } from './core/gsap.js';
import { playClick, playHover } from './sound.js';

const SITE_MODES = {
  landing: {
    key: 'landing',
    index: '01',
    label: 'LANDING PAGES',
    bgWord: 'LANDING',
    title: 'FEITAS PARA CONVERTER.',
    subtitle: 'Design exclusivo focado em transformar visitas em conversas reais.',
    stats: [
      { val: '5–12 DIAS', label: 'Entrega' },
      { val: '99+', label: 'PageSpeed' },
      { val: '100% SEU', label: 'Código nativo' },
    ],
    ctaHref:
      'https://wa.me/5535997362208?text=Ol%C3%A1%2C%20quero%20criar%20uma%20Landing%20Page%20com%20a%20VL%20Tech',
    ctaLabel: 'Solicitar orçamento',
  },
  institucional: {
    key: 'institucional',
    index: '02',
    label: 'INSTITUCIONAIS',
    bgWord: 'MARCA',
    title: 'PRESENÇA DE ALTO PADRÃO.',
    subtitle: 'Posicionamento editorial sob medida do celular ao monitor 4K.',
    stats: [
      { val: '4K & MOBILE', label: 'Responsivo' },
      { val: '99.98%', label: 'Uptime CDN' },
      { val: '1:1', label: 'Direto com sócios' },
    ],
    ctaHref:
      'https://wa.me/5535997362208?text=Ol%C3%A1%2C%20quero%20criar%20um%20site%20institucional%20com%20a%20VL%20Tech',
    ctaLabel: 'Solicitar orçamento',
  },
  webgl3d: {
    key: 'webgl3d',
    index: '03',
    label: 'SITES 3D',
    bgWord: 'WEBGL',
    title: 'ESTÉTICA NÍVEL AWWWARDS.',
    subtitle: 'WebGL, 3D interativo e motion fluido em 60/120fps sem travar.',
    stats: [
      { val: '120 FPS', label: 'Fluidez GPU' },
      { val: 'ZERO', label: 'Templates' },
      { val: '3D REAL', label: 'Three.js + GSAP' },
    ],
    ctaHref:
      'https://wa.me/5535997362208?text=Ol%C3%A1%2C%20quero%20um%20site%203D%20exclusivo%20com%20a%20VL%20Tech',
    ctaLabel: 'Quero um site 3D',
  },
  seo: {
    key: 'seo',
    index: '04',
    label: 'PERFORMANCE',
    bgWord: 'SPEED',
    title: 'VELOCIDADE INSTANTÂNEA.',
    subtitle: 'Código enxuto para abrir em menos de 1s e ranquear no Google.',
    stats: [
      { val: '< 0.8s', label: 'Abertura 4G' },
      { val: 'SEO', label: 'Semântico' },
      { val: 'SSL A+', label: 'Blindado' },
    ],
    ctaHref:
      'https://wa.me/5535997362208?text=Ol%C3%A1%2C%20quero%20um%20site%20ultrarr%C3%A1pido%20com%20a%20VL%20Tech',
    ctaLabel: 'Falar no WhatsApp',
  },
};

export function initSitesPortalShowcase() {
  const stage = document.getElementById('sitesPortalStage');
  if (!stage) return null;

  const bgWordEl = stage.querySelector('#sitesPortalBgWord');
  const heroBlock = stage.querySelector('#sitesEditorialCenter');
  const kickerEl = stage.querySelector('#sitesPortalBadge');
  const titleEl = stage.querySelector('#sitesPortalTitle');
  const subEl = stage.querySelector('#sitesPortalDesc');
  const statsEl = stage.querySelector('#sitesEditorialStats');
  const ctaLink = stage.querySelector('#sitesPortalCta');
  const ctaLabelEl = stage.querySelector('#sitesPortalCtaLabel');
  const modeBtns = Array.from(stage.querySelectorAll('.sites-tab-btn[data-site-mode]'));

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let activeModeKey = 'landing';

  function renderStats(stats) {
    if (!statsEl || !Array.isArray(stats)) return;
    const nodes = stats.map((s) => {
      const wrap = document.createElement('div');
      wrap.className = 'sites-stat';

      const val = document.createElement('span');
      val.className = 'sites-stat__val';
      val.textContent = s.val;

      const lbl = document.createElement('span');
      lbl.className = 'sites-stat__label';
      lbl.textContent = s.label;

      wrap.append(val, lbl);
      return wrap;
    });
    statsEl.replaceChildren(...nodes);
  }

  function renderMode(mode, animate = true) {
    const apply = () => {
      if (bgWordEl) bgWordEl.textContent = mode.bgWord;
      if (kickerEl) kickerEl.textContent = `${mode.index} / ${mode.label}`;
      if (titleEl) titleEl.textContent = mode.title;
      if (subEl) subEl.textContent = mode.subtitle;
      renderStats(mode.stats);
      if (ctaLink) ctaLink.href = mode.ctaHref;
      if (ctaLabelEl) ctaLabelEl.textContent = mode.ctaLabel;
    };

    if (!animate || !gsap || prefersReduced || !heroBlock) {
      apply();
      return;
    }

    if (bgWordEl) {
      gsap.fromTo(
        bgWordEl,
        { opacity: 0.015, scale: 0.96, force3D: true },
        { opacity: 1, scale: 1, duration: 0.42, ease: 'power3.out', overwrite: 'auto', force3D: true }
      );
    }

    gsap.killTweensOf(heroBlock);
    gsap
      .timeline()
      .to(heroBlock, { opacity: 0, y: 10, duration: 0.14, ease: 'power2.in', force3D: true, onComplete: apply })
      .to(heroBlock, { opacity: 1, y: 0, duration: 0.34, ease: 'power3.out', force3D: true });
  }

  function setMode(key, userTriggered = false) {
    const mode = SITE_MODES[key];
    if (!mode) return;
    if (key === activeModeKey && userTriggered) return;

    activeModeKey = key;
    stage.dataset.activeMode = mode.key;

    modeBtns.forEach((btn) => {
      const isActive = btn.dataset.siteMode === key;
      btn.classList.toggle('is-active', isActive);
      btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
    });

    if (userTriggered) {
      try { playClick(); } catch (_) {}
    }

    renderMode(mode, userTriggered);
  }

  modeBtns.forEach((btn) => {
    btn.addEventListener('click', () => setMode(btn.dataset.siteMode, true));
    btn.addEventListener('mouseenter', () => {
      try { playHover(); } catch (_) {}
    });
  });

  setMode('landing', false);

  return {
    setMode,
    destroy() {},
  };
}
