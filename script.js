(() => {
  'use strict';
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Copy email */
  const statuses = document.querySelectorAll('.copy-status');
  async function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      try { await navigator.clipboard.writeText(text); return true; } catch (_) { /* fall through */ }
    }
    const ta = document.createElement('textarea');
    ta.value = text; ta.setAttribute('readonly', '');
    ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch (_) { ok = false; }
    ta.remove();
    return ok;
  }
  document.querySelectorAll('[data-copy]').forEach((btn) => {
    const label = btn.querySelector('[data-copy-label]');
    let timer;
    btn.addEventListener('click', async () => {
      const ok = await copyText(btn.dataset.copy);
      const msg = ok ? 'Email address copied.' : 'Could not copy. Please copy it manually: ' + btn.dataset.copy;
      label.textContent = ok ? 'Copied' : 'Copy failed';
      btn.dataset.state = ok ? 'copied' : 'failed';
      const status = btn.closest('section')?.querySelector('.copy-status') || statuses[0];
      if (status) status.textContent = msg;
      clearTimeout(timer);
      timer = setTimeout(() => { label.textContent = 'Copy'; delete btn.dataset.state; if (status) status.textContent = ''; }, 2600);
    });
  });

  /* Experience domain filter */
  const filterBar = document.querySelector('.filters');
  const roles = Array.from(document.querySelectorAll('.role'));
  const timeline = document.querySelector('.timeline');
  const filterStatus = document.querySelector('.filter-status');
  const filterBtns = Array.from(document.querySelectorAll('.filter'));
  const plural = (n, one, many) => n + ' ' + (n === 1 ? one : many);

  function applyFilter(key, label) {
    let shown = 0;
    roles.forEach((r) => {
      const show = key === 'all' || r.dataset.domain === key;
      r.hidden = !show;
      if (show) {
        shown++;
        if (!reduceMotion) { r.classList.remove('is-entering'); void r.offsetWidth; r.classList.add('is-entering'); }
      }
    });
    filterBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.filter === key)));
    filterStatus.textContent = key === 'all' ? '' : 'Showing ' + plural(shown, 'role', 'roles') + ' in ' + label + '.';
  }
  if (filterBar) {
    filterBar.hidden = false;
    filterBtns.forEach((b) => b.addEventListener('click', () => {
      clearSkillHighlight();
      applyFilter(b.dataset.filter, b.textContent.trim().toLowerCase().replace('&', 'and'));
    }));
  }

  /* Skill inspector: highlight roles whose text mentions tools from that skill area */
  const skillMap = {
    ai: ['ai-assisted'],
    automation: ['playwright', 'selenium'],
    api: ['postman', 'newman', 'rest assured'],
    cicd: ['git', 'jenkins', 'github actions', 'ci pipelines', 'docker'],
    perf: ['jmeter', 'owasp'],
    mgmt: ['jira', 'confluence', 'zephyr', 'rally', 'quality center', 'qacomplete', 'testlink', 'mantis', 'bugzilla', 'tfs', 'sharepoint'],
    db: ['sql server', 'pl/sql', 'sql,', 'sql.', 'sql ', 'ms access'],
    mobile: ['android', 'ios', 'seetest', 'windows', 'macos', 'chrome', 'edge'],
    lang: ['java', 'sql,', 'sql.', 'sql ', 'angularjs', '.net']
  };
  const skills = Array.from(document.querySelectorAll('.skill'));
  const skillStatus = document.querySelector('.skill-status');
  const hint = document.querySelector('.skills__hint');

  function roleMatches(role, key) {
    const text = ' ' + role.textContent.toLowerCase().replace(/\s+/g, ' ') + ' ';
    return skillMap[key].some((t) => text.includes(t));
  }
  function clearSkillHighlight() {
    timeline.classList.remove('is-highlighting');
    roles.forEach((r) => r.classList.remove('is-match'));
    skills.forEach((s) => { s.classList.remove('is-active'); s.querySelector('.skill__btn')?.setAttribute('aria-pressed', 'false'); });
    if (skillStatus) skillStatus.textContent = '';
  }
  skills.filter((s) => s.querySelector('.skill__btn')).forEach((s) => {
    const btn = s.querySelector('.skill__btn');
    btn.disabled = false;
    btn.addEventListener('click', () => {
      const wasActive = s.classList.contains('is-active');
      clearSkillHighlight();
      if (wasActive) return;
      // reset domain filter so every matching role can be seen
      applyFilter('all', '');
      s.classList.add('is-active');
      btn.setAttribute('aria-pressed', 'true');
      const matched = roles.filter((r) => roleMatches(r, s.dataset.skill));
      matched.forEach((r) => r.classList.add('is-match'));
      timeline.classList.toggle('is-highlighting', matched.length > 0 && matched.length < roles.length);
      const name = btn.textContent.trim();
      if (matched.length === 0) {
        skillStatus.textContent = name + ': part of her skill set; not named in the role descriptions below.';
      } else {
        const names = matched.map((r) => r.querySelector('.role__title').textContent.replace(/\s+/g, ' ').trim());
        skillStatus.innerHTML = '';
        skillStatus.append(name + ' — named in ' + plural(matched.length, 'role', 'roles') + ': ' + names.join('; ') + '. ');
        const link = document.createElement('a');
        link.href = '#experience'; link.textContent = 'View in experience';
        skillStatus.append(link);
      }
    });
  });
  if (hint) hint.hidden = false;

  /* Nav current-section marker */
  const navLinks = Array.from(document.querySelectorAll('.masthead__nav a'));
  if ('IntersectionObserver' in window) {
    const byId = new Map(navLinks.map((a) => [a.getAttribute('href').slice(1), a]));
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          navLinks.forEach((a) => a.removeAttribute('aria-current'));
          byId.get(e.target.id)?.setAttribute('aria-current', 'true');
        }
      });
    }, { rootMargin: '-40% 0px -55% 0px' });
    byId.forEach((_, id) => { const el = document.getElementById(id); if (el) io.observe(el); });

    /* Scroll reveal */
    if (!reduceMotion) {
      const targets = document.querySelectorAll('.role, .skill, .creds__col, .contact__details');
      const rio = new IntersectionObserver((entries) => {
        entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-visible'); rio.unobserve(e.target); } });
      }, { rootMargin: '0px 0px -6% 0px', threshold: 0.05 });
      targets.forEach((t) => { t.classList.add('reveal'); rio.observe(t); });
    }
  }

  // Safety net: never leave content hidden if the observer misses (fast jumps, restored scroll, anchors)
  const revealCheck = () => {
    const limit = innerHeight * 0.98;
    document.querySelectorAll('.reveal:not(.is-visible)').forEach((t) => { if (t.getBoundingClientRect().top < limit) t.classList.add('is-visible'); });
  };
  addEventListener('scroll', revealCheck, { passive: true });
  addEventListener('hashchange', () => setTimeout(revealCheck, 50));
  addEventListener('load', () => setTimeout(revealCheck, 300));

  /* Print: make sure everything is visible */
  window.addEventListener('beforeprint', () => {
    document.querySelectorAll('.reveal').forEach((t) => t.classList.add('is-visible'));
  });
})();
