/* ==========================================================================
   FOUNDER SWITCH — Alternância dinâmica entre Luiz Gabriel & Victor Whohlers
   Hero de Alta Performance VL Tech com Tipografia Gigante em Camadas,
   Conexão Conceitual das Iniciais (L & V) e Retratos com Glow Vermelho.
   ========================================================================== */

export function initFounderSwitch() {
  const toggleBtn = document.getElementById('founderToggleBtn');
  if (!toggleBtn) return null;

  // Elementos do Header e Hero
  const activeName = document.getElementById('activeName');
  const partnerInitial = document.getElementById('partnerInitial');
  const partnerRemainingName = document.getElementById('partnerRemainingName');
  const heroGiantOutline = document.getElementById('heroGiantOutline');
  const justificationLetter = document.getElementById('justificationLetter');
  const justificationTitle = document.getElementById('justificationTitle');
  const justificationPillars = document.getElementById('justificationPillars');
  const founderImage = document.getElementById('founderImage');
  const portraitWatermark = document.getElementById('portraitWatermark');
  const bgVectorLetter = document.getElementById('bgVectorLetter') || document.querySelector('.bg-vector-letter') || document.querySelector('.bg-vector-v');
  const metaFounderName = document.getElementById('metaFounderName');
  const metaFounderRole = document.getElementById('metaFounderRole');
  const aboutFounderName = document.getElementById('aboutFounderName');
  const aboutQuote = document.getElementById('aboutQuote');
  const aboutDesc = document.getElementById('aboutDesc');

  // Dados dos Sócios (somente nome e cargo: Co-Founder)
  const founders = {
    luiz: {
      key: 'luiz',
      buttonLabel: 'LUIZ GABRIEL',
      fullName: 'LUIZ GABRIEL',
      initial: 'L',
      remainingName: 'UIZ GABRIEL',
      outlineTitle: 'Co-Founder',
      justificationTitle: 'CO-FOUNDER',
      justificationPillars: 'Co-Founder',
      badgeTag: 'CO-FOUNDER',
      specialty: 'Co-Founder',
      partnerBadgeName: 'Luiz Gabriel · Co-Founder',
      metaRole: 'Co-Founder',
      bgLetter: 'V', // O 'V' da marca VL Tech conectado por trás
      image: 'assets/images/rosto.jpg',
      quote: '',
      desc: 'Co-Founder'
    },
    victor: {
      key: 'victor',
      buttonLabel: 'VICTOR WHOHLERS',
      fullName: 'VICTOR WHOHLERS',
      initial: 'V',
      remainingName: 'ICTOR WHOHLERS',
      outlineTitle: 'Co-Founder',
      justificationTitle: 'CO-FOUNDER',
      justificationPillars: 'Co-Founder',
      badgeTag: 'CO-FOUNDER',
      specialty: 'Co-Founder',
      partnerBadgeName: 'Victor Whohlers · Co-Founder',
      metaRole: 'Co-Founder',
      bgLetter: 'V', // O 'V' oficial de Victor da VL Tech por trás
      image: 'assets/images/victor.jpg',
      quote: '',
      desc: 'Co-Founder'
    }
  };

  let currentKey = 'victor';

  function applyFounder(key, animate = true) {
    const data = founders[key];
    if (!data) return;

    const animatedElements = [
      partnerInitial,
      partnerRemainingName,
      heroGiantOutline,
      justificationLetter,
      justificationTitle,
      justificationPillars,
      founderImage,
      portraitWatermark,
      metaFounderName,
      metaFounderRole,
    ].filter(Boolean);

    if (animate) {
      animatedElements.forEach((el) => {
        el.style.transition = 'opacity 0.2s cubic-bezier(0.16, 1, 0.3, 1), transform 0.2s cubic-bezier(0.16, 1, 0.3, 1)';
        el.style.opacity = '0';
        el.style.transform = 'translateY(8px)';
      });

      if (bgVectorLetter) {
        bgVectorLetter.style.transition = 'opacity 0.25s ease, transform 0.25s ease';
        bgVectorLetter.style.opacity = '0';
        bgVectorLetter.style.transform = 'translateY(-50%) scale(0.96)';
      }
    }

    const updateDOM = () => {
      // Header Switch Button
      if (activeName) activeName.textContent = data.buttonLabel;

      const hasSeparateStages = !!document.getElementById('stageVictor');

      if (!hasSeparateStages) {
        // Fallback caso não existam estágios dedicados
        if (partnerInitial) {
          partnerInitial.textContent = data.initial;
          partnerInitial.setAttribute('data-partner', data.key);
        }
        if (partnerRemainingName) partnerRemainingName.textContent = data.remainingName;
        if (heroGiantOutline) heroGiantOutline.textContent = data.outlineTitle;
        if (justificationLetter) justificationLetter.textContent = data.initial;
        if (justificationTitle) justificationTitle.textContent = data.justificationTitle;
        if (justificationPillars) justificationPillars.textContent = data.justificationPillars;
        if (founderImage) {
          founderImage.src = data.image;
          founderImage.alt = `Retrato do Co-founder ${data.fullName}`;
        }
        if (portraitWatermark) portraitWatermark.textContent = data.initial;
        if (metaFounderName) metaFounderName.textContent = data.fullName;
        if (metaFounderRole) metaFounderRole.textContent = data.metaRole;
      }

      // Background Vector Letter
      if (bgVectorLetter) {
        bgVectorLetter.textContent = data.bgLetter;
        bgVectorLetter.setAttribute('title', `Conexão VL Tech: ${data.fullName}`);
      }

      // Seção Sobre / Bio
      if (aboutFounderName) aboutFounderName.textContent = `${data.fullName} — Co-Founder`;
      if (aboutQuote) aboutQuote.textContent = data.quote;
      if (aboutDesc) aboutDesc.textContent = data.desc;

      if (animate) {
        requestAnimationFrame(() => {
          animatedElements.forEach((el) => {
            el.style.opacity = '1';
            el.style.transform = 'translateY(0)';
          });
          if (bgVectorLetter) {
            bgVectorLetter.style.opacity = '0.045';
            bgVectorLetter.style.transform = 'translateY(-50%) scale(1)';
          }
        });
      }
    };

    if (animate) {
      setTimeout(updateDOM, 160);
    } else {
      updateDOM();
    }
  }

  // Sincroniza com a timeline cinemática do Hero Scrollytelling
  document.addEventListener('founder:changed', (e) => {
    const key = e.detail?.founder;
    if (key && key !== currentKey) {
      currentKey = key;
      applyFounder(key, false);
    }
  });

  return {
    getCurrentFounder: () => currentKey,
    setFounder: (key) => {
      currentKey = key;
      applyFounder(key, true);
    }
  };
}
