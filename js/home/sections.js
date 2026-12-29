/* =============================================
   Home page: rendering the sections from data.json
   (contact links are in contact.js, the project window in modal.js)
   ============================================= */

function render(d) {
  renderMeta(d.meta);
  renderAbout(d.about, d.meta);
  renderWins(d.cv);
  renderExperience(d.experience);
  renderProjects(d.projects);
  renderSkills(d.skills);
  renderTestimonials(d.testimonials);
  renderContact(d.contact);
  renderSectionTexts(d.meta); numberSections();
}

/* ===== Section titles / subtitles / menu labels (editable in the admin) =====
   meta.sections.<id> = { nav, title, sub, ar: { nav, title, sub } }
   Empty -> the built-in text from i18n.js. In Arabic only the Arabic override is used
   (the built-in Arabic is better than showing an English custom title). */
const SECTION_IDS = ['about', 'projects', 'experience', 'skills', 'testimonials', 'contact'];

function sectionText(cfg, field) {
  if (!cfg) return '';
  const v = LANG === 'en' ? cfg[field] : (cfg[LANG] && cfg[LANG][field]);
  return String(v ?? '').trim();
}
/* "Player Profile" -> // Player <accent>Profile</accent>  (the last word is highlighted) */
function sectionTitleHTML(text) {
  const words = String(text).trim().split(/\s+/);
  const last = words.pop();
  return `${words.map(esc).join(' ')}${words.length ? ' ' : ''}<span class="accent">${esc(last)}</span>`;
}
/* the one line under the name that says what you do; *stars* mark the highlighted words
   (no stars: the last word is highlighted). Empty in admin = the built-in line; hideTagline hides it. */
function renderTagline(meta) {
  const el = document.getElementById('hero-tagline');
  if (!el) return;
  if (meta && meta.hideTagline) { el.hidden = true; return; }
  const text = String(tr(meta, 'tagline') || '').trim() || t('hero.tagline');
  el.hidden = false;
  if (text.includes('*')) {
    el.innerHTML = text.split('*').map((part, i) => i % 2 ? `<span class="accent">${esc(part)}</span>` : esc(part)).join('');
  } else {
    const m = text.match(/^(.*?)(\S+?)([.!?…]*)$/s);
    el.innerHTML = m ? `${esc(m[1])}<span class="accent">${esc(m[2])}</span>${esc(m[3])}` : esc(text);
  }
}
function renderHeroButtons(meta) {
  const cfg = meta && meta.sections && meta.sections.hero;
  const set = (key, field, icon) => {
    const a = document.querySelector(`#hero [data-i18n="${key}"]`);
    const v = sectionText(cfg, field);
    if (a) a.textContent = v ? `${icon} ${v}` : t(key);
  };
  set('hero.start', 'start', '\u25B6');
  set('hero.continue', 'continue', '\u2709');
  // each button can be switched off in the admin; with both off the row disappears
  const btn = key => document.querySelector(`#hero [data-i18n="${key}"]`);
  const s = btn('hero.start'), c = btn('hero.continue');
  if (s) s.hidden = !!(cfg && cfg.hideStart);
  if (c) c.hidden = !!(cfg && cfg.hideContinue);
  const row = document.querySelector('#hero .hero-cta');
  if (row) row.hidden = !!(cfg && cfg.hideStart && cfg.hideContinue);
}
function renderSectionTexts(meta) {
  renderHeroButtons(meta);
  const all = (meta && meta.sections) || {};
  SECTION_IDS.forEach(id => {
    const sec = document.getElementById(id);
    if (!sec) return;
    const cfg = all[id];
    const title = sectionText(cfg, 'title'), sub = sectionText(cfg, 'sub'), nav = sectionText(cfg, 'nav');
    const h = sec.querySelector('.section-title'), p = sec.querySelector('.section-sub');
    if (h && title) h.innerHTML = sectionTitleHTML(title);
    if (p && sub) p.textContent = sub;
    const link = document.querySelector(`.nav-links a[href="#${id}"]`);
    if (link && nav) link.textContent = nav;
  });
}

/* Number the sections that are actually shown (01, 02, 03...) and match the menu,
   so a hidden section (no testimonials, no experience) never leaves a gap. */
function numberSections() {
  let n = 0;
  SECTION_IDS.forEach(id => {
    const sec = document.getElementById(id);
    const link = document.querySelector(`.nav-links a[href="#${id}"]`);
    const shown = !!sec && !sec.hidden && sec.style.display !== 'none';
    if (link) link.closest('li').hidden = !shown;
    if (!shown) return;
    const num = String(++n).padStart(2, '0');
    sec.querySelector('.section-title')?.setAttribute('data-num', num);
    if (link) link.dataset.key = num;
  });
}

