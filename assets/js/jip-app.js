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

  function handleScroll() {
    const y = window.scrollY || window.pageYOffset;
    if (header) {
      header.classList.toggle('is-scrolled', y > 24);
    }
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
     6. HOME TESTIMONIAL SWITCHER (VERIFIED CLIENT QUOTES)
  ========================================================================= */
  const quoteTabs = document.querySelectorAll('[data-quote-idx]');
  const quoteTextEl = document.getElementById('jip-active-quote');
  const quoteAuthorEl = document.getElementById('jip-active-author');
  const quoteSectorEl = document.getElementById('jip-active-sector');
  const quotePrevBtn = document.getElementById('jip-quote-prev');
  const quoteNextBtn = document.getElementById('jip-quote-next');

  const quotes = [
    {
      author: 'Reka',
      sector: 'Fragile Glassware & Commercial Shipping',
      text: '“The thermocol packaging we received was of excellent quality. It provided strong protection for our fragile glassware during shipping. Highly recommended for businesses looking for reliable packaging materials.”'
    },
    {
      author: 'Ravi',
      sector: 'Construction & Thermal Building Insulation',
      text: '“We used thermocol insulation panels for our building project, and they performed exceptionally well in reducing heat. The material was lightweight yet effective—a great choice for energy-efficient buildings.”'
    },
    {
      author: 'Pavi',
      sector: 'Custom Event & Decorative Fabrication',
      text: '“The customized thermocol designs we ordered for a wedding event were beautifully crafted. The finishing was smooth, and the delivery was right on time. We will definitely order again for future events.”'
    },
    {
      author: 'Siva',
      sector: 'Dairy Cold-Chain & Perishable Logistics',
      text: '“We purchased thermocol ice boxes for transporting dairy products, and they maintained the temperature perfectly. The durability and insulation were top-notch—essential for perishable goods storage.”'
    }
  ];

  let currentQuoteIdx = 0;

  function renderQuote(idx) {
    if (!quoteTextEl || !quoteAuthorEl || !quoteSectorEl) return;
    currentQuoteIdx = (idx + quotes.length) % quotes.length;
    const item = quotes[currentQuoteIdx];
    quoteTextEl.textContent = item.text;
    quoteAuthorEl.textContent = item.author;
    quoteSectorEl.textContent = item.sector;

    quoteTabs.forEach((tab, i) => {
      const active = i === currentQuoteIdx;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', active ? 'true' : 'false');
    });
  }

  quoteTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      renderQuote(parseInt(tab.getAttribute('data-quote-idx'), 10));
    });
  });

  if (quotePrevBtn) quotePrevBtn.addEventListener('click', () => renderQuote(currentQuoteIdx - 1));
  if (quoteNextBtn) quoteNextBtn.addEventListener('click', () => renderQuote(currentQuoteIdx + 1));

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
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const feedback = form.querySelector('.jip-form-feedback');
      const nameInput = form.querySelector('[name="name"]');
      const phoneInput = form.querySelector('[name="phone"]');
      const emailInput = form.querySelector('[name="email"]');
      const productInput = form.querySelector('[name="subject"]');
      const messageInput = form.querySelector('[name="message"]');

      const name = nameInput ? nameInput.value.trim() : '';
      const phone = phoneInput ? phoneInput.value.trim() : '';
      const email = emailInput ? emailInput.value.trim() : '';
      const product = productInput ? productInput.value.trim() : 'Thermocol Packaging';
      const message = messageInput ? messageInput.value.trim() : '';

      const missingRequired =
        !name ||
        !phone ||
        (emailInput && emailInput.hasAttribute('required') && !email) ||
        (productInput && productInput.hasAttribute('required') && !product) ||
        (messageInput && messageInput.hasAttribute('required') && !message);

      if (missingRequired) {
        if (feedback) {
          feedback.className = 'jip-form-feedback is-error';
          feedback.textContent = 'Please complete all required fields before submitting.';
        }
        return;
      }

      if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        if (feedback) {
          feedback.className = 'jip-form-feedback is-error';
          feedback.textContent = 'Please enter a valid email address.';
        }
        return;
      }

      const summaryText = `Hello Jaypee Industrial Packaging, I would like a quote.\nName: ${name}\nPhone: ${phone}${email ? `\nEmail: ${email}` : ''}\nProduct: ${product}\nDetails: ${message}`;
      const waHref = `https://wa.me/919442648428?text=${encodeURIComponent(summaryText)}`;
      const mailHref = `mailto:pondyinsulation@gmail.com?subject=${encodeURIComponent(`Quote Request: ${product}`)}&body=${encodeURIComponent(summaryText)}`;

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

  const stageBtns = document.querySelectorAll('[data-stage-idx]');
  const stageImg = document.getElementById('jip-stage-img');
  const stageSpec = document.getElementById('jip-stage-spec');
  const stageTitle = document.getElementById('jip-stage-title');
  const stageDesc = document.getElementById('jip-stage-desc');
  const stageLink = document.getElementById('jip-stage-link');

  const verticalItems = [
    {
      img: 'assets/img/generated/cold-chain-seafood.jpg',
      alt: '1 Meter EPS insulated fish and seafood export box',
      spec: '1 METER FISH BOX · 52L – 120L',
      title: 'Heavy-Duty Seafood & Cold-Chain Export Boxes',
      desc: 'Reinforced ribbed sidewalls and deep interlocking lids (up to 1040 × 380 × 305 mm outer) engineered to preserve perishables over extended transit.',
      href: 'services.html#catalog'
    },
    {
      img: 'assets/img/images/32.webp',
      alt: 'Compact pharmaceutical and dairy EPS insulated container',
      spec: '10L · 20L · 28L · 32L CONTAINERS',
      title: 'Pharma, Dairy & Compact Thermal Enclosures',
      desc: 'Thick-walled molded enclosures designed for vaccines, diagnostics, dairy shipments, and delicate glassware transit.',
      href: 'services.html#catalog'
    },
    {
      img: 'assets/img/generated/pipe-hvac-insulation.jpg',
      alt: 'EPS cylindrical pipe insulation half-shells and thermal wall slabs',
      spec: 'PONDY INSULATION LINE · SINCE 2007',
      title: 'HVAC & Pipeline Thermal Insulation Shells',
      desc: 'Precision-cut cylindrical EPS half-shells and high-density slabs maintaining temperature across hot and chilled industrial pipelines.',
      href: 'services.html#divisions'
    },
    {
      img: 'assets/img/generated/custom-molding-facility.jpg',
      alt: 'Automated CNC aluminum shape-molding die press',
      spec: 'ALUMINUM DIE TOOLING · OEM INSERTS',
      title: 'Custom Shape-Molded Protective Packaging',
      desc: 'Bespoke shock-absorbing appliance end-caps, fragile-item cavities, and architectural event profiles molded to CAD tolerances.',
      href: 'about.html#cad-explorer'
    },
    {
      img: 'assets/img/images/services.webp',
      alt: 'Stacked white EPS thermocol insulation slabs and sheets',
      spec: 'CUSTOM THICKNESS & DENSITY GRADES',
      title: 'High-Density EPS Blocks, Sheets & Slabs',
      desc: 'Precision wire-cut EPS boards for under-deck roof thermal insulation, false ceilings, expansion joints, and protective void fill.',
      href: 'services.html#divisions'
    }
  ];

  stageBtns.forEach((btn) => {
    const activateStage = () => {
      const idx = parseInt(btn.getAttribute('data-stage-idx'), 10);
      const data = verticalItems[idx];
      if (!data) return;
      stageBtns.forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      if (stageImg) {
        stageImg.src = data.img;
        stageImg.alt = data.alt;
      }
      if (stageSpec) stageSpec.textContent = data.spec;
      if (stageTitle) stageTitle.textContent = data.title;
      if (stageDesc) stageDesc.textContent = data.desc;
      if (stageLink) stageLink.setAttribute('href', data.href);
    };
    btn.addEventListener('click', activateStage);
  });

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
    'cad-medi': {
      img: 'assets/img/images/medi.jpg',
      cad: true,
      badge: 'CAD BLUEPRINT · 41.5 MM WALL',
      title: 'Medicine Cold-Chain Box CAD Sketch',
      desc: 'Engineering blueprint showing stepped interlocking lid seal, 41.5 mm body wall, and R10/R15 corner radii.',
      cavity: '502 × 302 × 300 mm',
      outer: '585 × 385 × 344 mm',
      quote: 'contact.html?product=Custom+Molded+Shape+Packaging'
    },
    'cad-15l': {
      img: 'assets/img/images/15lts.jpg',
      cad: true,
      badge: 'CAD TOOLING · BRASS EJECTORS',
      title: '15 Liters Tooling Drawing',
      desc: 'Strip-frame mounted mold specification engineered with 25 mm insulated walls and brass ejector tooling.',
      cavity: '400 × 300 × 140 mm',
      outer: '450 × 350 mm footprint',
      quote: 'contact.html?product=Custom+Molded+Shape+Packaging'
    },
    'cad-3l': {
      img: 'assets/img/images/3lts.jpeg',
      cad: true,
      badge: 'CAD BLUEPRINT · 20 MM WALL',
      title: '3 Liters Compact Box CAD Sketch',
      desc: 'Compact 20 mm-wall diagnostic shipper CAD drawing with stepped lip seal and R25 external corner radii.',
      cavity: '195 × 160 × 130 mm',
      outer: '235 × 200 mm footprint',
      quote: 'contact.html?product=Custom+Molded+Shape+Packaging'
    }
  };

  finderChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      const key = chip.getAttribute('data-finder-key');
      const item = finderCatalog[key];
      if (!item) return;

      finderChips.forEach((c) => c.classList.remove('is-active'));
      chip.classList.add('is-active');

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
    });
  });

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
