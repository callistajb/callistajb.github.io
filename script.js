/* ==========================================================================
   Callista Jasmine Bandono — Liquid Glass Interactive Portfolio Script
   ========================================================================== */

(function () {
  'use strict';

  const html = document.documentElement;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let currentLang = localStorage.getItem('portfolio_lang') || 'en';

  /* ---------- Toast Helper ---------- */
  const toastEl = document.getElementById('toast');
  let toastTimer = null;
  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2600);
  }

  /* ---------- Theme Toggle ---------- */
  const themeToggle = document.getElementById('themeToggle');
  function applyTheme(theme) {
    html.setAttribute('data-theme', theme);
    localStorage.setItem('portfolio_theme', theme);
    if (themeToggle) {
      themeToggle.setAttribute('aria-label', theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
    }
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) metaTheme.setAttribute('content', theme === 'dark' ? '#060913' : '#eaf2fb');
  }

  const savedTheme = localStorage.getItem('portfolio_theme');
  const prefersLight = window.matchMedia('(prefers-color-scheme: light)').matches;
  applyTheme(savedTheme || (prefersLight ? 'light' : 'dark'));

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const next = html.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      showToast(next === 'dark' ? 'Deep Ocean Glass mode' : 'Crystal Ice Glass mode');
    });
  }

  /* ---------- Bilingual EN / ID Toggle ---------- */
  const langToggle = document.getElementById('langToggle');
  function applyLang(lang) {
    currentLang = lang;
    localStorage.setItem('portfolio_lang', lang);
    html.setAttribute('lang', lang);
    if (langToggle) langToggle.textContent = lang === 'en' ? 'ID' : 'EN';

    document.querySelectorAll('[data-en][data-id]').forEach((el) => {
      el.textContent = el.getAttribute('data-' + lang);
    });
    document.querySelectorAll('[data-placeholder-en][data-placeholder-id]').forEach((el) => {
      el.setAttribute('placeholder', el.getAttribute('data-placeholder-' + lang));
    });
  }
  applyLang(currentLang);

  if (langToggle) {
    langToggle.addEventListener('click', () => {
      applyLang(currentLang === 'en' ? 'id' : 'en');
      showToast(currentLang === 'id' ? 'Bahasa diubah ke Indonesia' : 'Language switched to English');
    });
  }

  /* ---------- Live Tangerang (WIB) Clock ---------- */
  const clockEl = document.getElementById('liveClock');
  function updateClock() {
    if (!clockEl) return;
    try {
      const now = new Date();
      const timeStr = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Asia/Jakarta',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
      }).format(now);
      clockEl.textContent = `Tangerang, ID · ${timeStr} WIB`;
    } catch {
      clockEl.textContent = 'Tangerang, ID · WIB';
    }
  }
  updateClock();
  setInterval(updateClock, 1000);

  /* ---------- Scroll Progress, Navbar & Active Section ---------- */
  const navbar = document.getElementById('navbar');
  const scrollProgress = document.getElementById('scrollProgress');
  const sections = document.querySelectorAll('section[id]');
  const navLinkEls = document.querySelectorAll('.nav-link');

  function onScroll() {
    const scrollY = window.scrollY;
    if (navbar) navbar.classList.toggle('scrolled', scrollY > 40);

    if (scrollProgress) {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(100, (scrollY / docHeight) * 100) : 0;
      scrollProgress.style.width = pct.toFixed(2) + '%';
    }

    let current = 'home';
    sections.forEach((sec) => {
      if (scrollY >= sec.offsetTop - 220) current = sec.id;
    });
    navLinkEls.forEach((link) => {
      link.classList.toggle('active', link.getAttribute('href') === '#' + current);
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Mobile Menu Toggle ---------- */
  const menuToggle = document.getElementById('menuToggle');
  const navLinks = document.getElementById('navLinks');
  if (menuToggle && navLinks) {
    menuToggle.addEventListener('click', () => {
      const open = navLinks.classList.toggle('active');
      menuToggle.classList.toggle('active', open);
      menuToggle.setAttribute('aria-expanded', String(open));
    });
    navLinkEls.forEach((link) => {
      link.addEventListener('click', () => {
        navLinks.classList.remove('active');
        menuToggle.classList.remove('active');
        menuToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* ---------- Scroll Reveal Observer ---------- */
  const revealEls = document.querySelectorAll('.reveal');
  if (!reducedMotion && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.02, rootMargin: '0px 0px -10px 0px' }
    );
    revealEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('visible'));
  }

  /* ---------- Liquid Canvas Background (Fluid Orbs + Interactive Water Ripples) ---------- */
  const canvas = document.getElementById('liquidCanvas');
  if (canvas && !reducedMotion) {
    const ctx = canvas.getContext('2d');
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const pointer = { x: width * 0.5, y: height * 0.4, active: false };
    const ripples = [];

    const orbs = [
      { x: width * 0.18, y: height * 0.22, vx: 0.35, vy: 0.25, r: 220, hueDark: '56, 232, 255', hueLight: '14, 165, 233' },
      { x: width * 0.82, y: height * 0.28, vx: -0.3, vy: 0.32, r: 250, hueDark: '167, 139, 250', hueLight: '139, 92, 246' },
      { x: width * 0.68, y: height * 0.78, vx: -0.28, vy: -0.24, r: 230, hueDark: '244, 114, 182', hueLight: '236, 72, 153' },
      { x: width * 0.25, y: height * 0.76, vx: 0.26, vy: -0.3, r: 210, hueDark: '45, 212, 191', hueLight: '20, 184, 166' }
    ];

    function spawnRipple(x, y, maxR = 220) {
      ripples.push({ x, y, r: 6, maxR, alpha: 0.55 });
    }

    window.addEventListener('resize', () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    });

    window.addEventListener('mousemove', (e) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;
    }, { passive: true });

    window.addEventListener('click', (e) => {
      spawnRipple(e.clientX, e.clientY, 240);
    });

    let t = 0;
    function renderLiquid() {
      t += 0.008;
      ctx.clearRect(0, 0, width, height);
      const isLight = html.getAttribute('data-theme') === 'light';

      // Flowing liquid orbs with gentle pointer attraction
      for (const orb of orbs) {
        orb.x += orb.vx + Math.sin(t + orb.r) * 0.22;
        orb.y += orb.vy + Math.cos(t * 0.9 + orb.r) * 0.22;

        if (pointer.active) {
          const dx = pointer.x - orb.x;
          const dy = pointer.y - orb.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 420 && dist > 1) {
            orb.x += (dx / dist) * 0.45;
            orb.y += (dy / dist) * 0.45;
          }
        }

        if (orb.x < -orb.r) orb.x = width + orb.r;
        if (orb.x > width + orb.r) orb.x = -orb.r;
        if (orb.y < -orb.r) orb.y = height + orb.r;
        if (orb.y > height + orb.r) orb.y = -orb.r;

        const rgb = isLight ? orb.hueLight : orb.hueDark;
        const grad = ctx.createRadialGradient(orb.x, orb.y, 0, orb.x, orb.y, orb.r);
        grad.addColorStop(0, `rgba(${rgb}, ${isLight ? 0.24 : 0.22})`);
        grad.addColorStop(0.55, `rgba(${rgb}, ${isLight ? 0.1 : 0.07})`);
        grad.addColorStop(1, `rgba(${rgb}, 0)`);

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(orb.x, orb.y, orb.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Subtle caustic water ribbon waves
      ctx.save();
      ctx.lineWidth = 1.2;
      for (let w = 0; w < 2; w++) {
        ctx.beginPath();
        const baseY = height * (0.35 + w * 0.34);
        for (let x = 0; x <= width; x += 28) {
          const y = baseY + Math.sin(x * 0.0045 + t * (1.4 + w * 0.4)) * 28 + Math.cos(x * 0.009 - t) * 12;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = isLight
          ? `rgba(14, 165, 233, ${0.09 - w * 0.025})`
          : `rgba(56, 232, 255, ${0.08 - w * 0.025})`;
        ctx.stroke();
      }
      ctx.restore();

      // Expanding click water ripples
      for (let i = ripples.length - 1; i >= 0; i--) {
        const rp = ripples[i];
        rp.r += 4.2;
        rp.alpha *= 0.955;
        if (rp.alpha < 0.015 || rp.r > rp.maxR) {
          ripples.splice(i, 1);
          continue;
        }
        ctx.beginPath();
        ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
        ctx.strokeStyle = isLight
          ? `rgba(2, 132, 199, ${rp.alpha * 0.55})`
          : `rgba(56, 232, 255, ${rp.alpha * 0.65})`;
        ctx.lineWidth = 1.6;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(rp.x, rp.y, Math.max(0, rp.r - 12), 0, Math.PI * 2);
        ctx.strokeStyle = isLight
          ? `rgba(255, 255, 255, ${rp.alpha * 0.6})`
          : `rgba(255, 255, 255, ${rp.alpha * 0.28})`;
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      requestAnimationFrame(renderLiquid);
    }
    renderLiquid();
  }

  /* ---------- Interactive Liquid Glass Spotlight, 3D Tilt & Cursor ---------- */
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  document.querySelectorAll('.liquid-glass').forEach((card) => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      card.style.setProperty('--mx', x + 'px');
      card.style.setProperty('--my', y + 'px');

      if (!reducedMotion && finePointer && card.hasAttribute('data-tilt')) {
        const rx = ((y / rect.height) - 0.5) * -7;
        const ry = ((x / rect.width) - 0.5) * 7;
        card.style.transform = `perspective(900px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateY(-4px)`;
      }
    });

    card.addEventListener('mouseleave', () => {
      if (card.hasAttribute('data-tilt')) {
        card.style.transform = '';
      }
    });
  });

  if (finePointer && !reducedMotion) {
    const dot = document.createElement('div');
    dot.className = 'cursor-dot';
    const lens = document.createElement('div');
    lens.className = 'cursor-lens';
    document.body.append(dot, lens);
    document.body.classList.add('custom-cursor-ready');

    let mx = window.innerWidth / 2;
    let my = window.innerHeight / 2;
    let lx = mx;
    let ly = my;

    document.addEventListener('mousemove', (e) => {
      mx = e.clientX;
      my = e.clientY;
      dot.style.transform = `translate3d(${mx}px, ${my}px, 0) translate(-50%, -50%)`;
      dot.classList.add('active');
      lens.classList.add('active');
    });

    document.addEventListener('mouseleave', () => {
      dot.classList.remove('active');
      lens.classList.remove('active');
    });

    function animateCursor() {
      lx += (mx - lx) * 0.16;
      ly += (my - ly) * 0.16;
      lens.style.transform = `translate3d(${lx}px, ${ly}px, 0) translate(-50%, -50%)`;
      requestAnimationFrame(animateCursor);
    }
    animateCursor();

    document.querySelectorAll('a, button, .project-card, .skill-card, .term-chip, .channel-row').forEach((el) => {
      el.addEventListener('mouseenter', () => lens.classList.add('hovering'));
      el.addEventListener('mouseleave', () => lens.classList.remove('hovering'));
    });

    // Magnetic buttons
    document.querySelectorAll('.btn').forEach((btn) => {
      btn.addEventListener('mousemove', (e) => {
        const rect = btn.getBoundingClientRect();
        const dx = (e.clientX - rect.left - rect.width / 2) * 0.2;
        const dy = (e.clientY - rect.top - rect.height / 2) * 0.2;
        btn.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`;
      });
      btn.addEventListener('mouseleave', () => {
        btn.style.transform = '';
      });
    });
  }

  /* ---------- Interactive Hero Terminal ---------- */
  const termOutput = document.getElementById('terminalOutput');
  const termInput = document.getElementById('terminalInput');

  const termCommands = {
    whoami: () => [
      `<span class="term-kw">const</span> <span class="term-accent">callista</span> = {`,
      `  <span class="term-key">fullName</span>: <span class="term-str">'Callista Jasmine Bandono'</span>,`,
      `  <span class="term-key">alias</span>: <span class="term-str">'Kelly'</span>,`,
      `  <span class="term-key">role</span>: <span class="term-str">'Application Developer · Full-Stack & Mobile'</span>,`,
      `  <span class="term-key">education</span>: <span class="term-str">'Informatics — Universitas Multimedia Nusantara'</span>,`,
      `  <span class="term-key">location</span>: <span class="term-str">'Tangerang, Indonesia (WIB)'</span>,`,
      `  <span class="term-key">status</span>: <span class="term-str">'Open to impactful opportunities ✓'</span>`,
      `};`
    ],
    skills: () => [
      `<span class="term-accent">Frontend & Mobile:</span> TypeScript, React, React Native, Kotlin, HTML5, CSS3`,
      `<span class="term-accent">Backend & AI:</span> Python, Node.js, PHP (Laravel), REST APIs, ML Pipelines`,
      `<span class="term-accent">Data & Enterprise:</span> Firebase/Firestore, MySQL, PostgreSQL, Google AppSheet, Docker, Git`
    ],
    projects: () => [
      `1. <span class="term-str">FRESHIA</span> — Cross-platform mobile app + Python AI pipeline (Food-waste reduction)`,
      `2. <span class="term-str">OtoMatch</span> — Native Kotlin Android app + Python ML recommendation backend`,
      `3. <span class="term-str">PT Dua Naga Perkasa</span> — Full-stack Laravel & MySQL online store`,
      `4. <span class="term-str">Enterprise WMS</span> — Google AppSheet Warehouse Management System (PT Lampbond Indonesia)`,
      `<span class="term-muted">Tip: scroll to #projects or click any card for full case studies.</span>`
    ],
    experience: () => [
      `<span class="term-key">Application Developer</span> — Built enterprise applications & transitioned from internship`,
      `  • Designed & built <span class="term-str">Warehouse Management System (WMS)</span> with Google AppSheet at PT Lampbond Indonesia`,
      `<span class="term-key">Universitas Multimedia Nusantara (UMN)</span> — Informatics (Informatika)`,
      `  • Full-stack architecture, mobile development, AI pipelines & QA`
    ],
    contact: () => [
      `<span class="term-key">Email</span>:    <span class="term-str">callistabandono@gmail.com</span>`,
      `<span class="term-key">GitHub</span>:   <span class="term-str">github.com/callistajb</span>`,
      `<span class="term-key">LinkedIn</span>: <span class="term-str">linkedin.com/in/callista-jasmine-bandono</span>`,
      `<span class="term-key">IG</span>:       <span class="term-str">@callistajb</span>`
    ],
    neofetch: () => [
      `<pre style="margin:0;font-family:inherit;line-height:1.55;white-space:pre;overflow-x:auto;"><span class="term-accent">╭──────────╮</span>  <span class="term-key">callista@portfolio</span>\n<span class="term-accent">│  ◉    ◉  │</span>  OS: LiquidGlass WebOS 2026\n<span class="term-accent">│    ──    │</span>  Role: Application &amp; Full-Stack Dev\n<span class="term-accent">╰──────────╯</span>  Stack: TS · Kotlin · Python · PHP\n              Campus: UMN Informatics</pre>`
    ],
    help: () => [
      `<span class="term-muted">Available commands:</span> <span class="term-accent">whoami</span>, <span class="term-accent">skills</span>, <span class="term-accent">projects</span>, <span class="term-accent">experience</span>, <span class="term-accent">contact</span>, <span class="term-accent">neofetch</span>, <span class="term-accent">clear</span>`
    ]
  };

  function runTerminalCmd(raw) {
    if (!termOutput) return;
    const cmd = raw.trim().toLowerCase();
    if (!cmd) return;

    if (cmd === 'clear') {
      termOutput.innerHTML = `<div class="term-line"><span class="term-muted">// Terminal cleared. Type 'help' or click a command chip below.</span></div>`;
      return;
    }

    const cmdRow = document.createElement('div');
    cmdRow.className = 'term-line';
    cmdRow.innerHTML = `<span class="term-prompt">➜</span> <span class="term-cmd">${cmd.replace(/</g, '&lt;')}</span>`;
    termOutput.appendChild(cmdRow);

    const handler = termCommands[cmd];
    const lines = handler
      ? handler()
      : [`<span class="term-muted">zsh: command not found: ${cmd.replace(/</g, '&lt;')}. Try 'help'.</span>`];

    lines.forEach((line) => {
      const div = document.createElement('div');
      div.className = 'term-line';
      div.innerHTML = line;
      termOutput.appendChild(div);
    });

    termOutput.scrollTop = termOutput.scrollHeight;
  }

  if (termInput) {
    termInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        runTerminalCmd(termInput.value);
        termInput.value = '';
      }
    });
  }

  document.querySelectorAll('.term-chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      runTerminalCmd(chip.getAttribute('data-cmd'));
    });
  });

  /* ---------- Filterable Skills & Projects ---------- */
  function setupFilter(barSelector, itemSelector) {
    const bar = document.querySelector(barSelector);
    if (!bar) return;
    const buttons = bar.querySelectorAll('.filter-btn');
    const items = document.querySelectorAll(itemSelector);

    buttons.forEach((btn) => {
      btn.addEventListener('click', () => {
        buttons.forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        const filter = btn.getAttribute('data-filter');
        items.forEach((item) => {
          const cats = (item.getAttribute('data-category') || '').split(' ');
          const match = filter === 'all' || cats.includes(filter);
          item.classList.toggle('hidden-item', !match);
        });
      });
    });
  }
  setupFilter('#skillFilters', '.skill-card');
  setupFilter('#projectFilters', '.project-card');

  /* ---------- Project Detail Case Study Modal ---------- */
  const projectData = {
    freshia: {
      title: 'FRESHIA — Smart Fruit Freshness & Food-Waste Reduction App',
      category: 'Cross-Platform Mobile & AI Pipeline',
      role: 'Full-Stack Architecture, AI Pipeline, Backend Proxy & Deployment',
      summary:
        'A cross-platform mobile application built for UMN Cross Mobile Platform (IF670L) that helps users evaluate fruit freshness using AI vision, monitor remaining shelf life, and discover personalized recipes to reduce household food waste.',
      highlights: [
        'Architected end-to-end TypeScript mobile client with Expo/React Native & Firestore security rules.',
        'Built a Python AI freshness-analysis pipeline connected through a secure backend proxy.',
        'Designed shelf-life tracking workflows and smart recipe recommendations for practical daily use.',
        'Managed deployment configuration (EAS build pipeline, environment isolation, and testing scripts).'
      ],
      tags: ['TypeScript', 'React Native / Expo', 'Python AI', 'Firebase Firestore', 'Backend Proxy'],
      github: 'https://github.com/callistajb/freshia'
    },
    otomatch: {
      title: 'OtoMatch — Smart Automotive Companion & ML Recommender',
      category: 'Native Android (Kotlin) & Machine Learning',
      role: 'Android Developer & ML Integration',
      summary:
        'A native Android application developed in Kotlin and paired with a Python Machine Learning service (OtoMatch_ML) to help users match and discover vehicles tailored to their preferences.',
      highlights: [
        'Implemented clean native Android UI & navigation using Kotlin and Gradle Kotlin DSL.',
        'Integrated a dedicated Python ML module (OtoMatch_ML) for intelligent vehicle recommendations.',
        'Packaged production-ready APK builds and modular architecture for maintainability.'
      ],
      tags: ['Kotlin', 'Android SDK', 'Python ML', 'Gradle KTS', 'REST API'],
      github: 'https://github.com/callistajb/C_OtoMatch'
    },
    dnp: {
      title: 'PT Dua Naga Perkasa — Online Store Platform',
      category: 'Full-Stack E-Commerce Web Application',
      role: 'Full-Stack Web Developer',
      summary:
        'A complete online store web platform engineered for PT Dua Naga Perkasa featuring product catalog browsing, shopping cart management, relational database design, and responsive storefronts.',
      highlights: [
        'Built server-rendered views and business logic with PHP and Laravel Blade templating.',
        'Designed normalized MySQL database schema (dnp.sql) for products, orders, and users.',
        'Delivered a clean, responsive customer experience styled with modular CSS and JavaScript.'
      ],
      tags: ['PHP', 'Laravel Blade', 'MySQL', 'CSS3', 'JavaScript'],
      github: 'https://github.com/callistajb/PT-Dua-Naga-Perkasa'
    },
    wms: {
      title: 'Warehouse Management System (WMS) — PT Lampbond Indonesia',
      category: 'Enterprise System & Operations Automation',
      role: 'Application Developer (Internship → Application Developer)',
      summary:
        'Designed and implemented a production Warehouse Management System based on Google AppSheet for PT Lampbond Indonesia to digitize inventory control, inbound/outbound logging, and operational visibility.',
      highlights: [
        'Replaced manual spreadsheet tracking with a structured, real-time AppSheet warehouse application.',
        'Automated stock movement logging, item lookup, and reporting workflows for warehouse teams.',
        'Documented full system analysis, architecture, and implementation in a formal UMN technical report.'
      ],
      tags: ['Google AppSheet', 'Enterprise Systems', 'Inventory Workflows', 'Data Modeling'],
      github: 'https://www.linkedin.com/in/callista-jasmine-bandono/'
    },
    portfolio: {
      title: 'Liquid Glass Interactive Portfolio',
      category: 'Creative Frontend & Interactive UI',
      role: 'Designer & Frontend Engineer',
      summary:
        'A custom Apple-inspired Liquid Glass web portfolio engineered with zero heavy frameworks — combining HTML5 Canvas fluid physics, interactive water ripples, 3D glass tilt refraction, an interactive shell terminal, and a Ctrl+K command palette.',
      highlights: [
        'Real-time Canvas 2D fluid orbs, caustic wave lines, and click-triggered water-ripple shockwaves.',
        'True layered glassmorphism with specular highlights, dual Dark/Light themes, and EN/ID localization.',
        'Accessible keyboard navigation, reduced-motion support, and fast static deployment on GitHub Pages.'
      ],
      tags: ['HTML5 Canvas', 'Modern CSS', 'Vanilla JS', 'Liquid Glass UI', 'GitHub Pages'],
      github: 'https://github.com/callistajb/callistajb.github.io'
    }
  };

  const projectModal = document.getElementById('projectModal');
  const pmTitle = document.getElementById('pmTitle');
  const pmCategory = document.getElementById('pmCategory');
  const pmRole = document.getElementById('pmRole');
  const pmSummary = document.getElementById('pmSummary');
  const pmHighlights = document.getElementById('pmHighlights');
  const pmTags = document.getElementById('pmTags');
  const pmLink = document.getElementById('pmLink');

  function openProjectModal(key) {
    const data = projectData[key];
    if (!data || !projectModal) return;
    pmTitle.textContent = data.title;
    pmCategory.textContent = data.category;
    pmRole.textContent = data.role;
    pmSummary.textContent = data.summary;
    pmHighlights.innerHTML = data.highlights.map((h) => `<li>${h}</li>`).join('');
    pmTags.innerHTML = data.tags.map((t) => `<span class="tag">${t}</span>`).join('');
    pmLink.href = data.github;
    pmLink.textContent = key === 'wms' ? 'View LinkedIn Profile ↗' : 'View Repository on GitHub ↗';
    projectModal.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  document.querySelectorAll('[data-project-open]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      openProjectModal(btn.getAttribute('data-project-open'));
    });
  });

  /* ---------- Quick CV / Resume Modal ---------- */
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

  const printResumeBtn = document.getElementById('printResumeBtn');
  if (printResumeBtn) {
    printResumeBtn.addEventListener('click', () => window.print());
  }

  /* ---------- Command Palette (Ctrl+K / Cmd+K) ---------- */
  const cmdModal = document.getElementById('cmdModal');
  const cmdInput = document.getElementById('cmdInput');
  const cmdList = document.getElementById('cmdList');
  const cmdOpenBtn = document.getElementById('cmdOpenBtn');

  const commands = [
    { label: 'Go to Home', hint: '#home', action: () => (location.hash = '#home') },
    { label: 'Go to About Me', hint: '#about', action: () => (location.hash = '#about') },
    { label: 'Go to Experience & Education', hint: '#experience', action: () => (location.hash = '#experience') },
    { label: 'Go to Tech Stack', hint: '#skills', action: () => (location.hash = '#skills') },
    { label: 'Go to Projects', hint: '#projects', action: () => (location.hash = '#projects') },
    { label: 'Go to Contact', hint: '#contact', action: () => (location.hash = '#contact') },
    { label: 'Open Quick Profile / CV Summary', hint: 'Modal', action: () => resumeModal && resumeModal.classList.add('open') },
    { label: 'Copy Email (callistabandono@gmail.com)', hint: 'Clipboard', action: () => copyEmail() },
    { label: 'Toggle Dark / Light Liquid Theme', hint: 'Theme', action: () => themeToggle && themeToggle.click() },
    { label: 'Switch Language (EN / ID)', hint: 'i18n', action: () => langToggle && langToggle.click() },
    { label: 'Open GitHub Profile', hint: 'External', action: () => window.open('https://github.com/callistajb', '_blank', 'noopener') },
    { label: 'Open LinkedIn Profile', hint: 'External', action: () => window.open('https://www.linkedin.com/in/callista-jasmine-bandono/', '_blank', 'noopener') }
  ];

  function renderCommands(query = '') {
    if (!cmdList) return;
    const q = query.trim().toLowerCase();
    const filtered = commands.filter((c) => c.label.toLowerCase().includes(q) || c.hint.toLowerCase().includes(q));
    cmdList.innerHTML = '';
    filtered.forEach((c, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'cmd-item' + (idx === 0 ? ' selected' : '');
      btn.innerHTML = `<span>${c.label}</span><small>${c.hint}</small>`;
      btn.addEventListener('click', () => {
        closeAllModals();
        c.action();
      });
      cmdList.appendChild(btn);
    });
  }

  function openCmdPalette() {
    if (!cmdModal) return;
    renderCommands('');
    cmdModal.classList.add('open');
    document.body.style.overflow = 'hidden';
    setTimeout(() => cmdInput && cmdInput.focus(), 50);
  }

  if (cmdOpenBtn) cmdOpenBtn.addEventListener('click', openCmdPalette);
  if (cmdInput) {
    cmdInput.addEventListener('input', (e) => renderCommands(e.target.value));
    cmdInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        const first = cmdList.querySelector('.cmd-item');
        if (first) first.click();
      }
    });
  }

  function closeAllModals() {
    document.querySelectorAll('.modal-overlay.open').forEach((m) => m.classList.remove('open'));
    document.body.style.overflow = '';
  }

  document.querySelectorAll('[data-close-modal]').forEach((btn) => {
    btn.addEventListener('click', closeAllModals);
  });

  document.querySelectorAll('.modal-overlay').forEach((overlay) => {
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) closeAllModals();
    });
  });

  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (cmdModal && cmdModal.classList.contains('open')) closeAllModals();
      else openCmdPalette();
    } else if (e.key === 'Escape') {
      closeAllModals();
    }
  });

  /* ---------- Copy Email & Contact Form ---------- */
  function copyEmail() {
    const email = 'callistabandono@gmail.com';
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(email).then(
        () => showToast(currentLang === 'id' ? 'Email disalin: callistabandono@gmail.com' : 'Email copied: callistabandono@gmail.com'),
        () => showToast(email)
      );
    } else {
      showToast(email);
    }
  }

  document.querySelectorAll('[data-copy-email]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      copyEmail();
    });
  });

  const contactForm = document.getElementById('contactForm');
  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('senderName').value.trim();
      const email = document.getElementById('senderEmail').value.trim();
      const subject = document.getElementById('senderSubject').value.trim() || 'Portfolio Inquiry';
      const message = document.getElementById('senderMessage').value.trim();

      const body = `Hi Callista,\n\n${message}\n\nBest regards,\n${name}${email ? ' (' + email + ')' : ''}`;
      const mailto = `mailto:callistabandono@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      window.location.href = mailto;
      showToast(currentLang === 'id' ? 'Membuka aplikasi email...' : 'Opening your email client...');
    });
  }
})();
