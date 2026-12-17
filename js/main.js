/* ==========================================================================
   MAIN — Ponto de entrada da aplicação (type="module")
   Módulos são "defer" por padrão: o DOM já está pronto e os scripts
   clássicos do GSAP (CDN) já foram executados quando este arquivo roda.

   REGRA DE OURO DO SCROLLTRIGGER
   Pins precisam ser criados NA ORDEM EM QUE APARECEM NO DOM. Um pin criado
   depois de gatilhos que estão abaixo dele desloca a página sem que esses
   gatilhos saibam → pin prematuro, espaço em branco e "tela preta".
   Por isso MOTION_MODULES segue exatamente a ordem das seções do index.html.
   ========================================================================== */

import { isReady, ScrollTrigger } from './core/gsap.js';
import { initLoader } from './loader.js?v=7.6';
import { initSound } from './sound.js';
import { initCustomCursor } from './cursor.js?v=9.2';
import { initNavigation } from './navigation.js?v=7.6';
import { initFounderSwitch } from './founder-switch.js?v=1.3';
import { initFAQ } from './faq.js';
import { initFooter } from './footer.js?v=7.8';
import { initReveal } from './animations/reveal.js?v=1.1';
import { initScroll } from './scroll.js?v=6.1';
import { initTiltHat } from './animations/tilt-hat.js';
import { initTechHero } from './tech-hero-3d.js?v=9.2';
import { initHeroStickerHeadline } from './hero-sticker-headline.js?v=7.4';
import { initPartnersTech } from './partners-tech.js?v=9.2';
import { initResponsiveShowcase } from './responsive-showcase.js?v=9.1';
import { initDiferenciaisTunnel } from './diferenciais-tunnel.js?v=9.1';
import { initAutomacaoPortal } from './automacao-portal.js?v=9.3';
import { initSitesPortalShowcase } from './sites-portal-showcase.js?v=1.2';
import { initWhyChooseWall } from './why-choose-wall.js?v=8.9';
import { initBadge3D } from './badge-3d.js?v=9.1';

/**
 * Módulos essenciais — funcionam mesmo se o GSAP não carregar.
 */
const CORE_MODULES = [
  ['sound', initSound],
  ['cursor', initCustomCursor],
  ['navigation', initNavigation],
  ['founderSwitch', initFounderSwitch],
  ['faq', initFAQ],
  ['footer', initFooter],
];

/**
 * Módulos de animação — dependem de GSAP + ScrollTrigger.
 * ORDEM = ORDEM DO DOM (comentário à direita indica a seção / se há pin).
 */
const MOTION_MODULES = [
  ['loader', initLoader],                               // #preloader
  ['techHero', initTechHero],                           // #hero (WebGL 3D background)
  ['heroStickerHeadline', initHeroStickerHeadline],     // #hero (StickerSwapHeadline)
  ['tiltHat', initTiltHat],                             // gatilho tilt-hat (se presente)
  ['diferenciaisTunnel', initDiferenciaisTunnel],       // #diferenciais · Túnel 3D (logo após Hero)
  ['responsiveShowcase', initResponsiveShowcase],       // #responsividade · STICKY
  ['automacaoPortal', initAutomacaoPortal],             // #sites · GlyphPortal ("SITES")
  ['sitesPortalShowcase', initSitesPortalShowcase],     // #sites · Painel Editorial Interativo de Sites (sem robô 3D)
  ['whyChooseWall', initWhyChooseWall],                 // #porque-escolher · ScrollPortraitWall
  ['partnersTech', initPartnersTech],                   // #produtos · Catálogo 3D de Tipos de Sites
  ['badge3D', initBadge3D],                       // #socios-scrolly · Crachá 3D Co-Founders
  ['reveal', initReveal],                         // gatilhos genéricos (sem pin)
  ['scroll', initScroll],                         // galeria / manifesto (sem pin)
];

/** Instâncias retornadas pelos módulos (ex.: app.navigation.close()) */
export const app = {};
if (typeof window !== 'undefined') {
  window.app = app;
}

function initModules(modules) {
  modules.forEach(([name, init]) => {
    try {
      app[name] = init() ?? null;
    } catch (error) {
      // Um componente com erro não derruba os demais
      console.error(`[main] Falha ao iniciar o módulo "${name}":`, error);
    }
  });
}

/**
 * Recalcula todos os gatilhos de cima para baixo (ordem de criação = ordem
 * do DOM). Obs.: não usamos ScrollTrigger.sort() porque os gatilhos com
 * containerAnimation (cards horizontais) precisam permanecer depois do
 * tween do track ao qual pertencem.
 */
let refreshTimer = null;
function syncScrollTriggers() {
  if (refreshTimer) clearTimeout(refreshTimer);
  refreshTimer = setTimeout(() => {
    refreshTimer = null;
    requestAnimationFrame(() => ScrollTrigger.refresh());
  }, 120);
}

function refreshOnAssetsLoad() {
  // Fontes e imagens alteram a altura/largura das seções → recalcula com debounce
  document.fonts?.ready.then(syncScrollTriggers);
  window.addEventListener('load', syncScrollTriggers, { once: true });
}

function boot() {
  const root = document.documentElement;

  // O navegador restaurar a posição antiga ANTES dos pin-spacers existirem
  // leva o usuário para o meio de uma seção pinada. O loader sobe ao topo.
  // (Obs.: scroll-behavior: smooth foi desativado no styles.css — conflita
  // com os recálculos de pin; as âncoras já usam behavior: 'smooth' via JS.)
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

  initModules(CORE_MODULES);

  if (!isReady) {
    // Sem GSAP: remove o anti-FOUC e libera o scroll caso estivesse travado
    root.classList.remove('js', 'is-loading');
    document.body.classList.remove('is-loading');
    const preloader = document.getElementById('preloader');
    if (preloader) preloader.style.display = 'none';
    root.classList.add('no-gsap');
    console.warn('[main] GSAP/ScrollTrigger não carregados — animações desativadas.');
    return;
  }

  root.classList.add('js-ready');
  initModules(MOTION_MODULES);
  syncScrollTriggers();
  refreshOnAssetsLoad();
}

boot();
