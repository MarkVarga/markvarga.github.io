(function () {
  "use strict";

  var reducedMotion =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---------- Toast Helper ----------
  var toastEl = document.getElementById("toast");
  var toastTimer = null;
  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add("is-shown");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toastEl.classList.remove("is-shown");
    }, 2200);
  }

  // ---------- 1. Theme Toggle ----------
  var themeToggle = document.getElementById("theme-toggle");
  var themeColorMeta = document.getElementById("theme-color-meta");

  function toggleTheme() {
    var current = document.documentElement.getAttribute("data-theme") || "dark";
    var next = current === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    if (themeColorMeta) {
      themeColorMeta.setAttribute("content", next === "light" ? "#f5f2ea" : "#19161d");
    }
    try {
      localStorage.setItem("theme", next);
    } catch (e) {}
    showToast(next === "light" ? "Theme: Mango Sunlit Parchment (Light)" : "Theme: Mango Midnight Dusk (Dark)");
  }

  if (themeToggle) {
    themeToggle.addEventListener("click", toggleTheme);
  }

  // ---------- 2. Mobile Navigation Menu ----------
  var menuBtn = document.getElementById("mobile-menu-btn");
  var navLinks = document.getElementById("nav-links");
  if (menuBtn && navLinks) {
    menuBtn.addEventListener("click", function () {
      var isOpen = navLinks.classList.toggle("is-open");
      menuBtn.setAttribute("aria-expanded", String(isOpen));
    });

    navLinks.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        navLinks.classList.remove("is-open");
        menuBtn.setAttribute("aria-expanded", "false");
      });
    });
  }

  // ---------- 3. Scroll Reading Progress Bar ----------
  var progressBar = document.getElementById("scroll-progress");
  if (progressBar) {
    var scrollTicking = false;
    var updateScrollProgress = function () {
      var docHeight = document.documentElement.scrollHeight - window.innerHeight;
      var ratio = docHeight > 0 ? Math.min(1, Math.max(0, window.scrollY / docHeight)) : 0;
      progressBar.style.transform = "scaleX(" + ratio.toFixed(4) + ")";
      scrollTicking = false;
    };

    window.addEventListener(
      "scroll",
      function () {
        if (!scrollTicking) {
          scrollTicking = true;
          requestAnimationFrame(updateScrollProgress);
        }
      },
      { passive: true }
    );
    updateScrollProgress();
  }

  // ---------- 4. Spotlight Hover (Desktop Pointer Only) ----------
  var finePointer =
    window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  if (finePointer) {
    document.querySelectorAll(".spotlight").forEach(function (el) {
      var raf = null;
      el.addEventListener("pointermove", function (e) {
        if (raf) return;
        raf = requestAnimationFrame(function () {
          var rect = el.getBoundingClientRect();
          el.style.setProperty("--mx", e.clientX - rect.left + "px");
          el.style.setProperty("--my", e.clientY - rect.top + "px");
          raf = null;
        });
      });
    });
  }

  // ---------- 5. Role Lens Switcher ----------
  var mainEl = document.getElementById("main-content");
  var heroRoleEl = document.getElementById("hero-role");
  var heroSummaryEl = document.getElementById("hero-summary");
  var lensButtons = document.querySelectorAll("[data-lens-btn]");
  var lensTaggedEls = document.querySelectorAll("[data-lens-tags]");

  var LENS_CONTENT = {
    all: {
      role: "Senior Software Engineer · Creator of Mango Editor · AI-Native · Full Stack",
      summary:
        '6+ years designing, modernizing, and testing enterprise web applications across <strong>healthcare, insurance, aviation, digital signing, and telecom</strong>. Specialized in <strong>TypeScript, React, Node.js, and C#/.NET</strong>—combining deep frontend architecture, Playwright test engineering, and disciplined <strong>agentic AI workflows</strong> to ship high-reliability systems faster.'
    },
    ai: {
      role: "AI-Native Software Engineer · Agentic Workflows · TypeScript",
      summary:
        'Treats AI as an engineering system rather than autocomplete: runs a customized <strong>Claude Code harness</strong> with purpose-built subagents, skills, hooks, and model-tiered delegation (Haiku / Sonnet / Opus). Delivered <strong>800+ class-to-hooks conversions</strong>, an <strong>AI clinical assistant frontend</strong>, and local <strong>Ollama RAG</strong> prototypes.'
    },
    fullstack: {
      role: "Full Stack Software Engineer · React · Node.js · TypeScript · C#/.NET",
      summary:
        'Owns enterprise web features end to end across <strong>React 19, TypeScript, TanStack Query, Node.js/Express, and C#/.NET</strong>. Led large-scale modernizations—cutting builds <strong>5× faster</strong> (Webpack → Vite 6), migrating Jest → Vitest, and modernizing legacy desktop workflows for healthcare and insurance.'
    },
    sdet: {
      role: "Software Development Engineer in Test · Playwright · TypeScript",
      summary:
        'Developer-first quality engineer who built a <strong>90+ test Playwright suite</strong> from scratch replacing Robot Framework (~2× faster runs), designed <strong>QA sign-off reports</strong> with videos and Excel exports, hardened <strong>Azure DevOps CI gates</strong>, and root-causes flaky tests across UI, API, and backend.'
    }
  };

  function setRoleLens(lens, silent) {
    if (!LENS_CONTENT[lens] || !mainEl) return;
    mainEl.setAttribute("data-active-lens", lens);

    if (heroRoleEl) heroRoleEl.textContent = LENS_CONTENT[lens].role;
    if (heroSummaryEl) heroSummaryEl.innerHTML = LENS_CONTENT[lens].summary;

    lensButtons.forEach(function (btn) {
      var active = btn.getAttribute("data-lens-btn") === lens;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", String(active));
    });

    lensTaggedEls.forEach(function (el) {
      el.classList.remove("lens-match", "lens-dim");
      if (lens === "all") return;
      var tags = (el.getAttribute("data-lens-tags") || "").split(/\s+/);
      if (tags.indexOf(lens) !== -1) {
        el.classList.add("lens-match");
      } else {
        el.classList.add("lens-dim");
      }
    });

    if (!silent) {
      var labels = { all: "Overview", ai: "AI-Native", fullstack: "Full Stack", sdet: "SDET / QA" };
      showToast("Lens: " + labels[lens]);
    }
  }

  lensButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      setRoleLens(btn.getAttribute("data-lens-btn"), false);
    });
  });

  // ---------- 6. Interactive AI Agent Harness ----------
  var HARNESS_SCENARIOS = {
    migration: {
      outcome: "Outcome: 800+ components migrated · 0 regressions",
      steps: [
        {
          step: "STEP 01",
          tier: "Haiku",
          tierClass: "tier-haiku",
          title: "Code Locator Subagent",
          perm: "tools: read-only · grep / glob",
          detail:
            "Scans the legacy React tree to map class components, lifecycle methods, MobX decorators, and prop interfaces without polluting the main context window."
        },
        {
          step: "STEP 02",
          tier: "Sonnet",
          tierClass: "tier-sonnet",
          title: "Recipe Minion Subagent",
          perm: "tools: scoped edit + verify cmd",
          detail:
            "Applies one deterministic class-to-hooks recipe across bounded batches of files, preserving observer/MobX semantics and strict TypeScript types."
        },
        {
          step: "STEP 03",
          tier: "Opus + Gate",
          tierClass: "tier-opus",
          title: "Type-Check, Vitest & Audit",
          perm: "gate: tsc --noEmit · vitest · review",
          detail:
            "Every batch passes strict TypeScript checks and Vitest suites before Opus audits edge cases and lifecycle hooks enforce clean session boundaries."
        }
      ]
    },
    playwright: {
      outcome: "Outcome: 90+ E2E tests · ~2× faster · QA sign-off ready",
      steps: [
        {
          step: "STEP 01",
          tier: "Haiku",
          tierClass: "tier-haiku",
          title: "Log & Trace Triager",
          perm: "tools: read-only · logs / traces",
          detail:
            "Ingests Azure DevOps CI logs, Playwright traces, and failure screenshots to cluster flaky specs by root cause (timing, auth, or API latency)."
        },
        {
          step: "STEP 02",
          tier: "Sonnet",
          tierClass: "tier-sonnet",
          title: "Fixture & Spec Stabilizer",
          perm: "tools: scoped edit · spec files",
          detail:
            "Replaces brittle waits with deterministic locators and production-build test targets—cutting slowest screen loads from 34s down to 10s."
        },
        {
          step: "STEP 03",
          tier: "QA Gate",
          tierClass: "tier-gate",
          title: "Tester-Facing Acceptance Report",
          perm: "output: videos · notes · Excel export",
          detail:
            "Runs 35+ specs and generates a structured report with per-step notes, flakiness explanations, video recordings, and Excel data exports for QA sign-off."
        }
      ]
    },
    rag: {
      outcome: "Outcome: Zero API keys · persistent cross-session memory",
      steps: [
        {
          step: "STEP 01",
          tier: "MCP",
          tierClass: "tier-gate",
          title: "Obsidian Spec Vault",
          perm: "protocol: Model Context Protocol",
          detail:
            "Pulls architecture notes, domain specs, and known gotchas directly from an Obsidian knowledge vault into the session via MCP."
        },
        {
          step: "STEP 02",
          tier: "Ollama",
          tierClass: "tier-haiku",
          title: "Local Embedding Retrieval",
          perm: "runtime: local Ollama + React/MobX",
          detail:
            "Embeds and retrieves relevant documentation locally using Ollama behind a React + MobX client paired with Claude CLI—no external API keys required."
        },
        {
          step: "STEP 03",
          tier: "Hooks",
          tierClass: "tier-opus",
          title: "Continuity & Handoff Skills",
          perm: "guardrails: 1-task/session · memory",
          detail:
            "Lifecycle hooks enforce one-task-per-session focus (plus a write-blocking tutor mode), while handoff/pickup skills persist decisions across sessions."
        }
      ]
    }
  };

  var harnessPipeline = document.getElementById("harness-pipeline");
  var harnessFooter = document.getElementById("harness-footer");
  var harnessTabs = document.querySelectorAll("[data-scenario]");
  var harnessStepBtn = document.getElementById("harness-step-btn");
  var activeScenario = "migration";
  var activeStepIdx = 0;

  function renderHarness() {
    if (!harnessPipeline || !harnessFooter) return;
    var data = HARNESS_SCENARIOS[activeScenario];
    if (!data) return;

    harnessPipeline.innerHTML = data.steps
      .map(function (s, idx) {
        var activeClass = idx === activeStepIdx ? " is-active" : "";
        return (
          '<button type="button" class="harness-node' +
          activeClass +
          '" data-step-idx="' +
          idx +
          '" aria-pressed="' +
          String(idx === activeStepIdx) +
          '">' +
          '<div class="node-head">' +
          '<span class="node-step">' +
          s.step +
          "</span>" +
          '<span class="node-tier ' +
          s.tierClass +
          '">' +
          s.tier +
          "</span>" +
          "</div>" +
          "<h4>" +
          s.title +
          "</h4>" +
          '<span class="node-perm">' +
          s.perm +
          "</span>" +
          "</button>"
        );
      })
      .join("");

    var currentStep = data.steps[activeStepIdx];
    harnessFooter.innerHTML =
      "<div><strong>" +
      currentStep.title +
      ":</strong> " +
      currentStep.detail +
      '</div><span class="harness-outcome">' +
      data.outcome +
      "</span>";

    harnessPipeline.querySelectorAll("[data-step-idx]").forEach(function (node) {
      node.addEventListener("click", function () {
        activeStepIdx = Number(node.getAttribute("data-step-idx"));
        renderHarness();
      });
    });
  }

  harnessTabs.forEach(function (tab) {
    tab.addEventListener("click", function () {
      activeScenario = tab.getAttribute("data-scenario");
      activeStepIdx = 0;
      harnessTabs.forEach(function (t) {
        var sel = t === tab;
        t.classList.toggle("is-active", sel);
        t.setAttribute("aria-selected", String(sel));
      });
      renderHarness();
    });
  });

  if (harnessStepBtn) {
    harnessStepBtn.addEventListener("click", function () {
      var steps = HARNESS_SCENARIOS[activeScenario].steps;
      activeStepIdx = (activeStepIdx + 1) % steps.length;
      renderHarness();
    });
  }

  renderHarness();

  // ---------- 7. Animated Metric Counters ----------
  var metricEls = document.querySelectorAll("[data-count]");
  if (!reducedMotion && "IntersectionObserver" in window && metricEls.length) {
    var counterObserver = new IntersectionObserver(
      function (entries, observer) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          var el = entry.target;
          var target = Number(el.getAttribute("data-count"));
          var suffix = el.getAttribute("data-suffix") || "";
          var duration = 700;
          var start = performance.now();

          function tick(now) {
            var p = Math.min(1, (now - start) / duration);
            var eased = 1 - Math.pow(1 - p, 3);
            var val = Math.round(target * eased);
            el.textContent = val + suffix;
            if (p < 1) {
              requestAnimationFrame(tick);
            } else {
              el.textContent = target + suffix;
            }
          }
          requestAnimationFrame(tick);
          observer.unobserve(el);
        });
      },
      { threshold: 0.4 }
    );

    metricEls.forEach(function (el) {
      counterObserver.observe(el);
    });
  }

  // ---------- 8. Copy Email ----------
  var copyBtn = document.getElementById("copy-email-btn");
  var copyLabel = document.getElementById("copy-email-label");

  function copyEmail() {
    var email = "vargamarklevente@gmail.com";
    var onCopied = function () {
      if (copyLabel) {
        copyLabel.textContent = "Copied!";
        setTimeout(function () {
          copyLabel.textContent = "Copy Email";
        }, 2000);
      }
      showToast("Email copied to clipboard");
    };

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(email).then(onCopied).catch(function () {
        fallbackCopy(email, onCopied);
      });
    } else {
      fallbackCopy(email, onCopied);
    }
  }

  if (copyBtn) {
    copyBtn.addEventListener("click", copyEmail);
  }

  function fallbackCopy(text, cb) {
    var textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();
    try {
      document.execCommand("copy");
      cb();
    } catch (e) {}
    document.body.removeChild(textarea);
  }

  // ---------- 9. Command Palette (⌘K / Ctrl+K) ----------
  var cmdBackdrop = document.getElementById("cmd-backdrop");
  var cmdInput = document.getElementById("cmd-input");
  var cmdList = document.getElementById("cmd-list");
  var cmdOpenBtn = document.getElementById("cmd-open-btn");
  var cmdCloseBtn = document.getElementById("cmd-close-btn");
  var lastFocus = null;
  var selectedCmdIdx = 0;

  var COMMANDS = [
    { group: "Navigate", label: "Core Pillars", sub: "#focus", run: function () { jumpTo("#focus"); } },
    { group: "Navigate", label: "Professional Experience", sub: "#experience", run: function () { jumpTo("#experience"); } },
    { group: "Navigate", label: "Featured Open Source — Mango Editor", sub: "#projects", run: function () { jumpTo("#projects"); } },
    { group: "Navigate", label: "Interactive AI Harness", sub: "#ai-practice", run: function () { jumpTo("#ai-practice"); } },
    { group: "Navigate", label: "Technical Stack & Education", sub: "#skills", run: function () { jumpTo("#skills"); } },
    { group: "Navigate", label: "Contact", sub: "#contact", run: function () { jumpTo("#contact"); } },
    { group: "Role Lens", label: "View: Overview (All)", sub: "lens", run: function () { setRoleLens("all", false); } },
    { group: "Role Lens", label: "View: AI-Native Engineer", sub: "lens", run: function () { setRoleLens("ai", false); } },
    { group: "Role Lens", label: "View: Full Stack Engineer", sub: "lens", run: function () { setRoleLens("fullstack", false); } },
    { group: "Role Lens", label: "View: SDET / Quality Engineer", sub: "lens", run: function () { setRoleLens("sdet", false); } },
    { group: "Actions", label: "Toggle Theme (Mango Midnight Dusk / Sunlit Parchment)", sub: "theme", run: toggleTheme },
    { group: "Actions", label: "Replay Cinematic Intro", sub: "hype", run: function () { openIntro(false); } },
    { group: "Actions", label: "Copy Email Address", sub: "vargamarklevente@gmail.com", run: copyEmail },
    { group: "Actions", label: "Open LinkedIn Profile", sub: "external", run: function () { window.open("https://www.linkedin.com/in/markleventevarga/", "_blank", "noopener,noreferrer"); } },
    { group: "Actions", label: "Open GitHub Profile", sub: "external", run: function () { window.open("https://github.com/MarkVarga", "_blank", "noopener,noreferrer"); } },
    { group: "Actions", label: "Open Mango Editor on GitHub", sub: "external", run: function () { window.open("https://github.com/MarkVarga/mango-editor", "_blank", "noopener,noreferrer"); } }
  ];

  // Toggle Mango preview image vs interactive demo GIF
  var mangoMediaBtns = document.querySelectorAll("[data-mango-media]");
  var mangoImg = document.querySelector(".project-media img");
  if (mangoMediaBtns.length && mangoImg) {
    mangoMediaBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var src = btn.getAttribute("data-mango-media");
        if (src) mangoImg.setAttribute("src", src);
        mangoMediaBtns.forEach(function (b) { b.classList.toggle("is-active", b === btn); });
      });
    });
  }

  function jumpTo(selector) {
    var target = document.querySelector(selector);
    if (target) target.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth" });
  }

  function getFilteredCommands(query) {
    var q = (query || "").trim().toLowerCase();
    if (!q) return COMMANDS;
    return COMMANDS.filter(function (c) {
      return (c.label + " " + c.group + " " + c.sub).toLowerCase().indexOf(q) !== -1;
    });
  }

  function renderCommands() {
    if (!cmdList || !cmdInput) return;
    var items = getFilteredCommands(cmdInput.value);
    if (!items.length) {
      cmdList.innerHTML = '<div class="cmd-empty">No matching commands</div>';
      return;
    }
    if (selectedCmdIdx >= items.length) selectedCmdIdx = 0;

    var html = "";
    var lastGroup = "";
    items.forEach(function (item, idx) {
      if (item.group !== lastGroup) {
        lastGroup = item.group;
        html += '<div class="cmd-group-label">' + item.group + "</div>";
      }
      var sel = idx === selectedCmdIdx ? " is-selected" : "";
      html +=
        '<button type="button" class="cmd-item' +
        sel +
        '" role="option" aria-selected="' +
        String(idx === selectedCmdIdx) +
        '" data-cmd-idx="' +
        idx +
        '">' +
        "<span>" +
        item.label +
        '</span><span class="cmd-item-sub">' +
        item.sub +
        "</span></button>";
    });

    cmdList.innerHTML = html;
    cmdList.querySelectorAll("[data-cmd-idx]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var idx = Number(btn.getAttribute("data-cmd-idx"));
        executeCommand(items[idx]);
      });
    });
  }

  function executeCommand(cmd) {
    if (!cmd) return;
    closePalette();
    cmd.run();
  }

  function openPalette() {
    if (!cmdBackdrop || !cmdInput) return;
    lastFocus = document.activeElement;
    cmdBackdrop.hidden = false;
    cmdInput.value = "";
    selectedCmdIdx = 0;
    renderCommands();
    cmdInput.focus();
    document.body.style.overflow = "hidden";
  }

  function closePalette() {
    if (!cmdBackdrop) return;
    cmdBackdrop.hidden = true;
    document.body.style.overflow = "";
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  if (cmdOpenBtn) cmdOpenBtn.addEventListener("click", openPalette);
  if (cmdCloseBtn) cmdCloseBtn.addEventListener("click", closePalette);
  if (cmdBackdrop) {
    cmdBackdrop.addEventListener("click", function (e) {
      if (e.target === cmdBackdrop) closePalette();
    });
  }

  if (cmdInput) {
    cmdInput.addEventListener("input", function () {
      selectedCmdIdx = 0;
      renderCommands();
    });
  }

  document.addEventListener("keydown", function (e) {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      if (cmdBackdrop && cmdBackdrop.hidden) {
        openPalette();
      } else {
        closePalette();
      }
      return;
    }

    if (!cmdBackdrop || cmdBackdrop.hidden) return;

    var items = getFilteredCommands(cmdInput ? cmdInput.value : "");
    if (e.key === "Escape") {
      e.preventDefault();
      closePalette();
    } else if (e.key === "ArrowDown" && items.length) {
      e.preventDefault();
      selectedCmdIdx = (selectedCmdIdx + 1) % items.length;
      renderCommands();
      var activeEl = cmdList.querySelector(".is-selected");
      if (activeEl) activeEl.scrollIntoView({ block: "nearest" });
    } else if (e.key === "ArrowUp" && items.length) {
      e.preventDefault();
      selectedCmdIdx = (selectedCmdIdx - 1 + items.length) % items.length;
      renderCommands();
      var activeUp = cmdList.querySelector(".is-selected");
      if (activeUp) activeUp.scrollIntoView({ block: "nearest" });
    } else if (e.key === "Enter" && items.length) {
      e.preventDefault();
      executeCommand(items[selectedCmdIdx]);
    }
  });

  // ---------- 10. Scroll Reveal ----------
  var revealEls = document.querySelectorAll(".reveal");
  if (!reducedMotion && "IntersectionObserver" in window && revealEls.length) {
    var revealObserver = new IntersectionObserver(
      function (entries, observer) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -24px 0px" }
    );

    revealEls.forEach(function (el) {
      revealObserver.observe(el);
    });
  } else {
    revealEls.forEach(function (el) {
      el.classList.add("is-visible");
    });
  }

  // ---------- 11. Active Section Highlighting in Nav ----------
  var sections = document.querySelectorAll("main section[id]");
  var navAnchors = document.querySelectorAll(".nav-links a[href^='#']");
  if ("IntersectionObserver" in window && sections.length && navAnchors.length) {
    var sectionObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            var id = entry.target.getAttribute("id");
            navAnchors.forEach(function (a) {
              a.classList.toggle("active", a.getAttribute("href") === "#" + id);
            });
          }
        });
      },
      { rootMargin: "-35% 0px -55% 0px" }
    );

    sections.forEach(function (sec) {
      sectionObserver.observe(sec);
    });
  }

  // ---------- 12. Dynamic Footer Year ----------
  var yearEl = document.getElementById("year");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  // ---------- 13. Entry Choice & Cinematic Hype Intro ----------
  var introOverlay = document.getElementById("intro-overlay");
  var introChoice = document.getElementById("intro-choice");
  var introCinema = document.getElementById("intro-cinema");
  var introStartHypeBtn = document.getElementById("intro-start-hype");
  var introGoCvBtn = document.getElementById("intro-go-cv");
  var introSkipBtn = document.getElementById("intro-skip-btn");
  var introSoundBtn = document.getElementById("intro-sound-btn");
  var introSoundLabel = document.getElementById("intro-sound-label");
  var footerReplayBtn = document.getElementById("footer-replay-btn");
  var cinemaProgressFill = document.getElementById("cinema-progress-fill");
  var cinemaBeats = introCinema ? Array.prototype.slice.call(introCinema.querySelectorAll(".cinema-beat")) : [];

  var BEAT_DURATIONS = [2000, 2200, 2300, 2600, 2100];
  var introState = "closed"; // closed | choice | playing
  var currentBeat = -1;
  var beatTimer = null;
  var soundEnabled = false;
  var audioCtx = null;

  function ensureAudio() {
    if (!audioCtx) {
      var Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) audioCtx = new Ctx();
    }
    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume().catch(function () {});
    }
  }

  function playBeatSound(beatIndex) {
    if (!soundEnabled) return;
    ensureAudio();
    if (!audioCtx) return;

    var now = audioCtx.currentTime;
    var master = audioCtx.createGain();
    master.gain.setValueAtTime(0.0001, now);
    master.connect(audioCtx.destination);

    // Subtle cinematic Kanagawa synth chords per beat
    var chords = [
      [110, 164.81],             // Beat 0: A2 + E3 deep swell
      [98, 146.83],              // Beat 1: G2 + D3 cool tension
      [130.81, 196, 246.94],     // Beat 2: Cmaj7 lift
      [146.83, 220, 293.66],     // Beat 3: D5 impact punch
      [110, 164.81, 220, 329.63] // Beat 4: A power chord title reveal
    ];

    var freqs = chords[beatIndex] || chords[0];
    var dur = beatIndex === 4 ? 1.8 : 1.1;

    master.gain.exponentialRampToValueAtTime(0.11, now + 0.08);
    master.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    freqs.forEach(function (freq) {
      var osc = audioCtx.createOscillator();
      var filter = audioCtx.createBiquadFilter();
      osc.type = beatIndex === 3 ? "sawtooth" : "triangle";
      osc.frequency.setValueAtTime(freq, now);
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(beatIndex === 4 ? 1100 : 620, now);
      osc.connect(filter);
      filter.connect(master);
      osc.start(now);
      osc.stop(now + dur + 0.05);
    });
  }

  function setSoundEnabled(next) {
    soundEnabled = Boolean(next);
    if (soundEnabled) ensureAudio();
    if (introSoundBtn) introSoundBtn.setAttribute("aria-pressed", String(soundEnabled));
    if (introSoundLabel) introSoundLabel.textContent = soundEnabled ? "Sound: On" : "Sound: Off";
  }

  if (introSoundBtn) {
    introSoundBtn.addEventListener("click", function (e) {
      e.stopPropagation();
      setSoundEnabled(!soundEnabled);
    });
  }

  function clearIntroTimers() {
    if (beatTimer) {
      clearTimeout(beatTimer);
      beatTimer = null;
    }
  }

  function markIntroSeen() {
    try {
      sessionStorage.setItem("mv_intro_seen", "1");
    } catch (e) {}
  }

  function closeIntro() {
    if (!introOverlay || introState === "closed") return;
    clearIntroTimers();
    introState = "closed";
    markIntroSeen();
    introOverlay.classList.add("is-exiting");
    document.body.style.overflow = "";
    setTimeout(function () {
      introOverlay.hidden = true;
      introOverlay.classList.remove("is-exiting", "is-playing");
      if (introChoice) introChoice.hidden = false;
      if (introCinema) introCinema.hidden = true;
      cinemaBeats.forEach(function (b) {
        b.classList.remove("is-active", "is-leaving");
      });
      if (cinemaProgressFill) cinemaProgressFill.style.width = "0%";
    }, 520);
  }

  function showBeat(index) {
    clearIntroTimers();
    if (index >= cinemaBeats.length) {
      closeIntro();
      return;
    }

    if (currentBeat >= 0 && cinemaBeats[currentBeat]) {
      cinemaBeats[currentBeat].classList.remove("is-active");
      cinemaBeats[currentBeat].classList.add("is-leaving");
    }

    currentBeat = index;
    var beatEl = cinemaBeats[currentBeat];
    if (beatEl) {
      beatEl.classList.remove("is-leaving");
      // Force reflow so rapid-fire slam animations replay cleanly on Replay Intro
      void beatEl.offsetWidth;
      beatEl.classList.add("is-active");
    }

    playBeatSound(currentBeat);

    if (cinemaProgressFill) {
      var pct = ((currentBeat + 1) / cinemaBeats.length) * 100;
      cinemaProgressFill.style.width = pct + "%";
    }

    beatTimer = setTimeout(function () {
      showBeat(currentBeat + 1);
    }, BEAT_DURATIONS[currentBeat] || 2000);
  }

  function startHypeSequence() {
    if (!introOverlay || !introChoice || !introCinema) return;
    introState = "playing";
    currentBeat = -1;
    introChoice.hidden = true;
    introCinema.hidden = false;
    introOverlay.classList.add("is-playing");
    cinemaBeats.forEach(function (b) {
      b.classList.remove("is-active", "is-leaving");
    });
    showBeat(0);
  }

  function openIntro(autoPlayHype) {
    if (!introOverlay || !introChoice || !introCinema) return;
    clearIntroTimers();
    introOverlay.hidden = false;
    introOverlay.classList.remove("is-exiting", "is-playing");
    document.body.style.overflow = "hidden";

    if (autoPlayHype) {
      startHypeSequence();
    } else {
      introState = "choice";
      introChoice.hidden = false;
      introCinema.hidden = true;
      if (introStartHypeBtn) introStartHypeBtn.focus();
    }
  }

  if (introStartHypeBtn) {
    introStartHypeBtn.addEventListener("click", startHypeSequence);
  }
  if (introGoCvBtn) {
    introGoCvBtn.addEventListener("click", closeIntro);
  }
  if (introSkipBtn) {
    introSkipBtn.addEventListener("click", function (e) {
      e.stopPropagation();
      closeIntro();
    });
  }
  if (introCinema) {
    introCinema.addEventListener("click", function () {
      if (introState === "playing") showBeat(currentBeat + 1);
    });
  }
  if (footerReplayBtn) {
    footerReplayBtn.addEventListener("click", function () {
      openIntro(false);
    });
  }

  document.addEventListener("keydown", function (e) {
    if (introState === "closed") return;
    if (e.key === "Escape") {
      e.preventDefault();
      closeIntro();
    } else if (introState === "choice" && e.key === "Enter") {
      if (document.activeElement !== introGoCvBtn && document.activeElement !== introSkipBtn && document.activeElement !== introSoundBtn) {
        e.preventDefault();
        startHypeSequence();
      }
    } else if (introState === "playing" && (e.key === " " || e.key === "ArrowRight")) {
      e.preventDefault();
      showBeat(currentBeat + 1);
    }
  });

  // Show Entry Choice once per browser session (unless ?skip=1 or hash deep-link)
  (function initIntroOnLoad() {
    var seen = false;
    try {
      seen = sessionStorage.getItem("mv_intro_seen") === "1";
    } catch (e) {}
    var hasSectionHash = window.location.hash && window.location.hash.length > 1;
    if (!seen && !hasSectionHash && introOverlay) {
      openIntro(false);
    }
  })();
})();
