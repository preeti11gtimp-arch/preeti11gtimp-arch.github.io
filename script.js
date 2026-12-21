(function () {
  "use strict";

  const PIPELINE_STAGES = {
    design: {
      title: "Design & AI Validation",
      tag: "Stage 01",
      desc: "AI-assisted test design, test data generation and validation, and requirement traceability for multi-level workflows.",
      tools: "Prompt engineering · Edge-case coverage · Test planning"
    },
    ui: {
      title: "UI & Mobile",
      tag: "Stage 02",
      desc: "Functional, regression, cross-browser and native mobile verification across desktop and handset platforms.",
      tools: "Playwright · Selenium WebDriver (Java) · SeeTest · Chrome & Edge"
    },
    api: {
      title: "API & Data",
      tag: "Stage 03",
      desc: "Automated REST API regression checks and back-end database validation using structured SQL and PL/SQL queries.",
      tools: "REST Assured · Postman · Newman · SQL & PL/SQL"
    },
    sec: {
      title: "Performance & Security",
      tag: "Stage 04",
      desc: "Performance testing and API security capability covering load checks and API risk standards.",
      tools: "Apache JMeter · OWASP API Security Top 10"
    },
    ci: {
      title: "CI/CD & Defect Gate",
      tag: "Stage 05",
      desc: "Version-controlled regression suites executed in CI pipelines alongside Agile defect triage and status reporting.",
      tools: "Git · Jenkins · GitHub Actions · Docker · JIRA & Zephyr"
    }
  };

  // Strict factual mapping verified line-by-line against Preeti Gupta's resume.
  const ROLE_META = {
    citi: { label: "Citi Credit Risk", company: "IRIS Software | Citi Credit Risk", domain: "banking" },
    emdd: { label: "EmDD", company: "IRIS Software | Employee Due Diligence (EmDD)", domain: "compliance" },
    jnj: { label: "Johnson & Johnson", company: "Johnson & Johnson | Protocol Management", domain: "healthcare" },
    quest: { label: "Quest Diagnostics", company: "Quest Diagnostics, USA | Healthcare Portal & Care360", domain: "healthcare" },
    mcdonalds: { label: "McDonald’s, USA", company: "McDonald’s, USA", domain: "retail" },
    bt: { label: "BT Financial Group", company: "BT Financial Group, Australia", domain: "banking" },
    elsevier: { label: "Elsevier (Evolve Reach)", company: "Elsevier Inc., USA | Evolve Reach", domain: "publishing" }
  };

  const SKILL_TO_ROLES = {
    "JIRA": ["citi", "emdd", "jnj", "mcdonalds", "bt", "elsevier"],
    "Zephyr": ["citi"],
    "Playwright": ["citi"],
    "REST Assured": ["citi"],
    "Postman": ["citi"],
    "Newman": ["citi"],
    "Git": ["citi"],
    "SQL": ["citi"],
    "PL/SQL": ["citi"],
    "Database testing": ["citi"],
    "SharePoint": ["emdd", "mcdonalds", "bt"],
    "Quality Center": ["jnj", "quest", "bt", "elsevier"],
    "QAComplete": ["jnj", "quest"],
    "SeeTest": ["jnj", "quest"],
    "Bugzilla": ["jnj"],
    "TFS": ["jnj"],
    "Rally": ["quest"],
    "Adobe CQ5": ["mcdonalds"],
    "Mantis": ["elsevier"],
    "AI-assisted test design": ["citi"],
    "Java": ["citi", "mcdonalds"],
    "Functional": ["citi", "emdd", "jnj", "quest", "bt", "elsevier"],
    "Regression": ["citi", "emdd", "jnj", "quest", "bt", "elsevier"],
    "System": ["emdd", "jnj", "quest", "bt", "elsevier"],
    "Smoke & sanity": ["citi", "jnj"],
    "Mobile testing": ["jnj", "quest", "mcdonalds"],
    "Cross-browser": ["citi", "emdd", "jnj", "quest", "bt", "elsevier"],
    "Android": ["mcdonalds"],
    "iOS": ["mcdonalds"],
    "Windows": ["mcdonalds"],
    "macOS": ["mcdonalds"],
    "Chrome": ["citi", "quest"],
    "Edge": ["citi", "quest"],
    "Agile/Scrum": ["citi", "jnj"],
    "Test planning": ["jnj", "quest", "elsevier"],
    "Defect triage and management": ["jnj"],
    "Status reporting": ["quest", "mcdonalds", "elsevier"]
  };

  const DOMAIN_LABELS = {
    all: "All",
    banking: "Banking & finance",
    compliance: "Compliance",
    healthcare: "Healthcare",
    retail: "Retail",
    publishing: "Publishing"
  };

  const header = document.getElementById("site-header");
  const navLinks = Array.from(document.querySelectorAll(".site-nav a[href^='#']"));
  const roleCards = Array.from(document.querySelectorAll(".role-card"));
  const filterButtons = Array.from(document.querySelectorAll(".filter-tab"));
  const filterStatus = document.getElementById("filter-status");
  const spanSegments = Array.from(document.querySelectorAll(".span-seg"));
  const spanReadout = document.getElementById("span-readout");
  const defaultSpanText = spanReadout ? spanReadout.textContent : "";

  const expSkillBanner = document.getElementById("exp-skill-banner");
  const expSkillBannerText = document.getElementById("exp-skill-banner-text");

  const explorerConsole = document.getElementById("skill-explorer");
  const explorerTitle = document.getElementById("explorer-title");
  const explorerDetail = document.getElementById("explorer-detail");
  const explorerMatches = document.getElementById("explorer-matches");
  const explorerJumpExp = document.getElementById("explorer-jump-exp");
  const explorerClear = document.getElementById("explorer-clear");

  const allSkillTriggers = Array.from(document.querySelectorAll("[data-skill]"));
  const skillChips = Array.from(document.querySelectorAll(".skill-token[data-skill]"));
  const quickTools = Array.from(document.querySelectorAll("[data-quick-skill]"));
  const clearButtons = Array.from(document.querySelectorAll("[data-clear-skill]"));

  let activeDomain = "all";
  let activeSkill = null;

  function prefersReducedMotion() {
    return window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  // Sticky header border on scroll
  function updateHeaderScroll() {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 12);
  }
  updateHeaderScroll();
  window.addEventListener("scroll", updateHeaderScroll, { passive: true });

  // Active section scroll-spy for header wayfinding
  const trackedSections = navLinks
    .map((link) => {
      const id = link.getAttribute("href").slice(1);
      return { link, el: document.getElementById(id) };
    })
    .filter((entry) => entry.el);

  if (trackedSections.length > 0 && "IntersectionObserver" in window) {
    const spyObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const activeId = entry.target.id;
          navLinks.forEach((link) => {
            const matches = link.getAttribute("href") === `#${activeId}`;
            link.classList.toggle("is-current", matches);
            if (matches) {
              link.setAttribute("aria-current", "location");
            } else {
              link.removeAttribute("aria-current");
            }
          });
        });
      },
      { rootMargin: "-30% 0px -55% 0px", threshold: 0 }
    );
    trackedSections.forEach((item) => spyObserver.observe(item.el));
  }

  // Pause hero pipeline loop when offscreen
  const pipelineSection = document.querySelector(".hero-pipeline");
  if (pipelineSection && "IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          pipelineSection.classList.toggle("pipeline-offscreen", !entry.isIntersecting);
        });
      },
      { threshold: 0.05 }
    );
    observer.observe(pipelineSection);
  }

  // Interactive Verification Pipeline stages
  const pipeNodes = Array.from(document.querySelectorAll(".pipe-node[data-stage]"));
  const readoutTitle = document.getElementById("readout-title");
  const readoutTag = document.getElementById("readout-tag");
  const readoutDesc = document.getElementById("readout-desc");
  const readoutTools = document.getElementById("readout-tools");

  function selectStage(stageKey) {
    const stage = PIPELINE_STAGES[stageKey];
    if (!stage || !readoutTitle || !readoutTag || !readoutDesc || !readoutTools) return;

    pipeNodes.forEach((node) => {
      const selected = node.dataset.stage === stageKey;
      node.classList.toggle("is-active", selected);
      node.setAttribute("aria-pressed", String(selected));
    });

    readoutTitle.textContent = stage.title;
    readoutTag.textContent = stage.tag;
    readoutDesc.textContent = stage.desc;
    readoutTools.textContent = stage.tools;
  }

  pipeNodes.forEach((node) => {
    node.addEventListener("click", () => selectStage(node.dataset.stage));
  });

  // Career span hover/focus live readout
  spanSegments.forEach((seg) => {
    const label = seg.dataset.spanLabel;
    if (label && spanReadout) {
      seg.addEventListener("mouseenter", () => { spanReadout.textContent = label; });
      seg.addEventListener("focus", () => { spanReadout.textContent = label; });
      seg.addEventListener("mouseleave", () => { spanReadout.textContent = defaultSpanText; });
      seg.addEventListener("blur", () => { spanReadout.textContent = defaultSpanText; });
    }
    seg.addEventListener("click", (event) => {
      const roleId = seg.dataset.roleId;
      if (roleId) {
        event.preventDefault();
        scrollToRole(roleId);
      }
    });
  });

  // Annotate skill tokens with truthful role counts
  skillChips.forEach((chip) => {
    const skillName = chip.dataset.skill;
    const roles = SKILL_TO_ROLES[skillName];
    if (roles && roles.length > 0) {
      const count = document.createElement("span");
      count.className = "chip-count";
      count.textContent = String(roles.length);
      count.setAttribute("aria-hidden", "true");
      chip.appendChild(count);
      chip.setAttribute("aria-label", `${skillName}, referenced in ${roles.length} ${roles.length === 1 ? "role" : "roles"}`);
    }
    chip.setAttribute("aria-pressed", "false");
  });

  function scrollToRole(roleId) {
    const target = document.getElementById(`role-${roleId}`);
    if (!target) return;

    if (activeDomain !== "all" && target.dataset.domain !== activeDomain) {
      setDomainFilter("all");
    }

    target.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "center" });
    target.classList.remove("is-flash");
    void target.offsetWidth;
    target.classList.add("is-flash");
    window.setTimeout(() => target.classList.remove("is-flash"), 1200);
  }

  function renderState() {
    const matchedIds = activeSkill ? SKILL_TO_ROLES[activeSkill] || [] : null;
    let visibleCount = 0;
    let foundFirstVisible = false;

    roleCards.forEach((card) => {
      const domainMatch = activeDomain === "all" || card.dataset.domain === activeDomain;
      card.hidden = !domainMatch;
      if (domainMatch) {
        visibleCount += 1;
        card.classList.toggle("is-first-visible", !foundFirstVisible);
        foundFirstVisible = true;
      } else {
        card.classList.remove("is-first-visible");
      }

      const roleId = card.dataset.roleId;
      const noteEl = card.querySelector(".role-match-note");

      if (activeSkill && matchedIds && matchedIds.length > 0) {
        const isMatch = matchedIds.includes(roleId);
        card.classList.toggle("is-skill-match", isMatch);
        card.classList.toggle("is-skill-dim", !isMatch);
        if (noteEl) {
          if (isMatch) {
            noteEl.hidden = false;
            noteEl.textContent = `References: ${activeSkill}`;
          } else {
            noteEl.hidden = true;
            noteEl.textContent = "";
          }
        }
      } else {
        card.classList.remove("is-skill-match", "is-skill-dim");
        if (noteEl) {
          noteEl.hidden = true;
          noteEl.textContent = "";
        }
      }
    });

    spanSegments.forEach((seg) => {
      const segDomain = seg.dataset.domain;
      const segRole = seg.dataset.roleId;
      const domainMatch = activeDomain === "all" || segDomain === activeDomain;
      const skillMatch = !activeSkill || !matchedIds || matchedIds.length === 0 || matchedIds.includes(segRole);

      seg.classList.toggle("is-dimmed", !(domainMatch && skillMatch));
      seg.classList.toggle("is-matched", Boolean(activeSkill && matchedIds && matchedIds.includes(segRole) && domainMatch));
    });

    filterButtons.forEach((btn) => {
      const active = btn.dataset.filter === activeDomain;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", String(active));
    });

    allSkillTriggers.forEach((el) => {
      const active = activeSkill !== null && el.dataset.skill === activeSkill;
      el.classList.toggle("is-active", active);
      el.setAttribute("aria-pressed", String(active));
    });

    quickTools.forEach((el) => {
      const active = activeSkill !== null && el.dataset.quickSkill === activeSkill;
      el.classList.toggle("is-active", active);
      el.setAttribute("aria-pressed", String(active));
    });

    // Experience live status & banner
    if (filterStatus) {
      const domainText = activeDomain === "all"
        ? `Showing all ${visibleCount} roles.`
        : `Showing ${visibleCount} ${visibleCount === 1 ? "role" : "roles"} in ${DOMAIN_LABELS[activeDomain]}.`;
      const skillText = activeSkill
        ? matchedIds && matchedIds.length > 0
          ? ` Highlighting ${matchedIds.length} ${matchedIds.length === 1 ? "role" : "roles"} referencing ${activeSkill}.`
          : ` ${activeSkill} is listed in core skills.`
        : "";
      filterStatus.textContent = domainText + skillText;
    }

    if (expSkillBanner && expSkillBannerText) {
      if (activeSkill) {
        expSkillBanner.hidden = false;
        if (matchedIds && matchedIds.length > 0) {
          expSkillBannerText.textContent = `Highlighting ${matchedIds.length} ${matchedIds.length === 1 ? "role" : "roles"} referencing "${activeSkill}".`;
        } else {
          expSkillBannerText.textContent = `"${activeSkill}" is listed in core skills & summary — not pinned to a single project line.`;
        }
      } else {
        expSkillBanner.hidden = true;
      }
    }

    // Skill Explorer console
    if (explorerConsole && explorerTitle && explorerDetail && explorerMatches && explorerJumpExp && explorerClear) {
      if (!activeSkill) {
        explorerConsole.classList.remove("has-selection");
        explorerTitle.textContent = "No skill selected";
        explorerDetail.textContent = "Tools showing a role count highlight and jump directly to matching experience entries.";
        explorerMatches.hidden = true;
        explorerMatches.textContent = "";
        explorerJumpExp.hidden = true;
        explorerClear.hidden = true;
      } else {
        explorerConsole.classList.add("has-selection");
        explorerClear.hidden = false;
        explorerMatches.textContent = "";

        if (matchedIds && matchedIds.length > 0) {
          explorerTitle.textContent = `${activeSkill} — referenced in ${matchedIds.length} ${matchedIds.length === 1 ? "role" : "roles"}`;
          explorerDetail.textContent = "Matching roles are highlighted in Experience. Select a role below to jump straight to it.";
          explorerJumpExp.hidden = false;
          explorerMatches.hidden = false;

          matchedIds.forEach((id) => {
            const meta = ROLE_META[id];
            if (!meta) return;
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "match-jump";
            btn.textContent = meta.label;
            btn.addEventListener("click", () => scrollToRole(id));
            explorerMatches.appendChild(btn);
          });
        } else {
          explorerTitle.textContent = `${activeSkill} — core capability`;
          explorerDetail.textContent = "Listed in the resume Skills section (and summary where noted), without being pinned to a single project line.";
          explorerJumpExp.hidden = true;
          explorerMatches.hidden = true;
        }
      }
    }
  }

  function setDomainFilter(domain) {
    activeDomain = domain;
    renderState();
  }

  function toggleSkill(skillName, shouldJumpToExp) {
    activeSkill = activeSkill === skillName ? null : skillName;

    if (activeSkill && activeDomain !== "all") {
      const matchedIds = SKILL_TO_ROLES[activeSkill] || [];
      const hasVisibleMatch = matchedIds.some((id) => ROLE_META[id] && ROLE_META[id].domain === activeDomain);
      if (matchedIds.length > 0 && !hasVisibleMatch) {
        activeDomain = "all";
      }
    }

    renderState();

    if (shouldJumpToExp && activeSkill) {
      const experienceEl = document.getElementById("experience");
      if (experienceEl) {
        experienceEl.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "start" });
      }
    }
  }

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => setDomainFilter(btn.dataset.filter));
  });

  // Hero domain links jump & filter
  document.querySelectorAll("[data-jump-domain]").forEach((link) => {
    link.addEventListener("click", () => {
      const dom = link.dataset.jumpDomain;
      if (dom) setDomainFilter(dom);
    });
  });

  // Skill chips and role tool tokens
  allSkillTriggers.forEach((trigger) => {
    trigger.addEventListener("click", () => {
      const skill = trigger.dataset.skill;
      if (skill) toggleSkill(skill, false);
    });
  });

  // Quick-jump tool tokens inside hero bento strip
  quickTools.forEach((trigger) => {
    trigger.addEventListener("click", () => {
      const skill = trigger.dataset.quickSkill;
      if (!skill) return;
      if (activeSkill === skill) {
        const expEl = document.getElementById("experience");
        if (expEl) expEl.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "start" });
      } else {
        toggleSkill(skill, true);
      }
    });
  });

  clearButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      activeSkill = null;
      renderState();
    });
  });

  // Copy email with accessible feedback & fallback
  const copyButtons = Array.from(document.querySelectorAll("[data-copy-email]"));
  const copyStatus = document.getElementById("copy-status");
  let copyTimer = null;

  function fallbackCopy(text) {
    const input = document.createElement("textarea");
    input.value = text;
    input.setAttribute("readonly", "");
    input.style.position = "fixed";
    input.style.left = "-9999px";
    document.body.appendChild(input);
    input.select();
    let ok = false;
    try {
      ok = document.execCommand("copy");
    } catch (_) {
      ok = false;
    }
    document.body.removeChild(input);
    return ok;
  }

  function showCopyFeedback(email, succeeded) {
    if (copyTimer) window.clearTimeout(copyTimer);

    copyButtons.forEach((btn) => {
      const label = btn.querySelector(".copy-label");
      btn.classList.toggle("is-copied", succeeded);
      if (label) {
        label.textContent = succeeded ? "Copied" : "Copy failed";
      }
    });

    if (copyStatus) {
      copyStatus.textContent = succeeded
        ? `Email address ${email} copied to clipboard.`
        : `Could not copy automatically. Email address is ${email}.`;
    }

    copyTimer = window.setTimeout(() => {
      copyButtons.forEach((btn) => {
        const label = btn.querySelector(".copy-label");
        btn.classList.remove("is-copied");
        if (label) label.textContent = "Copy email";
      });
    }, 2400);
  }

  copyButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const email = btn.dataset.copyEmail;
      if (!email) return;

      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(email).then(
          () => showCopyFeedback(email, true),
          () => showCopyFeedback(email, fallbackCopy(email))
        );
      } else {
        showCopyFeedback(email, fallbackCopy(email));
      }
    });
  });

  // Print / Save PDF button
  const printBtn = document.getElementById("print-resume");
  if (printBtn) {
    printBtn.addEventListener("click", () => window.print());
  }

  renderState();
})();
