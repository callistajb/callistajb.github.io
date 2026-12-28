/* ==========================================================================
   Callista Jasmine Bandono — Organic Water & Glass Interactions
   ========================================================================== */

(function () {
  'use strict';

  const html = document.documentElement;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lang = localStorage.getItem('callista_lang') || 'en';

  /* ---------- Toast ---------- */
  const toast = document.getElementById('toast');
  let toastTimer = null;
  function showToast(text) {
    if (!toast) return;
    toast.textContent = text;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 2400);
  }

  /* ---------- Theme (Sunlit Light default, Serene Night optional) ---------- */
  const themeBtn = document.getElementById('themeToggle');
  function applyTheme(theme) {
    html.setAttribute('data-theme', theme);
    localStorage.setItem('callista_theme', theme);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', theme === 'dark' ? '#0c141c' : '#edf3f8');
  }

  const savedTheme = localStorage.getItem('callista_theme') || 'light';
  applyTheme(savedTheme);

  if (themeBtn) {
    themeBtn.addEventListener('click', () => {
      const next = html.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
      applyTheme(next);
    });
  }

  /* ---------- Language (EN / ID) ---------- */
  const langBtn = document.getElementById('langToggle');
  function applyLang(nextLang) {
    lang = nextLang;
    localStorage.setItem('callista_lang', lang);
    html.setAttribute('lang', lang);
    if (langBtn) langBtn.textContent = lang === 'en' ? 'ID' : 'EN';

    document.querySelectorAll('[data-en][data-id]').forEach((el) => {
      el.textContent = el.getAttribute('data-' + lang);
    });
    document.querySelectorAll('[data-placeholder-en][data-placeholder-id]').forEach((el) => {
      el.setAttribute('placeholder', el.getAttribute('data-placeholder-' + lang));
    });
  }
  applyLang(lang);

  if (langBtn) {
    langBtn.addEventListener('click', () => {
      applyLang(lang === 'en' ? 'id' : 'en');
      showToast(lang === 'id' ? 'Bahasa Indonesia' : 'English');
    });
  }

  /* ---------- Sliding Liquid Glass Pill Indicator ---------- */
  function createSlidingPill(container, itemSelector) {
    if (!container) return () => {};
    const pill = document.createElement('span');
    pill.className = 'liquid-pill-indicator';
    pill.setAttribute('aria-hidden', 'true');
    container.prepend(pill);

    function update() {
      const active = container.querySelector(itemSelector + '.active');
      if (!active || window.getComputedStyle(container).flexDirection === 'column') {
        pill.style.opacity = '0';
        return;
      }
      const cRect = container.getBoundingClientRect();
      const aRect = active.getBoundingClientRect();
      pill.style.width = aRect.width + 'px';
      pill.style.height = aRect.height + 'px';
      pill.style.transform = `translate(${aRect.left - cRect.left}px, ${aRect.top - cRect.top}px)`;
      pill.style.opacity = '1';
    }

    window.addEventListener('resize', update);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(update);
    }
    requestAnimationFrame(update);
    return update;
  }

  /* ---------- Navbar Scroll, Reading Progress & Active Section ---------- */
  const navbar = document.getElementById('navbar');
  const scrollProgress = document.getElementById('scrollProgress');
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-link');
  const updateNavPill = createSlidingPill(document.getElementById('navLinks'), '.nav-link');

  function handleScroll() {
    const y = window.scrollY;
    if (navbar) navbar.classList.toggle('scrolled', y > 36);

    if (scrollProgress) {
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      const pct = maxScroll > 0 ? Math.min(100, (y / maxScroll) * 100) : 0;
      scrollProgress.style.width = pct.toFixed(2) + '%';
    }

    let current = 'home';
    sections.forEach((sec) => {
      if (y >= sec.offsetTop - 220) current = sec.id;
    });
    navLinks.forEach((link) => {
      link.classList.toggle('active', link.getAttribute('href') === '#' + current);
    });
    updateNavPill();
  }
  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll();

  /* ---------- Mobile Menu ---------- */
  const menuBtn = document.getElementById('menuBtn');
  const navList = document.getElementById('navLinks');
  if (menuBtn && navList) {
    menuBtn.addEventListener('click', () => {
      const open = navList.classList.toggle('active');
      menuBtn.classList.toggle('active', open);
      menuBtn.setAttribute('aria-expanded', String(open));
    });
    navLinks.forEach((link) => {
      link.addEventListener('click', () => {
        navList.classList.remove('active');
        menuBtn.classList.remove('active');
        menuBtn.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* ---------- Gentle Scroll Reveal ---------- */
  const reveals = document.querySelectorAll('.reveal');
  if (!reducedMotion && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.01, rootMargin: '0px 0px 140px 0px' }
    );
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('visible'));
  }

  /* ---------- Soft Water-Light Reflection & Subtle 3D Glass Tilt ---------- */
  const canHoverTilt = !reducedMotion && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  document.querySelectorAll('.glass-surface').forEach((el) => {
    const tiltEnabled = canHoverTilt && (el.classList.contains('portrait-card') || el.classList.contains('work-card'));

    el.addEventListener('mousemove', (e) => {
      const r = el.getBoundingClientRect();
      const x = e.clientX - r.left;
      const y = e.clientY - r.top;
      el.style.setProperty('--gx', x + 'px');
      el.style.setProperty('--gy', y + 'px');

      if (tiltEnabled) {
        const rx = ((y / r.height) - 0.5) * -5.5;
        const ry = ((x / r.width) - 0.5) * 5.5;
        el.style.transform = `perspective(900px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateY(-4px)`;
      }
    });

    if (tiltEnabled) {
      el.addEventListener('mouseleave', () => {
        el.style.transform = '';
      });
    }
  });

  /* ---------- Organic Water Caustic & Gentle Ripple Canvas ---------- */
  const canvas = document.getElementById('waterCanvas');
  if (canvas && !reducedMotion) {
    const ctx = canvas.getContext('2d');
    let w = (canvas.width = window.innerWidth);
    let h = (canvas.height = window.innerHeight);

    const ripples = [];
    const caustics = [
      { x: w * 0.2, y: h * 0.25, vx: 0.16, vy: 0.11, r: 290 },
      { x: w * 0.78, y: h * 0.28, vx: -0.14, vy: 0.15, r: 320 },
      { x: w * 0.55, y: h * 0.78, vx: -0.13, vy: -0.12, r: 300 }
    ];

    window.addEventListener('resize', () => {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    });

    let lastMoveRipple = 0;
    window.addEventListener('mousemove', (e) => {
      const now = performance.now();
      if (now - lastMoveRipple > 220) {
        lastMoveRipple = now;
        ripples.push({ x: e.clientX, y: e.clientY, r: 4, maxR: 112, alpha: 0.22, speed: 1.5 });
      }
    }, { passive: true });

    window.addEventListener('click', (e) => {
      ripples.push({ x: e.clientX, y: e.clientY, r: 6, maxR: 225, alpha: 0.42, speed: 2.7 });
    });

    let t = 0;
    function drawWater() {
      t += 0.005;
      ctx.clearRect(0, 0, w, h);
      const isDark = html.getAttribute('data-theme') === 'dark';

      for (const c of caustics) {
        c.x += c.vx + Math.sin(t + c.r) * 0.15;
        c.y += c.vy + Math.cos(t * 0.8 + c.r) * 0.15;
        if (c.x < -c.r) c.x = w + c.r;
        if (c.x > w + c.r) c.x = -c.r;
        if (c.y < -c.r) c.y = h + c.r;
        if (c.y > h + c.r) c.y = -c.r;

        const g = ctx.createRadialGradient(c.x, c.y, 0, c.x, c.y, c.r);
        if (isDark) {
          g.addColorStop(0, 'rgba(126, 200, 217, 0.10)');
          g.addColorStop(1, 'rgba(126, 200, 217, 0)');
        } else {
          g.addColorStop(0, 'rgba(255, 255, 255, 0.56)');
          g.addColorStop(0.5, 'rgba(164, 212, 234, 0.16)');
          g.addColorStop(1, 'rgba(255, 255, 255, 0)');
        }
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2);
        ctx.fill();
      }

      for (let i = ripples.length - 1; i >= 0; i--) {
        const rp = ripples[i];
        rp.r += rp.speed;
        rp.alpha *= 0.968;
        if (rp.alpha < 0.012 || rp.r > rp.maxR) {
          ripples.splice(i, 1);
          continue;
        }
        ctx.beginPath();
        ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
        ctx.strokeStyle = isDark
          ? `rgba(166, 220, 232, ${rp.alpha * 0.5})`
          : `rgba(29, 111, 138, ${rp.alpha * 0.36})`;
        ctx.lineWidth = 1.2;
        ctx.stroke();

        if (rp.r > 16) {
          ctx.beginPath();
          ctx.arc(rp.x, rp.y, rp.r - 14, 0, Math.PI * 2);
          ctx.strokeStyle = isDark
            ? `rgba(255, 255, 255, ${rp.alpha * 0.22})`
            : `rgba(255, 255, 255, ${rp.alpha * 0.72})`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }

      requestAnimationFrame(drawWater);
    }
    drawWater();
  }

  /* ---------- Project Filter ---------- */
  const filterTabs = document.querySelectorAll('.filter-tab');
  const workCards = document.querySelectorAll('.work-card');
  const updateFilterPill = createSlidingPill(document.querySelector('.filter-tabs'), '.filter-tab');

  filterTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      filterTabs.forEach((t) => t.classList.remove('active'));
      tab.classList.add('active');
      updateFilterPill();
      const f = tab.getAttribute('data-filter');
      workCards.forEach((card) => {
        const match = f === 'all' || card.getAttribute('data-category') === f;
        card.classList.toggle('hidden-item', !match);
      });
    });
  });

  if (langBtn) {
    langBtn.addEventListener('click', () => {
      requestAnimationFrame(() => {
        updateNavPill();
        updateFilterPill();
      });
    });
  }

  /* ---------- Bilingual Project Story Modal ---------- */
  const stories = {
    freshia: {
      en: {
        kicker: 'Cross-Platform Mobile · AI (2026)',
        title: 'FRESHIA',
        role: 'Full-Stack Architecture, AI Integration & Deployment',
        summary:
          'FRESHIA started from a simple everyday problem: buying fresh fruit, forgetting about it in the fridge, and letting it spoil. Built with React Native and Expo, it helps check freshness with AI, keep track of shelf life offline-first, and suggest recipes.',
        points: [
          'Connected AI vision analysis safely through authenticated server API routes.',
          'Built offline-first inventory tracking with AsyncStorage and Firebase.',
          'Shipped a live cross-platform app hosted on Expo.'
        ],
        urlLabel: 'Open Live App →',
        url2Label: 'View on GitHub →'
      },
      id: {
        kicker: 'Cross-Platform Mobile · AI (2026)',
        title: 'FRESHIA',
        role: 'Full-Stack Architecture, AI Integration & Deployment',
        summary:
          'FRESHIA berangkat dari masalah simpel yang sering kejadian: beli buah segar, terus kelupaan di kulkas sampai akhirnya kebuang. Dibuat pakai React Native dan Expo, app ini bantu cek kesegaran buah lewat AI, pantau sisa masa simpannya secara offline-first, plus kasih rekomendasi resep simpel.',
        points: [
          'Connect fitur scan AI vision secara aman lewat server API routes.',
          'Bikin tracking stok buah offline-first pakai AsyncStorage dan Firebase.',
          'Deploy aplikasinya ke Expo supaya bisa langsung dicoba.'
        ],
        urlLabel: 'Coba Aplikasinya →',
        url2Label: 'Lihat di GitHub →'
      },
      tags: ['React Native', 'Expo', 'TypeScript', 'Firebase', 'Gemini Vision'],
      url: 'https://freshia.expo.app',
      url2: 'https://github.com/callistajb/freshia',
      gallery: [
        { src: 'assets/projects/freshia-cover.jpg', labelEn: 'Welcome', labelId: 'Beranda Web' },
        { src: 'assets/projects/freshia-home.jpg', labelEn: 'Home', labelId: 'Home' },
        { src: 'assets/projects/freshia-scan.jpg', labelEn: 'AI Scan', labelId: 'Scan AI' },
        { src: 'assets/projects/freshia-result.jpg', labelEn: 'Result', labelId: 'Hasil' }
      ]
    },
    reroute: {
      en: {
        kicker: 'UI/UX Hackathon · PLAY IT! 2026 (Team CAFein)',
        title: 'RE:Route',
        role: 'UI/UX Designer & Product Researcher',
        summary:
          'A super-app UI/UX concept designed with Team CAFein to help young graduates navigate three everyday hurdles in one calm workspace: finding nearby hyperlocal jobs, tracking monthly finances, and building local professional connections without networking anxiety.',
        points: [
          'Applied full Design Thinking — user personas, journey mapping, competitor heuristics, and cognitive-load reduction.',
          'Designed 3 core modules: a single-pane Home Command Dashboard, an Interactive Hyperlocal Job Map, and a Multi-Tab Profile & Finance Center.',
          'Balanced glassmorphism visual depth with clear, calm pastel financial indicators.'
        ],
        urlLabel: 'Connect on LinkedIn →'
      },
      id: {
        kicker: 'UI/UX Hackathon · PLAY IT! 2026 (Tim CAFein)',
        title: 'RE:Route',
        role: 'UI/UX Designer & Product Researcher',
        summary:
          'Konsep super-app UI/UX bareng Tim CAFein buat bantu anak muda & fresh graduates di tiga hal sekaligus dalam satu tampilan yang tenang: cari kerja terdekat (hyperlocal), pantau keuangan bulanan, dan bangun koneksi lokal tanpa rasa canggung.',
        points: [
          'Pakai proses Design Thinking lengkap — mulai dari user persona, journey map, analisis kompetitor, sampai ngurangin cognitive load di layar.',
          'Design 3 modul utama: Home Dashboard serba-satu, Interactive Hyperlocal Job Map, dan Profile & Financial Center.',
          'Menggabungkan estetika glassmorphism dengan warna pastel yang tenang biar data keuangan nggak bikin stres.'
        ],
        urlLabel: 'Lihat di LinkedIn →'
      },
      tags: ['UI/UX Design', 'Design Thinking', 'Figma', 'Glassmorphism', 'User Research'],
      url: 'https://www.linkedin.com/in/callista-jasmine-bandono/',
      gallery: [
        { src: 'assets/projects/reroute-home.jpg', labelEn: 'Dashboard', labelId: 'Home Dashboard' },
        { src: 'assets/projects/reroute-map.jpg', labelEn: 'Hyperlocal Map', labelId: 'Peta Lowongan' },
        { src: 'assets/projects/reroute-profile.jpg', labelEn: 'Profile Center', labelId: 'Profil & Finansial' }
      ]
    },
    otomatch: {
      en: {
        kicker: 'UI/UX & Android · ML (2025)',
        title: 'OtoMatch',
        role: 'UI/UX Designer & Android Developer',
        summary:
          'A car marketplace concept that makes comparing vehicles calm and straightforward — designed from a high-fidelity Figma prototype and built in native Kotlin with a Python recommendation backend.',
        points: [
          'Designed a high-fidelity Figma prototype focused on clear comparisons and clean navigation.',
          'Built the native Android app using Kotlin and Android Studio.',
          'Connected the app to a Python ML service for tailored car suggestions.'
        ],
        urlLabel: 'View on GitHub →'
      },
      id: {
        kicker: 'UI/UX & Android · ML (2025)',
        title: 'OtoMatch',
        role: 'UI/UX Designer & Android Developer',
        summary:
          'Konsep car marketplace app supaya bandingin spesifikasi mobil jadi lebih simpel dan nggak bikin pusing — mulai dari high-fidelity prototype di Figma sampai aku bangun jadi aplikasi Android native pakai Kotlin dan rekomendasi Python.',
        points: [
          'Design high-fidelity prototype di Figma dengan navigasi yang clean dan perbandingan mobil yang jelas.',
          'Bangun aplikasi Android native pakai Kotlin di Android Studio.',
          'Connect aplikasinya ke Python ML service untuk rekomendasi mobil yang pas sama kebutuhan user.'
        ],
        urlLabel: 'Lihat di GitHub →'
      },
      tags: ['Figma', 'Kotlin', 'Android', 'Python ML'],
      url: 'https://github.com/callistajb/C_OtoMatch',
      gallery: [
        { src: 'assets/projects/otomatch-match.jpg', labelEn: 'Smart Match', labelId: 'Smart Match' },
        { src: 'assets/projects/otomatch-home.jpg', labelEn: 'Marketplace', labelId: 'Katalog' },
        { src: 'assets/projects/otomatch-detail.jpg', labelEn: 'Car Detail', labelId: 'Detail Mobil' }
      ]
    },
    dnp: {
      en: {
        kicker: 'Full-Stack Web · University Project (2024 – 2025)',
        title: 'PT Dua Naga Perkasa',
        role: 'Project Leader & Full-Stack Developer',
        summary:
          'Led a 7-student university team to design and build an online store website for a local hardware distributor, making product browsing and ordering much simpler.',
        points: [
          'Designed the UI/UX flow and responsive pages in Figma.',
          'Built storefront and catalog features with Laravel, PHP, MySQL, and WhatsApp ordering.',
          'Guided the team from design through deployment.'
        ],
        urlLabel: 'View on GitHub →'
      },
      id: {
        kicker: 'Full-Stack Web · Project Kuliah (2024 – 2025)',
        title: 'PT Dua Naga Perkasa',
        role: 'Project Leader & Full-Stack Developer',
        summary:
          'Di project kuliah ini aku jadi project leader untuk tim 7 orang — mulai dari design sampai bikin website online store, supaya customer lebih gampang cari produk di katalog dan langsung order.',
        points: [
          'Design alur UI/UX dan halaman responsifnya di Figma.',
          'Bikin katalog produk dan fitur order pakai Laravel, PHP, MySQL, plus integrasi WhatsApp.',
          'Handle koordinasi tim dari awal design sampai website-nya siap dipakai.'
        ],
        urlLabel: 'Lihat di GitHub →'
      },
      tags: ['Figma', 'Laravel', 'PHP', 'MySQL', 'HTML5 & CSS3'],
      url: 'https://github.com/callistajb/PT-Dua-Naga-Perkasa'
    },
    beachquest: {
      en: {
        kicker: 'Virtual Reality · Interactive 3D (2026)',
        title: 'Beach Quest VR',
        role: 'VR Developer',
        summary:
          'An interactive 3D beach clean-up VR game built in Unity (C#) to encourage coastal conservation through tactile hand-tracking interactions.',
        points: [
          'Implemented natural grabbing and sorting mechanics with Unity XR Interaction Toolkit & XR Hands.',
          'Built cross-target releases for both Windows PC and Meta Quest VR headsets.',
          'Focused on comfortable spatial UI and clear visual feedback.'
        ],
        urlLabel: 'Visit GitHub →'
      },
      id: {
        kicker: 'Virtual Reality · 3D Interactive (2026)',
        title: 'Beach Quest VR',
        role: 'VR Developer',
        summary:
          'Interactive 3D VR game bertema bersih-bersih pantai yang dibuat pakai Unity (C#), tujuannya ngajak pemain lebih peduli lingkungan lewat interaksi tangan yang terasa natural.',
        points: [
          'Bikin mekanik ambil dan pilah sampah di VR pakai Unity XR Interaction Toolkit & XR Hands.',
          'Siapin build game supaya bisa jalan di Windows PC maupun headset Meta Quest VR.',
          'Design spatial UI dan petunjuk di dalam VR supaya tetap nyaman dilihat.'
        ],
        urlLabel: 'Lihat GitHub →'
      },
      tags: ['Unity (C#)', 'XR Hands', 'Meta Quest VR'],
      url: 'https://github.com/callistajb',
      gallery: [
        { src: 'assets/projects/beachquest-cover.jpg', labelEn: 'Start Menu', labelId: 'Menu VR' },
        { src: 'assets/projects/beachquest-clean.jpg', labelEn: 'Beach Clean-Up', labelId: 'Bersih Pantai' },
        { src: 'assets/projects/beachquest-shark.jpg', labelEn: 'Ocean Scene', labelId: 'Bawah Laut' }
      ]
    }
  };

  const storyModal = document.getElementById('storyModal');
  const smKicker = document.getElementById('smKicker');
  const smTitle = document.getElementById('smTitle');
  const smSummary = document.getElementById('smSummary');
  const smRole = document.getElementById('smRole');
  const smPoints = document.getElementById('smPoints');
  const smTags = document.getElementById('smTags');
  const smLink = document.getElementById('smLink');
  const smLink2 = document.getElementById('smLink2');
  const smGallery = document.getElementById('smGallery');
  const smStage = document.getElementById('smStage');
  const smStageImg = document.getElementById('smStageImg');
  const smStageCaption = document.getElementById('smStageCaption');
  const smThumbs = document.getElementById('smThumbs');

  const lightbox = document.getElementById('lightbox');
  const lbImg = document.getElementById('lbImg');
  const lbCaption = document.getElementById('lbCaption');
  const lbClose = document.getElementById('lbClose');
  const lbPrev = document.getElementById('lbPrev');
  const lbNext = document.getElementById('lbNext');

  let activeGallery = [];
  let activeGalleryTitle = '';
  let activeGalleryIdx = 0;

  function selectGalleryIdx(idx) {
    if (!activeGallery.length) return;
    activeGalleryIdx = (idx + activeGallery.length) % activeGallery.length;
    const item = activeGallery[activeGalleryIdx];
    const lbl = lang === 'id' ? item.labelId : item.labelEn;
    if (smStageImg) {
      smStageImg.src = item.src;
      smStageImg.alt = `${activeGalleryTitle} — ${lbl}`;
    }
    if (smStageCaption) smStageCaption.textContent = `${lbl} (${activeGalleryIdx + 1}/${activeGallery.length})`;
    if (smThumbs) {
      smThumbs.querySelectorAll('.modal-thumb-btn').forEach((b, i) => {
        b.classList.toggle('active', i === activeGalleryIdx);
      });
    }
    if (lightbox && lightbox.classList.contains('open') && lbImg) {
      lbImg.src = item.src;
      lbImg.alt = `${activeGalleryTitle} — ${lbl}`;
      if (lbCaption) lbCaption.textContent = `${activeGalleryTitle} · ${lbl} (${activeGalleryIdx + 1}/${activeGallery.length})`;
    }
  }

  function openLightbox() {
    if (!lightbox || !activeGallery.length) return;
    lightbox.classList.add('open');
    selectGalleryIdx(activeGalleryIdx);
  }

  function closeLightbox() {
    if (lightbox) lightbox.classList.remove('open');
  }

  if (smStage) {
    smStage.addEventListener('click', openLightbox);
    smStage.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openLightbox();
      }
    });
  }
  if (lbClose) lbClose.addEventListener('click', closeLightbox);
  if (lbPrev) lbPrev.addEventListener('click', () => selectGalleryIdx(activeGalleryIdx - 1));
  if (lbNext) lbNext.addEventListener('click', () => selectGalleryIdx(activeGalleryIdx + 1));
  if (lightbox) {
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });
  }

  // Touch swipe on modal stage & lightbox
  [smStage, lightbox].forEach((zone) => {
    if (!zone) return;
    let touchX = 0;
    zone.addEventListener('touchstart', (e) => {
      touchX = e.changedTouches[0].clientX;
    }, { passive: true });
    zone.addEventListener('touchend', (e) => {
      const dx = e.changedTouches[0].clientX - touchX;
      if (Math.abs(dx) > 42) {
        selectGalleryIdx(activeGalleryIdx + (dx < 0 ? 1 : -1));
      }
    }, { passive: true });
  });

  function renderGallery(items, title) {
    if (!smGallery || !smStageImg || !smThumbs) return;
    activeGallery = items || [];
    activeGalleryTitle = title || '';
    activeGalleryIdx = 0;
    if (!activeGallery.length) {
      smGallery.style.display = 'none';
      return;
    }
    smGallery.style.display = 'block';
    smThumbs.innerHTML = activeGallery
      .map((item, i) => {
        const lbl = lang === 'id' ? item.labelId : item.labelEn;
        return `<button type="button" class="modal-thumb-btn${i === 0 ? ' active' : ''}" data-gidx="${i}">${lbl}</button>`;
      })
      .join('');
    smThumbs.querySelectorAll('.modal-thumb-btn').forEach((btn) => {
      btn.addEventListener('click', () => selectGalleryIdx(Number(btn.getAttribute('data-gidx'))));
    });
    selectGalleryIdx(0);
  }

  function openStory(id) {
    const entry = stories[id];
    if (!entry || !storyModal) return;
    const s = entry[lang] || entry.en;

    smKicker.textContent = s.kicker;
    smTitle.textContent = s.title;
    renderGallery(entry.gallery, s.title);
    smSummary.textContent = s.summary;
    smRole.textContent = s.role;
    smPoints.innerHTML = s.points.map((p) => `<li>${p}</li>`).join('');
    smTags.innerHTML = entry.tags.map((t) => `<span class="tag">${t}</span>`).join('');
    smLink.href = entry.url;
    smLink.textContent = s.urlLabel;

    if (entry.url2 && smLink2) {
      smLink2.href = entry.url2;
      smLink2.textContent = s.url2Label || 'GitHub →';
      smLink2.style.display = 'inline-flex';
    } else if (smLink2) {
      smLink2.style.display = 'none';
    }

    storyModal.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  workCards.forEach((card) => {
    card.addEventListener('click', (e) => {
      if (e.target.closest('a')) return;
      openStory(card.getAttribute('data-story'));
    });
  });

  function closeModals() {
    document.querySelectorAll('.modal-backdrop.open').forEach((m) => m.classList.remove('open'));
    document.body.style.overflow = '';
  }

  document.querySelectorAll('[data-close-modal]').forEach((btn) => {
    btn.addEventListener('click', closeModals);
  });
  document.querySelectorAll('.modal-backdrop').forEach((bg) => {
    bg.addEventListener('click', (e) => {
      if (e.target === bg) closeModals();
    });
  });
  document.addEventListener('keydown', (e) => {
    const lbOpen = lightbox && lightbox.classList.contains('open');
    const modalOpen = storyModal && storyModal.classList.contains('open');
    if (e.key === 'Escape') {
      if (lbOpen) {
        closeLightbox();
      } else {
        closeModals();
      }
    } else if ((lbOpen || modalOpen) && activeGallery.length > 1) {
      if (e.key === 'ArrowRight') selectGalleryIdx(activeGalleryIdx + 1);
      if (e.key === 'ArrowLeft') selectGalleryIdx(activeGalleryIdx - 1);
    }
  });

  /* ---------- Copy Email & Contact Form ---------- */
  document.querySelectorAll('[data-copy-email]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const email = 'callistabandono@gmail.com';
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(email).then(
          () => showToast(lang === 'id' ? 'Email disalin' : 'Email copied to clipboard'),
          () => showToast(email)
        );
      } else {
        showToast(email);
      }
    });
  });

  const form = document.getElementById('contactForm');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('senderName').value.trim();
      const email = document.getElementById('senderEmail').value.trim();
      const message = document.getElementById('senderMessage').value.trim();
      const subject = `Hello Callista — from ${name}`;
      const body = `Hi Callista,\n\n${message}\n\nWarm regards,\n${name}${email ? ' (' + email + ')' : ''}`;
      window.location.href = `mailto:callistabandono@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      showToast(lang === 'id' ? 'Membuka email...' : 'Opening your email app...');
    });
  }
})();
