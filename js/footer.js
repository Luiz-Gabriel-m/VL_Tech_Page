/* ==========================================================================
   FOOTER — Interações Premium do Rodapé da VL Tech
   - Relógio em tempo real de São Paulo (UTC-3)
   - Botão de cópia rápida de e-mail (1-click clipboard com feedback visual)
   - Botão suave de voltar ao topo (Back to top com GSAP / Scroll suave)
   ========================================================================== */

import { playClick } from './sound.js';
import { initFooterPong } from './footer-pong.js?v=7.7';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const WA_OFFICIAL = '5535997362208';

export function initFooter() {
  const pong = initFooterPong();
  let clockInterval = null;
  let cancelScrollTween = null;

  // 1. Relógio em tempo real da estação (São Paulo - BR / UTC-3)
  const clockElement = document.getElementById('footerClock');
  if (clockElement) {
    const updateClock = () => {
      try {
        const now = new Date();
        const timeString = now.toLocaleTimeString('pt-BR', {
          timeZone: 'America/Sao_Paulo',
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: false,
        });
        clockElement.textContent = timeString;
      } catch {
        const now = new Date();
        clockElement.textContent = now.toTimeString().split(' ')[0];
      }
    };

    updateClock();
    clockInterval = setInterval(updateClock, 1000);
  }

  // 2. Botão de cópia rápida de e-mail com feedback
  const copyEmailBtn = document.getElementById('copyEmailBtn');
  const copyFeedback = document.getElementById('copyEmailFeedback');

  if (copyEmailBtn) {
    copyEmailBtn.addEventListener('click', async (e) => {
      e.preventDefault();
      const email = 'contato@vltech.com';

      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(email);
        } else {
          const tempInput = document.createElement('input');
          tempInput.value = email;
          tempInput.setAttribute('readonly', '');
          tempInput.style.position = 'fixed';
          tempInput.style.opacity = '0';
          document.body.appendChild(tempInput);
          tempInput.select();
          document.execCommand('copy');
          document.body.removeChild(tempInput);
        }

        if (copyFeedback) {
          copyFeedback.textContent = '✓ COPIADO!';
          copyFeedback.classList.add('is-copied');
          setTimeout(() => {
            copyFeedback.textContent = 'COPIAR';
            copyFeedback.classList.remove('is-copied');
          }, 2400);
        }
      } catch (err) {
        console.warn('[footer] Erro ao copiar e-mail:', err);
      }

      try { playClick(); } catch (_) {}
    });
  }

  // 3. Botão suave "Voltar ao Topo" (funciona sem depender do ScrollToPlugin)
  const backToTopBtn = document.getElementById('backToTopBtn');
  if (backToTopBtn) {
    let scrollTween = null;

    cancelScrollTween = () => {
      if (scrollTween) {
        scrollTween.kill();
        scrollTween = null;
      }
    };

    window.addEventListener('wheel', cancelScrollTween, { passive: true });
    window.addEventListener('touchstart', cancelScrollTween, { passive: true });

    backToTopBtn.addEventListener('click', (e) => {
      e.preventDefault();
      try { playClick(); } catch (_) {}

      const startY = window.scrollY || document.documentElement.scrollTop || 0;
      if (startY <= 0) return;

      const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (prefersReduced || !window.gsap) {
        window.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' });
        return;
      }

      cancelScrollTween();
      const proxy = { y: startY };
      scrollTween = window.gsap.to(proxy, {
        y: 0,
        duration: 1.15,
        ease: 'power3.inOut',
        onUpdate: () => {
          window.scrollTo(0, Math.round(proxy.y));
        },
        onComplete: () => {
          window.scrollTo(0, 0);
          scrollTween = null;
        },
      });
    });
  }

  // 4. Formulário de Proposta Técnica no Rodapé (validação + rate-limit anti-spam + WhatsApp Oficial)
  const footerForm = document.getElementById('newsletter-form');
  let resetBtnTimer = null;
  const submitTimestamps = [];
  const SUBMIT_COOLDOWN_MS = 10_000;
  const SUBMIT_MAX_PER_MIN = 3;

  if (footerForm) {
    footerForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = document.getElementById('newsletter-email');
      const submitBtn = document.getElementById('newsletter-submit');
      if (!input || !submitBtn) return;

      const now = Date.now();
      while (submitTimestamps.length && now - submitTimestamps[0] > 60_000) {
        submitTimestamps.shift();
      }
      const lastSubmit = submitTimestamps[submitTimestamps.length - 1] || 0;
      if (submitTimestamps.length >= SUBMIT_MAX_PER_MIN || now - lastSubmit < SUBMIT_COOLDOWN_MS) {
        input.setCustomValidity('Aguarde alguns segundos antes de enviar outra solicitação.');
        input.reportValidity();
        return;
      }

      const userEmail = input.value.trim();
      if (!EMAIL_REGEX.test(userEmail) || userEmail.length > 254) {
        input.setCustomValidity('Informe um e-mail corporativo válido.');
        input.reportValidity();
        input.focus();
        return;
      }
      input.setCustomValidity('');
      submitTimestamps.push(now);

      const defaultLabel = submitBtn.dataset.defaultLabel || submitBtn.textContent || 'Enviar';
      submitBtn.dataset.defaultLabel = defaultLabel;
      submitBtn.textContent = 'Abrindo contato...';
      submitBtn.disabled = true;

      const message = `Olá, gostaria de solicitar um orçamento para criar um site com a VL Tech. Meu e-mail: ${userEmail}`;
      const waUrl = `https://wa.me/${WA_OFFICIAL}?text=${encodeURIComponent(message)}`;
      window.open(waUrl, '_blank', 'noopener,noreferrer');

      try { playClick(); } catch (_) {}

      submitBtn.textContent = 'Solicitação Pronta ✓';
      submitBtn.classList.add('btn--success');
      input.value = '';
      input.placeholder = 'Continue no WhatsApp oficial!';

      clearTimeout(resetBtnTimer);
      resetBtnTimer = setTimeout(() => {
        submitBtn.textContent = defaultLabel;
        submitBtn.classList.remove('btn--success');
        submitBtn.disabled = false;
      }, 3500);
    });
  }

  return {
    pong,
    destroy() {
      clearInterval(clockInterval);
      clearTimeout(resetBtnTimer);
      if (cancelScrollTween) {
        cancelScrollTween();
        window.removeEventListener('wheel', cancelScrollTween);
        window.removeEventListener('touchstart', cancelScrollTween);
      }
      pong?.destroy?.();
    },
  };
}
