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

  /* ---------- Navbar Scroll & Active Section ---------- */
  const navbar = document.getElementById('navbar');
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-link');

  function handleScroll() {
    const y = window.scrollY;
    if (navbar) navbar.classList.toggle('scrolled', y > 36);

    let current = 'home';
    sections.forEach((sec) => {
      if (y >= sec.offsetTop - 220) current = sec.id;
    });
    navLinks.forEach((link) => {
      link.classList.toggle('active', link.getAttribute('href') === '#' + current);
    });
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

  /* ---------- Soft Water-Light Reflection on Glass Surfaces ---------- */
  document.querySelectorAll('.glass-surface').forEach((el) => {
    el.addEventListener('mousemove', (e) => {
      const r = el.getBoundingClientRect();
      el.style.setProperty('--gx', (e.clientX - r.left) + 'px');
      el.style.setProperty('--gy', (e.clientY - r.top) + 'px');
    });
  });

  /* ---------- Organic Water Caustic & Gentle Ripple Canvas ---------- */
  const canvas = document.getElementById('waterCanvas');
  if (canvas && !reducedMotion) {
    const ctx = canvas.getContext('2d');
    let w = (canvas.width = window.innerWidth);
    let h = (canvas.height = window.innerHeight);

    const ripples = [];
    const caustics = [
      { x: w * 0.2, y: h * 0.25, vx: 0.18, vy: 0.12, r: 280 },
      { x: w * 0.78, y: h * 0.3, vx: -0.15, vy: 0.16, r: 310 },
      { x: w * 0.55, y: h * 0.78, vx: -0.14, vy: -0.13, r: 290 }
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
        ripples.push({ x: e.clientX, y: e.clientY, r: 4, maxR: 110, alpha: 0.22, speed: 1.5 });
      }
    }, { passive: true });

    window.addEventListener('click', (e) => {
      ripples.push({ x: e.clientX, y: e.clientY, r: 6, maxR: 220, alpha: 0.42, speed: 2.8 });
    });

    let t = 0;
    function drawWater() {
      t += 0.005;
      ctx.clearRect(0, 0, w, h);
      const isDark = html.getAttribute('data-theme') === 'dark';

      // Soft drifting water-light caustics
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
          g.addColorStop(0, 'rgba(255, 255, 255, 0.55)');
          g.addColorStop(0.5, 'rgba(164, 212, 234, 0.16)');
          g.addColorStop(1, 'rgba(255, 255, 255, 0)');
        }
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Gentle concentric water ripples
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
  filterTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      filterTabs.forEach((t) => t.classList.remove('active'));
      tab.classList.add('active');
      const f = tab.getAttribute('data-filter');
      workCards.forEach((card) => {
        const match = f === 'all' || card.getAttribute('data-category') === f;
        card.classList.toggle('hidden-item', !match);
      });
    });
  });

  /* ---------- Project Story Modal ---------- */
  const stories = {
    freshia: {
      kicker: 'Mobile App · AI · 2026',
      title: 'FRESHIA',
      role: 'Full-Stack Architecture, AI Pipeline, Backend Proxy & Deployment',
      summary:
        'FRESHIA started from a simple everyday frustration: buying fresh fruit, forgetting about it in the fridge, and throwing it away. Built as our Cross Mobile Platform project at UMN, the app lets you check fruit freshness, keep track of remaining shelf life, and get recipe ideas before anything goes to waste.',
      points: [
        'Designed the TypeScript & React Native (Expo) architecture along with Firestore security rules.',
        'Built the Python freshness-analysis pipeline and connected it safely through a backend proxy.',
        'Handled EAS build pipelines, environment setup, and deployment so the team could ship smoothly.'
      ],
      tags: ['TypeScript', 'React Native', 'Python AI', 'Firebase Firestore'],
      url: 'https://github.com/callistajb/freshia',
      linkLabel: 'View on GitHub →'
    },
    otomatch: {
      kicker: 'Android · Machine Learning',
      title: 'OtoMatch',
      role: 'Android Developer & ML Integration',
      summary:
        'Choosing the right vehicle can be overwhelming when you are comparing dozens of specs. OtoMatch pairs a native Kotlin Android experience with a Python machine learning backend (OtoMatch_ML) to help people narrow down cars that actually fit their needs.',
      points: [
        'Built the native Android client in Kotlin using Gradle Kotlin DSL.',
        'Connected the mobile app with a custom Python ML service for tailored recommendations.',
        'Packaged clean APK releases and structured the codebase for easy iteration.'
      ],
      tags: ['Kotlin', 'Android', 'Python ML', 'Gradle KTS'],
      url: 'https://github.com/callistajb/C_OtoMatch',
      linkLabel: 'View on GitHub →'
    },
    dnp: {
      kicker: 'Full-Stack Web · E-Commerce',
      title: 'PT Dua Naga Perkasa',
      role: 'Full-Stack Web Developer',
      summary:
        'An online store web application created for PT Dua Naga Perkasa so customers can browse products cleanly and place orders online, backed by a structured relational database.',
      points: [
        'Developed server-rendered pages and storefront logic with PHP and Laravel Blade.',
        'Modeled the MySQL database schema (dnp.sql) for products, orders, and user flows.',
        'Crafted a clean, responsive layout with CSS and JavaScript.'
      ],
      tags: ['PHP', 'Laravel Blade', 'MySQL', 'CSS3', 'JavaScript'],
      url: 'https://github.com/callistajb/PT-Dua-Naga-Perkasa',
      linkLabel: 'View on GitHub →'
    },
    wms: {
      kicker: 'Enterprise · Operations',
      title: 'Warehouse Management System',
      role: 'Application Developer at PT Lampbond Indonesia',
      summary:
        'During my internship — which later grew into my Application Developer role at PT Lampbond Indonesia — I built a Warehouse Management System using Google AppSheet to replace manual stock tracking with a dependable daily workflow.',
      points: [
        'Worked directly with warehouse staff to understand how goods move in and out every day.',
        'Built structured stock logging, quick item lookup, and operational reporting in Google AppSheet.',
        'Documented the full system design and implementation in my UMN technical report.'
      ],
      tags: ['Google AppSheet', 'Inventory Workflows', 'Data Modeling'],
      url: 'https://www.linkedin.com/in/callista-jasmine-bandono/',
      linkLabel: 'View on LinkedIn →'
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

  function openStory(id) {
    const s = stories[id];
    if (!s || !storyModal) return;
    smKicker.textContent = s.kicker;
    smTitle.textContent = s.title;
    smSummary.textContent = s.summary;
    smRole.textContent = s.role;
    smPoints.innerHTML = s.points.map((p) => `<li>${p}</li>`).join('');
    smTags.innerHTML = s.tags.map((t) => `<span class="tag">${t}</span>`).join('');
    smLink.href = s.url;
    smLink.textContent = s.linkLabel;
    storyModal.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  workCards.forEach((card) => {
    card.addEventListener('click', (e) => {
      if (e.target.closest('a')) return;
      openStory(card.getAttribute('data-story'));
    });
  });

  /* ---------- Resume Modal ---------- */
  const resumeModal = document.getElementById('resumeModal');
  document.querySelectorAll('[data-open-resume]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      if (resumeModal) {
        resumeModal.classList.add('open');
        document.body.style.overflow = 'hidden';
      }
    });
  });

  const printBtn = document.getElementById('printResumeBtn');
  if (printBtn) printBtn.addEventListener('click', () => window.print());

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
    if (e.key === 'Escape') closeModals();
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
