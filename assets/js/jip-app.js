/**
 * Jaypee Industrial Packaging — Interactive UI & Catalog Engine
 * Vanilla ES6+, accessible, reduced-motion safe, zero jQuery dependency.
 */
(function () {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* =========================================================================
     1. STICKY HEADER & SCROLL-TO-TOP
  ========================================================================= */
  const header = document.getElementById('site-header');
  const scrollTopBtn = document.getElementById('jip-scroll-top');
  const scrollProgressEl = document.querySelector('.jip-scroll-progress');

  let lastScrollY = window.scrollY || window.pageYOffset || 0;

  function handleScroll() {
    const y = window.scrollY || window.pageYOffset || 0;
    if (header) {
      header.classList.toggle('is-scrolled', y > 24);
      if (y <= 80) {
        header.classList.remove('is-hidden');
      } else if (y > lastScrollY + 6 && y > 120) {
        header.classList.add('is-hidden');
      } else if (y < lastScrollY - 4) {
        header.classList.remove('is-hidden');
      }
    }
    lastScrollY = y;
    if (scrollTopBtn) {
      scrollTopBtn.classList.toggle('is-visible', y > 320);
    }
    if (scrollProgressEl) {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = docHeight > 0 ? Math.min(1, Math.max(0, y / docHeight)) : 0;
      scrollProgressEl.style.transform = `scaleX(${ratio})`;
    }
  }

  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll();

  if (scrollTopBtn) {
    scrollTopBtn.addEventListener('click', () => {
      window.scrollTo({
        top: 0,
        behavior: prefersReducedMotion ? 'auto' : 'smooth'
      });
    });
  }

  /* =========================================================================
     2. SLIDE-OVER NAVIGATION & PLANT INFO DRAWER
  ========================================================================= */
  const drawer = document.getElementById('jip-drawer');
  const drawerBackdrop = document.getElementById('jip-drawer-backdrop');
  const drawerCloseBtn = document.getElementById('jip-drawer-close');
  const drawerOpenBtns = document.querySelectorAll('[data-drawer-open]');

  function openDrawer() {
    if (!drawer || !drawerBackdrop) return;
    drawer.classList.add('is-open');
    drawerBackdrop.classList.add('is-open');
    drawer.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeDrawer() {
    if (!drawer || !drawerBackdrop) return;
    drawer.classList.remove('is-open');
    drawerBackdrop.classList.remove('is-open');
    drawer.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  drawerOpenBtns.forEach((btn) => btn.addEventListener('click', openDrawer));
  if (drawerCloseBtn) drawerCloseBtn.addEventListener('click', closeDrawer);
  if (drawerBackdrop) drawerBackdrop.addEventListener('click', closeDrawer);
  if (drawer) {
    drawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeDrawer);
    });
  }
  if (drawer) {
    drawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeDrawer);
    });
  }

  /* =========================================================================
     3. LIGHTBOX MODAL (PRODUCT & CAD SKETCH VIEWER)
  ========================================================================= */
  const lightbox = document.getElementById('jip-lightbox');
  const lightboxImg = document.getElementById('jip-lightbox-img');
  const lightboxTitle = document.getElementById('jip-lightbox-title');
  const lightboxCloseBtn = document.getElementById('jip-lightbox-close');

  function openLightbox(src, title) {
    if (!lightbox || !lightboxImg) return;
    lightboxImg.src = src;
    lightboxImg.alt = title || 'Technical preview';
    if (lightboxTitle) lightboxTitle.textContent = title || 'Technical Preview';
    lightbox.classList.add('is-open');
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove('is-open');
    document.body.style.overflow = '';
  }

  document.querySelectorAll('[data-lightbox-src]').forEach((el) => {
    el.addEventListener('click', () => {
      openLightbox(el.getAttribute('data-lightbox-src'), el.getAttribute('data-lightbox-title'));
    });
  });

  if (lightboxCloseBtn) lightboxCloseBtn.addEventListener('click', closeLightbox);
  if (lightbox) {
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeDrawer();
      closeLightbox();
    }
  });

  /* =========================================================================
     4. SCROLL REVEALS, PROGRESS BARS & ANIMATED COUNTERS
  ========================================================================= */
  const revealEls = document.querySelectorAll('.jip-reveal');
  const barFills = document.querySelectorAll('.jip-bar__fill');
  const ringArcs = document.querySelectorAll('.jip-ring-arc');
  const counterEls = document.querySelectorAll('.jip-counter');

  function animateCounter(el) {
    if (el.dataset.counted === '1') return;
    el.dataset.counted = '1';
    const rawTarget = parseInt(el.getAttribute('data-target') || el.textContent.replace(/\D/g, ''), 10);
    if (!rawTarget || prefersReducedMotion) {
      el.textContent = rawTarget ? (el.textContent.includes('+') ? `${rawTarget.toLocaleString('en-IN')}+` : rawTarget.toLocaleString('en-IN')) : el.textContent;
      return;
    }
    const hadPlus = el.textContent.trim().endsWith('+');
    const duration = 1100;
    const startTime = performance.now();

    function step(now) {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(rawTarget * eased);
      el.textContent = hadPlus ? `${current.toLocaleString('en-IN')}+` : current.toLocaleString('en-IN');
      if (progress < 1) {
        requestAnimationFrame(step);
      }
    }
    requestAnimationFrame(step);
  }

  if ('IntersectionObserver' in window && !prefersReducedMotion) {
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const target = entry.target;
          if (target.classList.contains('jip-reveal')) {
            target.classList.add('is-revealed');
          }
          if (target.classList.contains('jip-bar__fill') || target.classList.contains('jip-ring-arc')) {
            target.classList.add('is-visible');
          }
          if (target.classList.contains('jip-counter')) {
            animateCounter(target);
          }
          obs.unobserve(target);
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -24px 0px' }
    );

    revealEls.forEach((el) => observer.observe(el));
    barFills.forEach((el) => observer.observe(el));
    ringArcs.forEach((el) => observer.observe(el));
    counterEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-revealed'));
    barFills.forEach((el) => el.classList.add('is-visible'));
    ringArcs.forEach((el) => el.classList.add('is-visible'));
    counterEls.forEach((el) => animateCounter(el));
  }

  /* =========================================================================
     5. HOME SHOWCASE SWIPER CAROUSEL
  ========================================================================= */
  const showcaseSwiperEl = document.querySelector('.jip-showcase-swiper');
  if (showcaseSwiperEl && typeof window.Swiper === 'function') {
    new window.Swiper('.jip-showcase-swiper', {
      slidesPerView: 1.12,
      spaceBetween: 20,
      loop: false,
      navigation: {
        nextEl: '.jip-next-btn',
        prevEl: '.jip-prev-btn'
      },
      breakpoints: {
        640: { slidesPerView: 2, spaceBetween: 22 },
        1024: { slidesPerView: 3, spaceBetween: 24 }
      }
    });
  }

  /* =========================================================================
     6. GOOGLE REVIEWS MARQUEE (PURE CSS AUTO-SCROLL + HOVER PAUSE)
  ========================================================================= */

  /* =========================================================================
     7. ABOUT PAGE: INTERACTIVE CAD EXPLORER & FAQ ACCORDION
  ========================================================================= */
  const cadTabs = document.querySelectorAll('[data-cad-img]');
  const cadPreviewImg = document.getElementById('jip-cad-preview-img');
  const cadPreviewTitle = document.getElementById('jip-cad-preview-title');
  const cadPreviewDesc = document.getElementById('jip-cad-preview-desc');
  const cadZoomBtn = document.getElementById('jip-cad-zoom-btn');

  cadTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      cadTabs.forEach((t) => {
        t.classList.remove('is-active');
        t.setAttribute('aria-selected', 'false');
      });
      tab.classList.add('is-active');
      tab.setAttribute('aria-selected', 'true');

      const src = tab.getAttribute('data-cad-img');
      const title = tab.getAttribute('data-cad-title');
      const desc = tab.getAttribute('data-cad-desc');

      if (cadPreviewImg) {
        cadPreviewImg.src = src;
        cadPreviewImg.alt = title;
      }
      if (cadPreviewTitle) cadPreviewTitle.textContent = title;
      if (cadPreviewDesc) cadPreviewDesc.textContent = desc;
    });
  });

  if (cadZoomBtn && cadPreviewImg) {
    cadZoomBtn.addEventListener('click', () => {
      openLightbox(cadPreviewImg.src, cadPreviewTitle ? cadPreviewTitle.textContent : 'CAD Drawing');
    });
  }

  const faqButtons = document.querySelectorAll('#jip-faq-accordion .jip-accordion__btn');
  faqButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const expanded = btn.getAttribute('aria-expanded') === 'true';
      faqButtons.forEach((other) => {
        other.setAttribute('aria-expanded', 'false');
        const panel = document.getElementById(other.getAttribute('aria-controls'));
        if (panel) panel.hidden = true;
      });
      if (!expanded) {
        btn.setAttribute('aria-expanded', 'true');
        const targetPanel = document.getElementById(btn.getAttribute('aria-controls'));
        if (targetPanel) targetPanel.hidden = false;
      }
    });
  });

  /* =========================================================================
     8. SERVICES PAGE: CATALOG CATEGORY FILTERS & MM <-> INCH CONVERTER
  ========================================================================= */
  const filterPills = document.querySelectorAll('.jip-filter-pill[data-filter]');
  const productCards = document.querySelectorAll('.jip-product-card[data-category]');

  filterPills.forEach((pill) => {
    pill.addEventListener('click', () => {
      const category = pill.getAttribute('data-filter');
      filterPills.forEach((p) => p.classList.remove('is-active'));
      pill.classList.add('is-active');

      productCards.forEach((card) => {
        const show = category === 'all' || card.getAttribute('data-category') === category;
        card.classList.toggle('is-hidden', !show);
      });
    });
  });

  const unitBtns = document.querySelectorAll('.jip-unit-btn[data-unit]');
  const dimValues = document.querySelectorAll('[data-mm]');

  unitBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const unit = btn.getAttribute('data-unit');
      unitBtns.forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');

      dimValues.forEach((el) => {
        const mm = parseFloat(el.getAttribute('data-mm'));
        if (Number.isNaN(mm)) return;
        el.textContent = unit === 'in' ? `${(mm / 25.4).toFixed(1)} in` : `${mm} mm`;
      });
    });
  });

  /* =========================================================================
     9. CONTACT PAGE: QUERY PRE-SELECTION & COPY-TO-CLIPBOARD
  ========================================================================= */
  const cfProductSelect = document.getElementById('cf-product');
  if (cfProductSelect) {
    const params = new URLSearchParams(window.location.search);
    const requestedProduct = params.get('product');
    if (requestedProduct) {
      const normalized = requestedProduct.trim().toLowerCase();
      Array.from(cfProductSelect.options).forEach((opt) => {
        if (opt.value.toLowerCase() === normalized || opt.textContent.toLowerCase().includes(normalized)) {
          opt.selected = true;
        }
      });
    }
  }

  document.querySelectorAll('[data-copy], [data-copy-text]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const text = btn.getAttribute('data-copy') || btn.getAttribute('data-copy-text');
      const original = btn.textContent;
      try {
        await navigator.clipboard.writeText(text);
        btn.textContent = 'Copied ✓';
      } catch (_) {
        btn.textContent = 'Copy Ready';
      }
      setTimeout(() => {
        btn.textContent = original;
      }, 2000);
    });
  });

  /* =========================================================================
     10. QUOTE / CONTACT FORMS & NEWSLETTER VALIDATION + DISPATCH
  ========================================================================= */
  document.querySelectorAll('.jip-quote-handler').forEach((form) => {
    const nameInput = form.querySelector('[name="name"]');
    const phoneInput = form.querySelector('[name="phone"]');
    const emailInput = form.querySelector('[name="email"]');
    const productInput = form.querySelector('[name="subject"]');

    const setFieldError = (input, msg) => {
      if (!input) return;
      const field = input.closest('.jip-field');
      if (!field) return;
      const errEl = field.querySelector('.jip-field-error');
      if (msg) {
        field.classList.add('has-error');
        if (errEl) errEl.textContent = msg;
      } else {
        field.classList.remove('has-error');
        if (errEl) errEl.textContent = '';
      }
    };

    if (phoneInput) {
      phoneInput.addEventListener('input', () => {
        const digitsOnly = phoneInput.value.replace(/\D/g, '').slice(0, 10);
        if (phoneInput.value !== digitsOnly) {
          phoneInput.value = digitsOnly;
        }
        if (digitsOnly.length === 10) setFieldError(phoneInput, '');
      });
    }

    [nameInput, emailInput, productInput].forEach((input) => {
      if (!input) return;
      input.addEventListener('input', () => setFieldError(input, ''));
      input.addEventListener('change', () => setFieldError(input, ''));
    });

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const feedback = form.querySelector('.jip-form-feedback');
      const messageInput = form.querySelector('[name="message"]');

      const name = nameInput ? nameInput.value.trim() : '';
      const phone = phoneInput ? phoneInput.value.replace(/\D/g, '').slice(0, 10) : '';
      if (phoneInput) phoneInput.value = phone;
      const email = emailInput ? emailInput.value.trim() : '';
      const product = productInput ? productInput.value.trim() : '';
      const message = messageInput ? messageInput.value.trim() : '';

      let hasError = false;

      if (!name || name.length < 2 || !/^[A-Za-z\s.]{2,}$/.test(name)) {
        setFieldError(nameInput, 'Enter a valid full name (letters only, min 2 chars).');
        hasError = true;
      } else {
        setFieldError(nameInput, '');
      }

      if (!/^\d{10}$/.test(phone)) {
        setFieldError(phoneInput, 'Enter a valid 10-digit mobile number.');
        hasError = true;
      } else {
        setFieldError(phoneInput, '');
      }

      if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        setFieldError(emailInput, 'Enter a valid email address.');
        hasError = true;
      } else {
        setFieldError(emailInput, '');
      }

      if (productInput && productInput.hasAttribute('required') && !product) {
        setFieldError(productInput, 'Please select an EPS product category.');
        hasError = true;
      } else {
        setFieldError(productInput, '');
      }

      if (hasError) {
        if (feedback) {
          feedback.className = 'jip-form-feedback is-error';
          feedback.textContent = 'Please fix the highlighted fields above before submitting.';
        }
        return;
      }

      const fullPhone = `+91 ${phone}`;
      const productLabel = product || 'Thermocol Packaging';
      const summaryText = `Hello Jaypee Industrial Packaging, I would like a quote.\nName: ${name}\nPhone: ${fullPhone}${email ? `\nEmail: ${email}` : ''}\nProduct: ${productLabel}\nDetails: ${message}`;
      const waHref = `https://wa.me/919442648428?text=${encodeURIComponent(summaryText)}`;
      const mailHref = `mailto:pondyinsulation@gmail.com?subject=${encodeURIComponent(`Quote Request: ${productLabel}`)}&body=${encodeURIComponent(summaryText)}`;

      let serverDelivered = false;
      const actionUrl = form.getAttribute('action');
      if (actionUrl && actionUrl.endsWith('.php')) {
        try {
          const resp = await fetch(actionUrl, {
            method: 'POST',
            body: new FormData(form)
          });
          if (resp.ok) {
            const txt = await resp.text();
            if (!txt.includes('<?php')) {
              serverDelivered = true;
            }
          }
        } catch (_) {
          serverDelivered = false;
        }
      }

      if (feedback) {
        feedback.className = 'jip-form-feedback is-success';
        feedback.innerHTML = serverDelivered
          ? `<strong>Inquiry Received!</strong> Thank you, ${escapeHtml(name)}. Our Puducherry plant desk will contact you shortly.`
          : `<strong>Quote Details Prepared for ${escapeHtml(name)}!</strong> Send your inquiry immediately to our Puducherry dispatch desk via WhatsApp or Email below:
            <div class="jip-dispatch-links">
              <a href="${waHref}" target="_blank" rel="noopener noreferrer" class="jip-btn jip-btn--primary jip-btn--sm" style="background:#16A34A;"><i class="fab fa-whatsapp"></i> Send via WhatsApp</a>
              <a href="${mailHref}" class="jip-btn jip-btn--outline jip-btn--sm"><i class="fas fa-envelope"></i> Send via Email</a>
            </div>`;
      }

      if (serverDelivered) {
        form.reset();
      }
    });
  });

  document.querySelectorAll('[data-newsletter-form]').forEach((form) => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = form.querySelector('input[type="email"]');
      const msg = form.nextElementSibling;
      const email = input ? input.value.trim() : '';

      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        if (msg) {
          msg.style.color = '#FCA5A5';
          msg.textContent = 'Please enter a valid email address.';
        }
        return;
      }

      if (msg) {
        msg.style.color = '#6EE7B7';
        msg.textContent = `Subscribed ${email} for catalog & spec updates.`;
      }
      form.reset();
    });
  });

  /* =========================================================================
     11. INTERACTIVE VERTICAL STAGE, WORKFLOW RAIL & HOME BOX SIZE FINDER
  ========================================================================= */
  const stageSection = document.querySelector('.jip-stage-section');
  if (stageSection && !prefersReducedMotion) {
    stageSection.addEventListener('pointermove', (e) => {
      const rect = stageSection.getBoundingClientRect();
      const px = ((e.clientX - rect.left) / rect.width) * 100;
      const py = ((e.clientY - rect.top) / rect.height) * 100;
      stageSection.style.setProperty('--mx', `${px.toFixed(1)}%`);
      stageSection.style.setProperty('--my', `${py.toFixed(1)}%`);
    });
  }

  const deckCards = document.querySelectorAll('[data-deck-idx]');
  if (deckCards.length) {
    const activateDeckCard = (targetCard) => {
      deckCards.forEach((card) => {
        const active = card === targetCard;
        card.classList.toggle('is-active', active);
        card.setAttribute('aria-selected', active ? 'true' : 'false');
      });
    };

    let deckHoverTimer = null;
    let deckLockUntil = 0;
    let lastActivateX = -999;
    let lastActivateY = -999;

    deckCards.forEach((card, index) => {
      card.addEventListener('pointerenter', (e) => {
        if (e.pointerType !== 'touch' && window.matchMedia('(min-width: 992px)').matches) {
          if (card.classList.contains('is-active')) return;
          // Ignore synthetic pointerenter caused by neighboring blades shifting under a stationary cursor
          const moved = Math.hypot(e.clientX - lastActivateX, e.clientY - lastActivateY);
          if (moved < 10 || performance.now() < deckLockUntil) return;

          clearTimeout(deckHoverTimer);
          const enterX = e.clientX;
          const enterY = e.clientY;
          deckHoverTimer = setTimeout(() => {
            lastActivateX = enterX;
            lastActivateY = enterY;
            deckLockUntil = performance.now() + 900;
            requestAnimationFrame(() => activateDeckCard(card));
          }, 80);
        }
      });
      card.addEventListener('pointermove', (e) => {
        if (e.pointerType !== 'touch' && window.matchMedia('(min-width: 992px)').matches) {
          if (card.classList.contains('is-active')) return;
          const moved = Math.hypot(e.clientX - lastActivateX, e.clientY - lastActivateY);
          if (moved >= 14 && performance.now() >= deckLockUntil) {
            clearTimeout(deckHoverTimer);
            const moveX = e.clientX;
            const moveY = e.clientY;
            deckHoverTimer = setTimeout(() => {
              lastActivateX = moveX;
              lastActivateY = moveY;
              deckLockUntil = performance.now() + 900;
              requestAnimationFrame(() => activateDeckCard(card));
            }, 80);
          }
        }
      });
      card.addEventListener('pointerleave', () => {
        clearTimeout(deckHoverTimer);
      });
      card.addEventListener('click', (e) => {
        if (e.target.closest('a, button')) return;
        activateDeckCard(card);
      });
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          if (e.target.closest('a, button')) return;
          e.preventDefault();
          activateDeckCard(card);
        } else if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
          e.preventDefault();
          const next = deckCards[(index + 1) % deckCards.length];
          activateDeckCard(next);
          next.focus();
        } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
          e.preventDefault();
          const prev = deckCards[(index - 1 + deckCards.length) % deckCards.length];
          activateDeckCard(prev);
          prev.focus();
        }
      });
    });
  }

  // Production Workflow Connected Rail
  const railNodes = document.querySelectorAll('[data-rail-step]');
  const railFill = document.getElementById('jip-rail-fill');

  railNodes.forEach((node) => {
    const activateRail = () => {
      const step = parseInt(node.getAttribute('data-rail-step'), 10);
      railNodes.forEach((n) => n.classList.remove('is-active'));
      node.classList.add('is-active');
      if (railFill) {
        railFill.style.width = `${Math.min(100, Math.max(25, step * 25))}%`;
      }
    };
    node.addEventListener('click', activateRail);
    node.addEventListener('mouseenter', activateRail);
  });

  // Homepage Interactive Box Size Finder & Blueprint Studio
  const finderChips = document.querySelectorAll('[data-finder-key]');
  const finderMediaWrap = document.getElementById('jip-finder-media-wrap');
  const finderImg = document.getElementById('jip-finder-img');
  const finderBadge = document.getElementById('jip-finder-badge');
  const finderTitle = document.getElementById('jip-finder-title');
  const finderDesc = document.getElementById('jip-finder-desc');
  const finderCavity = document.getElementById('jip-finder-cavity');
  const finderOuter = document.getElementById('jip-finder-outer');
  const finderQuoteBtn = document.getElementById('jip-finder-quote-btn');

  const finderCatalog = {
    '1m': {
      img: 'assets/img/images/fish box.webp',
      cad: false,
      badge: 'EXPORT FLAGSHIP · ~25–27.5 MM WALL',
      title: '1 Meter Seafood & Export Fish Box',
      desc: 'Long-span insulated container engineered for marine export and fresh catch cold-chain shipments.',
      cavity: '990 × 325 × 220 mm',
      outer: '1040 × 380 × 305 mm',
      quote: 'contact.html?product=1+Meter+Fish+Box'
    },
    '120l': {
      img: 'assets/img/images/120.webp',
      cad: false,
      badge: '120 LITERS · EXTRA-DEEP CHEST',
      title: '120 Liters Bulk Storage Box',
      desc: 'Maximum-volume thermal box for bulk seafood processing, ice storage, and dairy distribution.',
      cavity: '665 × 465 × 395 mm',
      outer: '740 × 480 × 540 mm',
      quote: 'contact.html?product=120+Liters+Box'
    },
    '65l': {
      img: 'assets/img/generated/box-65l-icebox.jpg',
      cad: false,
      badge: '65 LITERS · 35 MM WALL · ICE BOX',
      title: '65 Liters Heavy-Duty Ice Box',
      desc: 'Ribbed commercial ice box engineered with 35 mm walls, 40 mm base, and 55 mm grid-reinforced lid for extended cold retention.',
      cavity: '700 × 410 × 260 mm',
      outer: '770 × 480 × 300 mm',
      quote: 'contact.html?product=65+Liters+Ice+Box'
    },
    '60l': {
      img: 'assets/img/images/601.webp',
      cad: false,
      badge: '60 LITERS · ~30–32.5 MM WALL',
      title: '60 Liters Ribbed Export Box',
      desc: 'Reinforced vertical ribs provide stacking rigidity across commercial seafood and fresh food logistics.',
      cavity: '595 × 395 × 290 mm',
      outer: '655 × 460 × 365 mm',
      quote: 'contact.html?product=60+Liters+Box'
    },
    '57l': {
      img: 'assets/img/images/57.webp',
      cad: false,
      badge: '57 LITERS · WIDE FOOTPRINT',
      title: '57 Liters Tray-Pack Box',
      desc: 'Wide internal footprint designed for stacked tray packs, cold-chain pouches, and dairy crates.',
      cavity: '585 × 435 × 255 mm',
      outer: '640 × 495 × 315 mm',
      quote: 'contact.html?product=57+Liters+Box'
    },
    '52l': {
      img: 'assets/img/images/52.webp',
      cad: false,
      badge: '52 LITERS · ~32 MM WALL',
      title: '52 Liters Commercial Box',
      desc: 'Balanced medium-heavy container built for long-distance road and rail cold-chain transit.',
      cavity: '556 × 405 × 250 mm',
      outer: '620 × 470 × 310 mm',
      quote: 'contact.html?product=52+Liters+Box'
    },
    '32l': {
      img: 'assets/img/images/32.webp',
      cad: false,
      badge: '32 LITERS · ~32.5–35 MM WALL',
      title: '32 Liters Heavy-Wall Box',
      desc: 'Extra-thick EPS walls extend thermal hold duration for dairy, frozen foods, and pharma reagents.',
      cavity: '510 × 305 × 195 mm',
      outer: '580 × 370 × 250 mm',
      quote: 'contact.html?product=32+Liters+Box'
    },
    '28l': {
      img: 'assets/img/images/28.webp',
      cad: false,
      badge: '28 LITERS · LOW-PROFILE',
      title: '28 Liters Air-Freight Shipper',
      desc: 'Low-height molded shipper tailored for courier cartons and air-cargo cold-chain boxes.',
      cavity: '455 × 315 × 165 mm',
      outer: '520 × 375 × 245 mm',
      quote: 'contact.html?product=28+Liters+Box'
    },
    '20l': {
      img: 'assets/img/images/20.webp',
      cad: false,
      badge: '20 LITERS · ~25 MM WALL',
      title: '20 Liters Compact Cube Box',
      desc: 'Tall compact insulated cube container ideal for medical vials, diagnostic kits, and perishable orders.',
      cavity: '320 × 280 × 255 mm',
      outer: '370 × 330 × 310 mm',
      quote: 'contact.html?product=20+Liters+Box'
    },
    '15l': {
      img: 'assets/img/generated/box-15l.jpg',
      cad: false,
      badge: '15 LITERS · 25 MM WALL',
      title: '15 Liters Molded Cold-Chain Box',
      desc: 'Sleek rectangular 25 mm-wall insulated shipper built for pharma kits, specialty foods, and courier cold-chain dispatch.',
      cavity: '400 × 300 × 140 mm',
      outer: '450 × 350 × 160 mm',
      quote: 'contact.html?product=15+Liters+Box'
    },
    '10l': {
      img: 'assets/img/images/t10.png',
      cad: false,
      badge: '10 LITERS · COMPACT SHIPPER',
      title: '10 Liters Pharma & Sample Box',
      desc: 'Featherweight insulated enclosure built for temperature-sensitive lab samples and small frozen consignments.',
      cavity: '285 × 210 × 135 mm',
      outer: '330 × 255 × 175 mm',
      quote: 'contact.html?product=10+Liters+Box'
    },
    '5l': {
      img: 'assets/img/generated/box-5l.jpg',
      cad: false,
      badge: '5 LITERS · 17.5 MM WALL · R25 CORNERS',
      title: '5 Liters Compact Pharma & Sample Box',
      desc: 'Compact near-square insulated shipper with smooth R25 outer corners, 20 mm base, stepped lid seal, and JIP embossed base.',
      cavity: '200 × 170 × 130 mm',
      outer: '235 × 208 × 150 mm',
      quote: 'contact.html?product=5+Liters+Box'
    },
    'cad-medi': {
      img: 'assets/img/images/medi.jpg',
      cad: true,
      badge: 'CAD BLUEPRINT · 41.5 MM WALL',
      title: 'Medicine Cold-Chain Box CAD Sketch',
      desc: 'Engineering blueprint showing stepped interlocking lid seal, 41.5 mm body wall, and R10/R15 corner radii.',
      cavity: '502 × 302 × 300 mm',
      outer: '585 × 385 × 344 mm',
      quote: 'contact.html?product=Custom+Shape+Molded+OEM+Inserts'
    },
    'cad-15l': {
      img: 'assets/img/images/15lts.jpg',
      cad: true,
      badge: 'CAD TOOLING · BRASS EJECTORS',
      title: '15 Liters Tooling Drawing',
      desc: 'Strip-frame mounted mold specification engineered with 25 mm insulated walls and brass ejector tooling.',
      cavity: '400 × 300 × 140 mm',
      outer: '450 × 350 × 160 mm',
      quote: 'contact.html?product=15+Liters+Box'
    },
    'cad-3l': {
      img: 'assets/img/images/3lts.jpeg',
      cad: true,
      badge: 'CAD BLUEPRINT · 20 MM WALL',
      title: '3 Liters Compact Box CAD Sketch',
      desc: 'Compact 20 mm-wall diagnostic shipper CAD drawing with stepped lip seal and R25 external corner radii.',
      cavity: '195 × 160 × 130 mm',
      outer: '235 × 200 mm footprint',
      quote: 'contact.html?product=Custom+Shape+Molded+OEM+Inserts'
    },
    'cad-65l': {
      img: 'assets/img/images/65lts-icebox.png',
      cad: true,
      badge: 'CAD BLUEPRINT · 35 MM WALL',
      title: '65 Liters Ice Box CAD Drawing',
      desc: 'Heavy-duty ribbed 65-liter insulated ice box with 35 mm walls, 40 mm base, 55 mm lid, and R15/R10 corner radii.',
      cavity: '700 × 410 × 260 mm',
      outer: '770 × 480 × 300 mm',
      quote: 'contact.html?product=65+Liters+Ice+Box'
    },
    'cad-5l': {
      img: 'assets/img/images/5lts.png',
      cad: true,
      badge: 'CAD BLUEPRINT · 17.5 MM WALL',
      title: '5 Liters Box CAD Drawing',
      desc: 'Compact 5-liter insulated enclosure with 17.5 mm walls, 20 mm base, JIP embossed bottom, and R25 external corner radii.',
      cavity: '200 × 170 × 130 mm',
      outer: '235 × 208 × 150 mm',
      quote: 'contact.html?product=5+Liters+Box'
    },
    'oem-cradle': {
      img: 'assets/img/generated/shape-molded-cradle.jpg',
      cad: false,
      badge: 'CUSTOM SHAPE MOLDING · OEM CRADLE',
      title: 'Dual-Cavity Appliance & Motor Molded Cradle',
      desc: 'Precision steam-molded EPS shock-absorbing cradle engineered with dual circular housing cavities, locating bosses, and diagonal rib structure.',
      cavity: 'Custom OEM CAD Geometry',
      outer: 'Custom Aluminum Die Tooling',
      quote: 'contact.html?product=Custom+Shape+Molded+OEM+Inserts'
    },
    'oem-topbottom': {
      img: 'assets/img/generated/shape-molded-top-bottom.jpg',
      cad: false,
      badge: 'CUSTOM SHAPE MOLDING · TOP & BOTTOM',
      title: 'Contoured Top Ring & Bottom Base Inserts',
      desc: 'Matched pair of high-density EPS appliance stabilizer inserts featuring center-aperture TOP ring and embossed contoured BOTTOM support base.',
      cavity: 'Matched Top & Bottom Pair',
      outer: 'Custom Density & Dimensions',
      quote: 'contact.html?product=Custom+Shape+Molded+OEM+Inserts'
    }
  };

  const finderPrevBtn = document.getElementById('jip-finder-prev');
  const finderNextBtn = document.getElementById('jip-finder-next');
  const finderKeys = Array.from(finderChips).map((c) => c.getAttribute('data-finder-key'));

  function selectFinderChip(key) {
    const item = finderCatalog[key];
    const targetChip = Array.from(finderChips).find((c) => c.getAttribute('data-finder-key') === key);
    if (!item || !targetChip) return;

    finderChips.forEach((c) => c.classList.remove('is-active'));
    targetChip.classList.add('is-active');

    if (finderMediaWrap) {
      finderMediaWrap.classList.toggle('jip-finder-stage__media--cad', item.cad);
      finderMediaWrap.setAttribute('data-lightbox-src', item.img);
      finderMediaWrap.setAttribute('data-lightbox-title', `${item.title} (${item.outer})`);
    }
    if (finderImg) {
      finderImg.src = item.img;
      finderImg.alt = item.title;
    }
    if (finderBadge) finderBadge.textContent = item.badge;
    if (finderTitle) finderTitle.textContent = item.title;
    if (finderDesc) finderDesc.textContent = item.desc;
    if (finderCavity) finderCavity.textContent = item.cavity;
    if (finderOuter) finderOuter.textContent = item.outer;
    if (finderQuoteBtn) finderQuoteBtn.setAttribute('href', item.quote);
  }

  finderChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      selectFinderChip(chip.getAttribute('data-finder-key'));
    });
  });

  if (finderPrevBtn && finderKeys.length) {
    finderPrevBtn.addEventListener('click', () => {
      const activeIdx = Array.from(finderChips).findIndex((c) => c.classList.contains('is-active'));
      const nextIdx = (activeIdx - 1 + finderKeys.length) % finderKeys.length;
      selectFinderChip(finderKeys[nextIdx]);
    });
  }

  if (finderNextBtn && finderKeys.length) {
    finderNextBtn.addEventListener('click', () => {
      const activeIdx = Array.from(finderChips).findIndex((c) => c.classList.contains('is-active'));
      const nextIdx = (activeIdx + 1) % finderKeys.length;
      selectFinderChip(finderKeys[nextIdx]);
    });
  }

  /* =========================================================================
     12. HERO SLIDER (3 FULL-BLEED SLIDES)
  ========================================================================= */
  const heroSlider = document.getElementById('jipHeroSlider');
  if (heroSlider) {
    const slides = Array.from(heroSlider.querySelectorAll('[data-hero-slide]'));
    const dots = Array.from(heroSlider.querySelectorAll('[data-hero-dot]'));
    const prevBtn = heroSlider.querySelector('[data-hero-prev]');
    const nextBtn = heroSlider.querySelector('[data-hero-next]');
    let currentSlide = 0;
    let autoplayTimer = null;

    function goToSlide(index, dir) {
      if (!slides.length) return;
      const nextIndex = (index + slides.length) % slides.length;
      const direction = typeof dir === 'number' ? dir : (nextIndex >= currentSlide ? 1 : -1);
      heroSlider.style.setProperty('--jip-slide-dir', `${direction > 0 ? 52 : -52}px`);
      currentSlide = nextIndex;
      slides.forEach((slide, idx) => {
        const active = idx === currentSlide;
        slide.classList.remove('is-active');
        slide.setAttribute('aria-hidden', active ? 'false' : 'true');
        if (active) {
          void slide.offsetWidth;
          slide.classList.add('is-active');
        }
      });
      dots.forEach((dot, idx) => {
        const active = idx === currentSlide;
        dot.classList.toggle('is-active', active);
        dot.setAttribute('aria-selected', active ? 'true' : 'false');
      });
    }

    function startAutoplay() {
      if (prefersReducedMotion || slides.length < 2) return;
      stopAutoplay();
      autoplayTimer = window.setInterval(() => {
        // Only advance hero slides while hero is actually visible in viewport
        const rect = heroSlider.getBoundingClientRect();
        if (rect.bottom > 80 && rect.top < window.innerHeight) {
          goToSlide(currentSlide + 1, 1);
        }
      }, 6000);
    }

    function stopAutoplay() {
      if (autoplayTimer) {
        window.clearInterval(autoplayTimer);
        autoplayTimer = null;
      }
    }

    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        goToSlide(currentSlide - 1, -1);
        startAutoplay();
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        goToSlide(currentSlide + 1, 1);
        startAutoplay();
      });
    }

    dots.forEach((dot) => {
      dot.addEventListener('click', () => {
        const idx = parseInt(dot.getAttribute('data-hero-dot') || '0', 10);
        goToSlide(idx);
        startAutoplay();
      });
    });

    heroSlider.addEventListener('mouseenter', stopAutoplay);
    heroSlider.addEventListener('mouseleave', startAutoplay);
    heroSlider.addEventListener('focusin', stopAutoplay);
    heroSlider.addEventListener('focusout', startAutoplay);
    heroSlider.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') {
        goToSlide(currentSlide - 1, -1);
        startAutoplay();
      } else if (e.key === 'ArrowRight') {
        goToSlide(currentSlide + 1, 1);
        startAutoplay();
      }
    });

    let touchStartX = 0;
    let touchStartY = 0;
    heroSlider.addEventListener('touchstart', (e) => {
      if (!e.touches.length) return;
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
    }, { passive: true });
    heroSlider.addEventListener('touchend', (e) => {
      if (!e.changedTouches.length) return;
      const dx = e.changedTouches[0].clientX - touchStartX;
      const dy = e.changedTouches[0].clientY - touchStartY;
      if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.2) {
        goToSlide(dx < 0 ? currentSlide + 1 : currentSlide - 1, dx < 0 ? 1 : -1);
        startAutoplay();
      }
    }, { passive: true });

    startAutoplay();
  }

  function escapeHtml(str) {
    return str.replace(/[&<>"']/g, (ch) => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    }[ch]));
  }
})();
