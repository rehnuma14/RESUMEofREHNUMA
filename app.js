/**
 * Portfolio UI & Interactive Controllers
 * Modular vanilla ES6+ — runs cleanly both over HTTP and static file:// opens.
 */
(function () {
  "use strict";

  const DATA = window.PORTFOLIO_DATA;
  if (!DATA) return;

  /* ------------------------------------------------------------------------
     Utility: Safe HTML Escaping
     ------------------------------------------------------------------------ */
  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  /* ------------------------------------------------------------------------
     1. Theme Controller (Dark default + Light mode persisted in localStorage)
     ------------------------------------------------------------------------ */
  function initTheme() {
    const toggleBtn = document.getElementById("theme-toggle");
    const themeColorMeta = document.getElementById("theme-color-meta");
    const root = document.documentElement;

    function applyTheme(theme) {
      root.classList.remove("dark", "light");
      root.classList.add(theme);
      root.setAttribute("data-theme", theme);
      if (themeColorMeta) {
        themeColorMeta.setAttribute("content", theme === "dark" ? "#0A0A0C" : "#FAFAFA");
      }
      if (toggleBtn) {
        toggleBtn.setAttribute(
          "aria-label",
          theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
        );
      }
      try {
        localStorage.setItem("portfolio-theme", theme);
      } catch (e) {}
    }

    const currentTheme = root.classList.contains("light") ? "light" : "dark";
    applyTheme(currentTheme);

    if (toggleBtn) {
      toggleBtn.addEventListener("click", function () {
        const next = root.classList.contains("dark") ? "light" : "dark";
        applyTheme(next);
      });
    }
  }

  /* ------------------------------------------------------------------------
     2. Mobile Navigation Drawer & Active Section Scroll Spy
     ------------------------------------------------------------------------ */
  function initNavigation() {
    const menuBtn = document.getElementById("mobile-menu-btn");
    const drawer = document.getElementById("mobile-drawer");
    const iconOpen = document.getElementById("menu-icon-open");
    const iconClose = document.getElementById("menu-icon-close");
    const mobileLinks = drawer ? drawer.querySelectorAll("a") : [];
    const desktopLinks = document.querySelectorAll(".nav-link[data-section]");

    function setDrawerState(isOpen) {
      if (!drawer || !menuBtn) return;
      drawer.classList.toggle("hidden", !isOpen);
      menuBtn.setAttribute("aria-expanded", String(isOpen));
      menuBtn.setAttribute("aria-label", isOpen ? "Close navigation menu" : "Open navigation menu");
      if (iconOpen) iconOpen.classList.toggle("hidden", isOpen);
      if (iconClose) iconClose.classList.toggle("hidden", !isOpen);
    }

    if (menuBtn && drawer) {
      menuBtn.addEventListener("click", function () {
        const isClosed = drawer.classList.contains("hidden");
        setDrawerState(isClosed);
      });

      mobileLinks.forEach(function (link) {
        link.addEventListener("click", function () {
          setDrawerState(false);
        });
      });

      document.addEventListener("keydown", function (event) {
        if (event.key === "Escape" && !drawer.classList.contains("hidden")) {
          setDrawerState(false);
          menuBtn.focus();
        }
      });
    }

    // Active section highlight via IntersectionObserver
    const sectionIds = ["about", "skills", "projects", "experience", "contact"];
    const sections = sectionIds
      .map(function (id) {
        return document.getElementById(id);
      })
      .filter(Boolean);

    if ("IntersectionObserver" in window && sections.length > 0) {
      const spyObserver = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (!entry.isIntersecting) return;
            const id = entry.target.getAttribute("id");
            desktopLinks.forEach(function (link) {
              const matches = link.getAttribute("data-section") === id;
              link.classList.toggle("is-active", matches);
            });
          });
        },
        { rootMargin: "-25% 0px -60% 0px", threshold: 0.05 }
      );

      sections.forEach(function (sec) {
        spyObserver.observe(sec);
      });
    }
  }

  /* ------------------------------------------------------------------------
     3. Skills Section Renderer
     ------------------------------------------------------------------------ */
  function renderSkills() {
    const grid = document.getElementById("skills-grid");
    if (!grid) return;

    grid.innerHTML = DATA.skillGroups
      .map(function (group) {
        const pills = group.items
          .map(function (item) {
            return '<span class="mono-pill">' + escapeHtml(item) + "</span>";
          })
          .join("");

        return (
          '<article class="bento-card reveal p-6 flex flex-col justify-between ' +
          escapeHtml(group.span || "") +
          '">' +
          '<div>' +
          '<h3 class="font-display text-base font-semibold text-primary">' +
          escapeHtml(group.title) +
          "</h3>" +
          '<p class="mt-1 font-mono text-[11px] text-muted">' +
          escapeHtml(group.subtitle) +
          "</p>" +
          '<div class="mt-4 flex flex-wrap gap-2">' +
          pills +
          "</div>" +
          "</div>" +
          "</article>"
        );
      })
      .join("");
  }

  /* ------------------------------------------------------------------------
     4. Project Telemetry & Statistic Chart Mockup Generator
     ------------------------------------------------------------------------ */
  function buildMockupVisual(type) {
    switch (type) {
      case "nlp-chart":
        return (
          '<div class="flex h-full w-full items-center justify-center p-3.5 font-mono text-[9px] text-zinc-300">' +
          '<div class="mockup-3d-scene mockup-plate w-full max-w-[260px] rounded-xl border border-white/15 bg-black/55 p-3">' +
          '<div class="flex items-center justify-between mb-1.5">' +
          '<span class="text-indigo-400 font-semibold">TF-IDF COSINE CURVE</span>' +
          '<span class="text-emerald-400">TRENDS FALLBACK</span>' +
          "</div>" +
          '<svg viewBox="0 0 220 72" class="w-full h-16 overflow-visible" aria-hidden="true">' +
          "<defs>" +
          '<linearGradient id="grad-nlp-area" x1="0" y1="0" x2="0" y2="1">' +
          '<stop offset="0%" stop-color="#6366F1" stop-opacity="0.48"/>' +
          '<stop offset="100%" stop-color="#6366F1" stop-opacity="0.02"/>' +
          "</linearGradient>" +
          "</defs>" +
          '<line x1="0" y1="20" x2="220" y2="20" stroke="rgba(255,255,255,0.08)" stroke-dasharray="3 3"/>' +
          '<line x1="0" y1="46" x2="220" y2="46" stroke="rgba(255,255,255,0.08)" stroke-dasharray="3 3"/>' +
          '<path d="M4,60 C34,54 52,32 78,36 C106,40 124,14 152,18 C176,21 196,8 216,10 L216,68 L4,68 Z" fill="url(#grad-nlp-area)"/>' +
          '<path d="M4,60 C34,54 52,32 78,36 C106,40 124,14 152,18 C176,21 196,8 216,10" fill="none" stroke="#818CF8" stroke-width="2.2" stroke-linecap="round"/>' +
          '<path d="M4,64 C42,61 72,48 106,50 C140,52 174,34 216,28" fill="none" stroke="#34D399" stroke-width="1.5" stroke-dasharray="4 3"/>' +
          '<circle cx="152" cy="18" r="3.5" fill="#818CF8" stroke="#0A0B11" stroke-width="1.5"/>' +
          '<circle cx="216" cy="10" r="3.5" fill="#34D399" stroke="#0A0B11" stroke-width="1.5"/>' +
          "</svg>" +
          '<div class="mt-1 flex justify-between text-[8px] text-zinc-400"><span>Q1</span><span>Q2</span><span>Q3</span><span>Q4</span></div>' +
          "</div>" +
          "</div>"
        );
      case "transit-qr":
        return (
          '<div class="flex h-full w-full items-center justify-center p-3.5 font-mono text-[9px] text-zinc-300">' +
          '<div class="mockup-3d-scene mockup-plate w-full max-w-[260px] rounded-xl border border-indigo-400/25 bg-black/55 p-3">' +
          '<div class="flex items-center justify-between mb-1.5">' +
          '<span class="text-indigo-400 font-semibold">FARE &amp; TRIP TELEMETRY</span>' +
          '<span class="rounded bg-emerald-500/15 px-1.5 py-0.5 text-[8px] text-emerald-300 border border-emerald-400/30">QR PASS</span>' +
          "</div>" +
          '<div class="flex items-center gap-3">' +
          '<svg viewBox="0 0 150 64" class="flex-1 h-14 overflow-visible" aria-hidden="true">' +
          '<rect x="6" y="34" width="14" height="24" rx="2.5" fill="rgba(99,102,241,0.45)"/>' +
          '<rect x="28" y="22" width="14" height="36" rx="2.5" fill="rgba(99,102,241,0.65)"/>' +
          '<rect x="50" y="28" width="14" height="30" rx="2.5" fill="rgba(99,102,241,0.55)"/>' +
          '<rect x="72" y="14" width="14" height="44" rx="2.5" fill="#818CF8"/>' +
          '<rect x="94" y="18" width="14" height="40" rx="2.5" fill="rgba(52,211,153,0.75)"/>' +
          '<rect x="116" y="8" width="14" height="50" rx="2.5" fill="#34D399"/>' +
          '<path d="M13,30 L35,19 L57,24 L79,11 L101,15 L123,6" fill="none" stroke="#F4F4F5" stroke-width="1.3" stroke-opacity="0.75"/>' +
          "</svg>" +
          '<div class="grid grid-cols-3 gap-0.5 rounded-md border border-indigo-400/40 p-1.5 bg-indigo-500/10 shrink-0">' +
          '<span class="h-2 w-2 bg-indigo-400"></span><span class="h-2 w-2 bg-transparent"></span><span class="h-2 w-2 bg-indigo-400"></span>' +
          '<span class="h-2 w-2 bg-transparent"></span><span class="h-2 w-2 bg-indigo-300"></span><span class="h-2 w-2 bg-transparent"></span>' +
          '<span class="h-2 w-2 bg-indigo-400"></span><span class="h-2 w-2 bg-indigo-400"></span><span class="h-2 w-2 bg-indigo-400"></span>' +
          "</div>" +
          "</div>" +
          '<div class="mt-1 flex justify-between text-[8px] text-zinc-400"><span>ROUTE VALIDATION</span><span>RECEIPT READY</span></div>' +
          "</div>" +
          "</div>"
        );
      case "emergency-mobile":
        return (
          '<div class="flex h-full w-full items-center justify-center p-3.5 font-mono text-[9px] text-zinc-300">' +
          '<div class="mockup-3d-scene mockup-plate w-full max-w-[260px] rounded-xl border border-white/15 bg-black/55 p-3">' +
          '<div class="flex items-center justify-between mb-1.5">' +
          '<span class="text-emerald-400 font-semibold">FIREBASE SYNC</span>' +
          '<span class="text-indigo-300">APPLINK PULSE</span>' +
          "</div>" +
          '<svg viewBox="0 0 220 62" class="w-full h-14" aria-hidden="true">' +
          "<defs>" +
          '<linearGradient id="grad-sos-wave" x1="0" y1="0" x2="1" y2="0">' +
          '<stop offset="0%" stop-color="#6366F1"/>' +
          '<stop offset="55%" stop-color="#34D399"/>' +
          '<stop offset="100%" stop-color="#818CF8"/>' +
          "</linearGradient>" +
          "</defs>" +
          '<line x1="0" y1="31" x2="220" y2="31" stroke="rgba(255,255,255,0.08)"/>' +
          '<path d="M4,31 L42,31 L54,18 L66,46 L78,10 L90,52 L102,24 L114,31 L148,31 L160,16 L172,44 L184,22 L196,31 L216,31" fill="none" stroke="url(#grad-sos-wave)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>' +
          '<circle cx="78" cy="10" r="3" fill="#34D399"/>' +
          '<circle cx="160" cy="16" r="3" fill="#818CF8"/>' +
          "</svg>" +
          '<div class="mt-1 flex items-center justify-between text-[8px] text-zinc-400">' +
          "<span>COMPOSE UI</span><span>REAL-TIME STREAM</span>" +
          "</div>" +
          "</div>" +
          "</div>"
        );
      case "agri-market":
        return (
          '<div class="flex h-full w-full items-center justify-center p-3.5 font-mono text-[9px] text-zinc-300">' +
          '<div class="mockup-3d-scene mockup-plate w-full max-w-[260px] rounded-xl border border-white/15 bg-black/55 p-3">' +
          '<div class="flex items-center justify-between mb-1.5">' +
          '<span class="text-emerald-400 font-semibold">FARMER &rarr; BUYER FLOW</span>' +
          '<span class="text-zinc-400">MYSQL</span>' +
          "</div>" +
          '<svg viewBox="0 0 220 62" class="w-full h-14 overflow-visible" aria-hidden="true">' +
          "<defs>" +
          '<linearGradient id="grad-agri-area" x1="0" y1="0" x2="0" y2="1">' +
          '<stop offset="0%" stop-color="#10B981" stop-opacity="0.45"/>' +
          '<stop offset="100%" stop-color="#10B981" stop-opacity="0.02"/>' +
          "</linearGradient>" +
          "</defs>" +
          '<path d="M4,54 C40,48 64,26 106,30 C142,34 176,12 216,14 L216,60 L4,60 Z" fill="url(#grad-agri-area)"/>' +
          '<path d="M4,54 C40,48 64,26 106,30 C142,34 176,12 216,14" fill="none" stroke="#34D399" stroke-width="2.2"/>' +
          '<path d="M4,58 C48,54 88,42 128,44 C166,46 188,28 216,24" fill="none" stroke="#818CF8" stroke-width="1.6"/>' +
          '<circle cx="106" cy="30" r="3" fill="#34D399"/>' +
          '<circle cx="216" cy="14" r="3" fill="#34D399"/>' +
          "</svg>" +
          '<div class="mt-1 flex justify-between text-[8px] text-zinc-400"><span>HARVEST</span><span>LISTING</span><span>DIRECT ORDER</span></div>' +
          "</div>" +
          "</div>"
        );
      case "desktop-swing":
        return (
          '<div class="flex h-full w-full items-center justify-center p-3.5 font-mono text-[9px] text-zinc-300">' +
          '<div class="mockup-3d-scene mockup-plate w-full max-w-[260px] rounded-xl border border-white/15 bg-black/55 p-3">' +
          '<div class="flex items-center justify-between mb-1.5">' +
          '<span class="text-indigo-400 font-semibold">CTG ROUTE MATRIX</span>' +
          '<span class="text-zinc-400">QR / USSD</span>' +
          "</div>" +
          '<svg viewBox="0 0 220 62" class="w-full h-14" aria-hidden="true">' +
          '<g fill="rgba(129,140,248,0.85)">' +
          '<rect x="10" y="28" width="12" height="28" rx="2"/>' +
          '<rect x="52" y="18" width="12" height="38" rx="2"/>' +
          '<rect x="94" y="10" width="12" height="46" rx="2"/>' +
          '<rect x="136" y="22" width="12" height="34" rx="2"/>' +
          '<rect x="178" y="14" width="12" height="42" rx="2"/>' +
          "</g>" +
          '<g fill="rgba(52,211,153,0.75)">' +
          '<rect x="24" y="36" width="12" height="20" rx="2"/>' +
          '<rect x="66" y="26" width="12" height="30" rx="2"/>' +
          '<rect x="108" y="20" width="12" height="36" rx="2"/>' +
          '<rect x="150" y="30" width="12" height="26" rx="2"/>' +
          '<rect x="192" y="24" width="12" height="32" rx="2"/>' +
          "</g>" +
          "</svg>" +
          '<div class="mt-1 flex justify-between text-[8px] text-zinc-400"><span>R1</span><span>R2</span><span>R3</span><span>R4</span><span>R5</span></div>' +
          "</div>" +
          "</div>"
        );
      case "audio-player":
        return (
          '<div class="flex h-full w-full items-center justify-center p-3.5 font-mono text-[9px] text-zinc-300">' +
          '<div class="mockup-3d-scene mockup-plate w-full max-w-[260px] rounded-xl border border-white/15 bg-black/55 p-3">' +
          '<div class="flex items-center justify-between mb-1.5">' +
          '<span class="text-emerald-400 font-semibold">SPECTRUM UI</span>' +
          '<span class="text-zinc-400">FLEXBOX GRID</span>' +
          "</div>" +
          '<svg viewBox="0 0 220 56" class="w-full h-12" aria-hidden="true">' +
          '<rect x="8" y="26" width="10" height="24" rx="2" fill="#6366F1"/>' +
          '<rect x="24" y="14" width="10" height="36" rx="2" fill="#818CF8"/>' +
          '<rect x="40" y="20" width="10" height="30" rx="2" fill="#34D399"/>' +
          '<rect x="56" y="6" width="10" height="44" rx="2" fill="#818CF8"/>' +
          '<rect x="72" y="18" width="10" height="32" rx="2" fill="#6366F1"/>' +
          '<rect x="88" y="10" width="10" height="40" rx="2" fill="#34D399"/>' +
          '<rect x="104" y="22" width="10" height="28" rx="2" fill="#818CF8"/>' +
          '<rect x="120" y="8" width="10" height="42" rx="2" fill="#6366F1"/>' +
          '<rect x="136" y="16" width="10" height="34" rx="2" fill="#34D399"/>' +
          '<rect x="152" y="24" width="10" height="26" rx="2" fill="#818CF8"/>' +
          '<rect x="168" y="12" width="10" height="38" rx="2" fill="#6366F1"/>' +
          '<rect x="184" y="20" width="10" height="30" rx="2" fill="#34D399"/>' +
          '<rect x="200" y="28" width="10" height="22" rx="2" fill="#818CF8"/>' +
          "</svg>" +
          '<div class="mt-2 flex items-center gap-2 border-t border-white/10 pt-2">' +
          '<span class="h-2 w-2 rounded-full bg-emerald-400"></span>' +
          '<div class="h-1.5 flex-1 rounded bg-white/15"><div class="h-1.5 w-2/3 rounded bg-indigo-400"></div></div>' +
          "</div>" +
          "</div>" +
          "</div>"
        );
      case "iot-irrigation":
      default:
        return (
          '<div class="flex h-full w-full items-center justify-center p-3.5 font-mono text-[9px] text-zinc-300">' +
          '<div class="mockup-3d-scene mockup-plate w-full max-w-[260px] rounded-xl border border-white/15 bg-black/55 p-3">' +
          '<div class="flex items-center justify-between mb-1.5">' +
          '<span class="text-emerald-400 font-semibold">MOISTURE vs RTC</span>' +
          '<span class="text-indigo-300">DS3231</span>' +
          "</div>" +
          '<svg viewBox="0 0 220 62" class="w-full h-14 overflow-visible" aria-hidden="true">' +
          "<defs>" +
          '<linearGradient id="grad-iot-area" x1="0" y1="0" x2="0" y2="1">' +
          '<stop offset="0%" stop-color="#34D399" stop-opacity="0.38"/>' +
          '<stop offset="100%" stop-color="#34D399" stop-opacity="0.02"/>' +
          "</linearGradient>" +
          "</defs>" +
          '<line x1="0" y1="36" x2="220" y2="36" stroke="#818CF8" stroke-width="1.2" stroke-dasharray="4 3"/>' +
          '<path d="M4,18 C36,22 58,42 94,46 C118,48 134,14 166,18 C186,20 202,30 216,32 L216,60 L4,60 Z" fill="url(#grad-iot-area)"/>' +
          '<path d="M4,18 C36,22 58,42 94,46 C118,48 134,14 166,18 C186,20 202,30 216,32" fill="none" stroke="#34D399" stroke-width="2.2"/>' +
          '<circle cx="94" cy="46" r="3.5" fill="#818CF8" stroke="#0A0B11" stroke-width="1.5"/>' +
          "</svg>" +
          '<div class="mt-1 flex justify-between text-[8px] text-zinc-400"><span>00h</span><span>THRESHOLD</span><span>24h</span></div>' +
          "</div>" +
          "</div>"
        );
    }
  }

  /* ------------------------------------------------------------------------
     5. Computed Project Statistics Dashboard (#project-analytics)
     ------------------------------------------------------------------------ */
  function renderProjectAnalytics(activeCategory, onCategorySelect) {
    const analyticsEl = document.getElementById("project-analytics");
    if (!analyticsEl) return;

    const total = DATA.projects.length;
    const domainMeta = [
      { id: "web", short: "Web", label: "Web & Full-Stack", emerald: false },
      { id: "mobile-desktop", short: "App", label: "Mobile & Desktop", emerald: true },
      { id: "ai", short: "AI", label: "AI & Data", emerald: false },
      { id: "iot", short: "IoT", label: "Hardware & IoT", emerald: true },
    ];

    const domainCounts = domainMeta.map(function (d) {
      const count = DATA.projects.filter(function (p) {
        return p.category === d.id;
      }).length;
      return {
        id: d.id,
        short: d.short,
        label: d.label,
        count: count,
        pct: Math.round((count / total) * 100),
        emerald: d.emerald,
      };
    });

    const maxDomain = Math.max.apply(
      null,
      domainCounts.map(function (d) {
        return d.count;
      })
    );

    const barsHtml = domainCounts
      .map(function (d) {
        const heightPct = Math.max(22, Math.round((d.count / maxDomain) * 100));
        const isSelected = activeCategory === d.id;
        return (
          '<button type="button" data-stat-cat="' +
          escapeHtml(d.id) +
          '" class="stat-bar-btn flex flex-1 flex-col items-center gap-1.5 p-1.5 text-center focus-ring ' +
          (isSelected ? "bg-indigo-500/15 ring-1 ring-indigo-400/50" : "") +
          '" title="Filter by ' +
          escapeHtml(d.label) +
          '">' +
          '<span class="font-mono text-[10px] font-semibold text-primary">' +
          d.count +
          ' <span class="text-muted">(' +
          d.pct +
          "%)</span></span>" +
          '<div class="flex h-20 w-full max-w-[34px] items-end rounded-md bg-elevated p-0.5 border border-subtle">' +
          '<div class="stat-bar-fill ' +
          (d.emerald ? "is-emerald" : "") +
          ' w-full rounded" style="height:' +
          heightPct +
          '%"></div>' +
          "</div>" +
          '<span class="font-mono text-[10px] text-secondary">' +
          escapeHtml(d.short) +
          "</span>" +
          "</button>"
        );
      })
      .join("");

    // Stack usage computed strictly from DATA.projects tech tags
    const stackBuckets = [
      {
        label: "Web UI (HTML5 / CSS3 / JS)",
        match: function (p) {
          return p.tech.some(function (t) {
            return /HTML5|CSS3|JavaScript|Tailwind/i.test(t);
          });
        },
      },
      {
        label: "Data & Cloud (Firebase / MySQL / API)",
        match: function (p) {
          return p.tech.some(function (t) {
            return /Firebase|MySQL|Google Trends|AppLink/i.test(t);
          });
        },
      },
      {
        label: "Java / Kotlin Ecosystem",
        match: function (p) {
          return p.tech.some(function (t) {
            return /Java Swing|Kotlin|Jetpack/i.test(t);
          });
        },
      },
      {
        label: "Python / ML (Streamlit / scikit-learn)",
        match: function (p) {
          return p.tech.some(function (t) {
            return /Python|Streamlit|scikit-learn/i.test(t);
          });
        },
      },
      {
        label: "Embedded Hardware (Arduino / C++)",
        match: function (p) {
          return p.tech.some(function (t) {
            return /Arduino|DS3231|MOSFET/i.test(t);
          });
        },
      },
    ];

    const stackRowsHtml = stackBuckets
      .map(function (b) {
        const count = DATA.projects.filter(b.match).length;
        const pct = Math.round((count / total) * 100);
        return (
          '<div class="space-y-1">' +
          '<div class="flex items-center justify-between text-[11px]">' +
          '<span class="text-secondary truncate pr-2">' +
          escapeHtml(b.label) +
          "</span>" +
          '<span class="font-mono text-primary shrink-0">' +
          count +
          "/" +
          total +
          "</span>" +
          "</div>" +
          '<div class="stat-hbar-track h-2 w-full overflow-hidden rounded-full">' +
          '<div class="stat-hbar-fill h-full rounded-full" style="width:' +
          pct +
          '%"></div>' +
          "</div>" +
          "</div>"
        );
      })
      .join("");

    // Role & delivery metrics computed strictly from DATA.projects
    const leadOrSolo = DATA.projects.filter(function (p) {
      return p.role && /Solo Developer|Team Leader/i.test(p.role);
    }).length;
    const coBuilt = DATA.projects.filter(function (p) {
      return p.role && /Co-Developer|Co-Creator/i.test(p.role);
    }).length;
    const contribOrUi = total - leadOrSolo - coBuilt;
    const liveCount = DATA.projects.filter(function (p) {
      return Boolean(p.liveUrl);
    }).length;
    const repoCount = DATA.projects.filter(function (p) {
      return Boolean(p.githubUrl);
    }).length;

    const circ = 2 * Math.PI * 30; // ~188.5
    const seg1 = (leadOrSolo / total) * circ;
    const seg2 = (coBuilt / total) * circ;
    const seg3 = (contribOrUi / total) * circ;

    analyticsEl.innerHTML =
      // Card 1: Interactive Domain Distribution Bar Chart
      '<article class="bento-card reveal is-visible md:col-span-4 p-5 flex flex-col justify-between">' +
      '<div class="flex items-center justify-between mb-3">' +
      '<div>' +
      '<h3 class="font-display text-sm font-semibold text-primary">Projects by Domain</h3>' +
      '<p class="font-mono text-[10px] text-muted">Click a bar to filter</p>' +
      "</div>" +
      '<span class="mono-pill">' +
      total +
      " Builds</span>" +
      "</div>" +
      '<div class="flex items-end justify-between gap-1.5 pt-1">' +
      barsHtml +
      "</div>" +
      "</article>" +
      // Card 2: Stack Footprint Horizontal Telemetry
      '<article class="bento-card reveal is-visible md:col-span-4 p-5 flex flex-col justify-between">' +
      '<div class="flex items-center justify-between mb-3">' +
      '<h3 class="font-display text-sm font-semibold text-primary">Stack Footprint</h3>' +
      '<span class="font-mono text-[10px] text-accent-text">CV Projects</span>' +
      "</div>" +
      '<div class="space-y-2.5">' +
      stackRowsHtml +
      "</div>" +
      "</article>" +
      // Card 3: Role Ownership Donut + Delivery Summary
      '<article class="bento-card reveal is-visible md:col-span-4 p-5 flex flex-col justify-between">' +
      '<div class="flex items-center justify-between mb-3">' +
      '<h3 class="font-display text-sm font-semibold text-primary">Role &amp; Delivery Mix</h3>' +
      '<span class="font-mono text-[10px] status-active-label">' +
      liveCount +
      "/" +
      total +
      " Live</span>" +
      "</div>" +
      '<div class="flex items-center gap-4">' +
      '<div class="relative h-20 w-20 shrink-0">' +
      '<svg viewBox="0 0 80 80" class="h-full w-full -rotate-90" aria-hidden="true">' +
      '<circle cx="40" cy="40" r="30" fill="none" stroke="rgba(128,128,140,0.18)" stroke-width="9"/>' +
      '<circle cx="40" cy="40" r="30" fill="none" stroke="#6366F1" stroke-width="9" stroke-dasharray="' +
      seg1.toFixed(1) +
      " " +
      circ.toFixed(1) +
      '" stroke-dashoffset="0"/>' +
      '<circle cx="40" cy="40" r="30" fill="none" stroke="#10B981" stroke-width="9" stroke-dasharray="' +
      seg2.toFixed(1) +
      " " +
      circ.toFixed(1) +
      '" stroke-dashoffset="-' +
      seg1.toFixed(1) +
      '"/>' +
      '<circle cx="40" cy="40" r="30" fill="none" stroke="#A5B4FC" stroke-width="9" stroke-dasharray="' +
      seg3.toFixed(1) +
      " " +
      circ.toFixed(1) +
      '" stroke-dashoffset="-' +
      (seg1 + seg2).toFixed(1) +
      '"/>' +
      "</svg>" +
      '<div class="absolute inset-0 flex flex-col items-center justify-center">' +
      '<span class="font-display text-base font-bold text-primary">' +
      total +
      "</span>" +
      '<span class="font-mono text-[8px] text-muted">TOTAL</span>' +
      "</div>" +
      "</div>" +
      '<div class="flex-1 space-y-1.5 font-mono text-[11px]">' +
      '<div class="flex items-center justify-between"><span class="inline-flex items-center gap-1.5 text-secondary"><span class="h-2 w-2 rounded-full bg-indigo-500"></span>Lead / Solo</span><span class="text-primary font-semibold">' +
      leadOrSolo +
      "</span></div>" +
      '<div class="flex items-center justify-between"><span class="inline-flex items-center gap-1.5 text-secondary"><span class="h-2 w-2 rounded-full bg-emerald-500"></span>Co-Builder</span><span class="text-primary font-semibold">' +
      coBuilt +
      "</span></div>" +
      '<div class="flex items-center justify-between"><span class="inline-flex items-center gap-1.5 text-secondary"><span class="h-2 w-2 rounded-full bg-indigo-300"></span>Contributor / UI</span><span class="text-primary font-semibold">' +
      contribOrUi +
      "</span></div>" +
      "</div>" +
      "</div>" +
      '<div class="mt-3 flex flex-wrap gap-1.5 pt-3 border-t border-subtle">' +
      '<span class="mono-pill">' +
      liveCount +
      ' Live Demos</span><span class="mono-pill">' +
      repoCount +
      " GitHub Repos</span>" +
      "</div>" +
      "</article>";

    analyticsEl.querySelectorAll("button[data-stat-cat]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const chosen = btn.getAttribute("data-stat-cat");
        if (chosen && typeof onCategorySelect === "function") {
          onCategorySelect(activeCategory === chosen ? "all" : chosen);
        }
      });
    });
  }

  /* ------------------------------------------------------------------------
     6. Projects Filter & Grid Renderer
     ------------------------------------------------------------------------ */
  function initProjects() {
    const filtersEl = document.getElementById("project-filters");
    const gridEl = document.getElementById("projects-grid");
    if (!filtersEl || !gridEl) return;

    let activeCategory = "all";

    function selectCategory(nextCategory) {
      activeCategory = nextCategory || "all";
      renderFilterTabs();
      renderProjectAnalytics(activeCategory, selectCategory);
      renderProjectCards(true);
    }

    function countByCategory(catId) {
      if (catId === "all") return DATA.projects.length;
      return DATA.projects.filter(function (p) {
        return p.category === catId;
      }).length;
    }

    function renderFilterTabs() {
      filtersEl.innerHTML = DATA.projectCategories
        .map(function (cat) {
          const isActive = cat.id === activeCategory;
          const count = countByCategory(cat.id);
          return (
            '<button type="button" role="tab" aria-selected="' +
            String(isActive) +
            '" data-category="' +
            escapeHtml(cat.id) +
            '" class="filter-tab focus-ring ' +
            (isActive ? "is-active" : "") +
            '">' +
            escapeHtml(cat.label) +
            ' <span class="opacity-70">(' +
            count +
            ")</span></button>"
          );
        })
        .join("");

      filtersEl.querySelectorAll("button[data-category]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          selectCategory(btn.getAttribute("data-category") || "all");
        });
      });
    }

    function renderProjectCards(immediateVisible) {
      const visibleProjects =
        activeCategory === "all"
          ? DATA.projects
          : DATA.projects.filter(function (p) {
              return p.category === activeCategory;
            });

      gridEl.innerHTML = visibleProjects
        .map(function (project) {
          const techPills = project.tech
            .map(function (t) {
              return '<span class="mono-pill">' + escapeHtml(t) + "</span>";
            })
            .join("");

          const links = [];
          if (project.liveUrl) {
            links.push(
              '<a href="' +
                escapeHtml(project.liveUrl) +
                '" target="_blank" rel="noopener noreferrer" class="btn-primary inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium focus-ring">' +
                "<span>" +
                escapeHtml(project.liveLabel || "Live Demo") +
                "</span>" +
                '<svg class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path><polyline points="15 3 21 3 21 9"></polyline><line x1="10" y1="14" x2="21" y2="3"></line></svg>' +
                "</a>"
            );
          }
          if (project.githubUrl) {
            links.push(
              '<a href="' +
                escapeHtml(project.githubUrl) +
                '" target="_blank" rel="noopener noreferrer" class="btn-secondary inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium focus-ring">' +
                '<svg class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path fill-rule="evenodd" clip-rule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"></path></svg>' +
                "<span>GitHub</span>" +
                "</a>"
            );
          }

          const footerHtml =
            links.length > 0
              ? '<div class="mt-5 flex flex-wrap items-center gap-2.5 pt-4 border-t border-subtle">' +
                links.join("") +
                "</div>"
              : '<div class="mt-5 pt-4 border-t border-subtle"><span class="font-mono text-[11px] text-muted">Hardware prototype &middot; Offline build</span></div>';

          const roleHtml = project.role
            ? '<p class="mt-1 font-mono text-[11px] text-accent-text">' + escapeHtml(project.role) + "</p>"
            : "";

          return (
            '<article class="project-card reveal ' +
            (immediateVisible ? "is-visible " : "") +
            'flex flex-col overflow-hidden" data-tilt data-tilt-max="3.5">' +
            '<!-- Preview Thumbnail Placeholder Container -->' +
            '<div class="mockup-stage flex aspect-[16/10] w-full flex-col overflow-hidden border-b border-subtle">' +
            '<div class="flex items-center justify-between gap-2 border-b border-white/10 bg-black/35 px-3 py-2">' +
            '<span class="rounded-full border border-white/15 bg-white/5 px-2.5 py-0.5 font-mono text-[10px] font-medium text-zinc-200">' +
            escapeHtml(project.categoryLabel) +
            "</span>" +
            '<span class="font-mono text-[9px] uppercase tracking-wider text-zinc-400 truncate">' +
            escapeHtml(project.placeholderLabel) +
            "</span>" +
            "</div>" +
            '<div class="relative flex-1 overflow-hidden">' +
            buildMockupVisual(project.mockup) +
            "</div>" +
            "</div>" +
            '<div class="flex flex-1 flex-col justify-between p-5 sm:p-6">' +
            "<div>" +
            '<h3 class="font-display text-lg font-semibold tracking-tight text-primary">' +
            escapeHtml(project.title) +
            "</h3>" +
            roleHtml +
            '<p class="mt-3 text-sm leading-relaxed text-secondary">' +
            escapeHtml(project.summary) +
            "</p>" +
            '<div class="mt-4 flex flex-wrap gap-1.5">' +
            techPills +
            "</div>" +
            "</div>" +
            footerHtml +
            "</div>" +
            "</article>"
          );
        })
        .join("");

      if (!immediateVisible) {
        observeReveals(gridEl);
      }
      init3DTilt(gridEl);
    }

    renderFilterTabs();
    renderProjectAnalytics(activeCategory, selectCategory);
    renderProjectCards(false);
  }

  /* ------------------------------------------------------------------------
     6. Experience & Education Vertical Timeline
     ------------------------------------------------------------------------ */
  function initTimeline() {
    const filtersEl = document.getElementById("timeline-filters");
    const listEl = document.getElementById("timeline-list");
    if (!filtersEl || !listEl) return;

    let activeType = "all";

    function renderTabs() {
      filtersEl.innerHTML = DATA.timelineFilters
        .map(function (f) {
          const isActive = f.id === activeType;
          return (
            '<button type="button" role="tab" aria-selected="' +
            String(isActive) +
            '" data-timeline-filter="' +
            escapeHtml(f.id) +
            '" class="filter-tab focus-ring ' +
            (isActive ? "is-active" : "") +
            '">' +
            escapeHtml(f.label) +
            "</button>"
          );
        })
        .join("");

      filtersEl.querySelectorAll("button[data-timeline-filter]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          activeType = btn.getAttribute("data-timeline-filter") || "all";
          renderTabs();
          renderItems(true);
        });
      });
    }

    function renderItems(immediateVisible) {
      const entries =
        activeType === "all"
          ? DATA.timeline
          : DATA.timeline.filter(function (item) {
              return item.type === activeType;
            });

      listEl.innerHTML = entries
        .map(function (item) {
          const highlights = item.highlights
            .map(function (line) {
              return '<li class="text-sm leading-relaxed text-secondary">' + escapeHtml(line) + "</li>";
            })
            .join("");

          return (
            '<article class="relative reveal ' +
            (immediateVisible ? "is-visible " : "") +
            'bento-card p-5 sm:p-6">' +
            '<span class="timeline-dot" aria-hidden="true"></span>' +
            '<div class="flex flex-wrap items-center justify-between gap-2">' +
            '<time class="font-mono text-xs font-medium text-accent-text">' +
            escapeHtml(item.date) +
            "</time>" +
            '<span class="mono-pill">' +
            escapeHtml(item.badge) +
            "</span>" +
            "</div>" +
            '<h3 class="mt-2.5 font-display text-base sm:text-lg font-semibold text-primary">' +
            escapeHtml(item.role) +
            "</h3>" +
            '<p class="mt-0.5 text-sm font-medium text-secondary">' +
            escapeHtml(item.organization) +
            "</p>" +
            '<ul class="mt-3 space-y-1.5 list-disc list-inside marker:text-indigo-400">' +
            highlights +
            "</ul>" +
            "</article>"
          );
        })
        .join("");

      if (!immediateVisible) {
        observeReveals(listEl);
      }
    }

    renderTabs();
    renderItems(false);
  }

  /* ------------------------------------------------------------------------
     7. Resume Modal & Print Support
     ------------------------------------------------------------------------ */
  function initResumeModal() {
    const modal = document.getElementById("resume-modal");
    const contentEl = document.getElementById("resume-content");
    const openDesktopBtn = document.getElementById("open-resume-btn");
    const openMobileBtn = document.getElementById("mobile-resume-btn");
    const closeBtn = document.getElementById("close-resume-btn");
    const printBtn = document.getElementById("print-resume-btn");
    const drawer = document.getElementById("mobile-drawer");
    const menuBtn = document.getElementById("mobile-menu-btn");

    if (!modal || !contentEl) return;

    function buildResumeHtml() {
      const p = DATA.profile;
      const eduItems = DATA.timeline.filter(function (i) {
        return i.type === "education";
      });
      const leadItems = DATA.timeline.filter(function (i) {
        return i.type === "leadership";
      });

      const skillsHtml = DATA.skillGroups
        .map(function (g) {
          return (
            '<p class="text-xs leading-relaxed"><strong class="text-primary">' +
            escapeHtml(g.title) +
            ':</strong> <span class="text-secondary">' +
            escapeHtml(g.items.join(", ")) +
            "</span></p>"
          );
        })
        .join("");

      const projectsHtml = DATA.projects
        .map(function (proj) {
          const role = proj.role ? " (" + proj.role + ")" : "";
          return (
            '<div class="space-y-0.5">' +
            '<div class="flex flex-wrap items-baseline justify-between gap-2">' +
            '<span class="font-semibold text-primary">' +
            escapeHtml(proj.title + role) +
            "</span>" +
            '<span class="font-mono text-[11px] text-muted">' +
            escapeHtml(proj.tech.join(", ")) +
            "</span>" +
            "</div>" +
            '<p class="text-xs text-secondary leading-relaxed">' +
            escapeHtml(proj.summary) +
            "</p>" +
            "</div>"
          );
        })
        .join("");

      const eduHtml = eduItems
        .map(function (e) {
          return (
            '<div class="flex flex-wrap items-baseline justify-between gap-2 text-xs">' +
            '<div><strong class="text-primary">' +
            escapeHtml(e.organization) +
            '</strong> &mdash; <span class="text-secondary">' +
            escapeHtml(e.role) +
            " (" +
            escapeHtml(e.highlights.join("; ")) +
            ")</span></div>" +
            '<span class="font-mono text-[11px] text-muted">' +
            escapeHtml(e.date) +
            "</span>" +
            "</div>"
          );
        })
        .join("");

      const leadHtml = leadItems
        .map(function (l) {
          return (
            '<div class="space-y-0.5">' +
            '<div class="flex flex-wrap items-baseline justify-between gap-2 text-xs">' +
            '<div><strong class="text-primary">' +
            escapeHtml(l.role) +
            '</strong> <span class="text-secondary">| ' +
            escapeHtml(l.organization) +
            "</span></div>" +
            '<span class="font-mono text-[11px] text-muted">' +
            escapeHtml(l.date) +
            "</span>" +
            "</div>" +
            '<p class="text-xs text-secondary">' +
            escapeHtml(l.highlights.join(" ")) +
            "</p>" +
            "</div>"
          );
        })
        .join("");

      return (
        '<div class="space-y-5">' +
        '<div class="border-b border-subtle pb-4">' +
        '<h3 class="font-display text-xl font-bold text-primary">' +
        escapeHtml(p.name) +
        "</h3>" +
        '<p class="mt-1 font-mono text-xs text-secondary">' +
        escapeHtml(p.location + " | WhatsApp: " + p.whatsapp + " | " + p.email) +
        "</p>" +
        '<p class="mt-1 font-mono text-xs text-accent-text">GitHub: ' +
        escapeHtml(p.github) +
        " | LinkedIn: " +
        escapeHtml(p.linkedin) +
        "</p>" +
        "</div>" +
        '<section class="space-y-2"><h4 class="font-mono text-xs font-semibold uppercase tracking-wider text-accent-text">Education</h4>' +
        eduHtml +
        "</section>" +
        '<section class="space-y-1.5"><h4 class="font-mono text-xs font-semibold uppercase tracking-wider text-accent-text">Technical Skills &amp; Strengths</h4>' +
        skillsHtml +
        "</section>" +
        '<section class="space-y-3"><h4 class="font-mono text-xs font-semibold uppercase tracking-wider text-accent-text">Projects</h4>' +
        projectsHtml +
        "</section>" +
        '<section class="space-y-2.5"><h4 class="font-mono text-xs font-semibold uppercase tracking-wider text-accent-text">Leadership &amp; Volunteering</h4>' +
        leadHtml +
        "</section>" +
        "</div>"
      );
    }

    contentEl.innerHTML = buildResumeHtml();

    let lastTrigger = null;

    function openModal(trigger) {
      lastTrigger = trigger || null;
      if (drawer && !drawer.classList.contains("hidden")) {
        drawer.classList.add("hidden");
        if (menuBtn) menuBtn.setAttribute("aria-expanded", "false");
      }
      modal.classList.remove("hidden");
      modal.classList.add("flex");
      document.body.style.overflow = "hidden";
      if (closeBtn) closeBtn.focus();
    }

    function closeModal() {
      modal.classList.add("hidden");
      modal.classList.remove("flex");
      document.body.style.overflow = "";
      if (lastTrigger && typeof lastTrigger.focus === "function") {
        lastTrigger.focus();
      }
    }

    if (openDesktopBtn) {
      openDesktopBtn.addEventListener("click", function () {
        openModal(openDesktopBtn);
      });
    }
    if (openMobileBtn) {
      openMobileBtn.addEventListener("click", function () {
        openModal(openMobileBtn);
      });
    }
    if (closeBtn) {
      closeBtn.addEventListener("click", closeModal);
    }
    if (printBtn) {
      printBtn.addEventListener("click", function () {
        window.print();
      });
    }

    modal.addEventListener("click", function (event) {
      if (event.target === modal) closeModal();
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && !modal.classList.contains("hidden")) {
        closeModal();
      }
    });
  }

  /* ------------------------------------------------------------------------
     8. Contact Interactions: Copy Email/WhatsApp, Contact Form, Back to Top
     ------------------------------------------------------------------------ */
  function bindCopyButton(opts) {
    const btn = document.getElementById(opts.btnId);
    const label = document.getElementById(opts.labelId);
    const statusMsg = document.getElementById(opts.statusId);
    const iconDefault = opts.iconDefaultId ? document.getElementById(opts.iconDefaultId) : null;
    const iconSuccess = opts.iconSuccessId ? document.getElementById(opts.iconSuccessId) : null;

    if (!btn || !label) return;
    let resetTimer = null;

    btn.addEventListener("click", function () {
      function showCopiedState() {
        label.textContent = "Copied!";
        if (iconDefault) iconDefault.classList.add("hidden");
        if (iconSuccess) iconSuccess.classList.remove("hidden");
        if (statusMsg) statusMsg.textContent = opts.noun + " copied to clipboard: " + opts.value;

        clearTimeout(resetTimer);
        resetTimer = setTimeout(function () {
          label.textContent = opts.defaultLabel;
          if (iconDefault) iconDefault.classList.remove("hidden");
          if (iconSuccess) iconSuccess.classList.add("hidden");
        }, 2200);
      }

      function fallbackCopy() {
        const tempInput = document.createElement("textarea");
        tempInput.value = opts.value;
        tempInput.setAttribute("readonly", "");
        tempInput.style.position = "absolute";
        tempInput.style.left = "-9999px";
        document.body.appendChild(tempInput);
        tempInput.select();
        try {
          document.execCommand("copy");
          showCopiedState();
        } catch (e) {}
        document.body.removeChild(tempInput);
      }

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(opts.value).then(showCopiedState).catch(fallbackCopy);
      } else {
        fallbackCopy();
      }
    });
  }

  function initContactAndFooter() {
    const emailAddress = DATA.profile.email;

    bindCopyButton({
      btnId: "copy-email-btn",
      labelId: "copy-email-label",
      statusId: "copy-status-msg",
      iconDefaultId: "copy-icon-default",
      iconSuccessId: "copy-icon-success",
      value: emailAddress,
      defaultLabel: "Copy Email",
      noun: "Email address",
    });

    bindCopyButton({
      btnId: "copy-whatsapp-btn",
      labelId: "copy-whatsapp-label",
      statusId: "copy-whatsapp-status",
      value: DATA.profile.whatsapp,
      defaultLabel: "Copy Handle",
      noun: "WhatsApp username",
    });

    // Contact form validation + mailto handoff
    const form = document.getElementById("contact-form");
    const feedback = document.getElementById("form-feedback");

    if (form && feedback) {
      form.addEventListener("submit", function (event) {
        event.preventDefault();
        const name = (document.getElementById("contact-name").value || "").trim();
        const email = (document.getElementById("contact-email").value || "").trim();
        const message = (document.getElementById("contact-message").value || "").trim();

        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!name || !emailPattern.test(email) || message.length < 5) {
          feedback.className = "feedback-banner-warn rounded-lg border p-3.5 text-xs leading-relaxed";
          feedback.textContent =
            "Please enter your name, a valid email address, and a brief message (at least 5 characters).";
          feedback.classList.remove("hidden");
          return;
        }

        const subject = encodeURIComponent("Portfolio Inquiry from " + name);
        const body = encodeURIComponent("Name: " + name + "\nEmail: " + email + "\n\nMessage:\n" + message);
        const mailtoHref = "mailto:" + emailAddress + "?subject=" + subject + "&body=" + body;

        feedback.className = "feedback-banner-ok rounded-lg border p-3.5 text-xs leading-relaxed";
        feedback.innerHTML =
          'Draft ready for <strong>' +
          escapeHtml(emailAddress) +
          '</strong>. Opening your mail client &mdash; if nothing opens, use the <em>Copy Email</em> button or <a href="' +
          escapeHtml(mailtoHref) +
          '" class="underline font-medium">click here to launch mail</a>.';
        feedback.classList.remove("hidden");

        window.location.href = mailtoHref;
      });
    }

    // Back to top button
    const backToTopBtn = document.getElementById("back-to-top-btn");
    if (backToTopBtn) {
      backToTopBtn.addEventListener("click", function () {
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    }
  }

  /* ------------------------------------------------------------------------
     9. Interactive 3D Perspective Tilt & Cursor Spotlight
     ------------------------------------------------------------------------ */
  function init3DTilt(scopeRoot) {
    const prefersReduced =
      window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const finePointer =
      window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches;

    if (prefersReduced || !finePointer) return;

    const targets = (scopeRoot || document).querySelectorAll("[data-tilt]");
    targets.forEach(function (card) {
      if (card.dataset.tiltBound === "1") return;
      card.dataset.tiltBound = "1";

      const maxTilt = parseFloat(card.dataset.tiltMax || "5");
      let rafId = null;

      card.addEventListener("mousemove", function (event) {
        const rect = card.getBoundingClientRect();
        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;
        const px = Math.min(Math.max(x / rect.width, 0), 1);
        const py = Math.min(Math.max(y / rect.height, 0), 1);

        if (rafId) cancelAnimationFrame(rafId);
        rafId = requestAnimationFrame(function () {
          const rotateY = (px - 0.5) * 2 * maxTilt;
          const rotateX = (0.5 - py) * 2 * maxTilt;
          card.style.setProperty("--mx", (px * 100).toFixed(1) + "%");
          card.style.setProperty("--my", (py * 100).toFixed(1) + "%");
          card.style.transform =
            "perspective(950px) rotateX(" +
            rotateX.toFixed(2) +
            "deg) rotateY(" +
            rotateY.toFixed(2) +
            "deg) translateY(-3px)";
        });
      });

      card.addEventListener("mouseleave", function () {
        if (rafId) cancelAnimationFrame(rafId);
        card.style.transform = "";
      });
    });
  }

  /* ------------------------------------------------------------------------
     10. Scroll Reveal Observer
     ------------------------------------------------------------------------ */
  let revealObserver = null;

  function observeReveals(scopeRoot) {
    const root = scopeRoot || document;
    const targets = root.querySelectorAll(".reveal:not(.is-visible)");
    if (!targets.length) return;

    if (!("IntersectionObserver" in window)) {
      targets.forEach(function (el) {
        el.classList.add("is-visible");
      });
      return;
    }

    if (!revealObserver) {
      revealObserver = new IntersectionObserver(
        function (entries, observer) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              observer.unobserve(entry.target);
            }
          });
        },
        { rootMargin: "0px 0px -40px 0px", threshold: 0.08 }
      );
    }

    targets.forEach(function (el) {
      revealObserver.observe(el);
    });
  }

  /* ------------------------------------------------------------------------
     Bootstrap
     ------------------------------------------------------------------------ */
  document.addEventListener("DOMContentLoaded", function () {
    initTheme();
    initNavigation();
    renderSkills();
    initProjects();
    initTimeline();
    initResumeModal();
    initContactAndFooter();
    init3DTilt(document);
    observeReveals(document);
  });
})();
