/* ============================================================
   scroll-animations.js — Grupo Magnet
   Lenis + GSAP + ScrollTrigger: parallax, reveals, nav actiu
   Regla fonamental: cap element arrenca invisible sense JS.
   gsap.set() aplica l'estat inicial DESPRÉS que GSAP carregui.
   ============================================================ */

(function () {
  'use strict';

  if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') {
    console.warn('scroll-animations: GSAP o ScrollTrigger no disponible');
    return;
  }

  /* Moviment reduït: cap scroll-animation ni smooth scroll segrestat.
     Sense .js-ready, el CSS deixa tots els elements visibles. */
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return;
  }

  gsap.registerPlugin(ScrollTrigger);

  /* Indica al CSS que JS + GSAP estan actius — desbloqueja els initial states */
  document.documentElement.classList.add('js-ready');

  /* ── Lenis smooth scroll ── */
  let lenis = null;
  if (typeof Lenis !== 'undefined') {
    lenis = new Lenis({
      duration: 1.2,
      easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: 'vertical',
      smoothWheel: true,
    });

    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(time => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);

    /* Intercep tots els clics a ancores internes per usar lenis.scrollTo */
    document.addEventListener('click', function (e) {
      const anchor = e.target.closest('a[href^="#"]');
      if (!anchor) return;
      const target = anchor.getAttribute('href');
      if (!target || target === '#') return;
      const el = document.querySelector(target);
      if (!el) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      /* Tanca el menú mòbil si estava obert */
      const mobileMenu = document.querySelector('.mobile-menu');
      if (mobileMenu) mobileMenu.classList.remove('open');
      const hamburger = document.querySelector('.nav-hamburger');
      if (hamburger) hamburger.setAttribute('aria-expanded', 'false');
      lenis.scrollTo(el, { offset: -80 });
    }, true);
  }

  /* ── Barra de progrés scroll ── */
  gsap.to('#scroll-progress', {
    width: '100%',
    ease: 'none',
    scrollTrigger: {
      trigger: document.body,
      start: 'top top',
      end: 'bottom bottom',
      scrub: 0.3,
    },
  });

  /* ── Hero: el fons només té Ken Burns (CSS). Cap parallax GSAP:
     dos moviments simultanis sobre la mateixa imatge es perceben
     com a soroll, no com a profunditat. ── */
  const heroContent = document.querySelector('.hero-content');

  if (heroContent) {
    gsap.to(heroContent, {
      opacity: 0,
      y: -60,
      ease: 'none',
      scrollTrigger: {
        trigger: '.hero',
        start: '25% top',
        end: '80% top',
        scrub: true,
      },
    });
  }

  /* ── Títols de secció: clip-path reveal esquerra → dreta ── */
  /* L'estat inicial (clip-path: inset(0 100% 0 0)) és aplicat pel CSS
     condicionalment a .js-ready — sense JS els títols sempre són visibles */
  gsap.utils.toArray('.section-header .section-label').forEach(el => {
    gsap.to(el, {
      clipPath: 'inset(0 0% 0 0)',
      duration: 0.65,
      ease: 'power2.out',
      scrollTrigger: {
        trigger: el,
        start: 'top 88%',
        toggleActions: 'play none none none',
      },
    });
  });

  gsap.utils.toArray('.section-header .section-title').forEach(el => {
    gsap.to(el, {
      clipPath: 'inset(0 0% 0 0)',
      duration: 0.9,
      ease: 'power2.out',
      scrollTrigger: {
        trigger: el,
        start: 'top 85%',
        toggleActions: 'play none none none',
      },
    });
  });

  /* ── Cards de serveis: stagger de baix a dalt ── */
  const serviceCards = gsap.utils.toArray('.service-card');
  if (serviceCards.length) {
    gsap.set(serviceCards, { opacity: 0, y: 55 });
    gsap.to(serviceCards, {
      opacity: 1,
      y: 0,
      duration: 0.7,
      stagger: 0.11,
      ease: 'power2.out',
      scrollTrigger: {
        trigger: '.services-grid',
        start: 'top 80%',
        toggleActions: 'play none none none',
      },
    });
  }

  /* ── Ítems de galeria: scale + fade en stagger ── */
  const galleryItems = gsap.utils.toArray('.gallery-item');
  if (galleryItems.length) {
    gsap.set(galleryItems, { opacity: 0, scale: 0.92 });
    gsap.to(galleryItems, {
      opacity: 1,
      scale: 1,
      duration: 0.65,
      stagger: 0.09,
      ease: 'power2.out',
      scrollTrigger: {
        trigger: '.photo-gallery',
        start: 'top 80%',
        toggleActions: 'play none none none',
      },
    });

    /* Parallax subtil a la imatge interior (no al contenidor) */
    galleryItems.forEach(item => {
      const img = item.querySelector('img');
      if (!img) return;
      gsap.fromTo(
        img,
        { yPercent: -7 },
        {
          yPercent: 7,
          ease: 'none',
          scrollTrigger: {
            trigger: item,
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
          },
        }
      );
    });
  }

  /* ── Passos del procés: imparells esquerra, parells dreta ── */
  gsap.utils.toArray('.process-step').forEach((step, i) => {
    const fromX = i % 2 === 0 ? -55 : 55;
    gsap.set(step, { opacity: 0, x: fromX });
    gsap.to(step, {
      opacity: 1,
      x: 0,
      duration: 0.7,
      ease: 'power2.out',
      scrollTrigger: {
        trigger: step,
        start: 'top 82%',
        toggleActions: 'play none none none',
      },
    });
  });

  /* ── Contacte: info des de l'esquerra, formulari des de la dreta ── */
  const contactInfo = document.querySelector('.contact-info');
  const contactForm = document.querySelector('.contact-form-wrap');

  [
    { el: contactInfo, x: -65 },
    { el: contactForm, x: 65 },
  ].forEach(({ el, x }) => {
    if (!el) return;
    gsap.set(el, { opacity: 0, x });
    gsap.to(el, {
      opacity: 1,
      x: 0,
      duration: 0.85,
      ease: 'power2.out',
      scrollTrigger: {
        trigger: '.contact-grid',
        start: 'top 78%',
        toggleActions: 'play none none none',
      },
    });
  });

  /* ── Nav link actiu per secció ── */
  const navLinks = document.querySelectorAll('.nav-links a[href^="#"]');
  const sections = document.querySelectorAll('section[id]');

  function setActiveNavLink(id) {
    navLinks.forEach(link => {
      link.classList.toggle('nav-link-active', link.getAttribute('href') === '#' + id);
    });
  }

  sections.forEach(section => {
    ScrollTrigger.create({
      trigger: section,
      start: 'top 45%',
      end: 'bottom 45%',
      onEnter: () => setActiveNavLink(section.id),
      onEnterBack: () => setActiveNavLink(section.id),
    });
  });

  /* ── Recalcul·la posicions un cop les imatges han carregat ── */
  window.addEventListener('load', () => {
    ScrollTrigger.refresh();
    if (lenis) lenis.resize();
  });

})();
