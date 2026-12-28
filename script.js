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

  /* ---------- Navbar Scroll, Reading Progress & Active Section ---------- */
  const navbar = document.getElementById('navbar');
  const scrollProgress = document.getElementById('scrollProgress');
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-link');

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

  /* ---------- Bilingual Project Story Modal ---------- */
  const stories = {
    freshia: {
      en: {
        kicker: 'Cross-Platform Mobile · AI · Live App (2026)',
        title: 'FRESHIA',
        role: 'Full-Stack Architecture, AI Proxy Routes, Offline-First State & EAS Hosting',
        summary:
          'FRESHIA started from an everyday frustration: buying fresh fruit, forgetting about it in the fridge, and letting it spoil. Built with React Native & Expo SDK 58, it scans fruit freshness via Gemini Vision and Roboflow, tracks shelf life offline-first, and recommends recipes.',
        points: [
          'Built 4 authenticated server API routes connecting Gemini Vision, Roboflow, and Cloudinary with zero client-side secret leaks.',
          'Engineered Hybrid Offline-First storage with AsyncStorage and Firebase (Auth & Firestore) so users can inspect inventory without internet.',
          'Verified reliability with 18/18 automated tests passing (80.17% coverage), 0 TypeScript errors, and live deployment on Expo Hosting.'
        ],
        urlLabel: 'Open Live App →',
        url2Label: 'View on GitHub →'
      },
      id: {
        kicker: 'Mobile Cross-Platform · AI · Live App (2026)',
        title: 'FRESHIA',
        role: 'Arsitektur Full-Stack, Rute Proxy AI, Offline-First & EAS Hosting',
        summary:
          'FRESHIA lahir dari masalah sehari-hari: membeli buah segar lalu lupa hingga terbuang. Dibangun dengan React Native & Expo SDK 58, aplikasi ini mengecek kesegaran buah memakai Gemini Vision dan Roboflow, memantau masa simpan secara offline-first, dan menyarankan resep.',
        points: [
          'Membangun 4 rute API server terautentikasi yang menghubungkan Gemini Vision, Roboflow, dan Cloudinary tanpa kebocoran kunci rahasia di sisi klien.',
          'Merancang penyimpanan Hybrid Offline-First dengan AsyncStorage dan Firebase (Auth & Firestore) agar data tetap dapat diakses tanpa internet.',
          'Lulus 18/18 tes otomatis (cakupan 80,17%), 0 error TypeScript, dan sudah tayang langsung di Expo Hosting.'
        ],
        urlLabel: 'Buka Aplikasi Live →',
        url2Label: 'Lihat di GitHub →'
      },
      tags: ['React Native', 'Expo SDK 58', 'TypeScript', 'Firebase', 'Gemini Vision', 'Roboflow', 'Cloudinary'],
      url: 'https://freshia.expo.app',
      url2: 'https://github.com/callistajb/freshia'
    },
    lampbond: {
      en: {
        kicker: 'Enterprise Operations · UI/UX & Automation (2026 – Present)',
        title: 'PT Lampbond Ops Suite (WMS, SFA & MSM)',
        role: 'Sole In-House Application Developer (Internship → Full Role)',
        summary:
          'A suite of three interconnected operational applications — Warehouse Management (WMS), Sales Force Automation (SFA), and Stock Monitoring Module (MSM) — supporting 350+ lighting & wiring SKUs across 8 Indonesian regions.',
        points: [
          'Achieved 71% higher perceived ease-of-use and 100% form-clarity approval in SFA field-user surveys by redesigning repetitive forms into a Smart Looping retention model (62.9% user-workflow preference).',
          'Digitalized Inbound, Inventory, and Outbound warehouse flows with tabbed views, color-coded visual statuses, dynamic location dropdowns, and QR/barcode scan validation.',
          'Engineered automated cross-period running-balance bots, outlet-level stock cards, role-based security filters, period-based edit locks, and instant PDF delivery notes.'
        ],
        urlLabel: 'View on LinkedIn →'
      },
      id: {
        kicker: 'Operasional Enterprise · UI/UX & Otomatisasi (2026 – Sekarang)',
        title: 'PT Lampbond Ops Suite (WMS, SFA & MSM)',
        role: 'Sole In-House Application Developer (Magang → Posisi Penuh)',
        summary:
          'Rangkaian tiga aplikasi operasional terintegrasi — Warehouse Management (WMS), Sales Force Automation (SFA), dan Stock Monitoring Module (MSM) — yang menopang 350+ SKU perangkat pencahayaan di 8 wilayah Indonesia.',
        points: [
          'Meraih 71% peningkatan kemudahan pakai dan 100% persetujuan kejelasan form dalam survei lapangan SFA lewat desain ulang model Smart Looping (pilihan 62,9% pengguna).',
          'Mendigitalisasi alur Inbound, Inventory, dan Outbound gudang dengan tampilan tab, indikator status berwarna, dropdown lokasi dinamis, dan validasi scan QR/barcode.',
          'Membangun bot saldo berjalan lintas periode, kartu stok per outlet, filter keamanan berbasis peran, kunci edit periode, serta surat jalan PDF otomatis.'
        ],
        urlLabel: 'Lihat di LinkedIn →'
      },
      tags: ['Google AppSheet', 'Google Apps Script', 'Google Sheets', 'Usability Surveys', 'QR/Barcode', 'PDF Automation'],
      url: 'https://www.linkedin.com/in/callista-jasmine-bandono/'
    },
    dnp: {
      en: {
        kicker: 'Full-Stack Web · B2B E-Commerce (2024 – 2025)',
        title: 'PT Dua Naga Perkasa',
        role: 'Project Leader & Full-Stack Developer (Team of 7)',
        summary:
          'Led a 7-student team to design, develop, and deploy a full-stack B2B e-commerce platform for an industrial bolt and nut distributor, improving catalog accessibility and streamlining customer inquiries.',
        points: [
          'Designed the end-to-end UI/UX flow and 5+ responsive web pages in Figma.',
          'Built back-end and front-end features with Laravel, PHP, MySQL, and HTML/CSS including a functional WhatsApp API integration for direct order placement.',
          'Provided 2+ months of solo post-project maintenance, resulting in smooth client adoption.'
        ],
        urlLabel: 'View on GitHub →'
      },
      id: {
        kicker: 'Web Full-Stack · E-Commerce B2B (2024 – 2025)',
        title: 'PT Dua Naga Perkasa',
        role: 'Project Leader & Full-Stack Developer (Tim 7 Mahasiswa)',
        summary:
          'Memimpin tim beranggotakan 7 mahasiswa untuk merancang, mengembangkan, dan men-deploy platform e-commerce B2B bagi distributor baut dan mur industri agar katalog mudah diakses dan pemesanan lebih cepat.',
        points: [
          'Merancang alur UI/UX menyeluruh serta 5+ halaman web responsif di Figma.',
          'Membangun fitur back-end dan front-end dengan Laravel, PHP, MySQL, dan HTML/CSS termasuk integrasi WhatsApp API untuk pemesanan langsung.',
          'Menangani pemeliharaan pascaproyek secara mandiri selama 2+ bulan hingga diadopsi penuh oleh klien.'
        ],
        urlLabel: 'Lihat di GitHub →'
      },
      tags: ['Figma', 'Laravel', 'PHP', 'MySQL', 'HTML5 & CSS3', 'WhatsApp API'],
      url: 'https://github.com/callistajb/PT-Dua-Naga-Perkasa'
    },
    otomatch: {
      en: {
        kicker: 'Mobile · UI/UX & Machine Learning (2025)',
        title: 'OtoMatch',
        role: 'UI/UX Designer, Android Developer & ML Integration',
        summary:
          'A C2C car marketplace Android app that turns comparing dozens of vehicle specs into a calm, guided experience — starting from a high-fidelity Figma prototype and powered by a Python ML recommendation service.',
        points: [
          'Crafted a high-fidelity Figma prototype focused on clear vehicle comparisons and frictionless browsing.',
          'Built the native Android client in Kotlin (Android Studio / Gradle KTS).',
          'Connected the client with a Python machine learning service (OtoMatch_ML) for tailored car matching.'
        ],
        urlLabel: 'View on GitHub →'
      },
      id: {
        kicker: 'Mobile · UI/UX & Machine Learning (2025)',
        title: 'OtoMatch',
        role: 'UI/UX Designer, Android Developer & Integrasi ML',
        summary:
          'Aplikasi marketplace mobil C2C di Android yang membuat perbandingan spesifikasi kendaraan terasa sederhana — dimulai dari prototipe Figma high-fidelity hingga integrasi layanan rekomendasi Python ML.',
        points: [
          'Merancang prototipe Figma high-fidelity yang menonjolkan perbandingan mobil yang jelas dan navigasi ringan.',
          'Membangun aplikasi Android native menggunakan Kotlin (Android Studio / Gradle KTS).',
          'Menghubungkan klien Android dengan layanan Machine Learning Python (OtoMatch_ML) untuk rekomendasi personal.'
        ],
        urlLabel: 'Lihat di GitHub →'
      },
      tags: ['Figma', 'Kotlin', 'Android Studio', 'Python ML', 'Gradle KTS'],
      url: 'https://github.com/callistajb/C_OtoMatch'
    },
    beachquest: {
      en: {
        kicker: 'Virtual Reality · Interactive 3D (2026)',
        title: 'Beach Quest VR',
        role: 'VR Developer & Cross-Target Builder',
        summary:
          'An interactive 3D coastal conservation VR game built in Unity (C#) that encourages environmental awareness through tactile hand-tracked beach clean-up mechanics.',
        points: [
          'Implemented natural VR grabbing, sorting, and interaction physics using Unity XR Interaction Toolkit & XR Hands.',
          'Configured cross-target production builds for both Windows PC 64-bit (.exe) and Meta Quest / Android VR (.apk, ARM64/IL2CPP).',
          'Focused on comfort-first spatial UI and clear visual feedback inside VR.'
        ],
        urlLabel: 'Visit GitHub Profile →'
      },
      id: {
        kicker: 'Virtual Reality · 3D Interaktif (2026)',
        title: 'Beach Quest VR',
        role: 'VR Developer & Cross-Target Builder',
        summary:
          'Game VR konservasi pantai 3D interaktif yang dibangun dengan Unity (C#) untuk mendorong kepedulian lingkungan melalui mekanik bersih-bersih pantai berbasis interaksi tangan.',
        points: [
          'Mengimplementasikan mekanik mengambil dan memilah objek VR menggunakan Unity XR Interaction Toolkit & XR Hands.',
          'Menyiapkan build lintas platform untuk Windows PC 64-bit (.exe) dan Meta Quest / Android VR (.apk, ARM64/IL2CPP).',
          'Merancang antarmuka spasial VR yang nyaman di mata dengan umpan balik visual yang jelas.'
        ],
        urlLabel: 'Kunjungi Profil GitHub →'
      },
      tags: ['Unity (C#)', 'XR Interaction Toolkit', 'XR Hands', 'Meta Quest VR', 'ARM64 / IL2CPP'],
      url: 'https://github.com/callistajb'
    },
    security: {
      en: {
        kicker: 'AI in Cybersecurity · Cloud Security Analysis (2026)',
        title: 'Phishing URL Detection & Cloud Security',
        role: 'ML & Security Analyst (Team of 5)',
        summary:
          'A data-driven cybersecurity study analyzing 234K+ phishing URLs with Python, Scikit-learn, and Optuna — grounded in the real-world 0ktapus/Twilio social-engineering incident.',
        points: [
          'Trained and tuned phishing-detection models on 234K+ URLs using Scikit-learn and Optuna hyperparameter optimization.',
          'Authored a 5×5 security risk register and Defense-in-Depth architecture aligned with OWASP and NIST AI RMF.',
          'Translated technical threat findings into clear, actionable mitigation controls.'
        ],
        urlLabel: 'View on LinkedIn →'
      },
      id: {
        kicker: 'AI dalam Keamanan Siber · Analisis Cloud Security (2026)',
        title: 'Deteksi URL Phishing & Keamanan Cloud',
        role: 'Analis ML & Keamanan Siber (Tim 5 Orang)',
        summary:
          'Studi keamanan siber berbasis data yang menganalisis 234.000+ URL phishing dengan Python, Scikit-learn, dan Optuna — merujuk pada studi kasus insiden 0ktapus/Twilio.',
        points: [
          'Melatih dan mengoptimalkan model deteksi phishing pada 234.000+ URL menggunakan Scikit-learn dan Optuna.',
          'Menyusun risk register 5×5 dan arsitektur Defense-in-Depth yang selaras dengan standar OWASP dan NIST AI RMF.',
          'Merangkum temuan ancaman teknis menjadi langkah mitigasi yang jelas dan dapat diterapkan.'
        ],
        urlLabel: 'Lihat di LinkedIn →'
      },
      tags: ['Python', 'Scikit-learn', 'Optuna', 'OWASP', 'NIST AI RMF', 'Risk Register'],
      url: 'https://www.linkedin.com/in/callista-jasmine-bandono/'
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

  function openStory(id) {
    const entry = stories[id];
    if (!entry || !storyModal) return;
    const s = entry[lang] || entry.en;

    smKicker.textContent = s.kicker;
    smTitle.textContent = s.title;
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
