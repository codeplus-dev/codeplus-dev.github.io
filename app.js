/* ==========================================================================
   CODE+ — BESPOKE EDITORIAL CONTROLLER
   ========================================================================== */

(function () {
  "use strict";

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));

  // Web3Forms key sync
  const keyInput = $("#web3KeyInput");
  if (keyInput && SITE_CONFIG.WEB3FORMS_ACCESS_KEY) {
    keyInput.value = SITE_CONFIG.WEB3FORMS_ACCESS_KEY;
  }

  // Theme Toggle (Dark Matte <-> Pure Crisp White & Obsidian Black)
  const themeToggle = $("#themeToggle");
  const metaTheme = document.querySelector('meta[name="theme-color"]');
  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    if (metaTheme) metaTheme.setAttribute("content", theme === "light" ? "#ffffff" : "#0a0a0c");
    if (themeToggle) {
      const next = theme === "light" ? "Dark" : "Light";
      themeToggle.setAttribute("aria-label", `Switch to ${next} theme`);
      themeToggle.setAttribute("title", `Switch to ${next} theme`);
    }
    try { localStorage.setItem("codeplus_theme", theme); } catch {}
  }
  const initialTheme = document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark";
  applyTheme(initialTheme);
  themeToggle?.addEventListener("click", () => {
    const current = document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark";
    applyTheme(current === "light" ? "dark" : "light");
  });

  // Velvety Damped-Inertia Smooth Scroll (Lenis-style subtle "gum" glide, 0% idle CPU)
  const reduceMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia?.("(pointer: fine)").matches;
  const useSmoothWheel = !reduceMotion && finePointer;

  const headerWrap = $("#headerWrap");
  const header = $("#header");
  const scrollProgress = $("#scrollProgress");
  let headerScrolled = false;
  let scrollTicking = false;

  // Shared GPU frame updater (lockstep sync for pill header + progress bar)
  function syncScrollUI(y) {
    const next = headerScrolled ? y > 18 : y > 40;
    if (next !== headerScrolled) {
      headerScrolled = next;
      header?.classList.toggle("scrolled", next);
      headerWrap?.classList.toggle("scrolled", next);
    }
    if (scrollProgress) {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const ratio = Math.min(1, Math.max(0, y / maxScroll));
      scrollProgress.style.transform = `scaleX(${ratio.toFixed(4)})`;
    }
  }

  let targetY = window.scrollY || 0;
  let currentY = targetY;
  let smoothRaf = null;
  let isProgrammatic = false;
  const SCROLL_EASE = 0.09; // Gentle weighted glide ("normal gum" feel — smooth, never sluggish)
  const WHEEL_MULT = 0.9;

  function maxScrollY() {
    return Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
  }

  function canScrollInternally(el, deltaY) {
    let node = el;
    while (node && node !== document.body && node !== document.documentElement) {
      const style = window.getComputedStyle(node);
      const oy = style.overflowY;
      if ((oy === "auto" || oy === "scroll") && node.scrollHeight > node.clientHeight + 1) {
        const atTop = node.scrollTop <= 0 && deltaY < 0;
        const atBot = node.scrollTop + node.clientHeight >= node.scrollHeight - 1 && deltaY > 0;
        if (!atTop && !atBot) return true;
      }
      node = node.parentElement;
    }
    return false;
  }

  function tickSmoothScroll() {
    const diff = targetY - currentY;
    if (Math.abs(diff) < 0.25) {
      currentY = targetY;
      isProgrammatic = true;
      window.scrollTo(0, currentY);
      syncScrollUI(currentY);
      smoothRaf = null;
      requestAnimationFrame(() => { isProgrammatic = false; });
      return;
    }
    currentY += diff * SCROLL_EASE;
    isProgrammatic = true;
    window.scrollTo(0, currentY);
    syncScrollUI(currentY);
    smoothRaf = requestAnimationFrame(tickSmoothScroll);
  }

  function kickSmoothTo(y) {
    targetY = Math.max(0, Math.min(maxScrollY(), y));
    if (!smoothRaf) {
      smoothRaf = requestAnimationFrame(tickSmoothScroll);
    }
  }

  function cancelSmooth() {
    if (smoothRaf) {
      cancelAnimationFrame(smoothRaf);
      smoothRaf = null;
    }
    currentY = window.scrollY || 0;
    targetY = currentY;
  }

  if (useSmoothWheel) {
    // Cancel active glide immediately if user drags scrollbar or uses scroll keys
    window.addEventListener("pointerdown", (e) => {
      if (e.clientX >= document.documentElement.clientWidth - 2) cancelSmooth();
    }, { passive: true });
    window.addEventListener("keydown", (e) => {
      if (["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", " "].includes(e.key)) {
        cancelSmooth();
      }
    }, { passive: true });

    window.addEventListener("wheel", (e) => {
      if (e.ctrlKey || e.metaKey || document.body.style.overflow === "hidden") return;
      if (canScrollInternally(e.target, e.deltaY)) return;

      let dy = e.deltaY;
      if (e.deltaMode === 1) dy *= 16;
      else if (e.deltaMode === 2) dy *= window.innerHeight;

      // Ignore pure horizontal trackpad gestures
      if (Math.abs(e.deltaX) > Math.abs(dy)) return;

      e.preventDefault();
      // Always clamp strictly to [0, maxScroll] so zero rubber-band bounce at edges
      kickSmoothTo(targetY + dy * WHEEL_MULT);
    }, { passive: false });

    // Smooth anchor navigation integrated with damped glide
    $$('a[href^="#"]').forEach((link) => {
      link.addEventListener("click", (e) => {
        const href = link.getAttribute("href");
        if (!href || href.length < 2) return;
        const dest = href === "#top" ? null : document.querySelector(href);
        if (href !== "#top" && !dest) return;
        e.preventDefault();
        const destY = href === "#top" ? 0 : Math.max(0, dest.getBoundingClientRect().top + window.scrollY - 24);
        kickSmoothTo(destY);
      });
    });
  }

  function onNativeScroll() {
    if (isProgrammatic) return;
    // User dragged scrollbar / pressed keys — sync state immediately with zero jump
    if (!smoothRaf) {
      currentY = window.scrollY || 0;
      targetY = currentY;
    }
    if (!scrollTicking) {
      scrollTicking = true;
      window.requestAnimationFrame(() => {
        scrollTicking = false;
        syncScrollUI(window.scrollY || 0);
      });
    }
  }

  syncScrollUI(window.scrollY || 0);
  window.addEventListener("scroll", onNativeScroll, { passive: true });
  window.addEventListener("resize", () => {
    targetY = Math.min(targetY, maxScrollY());
    syncScrollUI(window.scrollY || 0);
  }, { passive: true });

  // Active Nav Section Highlighting via IntersectionObserver
  const navLinks = $$("#nav a[href^='#']");
  const observedSections = navLinks
    .map((a) => document.querySelector(a.getAttribute("href")))
    .filter(Boolean);
  if ("IntersectionObserver" in window && observedSections.length) {
    const secIO = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const id = `#${entry.target.id}`;
        navLinks.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === id));
      });
    }, { rootMargin: "-35% 0px -55% 0px", threshold: 0 });
    observedSections.forEach((s) => secIO.observe(s));
  }

  // Non-blocking Progressive Reveal (NEVER hides sections blank on fast scroll!)
  const revealTargets = $$(".band-head, .filter-tabs, .poster-inner, .dispatch-left, .dispatch-form, #reposGrid");
  revealTargets.forEach((el) => el.setAttribute("data-reveal", ""));
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("in-view");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0, rootMargin: "120px 0px 120px 0px" });
    revealTargets.forEach((el) => io.observe(el));
  }

  // Mobile nav (with outside-click, Escape, and resize cleanup)
  const menuBtn = $("#menuBtn");
  const nav = $("#nav");
  function setMenuOpen(open) {
    if (!nav || !menuBtn) return;
    nav.classList.toggle("open", open);
    menuBtn.setAttribute("aria-expanded", String(open));
    menuBtn.textContent = open ? "CLOSE" : "MENU";
  }
  menuBtn?.addEventListener("click", (e) => {
    e.stopPropagation();
    setMenuOpen(!nav.classList.contains("open"));
  });
  $$("#nav a").forEach((a) => a.addEventListener("click", () => setMenuOpen(false)));
  document.addEventListener("click", (e) => {
    if (nav?.classList.contains("open") && !e.target.closest("#header")) {
      setMenuOpen(false);
    }
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") setMenuOpen(false);
  });
  window.addEventListener("resize", () => {
    if (window.innerWidth > 980) setMenuOpen(false);
  }, { passive: true });

  // Interactive 5-Pillar Architecture Schematic
  function selectNode(id) {
    const data = SCHEMATIC_NODES[id];
    if (!data) return;
    $$(".node").forEach((b) => b.classList.toggle("active", b.dataset.node === id));
    $("#niFile").textContent = data.file;
    $("#niRole").textContent = data.role;
    $("#niDesc").textContent = data.desc;
    $("#niCode").textContent = data.code;
  }
  $$(".node").forEach((btn) => {
    btn.addEventListener("click", () => selectNode(btn.dataset.node));
  });
  selectNode("axum");

  // Render Repositories Ledger
  const reposGrid = $("#reposGrid");
  if (reposGrid) {
    reposGrid.innerHTML = REPOS.map((r) => `
      <a class="rl-card" href="${r.url}" target="_blank" rel="noopener">
        <div class="rl-meta">
          <span>${r.idx}</span>
          <span>${r.meta}</span>
        </div>
        <div class="rl-name">${r.name}</div>
        <p class="rl-desc">${r.desc}</p>
        <div class="rl-cta">
          <span>RUST / OPEN SOURCE</span>
          <span>OPEN REPO ↗</span>
        </div>
      </a>
    `).join("");
  }

  // Catalog Index / Grid View + Filtering + '/' Keyboard Shortcut
  const container = $("#catalogContainer");
  const emptyState = $("#emptyState");
  const searchInput = $("#searchInput");
  const countAll = $("#countAll");
  let activeFilter = "all";
  let viewMode = "list";

  if (countAll) countAll.textContent = String(EPISODES.length);

  function renderCatalog() {
    const q = (searchInput?.value || "").trim().toLowerCase();
    const list = EPISODES.filter((ep) => {
      if (activeFilter !== "all" && ep.series !== activeFilter) return false;
      if (!q) return true;
      return `${ep.title} ${ep.sub} ${ep.seriesLabel} ${ep.tags.join(" ")}`.toLowerCase().includes(q);
    });

    if (list.length === 0) {
      container.innerHTML = "";
      emptyState.classList.remove("hidden");
      return;
    }

    emptyState.classList.add("hidden");
    container.className = viewMode === "list" ? "catalog-list" : "catalog-grid";

    if (viewMode === "list") {
      container.innerHTML = list.map((ep) => `
        <div class="idx-row" data-idx="${EPISODES.indexOf(ep)}">
          <span class="ir-num">${ep.no}</span>
          <div>
            <div class="ir-title">${ep.title}</div>
            <div class="ir-sub">${ep.sub}</div>
          </div>
          <span class="ir-series">${ep.seriesLabel}</span>
          <span class="ir-dur">${ep.duration}</span>
          <span class="ir-act">INSPECT &rarr;</span>
        </div>
      `).join("");
    } else {
      container.innerHTML = list.map((ep) => `
        <div class="bp-card" data-idx="${EPISODES.indexOf(ep)}">
          <div>
            <div class="bp-top">
              <span>${ep.no} &mdash; ${ep.seriesLabel}</span>
              <span>${ep.duration}</span>
            </div>
            <h3 class="bp-title" style="margin-top:16px">${ep.title}</h3>
            <p class="bp-desc">${ep.sub}</p>
          </div>
          <div>
            <div class="bp-tags" style="margin-bottom:16px">
              ${ep.tags.map((t) => `<span>${t}</span>`).join("")}
            </div>
            <div class="bp-foot">
              <span class="mono" style="color:var(--ink-mute)">4K UHD</span>
              <span class="bp-open">OPEN DOSSIER &rarr;</span>
            </div>
          </div>
        </div>
      `).join("");
    }

    $$("[data-idx]", container).forEach((el) => {
      el.addEventListener("click", () => openDrawer(EPISODES[Number(el.dataset.idx)]));
    });
  }

  $$(".f-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      activeFilter = tab.dataset.filter;
      $$(".f-tab").forEach((t) => t.classList.toggle("active", t === tab));
      renderCatalog();
    });
  });

  $$(".view-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      viewMode = btn.dataset.view;
      $$(".view-btn").forEach((b) => b.classList.toggle("active", b === btn));
      renderCatalog();
    });
  });

  searchInput?.addEventListener("input", renderCatalog);
  $("#clearSearchBtn")?.addEventListener("click", () => {
    if (searchInput) searchInput.value = "";
    activeFilter = "all";
    $$(".f-tab").forEach((t) => t.classList.toggle("active", t.dataset.filter === "all"));
    renderCatalog();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "/" && document.activeElement !== searchInput && !e.target.closest("input,textarea,select")) {
      e.preventDefault();
      searchInput?.focus();
    } else if (e.key === "Escape") {
      closeDrawer();
    }
  });

  renderCatalog();

  // Slide-Over Dossier Drawer
  const backdrop = $("#drawerBackdrop");
  const drawerContent = $("#drawerContent");
  const drawerKicker = $("#drawerKicker");

  function openDrawer(ep) {
    drawerKicker.textContent = `INDEX ${ep.no} — ${ep.seriesLabel} (${ep.duration})`;
    drawerContent.innerHTML = `
      <h3 class="dw-title" id="drawerTitle">${ep.title}</h3>
      <p class="dw-desc">${ep.sub}</p>
      <span class="dw-label">KEY ENGINEERING TAKEAWAYS</span>
      <ul class="dw-list">
        ${ep.takeaways.map((t) => `<li><span>${t}</span></li>`).join("")}
      </ul>
      <span class="dw-label">LOCAL QUICKSTART</span>
      <div class="dw-cli">
        <code>$ ${ep.cli}</code>
        <button class="dw-copy" id="copyCliBtn" type="button">COPY</button>
      </div>
      <div class="dw-actions">
        <a href="${ep.ytUrl}" target="_blank" rel="noopener" class="btn-solid">WATCH ON YOUTUBE ↗</a>
        <a href="${ep.ghUrl}" target="_blank" rel="noopener" class="btn-outline">SOURCE CODE ↗</a>
      </div>
    `;
    backdrop.classList.remove("hidden");
    document.body.style.overflow = "hidden";

    $("#copyCliBtn")?.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(ep.cli);
        toast("COMMAND COPIED");
      } catch {
        toast("COPY FAILED — SELECT MANUALLY");
      }
    });
  }

  function closeDrawer() {
    backdrop.classList.add("hidden");
    document.body.style.overflow = "";
  }
  $("#drawerClose")?.addEventListener("click", closeDrawer);
  backdrop?.addEventListener("click", (e) => { if (e.target === backdrop) closeDrawer(); });

  // Toast
  const toastEl = $("#toast");
  let toastTimer = null;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.remove("hidden");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.add("hidden"), 2600);
  }

  // Web3Forms Dispatch Form
  const form = $("#contactForm");
  const statusEl = $("#formStatus");
  const submitBtn = $("#submitBtn");

  form?.addEventListener("submit", async (e) => {
    e.preventDefault();
    statusEl.className = "df-status mono";
    const name = $("#name").value.trim();
    const email = $("#email").value.trim();
    const message = $("#message").value.trim();

    if (!name || !email || !message) {
      statusEl.classList.add("err");
      statusEl.textContent = "ERROR: FILL NAME, EMAIL & MESSAGE.";
      return;
    }

    const key = SITE_CONFIG.WEB3FORMS_ACCESS_KEY;
    const isDemo = !key || key === "YOUR_WEB3FORMS_ACCESS_KEY";

    submitBtn.disabled = true;
    $(".btn-label", submitBtn).textContent = "SENDING...";

    if (isDemo) {
      await new Promise((r) => setTimeout(r, 600));
      form.reset();
      statusEl.classList.add("ok");
      statusEl.textContent = "OK: DEMO SENT — PLUG IN YOUR WEB3FORMS KEY IN data.js TO GO LIVE.";
      toast("DEMO DISPATCH CONFIRMED");
      submitBtn.disabled = false;
      $(".btn-label", submitBtn).textContent = "SEND DISPATCH";
      return;
    }

    try {
      const res = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        body: new FormData(form),
      });
      const data = await res.json();
      if (data.success) {
        form.reset();
        statusEl.classList.add("ok");
        statusEl.textContent = "OK: MESSAGE DELIVERED TO CODE PLUS.";
        toast("DISPATCH SENT");
      } else {
        statusEl.classList.add("err");
        statusEl.textContent = `ERROR: ${data.message || "TRY AGAIN."}`;
      }
    } catch {
      statusEl.classList.add("err");
      statusEl.textContent = "ERROR: NETWORK FAILURE.";
    } finally {
      submitBtn.disabled = false;
      $(".btn-label", submitBtn).textContent = "SEND DISPATCH";
    }
  });
})();