function renderMeta(meta) {
  if (!meta) return;
  const name = tr(meta, 'name') || '';
  const titles = (tr(meta, 'titles') || []).filter(Boolean);
  document.title = titles[0] ? `${name} | ${titles[0]}` : (name || document.title);
  setText('hero-name', name);
  const heroName = document.getElementById('hero-name');
  if (heroName) {
    heroName.setAttribute('data-text', name);
    // an Arabic name gets an Arabic display font; a Latin name keeps the pixel font in both languages
    heroName.classList.toggle('is-arabic', /[؀-ۿ]/.test(name));
  }
  setText('hero-sub', tr(meta, 'subtitle'));
  const heroSub = document.getElementById('hero-sub');
  if (heroSub) heroSub.hidden = !!meta.hideSubtitle || !String(tr(meta, 'subtitle') || '').trim();
  renderTagline(meta);
  renderFooter(meta);
  if (meta.name) {
    // initials from the English name: the logo is a Latin pixel font
    const initials = meta.name.trim().split(/\s+/).map(w => w[0]).join('').slice(0, 2).toUpperCase();
    const html = `${esc(initials)}<span class="accent">.</span>`;
    const logo = document.getElementById('nav-logo');
    if (logo) logo.innerHTML = html;
    const bootLogo = document.getElementById('boot-logo');
    if (bootLogo) bootLogo.innerHTML = html;
  }
  // "Open to work" badge
  const av = meta.availability || {};
  const badge = document.getElementById('hero-avail');
  if (badge) {
    badge.hidden = !av.on;
    setText('hero-avail-text', tr(av, 'text') || t('avail.default'));
  }
  window._titles = titles.length ? titles : [''];
  // first title as real text (crawlers / pre-rendered HTML); the typewriter takes over in the browser
  setText('typed-title', titles[0] || '');
  // as wide as the longest title from the start, so the box does not grow when the typing begins
  const typed = document.getElementById('typed-title');
  if (typed) Object.assign(typed.style, { display: 'inline-block', textAlign: 'start', minWidth: Math.max(0, ...titles.map(x => [...String(x)].length)) + 'ch' });
}

