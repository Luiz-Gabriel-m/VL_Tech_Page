/* ==========================================================================
   SITES PORTAL SHOWCASE — Editorial Visual Minimalista Premium
   - Palco limpo com arte 3D autoral + tipografia monumental + 3 números + CTA
   - 4 formatos com troca sedosa (opacity/transform via GSAP):
     Landing Pages · Institucionais · Sites 3D · Performance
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
    subtitle: 'Design exclusivo focado em gerar clientes reais.',
    img: 'assets/images/sites-portal/landing-pages.jpg',
    imgAlt: 'Arte 3D minimalista representando Landing Pages de alta conversão VL Tech',
    stats: [
      { val: '5–12 DIAS', label: 'Entrega' },
      { val: '99+', label: 'PageSpeed' },
      { val: '100% SEU', label: 'Código' },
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
    title: 'PRESENÇA DE ELITE.',
    subtitle: 'Posicionamento sob medida do celular ao 4K.',
    img: 'assets/images/sites-portal/institucionais.jpg',
    imgAlt: 'Arte 3D arquitetônica representando Sites Institucionais VL Tech',
    stats: [
      { val: '4K & MOBILE', label: 'Telas' },
      { val: '99.98%', label: 'Uptime' },
      { val: '1:1', label: 'Com sócios' },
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
    title: 'ESTÉTICA AWWWARDS.',
    subtitle: '3D interativo e motion fluido em 60/120fps.',
    img: 'assets/images/sites-portal/sites-3d.jpg',
    imgAlt: 'Escultura 3D em vidro fumê representando Sites 3D WebGL VL Tech',
    stats: [
      { val: '120 FPS', label: 'Fluidez' },
      { val: 'ZERO', label: 'Templates' },
      { val: 'WEBGL', label: 'Three.js' },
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
    title: 'ABERTURA INSTANTÂNEA.',
    subtitle: 'Código nativo para abrir em < 1s e ranquear no Google.',
    img: 'assets/images/sites-portal/performance.jpg',
    imgAlt: 'Prisma aerodinâmico 3D representando Performance 99+ e SEO VL Tech',
    stats: [
      { val: '< 0.8s', label: 'LCP 4G' },
      { val: 'SEO', label: 'Google' },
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
  const visualWrap = stage.querySelector('#sitesVisualFrame');
  const visualImg = stage.querySelector('#sitesPortalImg');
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
      if (visualImg) {
        visualImg.src = mode.img;
        visualImg.alt = mode.imgAlt;
      }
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

    const targets = [visualWrap, heroBlock].filter(Boolean);
    gsap.killTweensOf(targets);
    gsap
      .timeline()
      .to(targets, { opacity: 0, y: 8, duration: 0.14, ease: 'power2.in', force3D: true, onComplete: apply })
      .to(targets, { opacity: 1, y: 0, duration: 0.34, ease: 'power3.out', stagger: 0.05, force3D: true });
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
