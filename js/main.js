/* ============================================================
   main.js — Grupo Magnet
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {

  /* ── 1. Sticky nav ── */
  const nav   = document.querySelector('.site-nav');
  const hero  = document.querySelector('.hero');

  if (nav && hero) {
    const heroObs = new IntersectionObserver(
      ([entry]) => nav.classList.toggle('scrolled', !entry.isIntersecting),
      { threshold: 0.15 }
    );
    heroObs.observe(hero);
  }

  /* ── 2. Hamburger / mobile menu ── */
  const burger     = document.querySelector('.nav-hamburger');
  const mobileMenu = document.querySelector('.mobile-menu');

  if (burger && mobileMenu) {
    const toggleMenu = (open) => {
      burger.classList.toggle('active', open);
      burger.setAttribute('aria-expanded', String(open));
      mobileMenu.classList.toggle('open', open);
      document.body.style.overflow = open ? 'hidden' : '';
    };

    burger.addEventListener('click', () => {
      const isOpen = mobileMenu.classList.contains('open');
      toggleMenu(!isOpen);
    });

    mobileMenu.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => toggleMenu(false));
    });

    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') toggleMenu(false);
    });
  }

  /* ── 3. CountUp animation ──
     Els números es formaten amb l'idioma actiu (I18N.bcp): els separadors
     de milers i decimals no s'escriuen igual en castellà, català i anglès
     (vegeu recursos-comuns/i18n.js §8.I del playbook). */
  function localeActual() {
    return (window.I18N && window.I18N.bcp) || 'es-ES';
  }

  function countUp(el) {
    const target   = parseFloat(el.dataset.target);
    const prefix   = el.dataset.prefix || '';
    const suffix   = el.dataset.suffix || '';
    const decimals = el.dataset.decimals ? parseInt(el.dataset.decimals) : 0;
    const duration = 1800;
    const start    = performance.now();

    function update(now) {
      const elapsed   = now - start;
      const progress  = Math.min(elapsed / duration, 1);
      const ease      = 1 - Math.pow(1 - progress, 3); // easeOutCubic
      const current   = target * ease;
      const formateado = current.toLocaleString(localeActual(), {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals
      });
      el.textContent = prefix + formateado + suffix;
      if (progress < 1) requestAnimationFrame(update);
    }
    requestAnimationFrame(update);
  }

  const statEls = document.querySelectorAll('.stat-number');
  if (statEls.length) {
    const statsObs = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            countUp(entry.target);
            statsObs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.5 }
    );
    statEls.forEach(el => statsObs.observe(el));
  }

  /* ── 4. Scroll reveal ── */
  const revealEls = document.querySelectorAll('.reveal');
  if (revealEls.length) {
    const revealObs = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            revealObs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -50px 0px' }
    );
    revealEls.forEach(el => revealObs.observe(el));
  }

  /* ── 5. Smooth scroll ── */
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', e => {
      const id     = link.getAttribute('href');
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      const navHeight = nav ? nav.offsetHeight : 0;
      const top       = target.getBoundingClientRect().top + window.scrollY - navHeight;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });

  /* ── 6. Contact form ── */
  const form        = document.querySelector('.contact-form');
  const formWrap    = document.querySelector('.contact-form-wrap');
  const successMsg  = document.querySelector('.form-success');

  if (form) {
    form.addEventListener('submit', e => {
      e.preventDefault();

      const name  = form.querySelector('[name="name"]').value.trim();
      const phone = form.querySelector('[name="phone"]').value.trim();

      if (!name) {
        showFieldError(form.querySelector('[name="name"]'), window.I18N ? I18N.t('El nombre es obligatorio') : 'El nombre es obligatorio');
        return;
      }
      if (!phone) {
        showFieldError(form.querySelector('[name="phone"]'), window.I18N ? I18N.t('El teléfono es obligatorio') : 'El teléfono es obligatorio');
        return;
      }

      /* Simula enviament — NOMÉS MAQUETA.
         Quan el formulari tingui action de Formspree (vegeu contacto.html):
         substituïu el setTimeout per un fetch(form.action, { method:'POST',
         body:new FormData(form), headers:{ Accept:'application/json' } })
         i mostreu el missatge d'èxit al .then() */
      const submitBtn = form.querySelector('.form-submit');
      submitBtn.textContent = window.I18N ? I18N.t('Enviando…') : 'Enviando…';
      submitBtn.disabled    = true;

      setTimeout(() => {
        form.style.display = 'none';
        if (successMsg) {
          successMsg.classList.add('visible');
        }
      }, 800);
    });
  }

  function showFieldError(el, msg) {
    el.style.borderColor = '#e55';
    el.focus();
    const existing = el.parentNode.querySelector('.field-error');
    if (!existing) {
      const err = document.createElement('span');
      err.className   = 'field-error';
      err.style.cssText = 'color:#e55;font-size:0.75rem;display:block;margin-top:4px;';
      err.textContent   = msg;
      el.parentNode.appendChild(err);
    }
    el.addEventListener('input', () => {
      el.style.borderColor = '';
      const e2 = el.parentNode.querySelector('.field-error');
      if (e2) e2.remove();
    }, { once: true });
  }

  /* ── 7. Valoració de Google (data/reviews.json) ──
     El fitxer l'actualitza automàticament el workflow de GitHub Actions
     (.github/workflows/update-reviews.yml). Si el fetch falla — o la web
     s'obre en local amb file:// — queden els valors escrits a l'HTML.

     Els números es repinten amb l'idioma actiu: «4,9» en castellà i català
     és «4.9» en anglès, i si algun dia el compte de ressenyes passa de mil,
     el separador també canvia (1.500 / 1,500). Es desa la dada bruta i es
     torna a formatar en cada canvi d'idioma. */
  (function loadReviews() {
    const targets = document.querySelectorAll('[data-reviews]');
    if (!targets.length || window.location.protocol === 'file:') return;

    let reviewsData = null;

    function pinta() {
      if (!reviewsData) return;
      const rating     = Number(reviewsData.rating);
      const ratingText = rating.toLocaleString(localeActual(), {
        minimumFractionDigits: Number.isInteger(rating) ? 0 : 1,
        maximumFractionDigits: 1
      });
      const countText  = Number(reviewsData.count).toLocaleString(localeActual());

      targets.forEach(el => {
        const kind = el.dataset.reviews;
        if (kind === 'rating') el.textContent = ratingText;
        if (kind === 'count')  el.textContent = countText;
        if (kind === 'rating-stat') {
          /* El comptador (countUp) llegeix data-target quan entra al viewport */
          el.dataset.target = String(rating);
          if (!Number.isInteger(rating)) el.dataset.decimals = '1';
          el.textContent = ratingText + (el.dataset.suffix || '');
        }
      });
    }

    fetch('data/reviews.json', { cache: 'no-cache' })
      .then(r => (r.ok ? r.json() : null))
      .then(data => {
        if (!data || !data.rating || !data.count) return;
        reviewsData = data;
        pinta();
      })
      .catch(() => { /* fallback silenciós: valors de l'HTML */ });

    document.addEventListener('idioma-canviat', pinta);
  })();

  /* ── 8. Swiper testimonials ── */
  if (typeof Swiper !== 'undefined') {
    new Swiper('.swiper-testimonials', {
      slidesPerView: 1,
      spaceBetween: 24,
      loop: true,
      autoplay: {
        delay: 5000,
        disableOnInteraction: false,
      },
      pagination: {
        el: '.swiper-pagination',
        clickable: true,
      },
      breakpoints: {
        640: { slidesPerView: 1.5 },
        1024: { slidesPerView: 2.5 },
      },
    });
  }

});
