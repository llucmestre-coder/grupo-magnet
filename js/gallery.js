/* ============================================================
   gallery.js — Grupo Magnet
   Before/After slider + Lightbox + Lazy loading
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {

  /* ── 1. Before / After Slider ── */
  (function initBeforeAfter() {
    const sliders = document.querySelectorAll('.ba-slider');
    if (!sliders.length) return;

    sliders.forEach(slider => {
      const afterEl  = slider.querySelector('.ba-after');
      const divider  = slider.querySelector('.ba-divider');
      const handle   = slider.querySelector('.ba-handle');
      if (!afterEl || !divider || !handle) return;

      let isDragging = false;
      let position   = 50; // percent

      function setPosition(pct) {
        position = Math.max(2, Math.min(98, pct));
        afterEl.style.clipPath  = `inset(0 ${100 - position}% 0 0)`;
        divider.style.left      = `${position}%`;
        handle.style.left       = `${position}%`;
        handle.setAttribute('aria-valuenow', String(Math.round(position)));
      }

      /* Teclat: fletxes mouen el divisor */
      handle.setAttribute('tabindex', '0');
      handle.addEventListener('keydown', e => {
        if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
          e.preventDefault();
          setPosition(position - 5);
        }
        if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
          e.preventDefault();
          setPosition(position + 5);
        }
        if (e.key === 'Home') { e.preventDefault(); setPosition(2); }
        if (e.key === 'End')  { e.preventDefault(); setPosition(98); }
      });

      function getPercent(clientX) {
        const rect = slider.getBoundingClientRect();
        return ((clientX - rect.left) / rect.width) * 100;
      }

      /* Mouse */
      handle.addEventListener('mousedown', e => {
        isDragging = true;
        e.preventDefault();
      });

      document.addEventListener('mousemove', e => {
        if (!isDragging) return;
        setPosition(getPercent(e.clientX));
      });

      document.addEventListener('mouseup', () => { isDragging = false; });

      /* Touch */
      handle.addEventListener('touchstart', e => {
        isDragging = true;
        e.preventDefault();
      }, { passive: false });

      document.addEventListener('touchmove', e => {
        if (!isDragging) return;
        setPosition(getPercent(e.touches[0].clientX));
      }, { passive: true });

      document.addEventListener('touchend', () => { isDragging = false; });

      /* Click anywhere on the slider also moves it */
      slider.addEventListener('click', e => {
        if (e.target === handle) return;
        setPosition(getPercent(e.clientX));
      });

      setPosition(50);
    });
  })();

  /* ── Before/After project navigator ── */
  (function initBANav() {
    const projects = document.querySelectorAll('.ba-project');
    if (!projects.length) return;

    const dots    = document.querySelectorAll('.ba-dot');
    const prevBtn = document.querySelector('.ba-prev');
    const nextBtn = document.querySelector('.ba-next');
    let current   = 0;

    function show(idx) {
      projects.forEach((p, i) => {
        p.hidden = i !== idx;
      });
      dots.forEach((d, i) => {
        d.classList.toggle('active', i === idx);
      });
      current = idx;

      /* Reset slider to 50% on project change */
      const activeSlider = projects[idx].querySelector('.ba-after');
      const activeDivider = projects[idx].querySelector('.ba-divider');
      const activeHandle  = projects[idx].querySelector('.ba-handle');
      if (activeSlider) activeSlider.style.clipPath = 'inset(0 50% 0 0)';
      if (activeDivider) activeDivider.style.left = '50%';
      if (activeHandle)  activeHandle.style.left  = '50%';
    }

    if (prevBtn) prevBtn.addEventListener('click', () => show((current - 1 + projects.length) % projects.length));
    if (nextBtn) nextBtn.addEventListener('click', () => show((current + 1) % projects.length));

    dots.forEach((dot, i) => dot.addEventListener('click', () => show(i)));

    show(0);
  })();

  /* ── 2. Lightbox ── */
  (function initLightbox() {
    const lightbox    = document.querySelector('.lightbox');
    if (!lightbox) return;

    const lightboxImg = lightbox.querySelector('.lightbox-img');
    const lightboxCap = lightbox.querySelector('.lightbox-caption');
    const closeBtn    = lightbox.querySelector('.lightbox-close');
    const prevBtn     = lightbox.querySelector('.lightbox-prev');
    const nextBtn     = lightbox.querySelector('.lightbox-next');

    const galleryItems = Array.from(document.querySelectorAll('.gallery-item'));
    let currentIndex   = 0;
    let lastFocused    = null;

    /* El texto del pie viene de data-caption (castellano, el idioma base)
       y pasa por I18N.t() para salir traducido si el visitante está en
       catalán o inglés — igual que cualquier otro texto pintado por JS. */
    function pieDeFoto(item) {
      const base = item.dataset.caption || '';
      return window.I18N ? I18N.t(base) : base;
    }

    function openLightbox(index) {
      currentIndex = index;
      const item   = galleryItems[index];
      const img    = item.querySelector('img');
      const ph     = item.querySelector('.img-placeholder');

      if (lightboxImg) {
        lightboxImg.style.display = 'block';
        if (img) {
          lightboxImg.src = img.src;
          lightboxImg.alt = img.alt;
        }
      }

      if (lightboxCap) lightboxCap.textContent = pieDeFoto(item);

      if (!lightbox.classList.contains('open')) {
        lastFocused = document.activeElement;
      }
      lightbox.classList.add('open');
      document.body.style.overflow = 'hidden';
      if (closeBtn) closeBtn.focus();
    }

    function closeLightbox() {
      lightbox.classList.remove('open');
      document.body.style.overflow = '';
      if (lastFocused) lastFocused.focus();
    }

    function navigate(dir) {
      const newIndex = (currentIndex + dir + galleryItems.length) % galleryItems.length;
      openLightbox(newIndex);
    }

    galleryItems.forEach((item, i) => {
      item.addEventListener('click', () => openLightbox(i));
      /* Teclat: Enter o Espai obren el visor (els items tenen tabindex="0") */
      item.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openLightbox(i);
        }
      });
    });

    if (closeBtn) closeBtn.addEventListener('click', closeLightbox);
    if (prevBtn)  prevBtn.addEventListener('click', () => navigate(-1));
    if (nextBtn)  nextBtn.addEventListener('click', () => navigate(1));

    lightbox.addEventListener('click', e => {
      if (e.target === lightbox) closeLightbox();
    });

    document.addEventListener('keydown', e => {
      if (!lightbox.classList.contains('open')) return;
      if (e.key === 'Escape')      closeLightbox();
      if (e.key === 'ArrowLeft')   navigate(-1);
      if (e.key === 'ArrowRight')  navigate(1);
    });

    /* Si se cambia de idioma con el visor abierto, el pie se repinta */
    document.addEventListener('idioma-canviat', () => {
      if (!lightbox.classList.contains('open')) return;
      if (lightboxCap) lightboxCap.textContent = pieDeFoto(galleryItems[currentIndex]);
    });
  })();

  /* ── 3. Lazy loading ── */
  (function initLazyLoad() {
    const lazyImgs = document.querySelectorAll('img[data-src]');
    if (!lazyImgs.length) return;

    const lazyObs = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            const img    = entry.target;
            img.src      = img.dataset.src;
            img.removeAttribute('data-src');
            lazyObs.unobserve(img);
          }
        });
      },
      { rootMargin: '200px' }
    );

    lazyImgs.forEach(img => lazyObs.observe(img));
  })();

});