function renderAbout(about, meta) {
  const img = document.getElementById('about-avatar-img');
  const svg = document.getElementById('about-avatar-svg');
  const avatar = safeUrl(meta && meta.avatar);
  if (img) {
    if (avatar) {
      img.src = avatar; img.alt = tr(meta, 'name') || '';
      img.setAttribute('style', frameVars(meta.avatarFrame));   // framing chosen in the admin
      img.hidden = false; if (svg) svg.style.display = 'none';
      img.onerror = () => { img.hidden = true; if (svg) svg.style.display = ''; };
    } else { img.hidden = true; if (svg) svg.style.display = ''; }
  }
  if (!about) return;

  const bio = document.getElementById('about-bio');
  const paragraphs = tr(about, 'bio') || [];
  if (bio) {
    // bio paragraphs intentionally allow simple HTML (<strong>, <em>) written by the owner in the admin
    let html = paragraphs.filter(p => String(p).trim()).map(p => `<p>${p}</p>`).join('');
    const extra = [];
    const e = about.education;
    if (e && (tr(e, 'school') || tr(e, 'degree'))) {
      const degree = tr(e, 'degree'), school = tr(e, 'school'), period = tr(e, 'period');
      extra.push(`<div class="bio-meta-row">
        <span class="bio-meta-label">${esc(t('about.education'))}</span>
        <span class="bio-meta-val">${esc(degree)}${degree && school ? ', ' : ''}${esc(school)}${period ? ` <em>(${esc(period)})</em>` : ''}</span>
      </div>`);
    }
    const langs = (about.languages || []).filter(l => l && tr(l, 'name')).map(l =>
      `<span class="lang-chip">${esc(tr(l, 'name'))}${tr(l, 'level') ? ` <small>${esc(tr(l, 'level'))}</small>` : ''}</span>`).join('');
    if (langs) extra.push(`<div class="bio-meta-row">
        <span class="bio-meta-label">${esc(t('about.languages'))}</span>
        <span class="bio-meta-val lang-row">${langs}</span>
      </div>`);
    if (extra.length) html += `<div class="bio-meta">${extra.join('')}</div>`;
    bio.innerHTML = html;
  }

  const stats = document.getElementById('about-stats');
  if (stats && about.stats) {
    stats.innerHTML = about.stats.filter(s => s && tr(s, 'label')).map(s => `
      <div class="stat">
        <span class="stat-num" data-target="${Number(s.value) || 0}">0</span>
        <span class="stat-label">${esc(tr(s, 'label'))}</span>
      </div>`).join('');
  }
  const resumeBtn = document.getElementById('resume-btn');
  if (resumeBtn) {
    const url = safeUrl(about.resumeUrl);
    if (url) {
      resumeBtn.href = url; resumeBtn.style.display = '';
      resumeBtn.target = '_blank'; resumeBtn.rel = 'noopener';
      if (/\.pdf($|[?#])/i.test(url) && !/^https?:/i.test(url)) resumeBtn.setAttribute('download', '');
    } else resumeBtn.style.display = 'none';
  }
}

/* the CV's "Key highlights" (admin: CV editor) are the strongest facts there are, so the page shows them too */
function renderWins(cv) {
  const box = document.getElementById('about-wins');
  if (!box) return;
  const wins = ((cv && cv.highlights) || []).filter(h => h && (tr(h, 'title') || tr(h, 'text')));
  box.hidden = !wins.length;
  box.innerHTML = wins.length ? `<h3 class="wins-title">${esc(t('about.wins'))}</h3>
    <ul class="wins-list">${wins.map(h => `<li class="win"><strong>${esc(tr(h, 'title'))}</strong><span>${esc(tr(h, 'text'))}</span></li>`).join('')}</ul>` : '';
}

function renderExperience(experience) {
  const section = document.getElementById('experience');
  const timeline = document.getElementById('timeline');
  if (!timeline) return;
  if (!experience || experience.length === 0) { if (section) section.style.display = 'none'; return; }
  if (section) section.style.display = '';

  timeline.innerHTML = experience.map((exp, i) => `
    <div class="tl-item" id="exp-item-${i}">
      <div class="tl-marker">
        <div class="tl-dot"></div>
        <div class="tl-line"></div>
      </div>
      <div class="tl-content">
        <div class="tl-head">
          <div>
            <h3 class="tl-role">${esc(tr(exp, 'role'))}</h3>
            <div class="tl-company">${esc(tr(exp, 'company'))}</div>
          </div>
          <div class="tl-period">
            ${exp.current ? `<span class="tl-current">${esc(t('exp.active'))}</span>` : ''}
            ${esc(tr(exp, 'period'))}
          </div>
        </div>
        <p class="tl-desc">${esc(tr(exp, 'description'))}</p>
        <div class="tl-tags">
          ${(exp.tags || []).map(x => `<span class="tag">${esc(x)}</span>`).join('')}
        </div>
      </div>
    </div>`).join('');
}

/* Featured projects first, otherwise keep the admin's order */
function orderedProjects(projects) {
  return projects.map((p, i) => ({ p, i }))
    .sort((a, b) => (b.p.featured ? 1 : 0) - (a.p.featured ? 1 : 0) || a.i - b.i);
}

function renderProjects(projects) {
  const grid = document.getElementById('projects-grid');
  if (!grid || !projects) return;
  window._projects = projects;

  grid.innerHTML = orderedProjects(projects).filter(({ p }) => !p.small).map(({ p, i }) => {
    const img = safeUrl(p.image);
    const hasVideo = !!videoEmbed(p.videoUrl) || projectVideos(p).length > 0;
    const playable = !!safeUrl(p.webglUrl);
    return `
    <article class="project-card${p.featured ? ' featured' : ''}" tabindex="0" data-idx="${i}" data-category="${esc(tr(p, 'category') || '')}">
      <div class="project-thumb" style="background:${safeBg(p.gradient)}">
        ${img ? `<img class="project-cover" src="${esc(img)}" style="${frameVars(p.imageFrame)}" alt="" loading="lazy" decoding="async" onerror="this.remove()" />` : coverArt(p)}
        <div class="project-play">${playable ? '&#127918;' : hasVideo ? '&#9654;' : '&#9656;'}</div>
        ${p.featured ? `<span class="project-featured">${esc(t('proj.featured'))}</span>` : ''}
        ${playable || hasVideo ? `<span class="project-playable">${esc(t(playable ? 'play.inBrowser' : 'proj.hasVideo'))}</span>` : ''}
      </div>
      <div class="project-body">
        <div class="project-genre">${esc(tr(p, 'genre'))}${p.year ? ` · ${esc(p.year)}` : ''}</div>
        <h3 class="project-title">${esc(tr(p, 'title'))}</h3>
        <p class="project-desc">${esc(tr(p, 'description'))}</p>
        <div class="project-tags">${(p.tags || []).map(x => `<span class="tag">${esc(x)}</span>`).join('')}</div>
      </div>
    </article>`;
  }).join('');

  renderProjectFilters(projects.filter(p => !p.small));
  renderSmallProjects(projects);
}

/* prototypes (admin: project > Small card): a short row of small cards under the main projects */
function renderSmallProjects(projects) {
  const box = document.getElementById('projects-small');
  if (!box) return;
  const list = projects.map((p, i) => ({ p, i })).filter(({ p }) => p.small);
  box.hidden = !list.length;
  box.innerHTML = list.length ? `
    <h3 class="mini-title">${esc(t('proj.small'))}</h3>
    <div class="mini-grid">${list.map(({ p, i }) => {
      const img = safeUrl(p.image);
      return `
      <article class="mini-card" tabindex="0" role="button" data-idx="${i}">
        <div class="mini-thumb" style="background:${safeBg(p.gradient)}">
          ${img ? `<img class="project-cover" src="${esc(img)}" style="${frameVars(p.imageFrame)}" alt="" loading="lazy" decoding="async" onerror="this.remove()" />` : coverArt(p)}
          ${videoEmbed(p.videoUrl) ? '<span class="mini-play" aria-hidden="true">&#9654;</span>' : ''}
        </div>
        <div class="mini-body">
          <h4>${esc(tr(p, 'title'))}${p.year ? ` <small>${esc(p.year)}</small>` : ''}</h4>
          <p>${esc(tr(p, 'description'))}</p>
        </div>
      </article>`;
    }).join('')}</div>` : '';
}

function renderProjectFilters(projects) {
  const bar = document.getElementById('project-filters');
  if (!bar) return;
  bar.setAttribute('aria-label', t('proj.filter'));
  const counts = {};
  projects.forEach(p => { const c = String(tr(p, 'category') || '').trim(); if (c) counts[c] = (counts[c] || 0) + 1; });
  const cats = Object.keys(counts);
  if (cats.length < 2) { bar.hidden = true; bar.innerHTML = ''; return; }
  bar.hidden = false;
  bar.innerHTML = [`<button class="pf-chip active" data-filter="" role="tab" aria-selected="true">${esc(t('proj.all'))} <small>${projects.length}</small></button>`]
    .concat(cats.map(c => `<button class="pf-chip" data-filter="${esc(c)}" role="tab" aria-selected="false">${esc(c)} <small>${counts[c]}</small></button>`))
    .join('');
  bar.onclick = e => {
    const chip = e.target.closest('.pf-chip');
    if (chip) filterProjects(chip.dataset.filter);
  };
}
function filterProjects(f) {
  document.querySelectorAll('#project-filters .pf-chip').forEach(c => {
    const on = c.dataset.filter === f; c.classList.toggle('active', on); c.setAttribute('aria-selected', on);
  });
  document.querySelectorAll('#projects-grid .project-card').forEach(card => {
    card.hidden = !!f && card.dataset.category !== f;
  });
}

/* one row per group: the group's name, then its skills (names only - no levels) */
function renderSkills(skills) {
  const grid = document.getElementById('skills-grid');
  if (!grid || !skills) return;
  grid.innerHTML = skills.map(cat => {
    const items = (cat.items || []).filter(it => it && it.name);
    return items.length ? `
    <div class="skill-category">
      <h3 class="skill-cat-title">${esc(tr(cat, 'category'))}</h3>
      <ul class="skill-list">${items.map(it => `<li class="skill-name">${esc(tr(it, 'name'))}</li>`).join('')}</ul>
    </div>` : '';
  }).join('');
}

/* Testimonials ("Party Members"): hidden, with its nav link, when there are none */
function renderTestimonials(list) {
  const section = document.getElementById('testimonials');
  const track = document.getElementById('tm-track');
  const items = (list || []).filter(x => x && tr(x, 'quote') && x.name);
  document.querySelectorAll('.nav-tm').forEach(li => { li.hidden = !items.length; });
  if (!section || !track) return;
  section.hidden = !items.length;
  if (!items.length) { track.innerHTML = ''; return; }
  track.innerHTML = items.map((x, i) => {
    const photo = safeUrl(x.photo), link = safeUrl(x.link);
    const initials = String(x.name).trim().split(/\s+/).map(w => w[0]).join('').slice(0, 2).toUpperCase();
    const who = `<strong class="tm-name">${esc(tr(x, 'name') || x.name)}</strong>${tr(x, 'role') ? `<span class="tm-role">${esc(tr(x, 'role'))}</span>` : ''}`;
    return `
    <figure class="tm-card" id="tm-${i}">
      <blockquote class="tm-quote">${esc(tr(x, 'quote'))}</blockquote>
      <figcaption class="tm-person">
        ${photo ? `<img class="tm-photo" src="${esc(photo)}" style="${frameVars(x.photoFrame)}" alt="" loading="lazy" />` : `<span class="tm-photo tm-initials" aria-hidden="true">${esc(initials)}</span>`}
        <span class="tm-who">${link ? `<a href="${esc(link)}" target="_blank" rel="noopener">${who}</a>` : who}</span>
      </figcaption>
    </figure>`;
  }).join('');
}
