// Lotus Tubes — GreenEdge Sticky-Curtain Scroll + Base Imagery + Full Database

(() => {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const catalog = Array.isArray(window.LOTUS_CATALOG) ? window.LOTUS_CATALOG : [];
  const coverImages = Array.isArray(window.LOTUS_COVER_IMAGES) ? window.LOTUS_COVER_IMAGES : [];
  const safePath = (p) => (p.startsWith('assets/') ? './' + p : './' + p.split('/').map(encodeURIComponent).join('/'));

  // 1. Mobile Navigation & Explore Products Dropdown
  const menuToggle = document.getElementById('menuToggle');
  const mobileDrawer = document.getElementById('mobileDrawer');
  if (menuToggle && mobileDrawer) {
    menuToggle.addEventListener('click', () => {
      const expanded = menuToggle.getAttribute('aria-expanded') === 'true';
      menuToggle.setAttribute('aria-expanded', String(!expanded));
      mobileDrawer.hidden = expanded;
    });
    mobileDrawer.querySelectorAll('a, button').forEach((link) => {
      link.addEventListener('click', () => {
        menuToggle.setAttribute('aria-expanded', 'false');
        mobileDrawer.hidden = true;
      });
    });
  }

  const productsDropdownBtn = document.getElementById('productsDropdownBtn');
  const productsDropdownMenu = document.getElementById('productsDropdownMenu');
  if (productsDropdownBtn && productsDropdownMenu) {
    const closeDropdown = () => {
      productsDropdownBtn.setAttribute('aria-expanded', 'false');
      productsDropdownMenu.hidden = true;
    };
    productsDropdownBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const open = productsDropdownBtn.getAttribute('aria-expanded') === 'true';
      productsDropdownBtn.setAttribute('aria-expanded', String(!open));
      productsDropdownMenu.hidden = open;
    });
    productsDropdownMenu.querySelectorAll('button').forEach((b) => b.addEventListener('click', closeDropdown));
    document.addEventListener('click', (e) => {
      if (!productsDropdownMenu.hidden && !productsDropdownMenu.contains(e.target)) closeDropdown();
    });
  }

  // 2. Scroll Progress + Sticky Float Drift (GreenEdge Expanding Section)
  const progressBar = document.getElementById('scrollProgress');
  const expandTrack = document.querySelector('.ge-expand-track');
  const floatImgs = document.querySelectorAll('[data-float-speed]');

  const onScroll = () => {
    const doc = document.documentElement;
    const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
    if (progressBar) {
      progressBar.style.transform = `scaleX(${Math.min(1, window.scrollY / maxScroll)})`;
    }
    if (!prefersReducedMotion && expandTrack && floatImgs.length) {
      const r = expandTrack.getBoundingClientRect();
      const progress = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - window.innerHeight)));
      floatImgs.forEach((img) => {
        const speed = parseFloat(img.dataset.floatSpeed || '0');
        const shift = (progress - 0.5) * 90 * speed;
        img.style.setProperty('--fy', `${shift.toFixed(1)}px`);
      });
    }
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // 3. Scroll Reveal Observer
  const revealNodes = document.querySelectorAll('[data-reveal]');
  if ('IntersectionObserver' in window && !prefersReducedMotion) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08 }
    );
    revealNodes.forEach((el) => io.observe(el));
  } else {
    revealNodes.forEach((el) => el.classList.add('is-visible'));
  }

  // 4. Hero Showcase Switcher
  const heroCoverImg = document.getElementById('heroCoverImg');
  const heroCaption = document.getElementById('heroCaption');
  const heroSwitcher = document.getElementById('heroSwitcher');
  if (heroCoverImg && heroSwitcher) {
    const slides = [
      { src: 'assets/base/sanitary-kit-studio.jpg', label: 'KIT // SANITARY TUBES · BENDS · VALVES · UNIONS' },
      { src: 'assets/base/pharma-cleanroom-skid.jpg', label: 'PHARMA // CLEANROOM WFI & CIP PROCESS SKIDS' },
      { src: 'assets/base/surface-finish-progression.jpg', label: 'FINISH // RAW TO MP TO ELECTROPOLISHED MIRROR' },
    ];
    if (coverImages[0]) slides.push({ src: coverImages[0], label: 'HARDWARE // LOTUS TUBES STAINLESS FLOW LINE' });
    if (coverImages[1]) slides.push({ src: coverImages[1], label: 'VALVES // HYGIENIC CLAMPED & WELDED SERIES' });

    let coverIdx = 0;
    const setCover = (idx) => {
      coverIdx = idx;
      heroCoverImg.src = safePath(slides[idx].src);
      if (heroCaption) heroCaption.textContent = slides[idx].label;
      heroSwitcher.querySelectorAll('.ge-hero__dot').forEach((d, i) => d.classList.toggle('is-active', i === idx));
    };

    slides.forEach((_, i) => {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'ge-hero__dot' + (i === 0 ? ' is-active' : '');
      dot.setAttribute('aria-label', `Show hero showcase ${i + 1}`);
      dot.addEventListener('click', () => setCover(i));
      heroSwitcher.appendChild(dot);
    });

    if (!prefersReducedMotion) {
      setInterval(() => setCover((coverIdx + 1) % slides.length), 5200);
    }
  }

  // 5. Render Full 39-Family Product Database + Spotlight + Filter/Search
  const catalogGrid = document.getElementById('catalogGrid');
  const catalogCount = document.getElementById('catalogCount');
  const catalogSearch = document.getElementById('catalogSearch');
  const filterBtns = document.querySelectorAll('.ge-filter');
  const quoteProduct = document.getElementById('quoteProduct');

  let activeCategory = 'all';
  let searchQuery = '';

  if (catalogGrid) {
    catalogGrid.addEventListener('pointermove', (e) => {
      catalogGrid.querySelectorAll('.ge-card').forEach((card) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty('--mx', `${e.clientX - rect.left}px`);
        card.style.setProperty('--my', `${e.clientY - rect.top}px`);
      });
    });
  }

  if (quoteProduct && catalog.length) {
    catalog.forEach((item) => {
      const opt = document.createElement('option');
      opt.value = item.title;
      opt.textContent = item.title;
      quoteProduct.appendChild(opt);
    });
  }

  const renderCatalog = () => {
    if (!catalogGrid) return;
    const q = searchQuery.trim().toLowerCase();
    const filtered = catalog.filter((item) => {
      const catOk = activeCategory === 'all' || item.cat === activeCategory;
      const textOk = !q || `${item.title} ${item.folder} ${item.std} ${item.desc} ${item.sizes}`.toLowerCase().includes(q);
      return catOk && textOk;
    });

    if (catalogCount) {
      const totalImgs = filtered.reduce((sum, p) => sum + p.images.length, 0);
      catalogCount.textContent = `Showing ${filtered.length} product families · ${totalImgs} product images`;
    }

    catalogGrid.innerHTML = '';
    filtered.forEach((item) => {
      const card = document.createElement('article');
      card.className = 'ge-card';
      card.tabIndex = 0;
      card.setAttribute('role', 'button');
      card.setAttribute('aria-label', `Inspect ${item.title}`);

      const pdfBadge = item.pdfs.length ? `<span class="ge-pill ge-pill--pdf">CAD PDF</span>` : '';
      card.innerHTML = `
        <div class="ge-card__media">
          <img src="${safePath(item.images[0])}" alt="${item.title}" loading="lazy" />
          <div class="ge-card__badges">
            <span class="ge-pill">${item.images.length} Photos</span>
            ${pdfBadge}
          </div>
        </div>
        <div class="ge-card__body">
          <span class="ge-card__std mono">${item.std}</span>
          <h3>${item.title}</h3>
          <p>${item.desc}</p>
          <div class="ge-card__foot mono">
            <span>${item.sizes}</span>
            <span class="ge-card__open">Inspect Gallery →</span>
          </div>
        </div>
      `;

      card.addEventListener('click', () => openModal(item));
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openModal(item);
        }
      });
      catalogGrid.appendChild(card);
    });
  };

  const setFilter = (cat) => {
    activeCategory = cat;
    filterBtns.forEach((btn) => {
      const isMatch = btn.dataset.cat === cat;
      btn.classList.toggle('is-active', isMatch);
      btn.setAttribute('aria-selected', String(isMatch));
    });
    renderCatalog();
  };

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => setFilter(btn.dataset.cat));
  });

  document.querySelectorAll('.ge-jump-filter').forEach((btn) => {
    btn.addEventListener('click', () => {
      setFilter(btn.dataset.filterTarget);
      document.getElementById('catalogue')?.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    });
  });

  if (catalogSearch) {
    catalogSearch.addEventListener('input', (e) => {
      searchQuery = e.target.value;
      renderCatalog();
    });
  }

  renderCatalog();

  // 6. Product Gallery & CAD Drawing Modal
  const modal = document.getElementById('productModal');
  const modalMainImg = document.getElementById('modalMainImg');
  const modalCounter = document.getElementById('modalCounter');
  const modalThumbs = document.getElementById('modalThumbs');
  const modalCat = document.getElementById('modalCat');
  const modalTitle = document.getElementById('modalTitle');
  const modalDesc = document.getElementById('modalDesc');
  const modalStd = document.getElementById('modalStd');
  const modalFinish = document.getElementById('modalFinish');
  const modalSizes = document.getElementById('modalSizes');
  const modalExtraBox = document.getElementById('modalExtraBox');
  const modalExtraText = document.getElementById('modalExtraText');
  const modalPdfBox = document.getElementById('modalPdfBox');
  const modalPdfLinks = document.getElementById('modalPdfLinks');
  const modalPrev = document.getElementById('modalPrev');
  const modalNext = document.getElementById('modalNext');
  const modalEnquireBtn = document.getElementById('modalEnquireBtn');

  let currentItem = null;
  let currentImgIdx = 0;

  const showModalImage = (idx) => {
    if (!currentItem) return;
    const total = currentItem.images.length;
    currentImgIdx = (idx + total) % total;
    modalMainImg.src = safePath(currentItem.images[currentImgIdx]);
    modalMainImg.alt = `${currentItem.title} — photo ${currentImgIdx + 1}`;
    modalCounter.textContent = `${currentImgIdx + 1} / ${total}`;
    modalThumbs.querySelectorAll('button').forEach((b, i) => b.classList.toggle('is-active', i === currentImgIdx));
  };

  const openModal = (item) => {
    currentItem = item;
    modalCat.textContent = `${item.cat.toUpperCase()} // ${item.folder}`;
    modalTitle.textContent = item.title;
    modalDesc.textContent = item.desc;
    modalStd.textContent = item.std;
    modalFinish.textContent = item.finish;
    modalSizes.textContent = item.sizes;

    if (item.extraSpec) {
      modalExtraBox.hidden = false;
      modalExtraText.textContent = item.extraSpec;
    } else {
      modalExtraBox.hidden = true;
    }

    if (item.pdfs.length) {
      modalPdfBox.hidden = false;
      modalPdfLinks.innerHTML = '';
      item.pdfs.forEach((pdf) => {
        const a = document.createElement('a');
        a.className = 'ge-pdf-link';
        a.href = safePath(pdf.path);
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        a.textContent = `PDF: ${pdf.name} ↗`;
        modalPdfLinks.appendChild(a);
      });
    } else {
      modalPdfBox.hidden = true;
    }

    modalThumbs.innerHTML = '';
    item.images.forEach((src, i) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.innerHTML = `<img src="${safePath(src)}" alt="" loading="lazy" />`;
      btn.addEventListener('click', () => showModalImage(i));
      modalThumbs.appendChild(btn);
    });

    showModalImage(0);
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
  };

  const closeModal = () => {
    modal.hidden = true;
    document.body.style.overflow = '';
    currentItem = null;
  };

  modalPrev?.addEventListener('click', () => showModalImage(currentImgIdx - 1));
  modalNext?.addEventListener('click', () => showModalImage(currentImgIdx + 1));
  document.querySelectorAll('[data-close-modal]').forEach((el) => el.addEventListener('click', closeModal));
  document.addEventListener('keydown', (e) => {
    if (modal.hidden) return;
    if (e.key === 'Escape') closeModal();
    if (e.key === 'ArrowLeft') showModalImage(currentImgIdx - 1);
    if (e.key === 'ArrowRight') showModalImage(currentImgIdx + 1);
  });

  modalEnquireBtn?.addEventListener('click', () => {
    if (!currentItem) return;
    if (quoteProduct) quoteProduct.value = currentItem.title;
    const title = currentItem.title;
    closeModal();
    document.getElementById('contact')?.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    const fb = document.getElementById('formFeedback');
    if (fb) fb.textContent = `Selected "${title}" — add size/quantity and send.`;
  });

  // 7. WhatsApp / Email RFQ Form
  const quoteForm = document.getElementById('quoteForm');
  const formFeedback = document.getElementById('formFeedback');
  const emailQuoteBtn = document.getElementById('emailQuoteBtn');

  const buildMessage = () => {
    const data = new FormData(quoteForm);
    return [
      'Hello Lotus Tubes Team,',
      '',
      `Name / Company: ${data.get('name') || 'N/A'}`,
      `Contact: ${data.get('contact') || 'N/A'}`,
      `Product: ${data.get('product')}`,
      `Grade & Finish: ${data.get('grade')}`,
      `Specs / Quantity: ${data.get('notes') || 'Please share stock availability & pricing.'}`,
    ].join('\n');
  };

  quoteForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    window.open(`https://wa.me/919867304316?text=${encodeURIComponent(buildMessage())}`, '_blank', 'noopener,noreferrer');
    if (formFeedback) formFeedback.textContent = 'Opening WhatsApp enquiry with your formatted RFQ.';
  });

  emailQuoteBtn?.addEventListener('click', () => {
    if (!quoteForm?.reportValidity()) return;
    const subject = encodeURIComponent(`RFQ: ${quoteProduct?.value || 'Sanitary SS Products'}`);
    window.location.href = `mailto:sales@lotustubes.com?subject=${subject}&body=${encodeURIComponent(buildMessage())}`;
    if (formFeedback) formFeedback.textContent = 'Opening email draft addressed to sales@lotustubes.com.';
  });

  // 8. News & Technical Bulletins
  const newsItems = [
    {
      cat: 'stock',
      tag: 'STOCK & SUPPLY',
      date: 'DEC 2026',
      title: 'Expanded SS 316L Electropolished Tube & BPE Fitting Inventory in Mumbai',
      img: 'assets/base/warehouse-stock.jpg',
      summary: 'Ready stock increased across 1/2" to 6" OD ASTM A270 and ASME BPE sanitary tubing, 90° long bends, and equal tees for rapid pharma plant turnarounds.',
      body: 'Lotus Tubes has expanded ready-to-dispatch inventory at our Khetwadi, Mumbai warehouse covering welded and seamless SS 304 and SS 316L sanitary pipes alongside matching orbital-weld elbows, tees, and concentric reducers. All lots ship with dimensional checks and material traceability upon confirmation.'
    },
    {
      cat: 'standards',
      tag: 'STANDARDS & QA',
      date: 'NOV 2026',
      title: '3A CAD Drawing Pack & Ra ≤ 0.38 μm Surface Verification Released',
      img: 'assets/base/metrology-qa.jpg',
      summary: 'Downloadable 3A engineering drawings for clamped butterfly, 3-piece ball, diaphragm, and flush-bottom tank valves are now live in our product explorer.',
      body: 'Process engineers and OEM skid builders can now inspect official 3A CAD PDF drawings directly inside the Lotus Tubes inventory modal — covering clamped butterfly valves, 3PC TC ball valves, welded equal tees, 90° long elbows, manual diaphragm valves, pneumatic tank-bottom valves, and round manholes.'
    },
    {
      cat: 'dispatch',
      tag: 'PROJECT DISPATCH',
      date: 'OCT 2026',
      title: 'Aseptic Zero Dead-Leg & Pneumatic Diaphragm Valves for WFI Loops',
      img: 'assets/base/pharma-cleanroom-skid.jpg',
      summary: 'Supporting biotechnology and sterile injectable facilities with Ra 0.4 μm forged SS 316L diaphragm valves and EPDM/PTFE integrated membranes.',
      body: 'Our technical team continues supplying aseptic forged SS 316L diaphragm valves, block valves, and zero dead-leg drain valves rated up to 10 bar and -10°C to +120°C across DN6–DN100 connections (welded, Tri-Clamp, and flanged).'
    }
  ];

  const newsGrid = document.getElementById('newsGrid');
  const newsModal = document.getElementById('newsModal');
  const newsModalMeta = document.getElementById('newsModalMeta');
  const newsModalTitle = document.getElementById('newsModalTitle');
  const newsModalImg = document.getElementById('newsModalImg');
  const newsModalBody = document.getElementById('newsModalBody');
  const newsFilters = document.querySelectorAll('.ge-news-filter');

  const renderNews = (cat = 'all') => {
    if (!newsGrid) return;
    const list = newsItems.filter((n) => cat === 'all' || n.cat === cat);
    newsGrid.innerHTML = '';
    list.forEach((item) => {
      const card = document.createElement('article');
      card.className = 'ge-news-card';
      card.tabIndex = 0;
      card.innerHTML = `
        <div class="ge-news-card__img">
          <img src="${safePath(item.img)}" alt="${item.title}" loading="lazy" />
        </div>
        <div class="ge-news-card__body">
          <div class="ge-news-card__meta mono">
            <span>${item.tag}</span>
            <span>${item.date}</span>
          </div>
          <h3>${item.title}</h3>
          <p>${item.summary}</p>
          <span class="ge-news-card__read mono">Read Bulletin →</span>
        </div>
      `;
      const openNews = () => {
        newsModalMeta.textContent = `${item.tag} · ${item.date}`;
        newsModalTitle.textContent = item.title;
        newsModalImg.src = safePath(item.img);
        newsModalImg.alt = item.title;
        newsModalBody.textContent = item.body;
        newsModal.hidden = false;
        document.body.style.overflow = 'hidden';
      };
      card.addEventListener('click', openNews);
      card.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openNews(); } });
      newsGrid.appendChild(card);
    });
  };

  newsFilters.forEach((btn) => {
    btn.addEventListener('click', () => {
      newsFilters.forEach((b) => {
        b.classList.toggle('is-active', b === btn);
        b.setAttribute('aria-selected', String(b === btn));
      });
      renderNews(btn.dataset.newsCat);
    });
  });

  const closeNewsModal = () => {
    if (!newsModal) return;
    newsModal.hidden = true;
    document.body.style.overflow = '';
  };
  document.querySelectorAll('[data-close-news]').forEach((el) => el.addEventListener('click', closeNewsModal));
  document.getElementById('newsEnquireLink')?.addEventListener('click', closeNewsModal);
  renderNews('all');

  // 9. Client & Partner Portal Login Modal
  const loginModal = document.getElementById('loginModal');
  const openLoginBtn = document.getElementById('openLoginBtn');
  const mobileLoginBtn = document.getElementById('mobileLoginBtn');
  const loginBtnLabel = document.getElementById('loginBtnLabel');
  const loginFormView = document.getElementById('loginFormView');
  const loginPortalView = document.getElementById('loginPortalView');
  const loginForm = document.getElementById('loginForm');
  const loginFeedback = document.getElementById('loginFeedback');
  const portalWelcomeTitle = document.getElementById('portalWelcomeTitle');
  const portalRoleText = document.getElementById('portalRoleText');
  const logoutBtn = document.getElementById('logoutBtn');
  const loginTabs = document.querySelectorAll('.ge-login-tab');

  let loginRole = 'buyer';
  const STORAGE_KEY = 'lotus_portal_user';

  const syncPortalUI = () => {
    let saved = null;
    try { saved = JSON.parse(sessionStorage.getItem(STORAGE_KEY) || 'null'); } catch {}
    if (saved && saved.email) {
      if (loginBtnLabel) loginBtnLabel.textContent = saved.email.split('@')[0];
      if (loginFormView) loginFormView.hidden = true;
      if (loginPortalView) loginPortalView.hidden = false;
      if (portalWelcomeTitle) portalWelcomeTitle.textContent = `Welcome, ${saved.email.split('@')[0]}`;
      if (portalRoleText) {
        portalRoleText.textContent = saved.role === 'ops'
          ? `Signed in to Operations Desk (${saved.email}).`
          : `Signed in to Client / Buyer Portal (${saved.email}).`;
      }
    } else {
      if (loginBtnLabel) loginBtnLabel.textContent = 'Client Login';
      if (loginFormView) loginFormView.hidden = false;
      if (loginPortalView) loginPortalView.hidden = true;
    }
  };

  const openLoginModal = () => {
    syncPortalUI();
    if (loginModal) {
      loginModal.hidden = false;
      document.body.style.overflow = 'hidden';
    }
  };
  const closeLoginModal = () => {
    if (!loginModal) return;
    loginModal.hidden = true;
    document.body.style.overflow = '';
  };

  openLoginBtn?.addEventListener('click', openLoginModal);
  mobileLoginBtn?.addEventListener('click', openLoginModal);
  document.querySelectorAll('[data-close-login]').forEach((el) => el.addEventListener('click', closeLoginModal));
  document.getElementById('portalJumpCatalog')?.addEventListener('click', closeLoginModal);
  document.getElementById('portalNewRfq')?.addEventListener('click', closeLoginModal);

  loginTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      loginRole = tab.dataset.role;
      loginTabs.forEach((t) => t.classList.toggle('is-active', t === tab));
    });
  });

  loginForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = String(new FormData(loginForm).get('email') || '').trim();
    if (!email) return;
    try { sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ email, role: loginRole })); } catch {}
    if (loginFeedback) loginFeedback.textContent = '';
    syncPortalUI();
  });

  logoutBtn?.addEventListener('click', () => {
    try { sessionStorage.removeItem(STORAGE_KEY); } catch {}
    syncPortalUI();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeNewsModal();
      closeLoginModal();
    }
  });

  syncPortalUI();
})();
