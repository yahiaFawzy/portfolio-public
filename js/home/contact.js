/* =============================================
   Home page: contact links (copy email, WhatsApp) + contact form
   ============================================= */

/* digits only, for wa.me links: "+20 100 123 4567" -> "201001234567" */
function waNumber(v) { return String(v ?? '').replace(/\D/g, ''); }

/* short text for a link card: "https://www.linkedin.com/in/yahia/" -> "yahia" (the label already says LinkedIn) */
function shortLink(key, v) {
  let s = String(v ?? '').trim().replace(/^https?:\/\//i, '').replace(/^www\./i, '').replace(/\/+$/, '');
  if (key === 'github' || key === 'linkedin') {
    const parts = s.split(/[/?#]/).filter(Boolean);
    if (parts.length > 1) s = parts[parts.length - 1];
    // LinkedIn adds a random id to the name ("yahia-fawzy-41b142165"): the link keeps it, the card doesn't show it
    if (key === 'linkedin') s = s.replace(/-(?=[a-z]*\d)[a-z0-9]{6,}$/i, '');
  }
  return s;
}

/* one line-icon set instead of emoji, which look different on every device */
const CONTACT_ICONS = {
  email: 'M3 5h18v14H3zM3 6l9 7 9-7', whatsapp: 'M4 20l1.5-4.5A8 8 0 1 1 9 19zM9 10h6M9 13h4', phone: 'M7 2h10v20H7zM11 18h2',
  website: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c-5 5-5 13 0 18M12 3c5 5 5 13 0 18', github: 'M8 6l-6 6 6 6M16 6l6 6-6 6M14 4l-4 16',
  linkedin: 'M3 3h18v18H3zM8 11v6M8 7v.5M12 17v-6M12 13c0-3 5-3 5 0v4', itch: 'M3 8h18v10H3zM8 11v4M6 13h4M15 13h.5M18 13h.5', location: 'M12 21l-6-8a7 7 0 1 1 12 0zM12 8v2'
};

function renderContact(contact) {
  const el = document.getElementById('contact-links');
  if (!el || !contact) return;
  window._formEmail = contact.email || '';
  window._formKey = String(contact.formKey || '').trim();
  const wa = waNumber(contact.whatsapp);
  const items = [
    { key: 'email',    val: contact.email,    href: contact.email    ? `mailto:${contact.email}` : null, copy: contact.email },
    { key: 'whatsapp', val: contact.whatsapp, href: wa.length >= 8   ? `https://wa.me/${wa}` : null },
    { key: 'phone',    val: contact.phone,    href: contact.phone    ? `tel:${String(contact.phone).replace(/[^\d+]/g, '')}` : null },
    { key: 'website',  val: contact.website,  href: contact.website  ? withHttp(contact.website) : null },
    { key: 'github',   val: contact.github,   href: contact.github   ? withHttp(contact.github) : null },
    { key: 'linkedin', val: contact.linkedin, href: contact.linkedin ? withHttp(contact.linkedin) : null },
    { key: 'itch',     val: contact.itch,     href: contact.itch     ? withHttp(contact.itch) : null },
    { key: 'location', val: tr(contact, 'location'), href: null },
  ].filter(i => i.val);
  el.innerHTML = items.map(i => {
    const inner = `<span class="contact-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${CONTACT_ICONS[i.key]}"/></svg></span>
      <div>
        <span class="contact-link-label">${esc(t('contact.' + i.key))}</span>
        <span class="contact-link-val" dir="${i.key === 'location' ? 'auto' : 'ltr'}" title="${esc(i.val)}">${esc(['website', 'github', 'linkedin', 'itch'].includes(i.key) ? shortLink(i.key, i.val) : i.val)}</span>
      </div>`;
    const href = safeUrl(i.href);
    const link = href
      ? `<a href="${esc(href)}" class="contact-link" target="_blank" rel="noopener">${inner}</a>`
      : `<div class="contact-link">${inner}</div>`;
    if (!i.copy) return link;
    return `<div class="contact-copy-wrap">${link}<button type="button" class="copy-btn" data-copy="${esc(i.copy)}">${esc(t('contact.copy'))}</button></div>`;
  }).join('');
}

/* a wrong address means the visitor's message can never be answered (same rule as the admin's form check) */
function validEmail(v) { return /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(String(v ?? '').trim()); }

async function copyText(text) {
  try { await navigator.clipboard.writeText(text); return true; }
  catch (_) {
    // fallback for older browsers / non-secure contexts
    const ta = Object.assign(document.createElement('textarea'), { value: text });
    ta.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(ta); ta.select();
    let ok = false; try { ok = document.execCommand('copy'); } catch (_) {}
    ta.remove(); return ok;
  }
}

function setupCopyButtons() {
  document.getElementById('contact-links')?.addEventListener('click', async e => {
    const b = e.target.closest('.copy-btn');
    if (!b) return;
    if (await copyText(b.dataset.copy)) {
      b.textContent = t('contact.copied'); b.classList.add('done');
      setTimeout(() => { b.textContent = t('contact.copy'); b.classList.remove('done'); }, 1800);
    }
  });
}

function setupContactForm() {
  const form = document.getElementById('contact-form');
  const status = document.getElementById('form-status');
  if (!form) return;

  // FormSubmit (the fallback, used when there is no Web3Forms key) can take 5-10 s to answer when
  // "cold" and ~0.5 s once warm, so wake it up as soon as the visitor starts filling the form.
  let warmed = false;
  form.addEventListener('focusin', () => {
    if (warmed || window._formKey) return; warmed = true;
    fetch('https://formsubmit.co/', { method: 'HEAD', mode: 'no-cors', cache: 'no-store' }).catch(() => {});
  });

  form.addEventListener('submit', async e => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(form));
    if (!d.name || !d.email || !d.message) {
      status.textContent = t('form.fill'); status.style.color = 'var(--error, #f87171)'; return;
    }
    if (!validEmail(d.email)) {
      status.textContent = t('form.badEmail'); status.style.color = 'var(--error, #f87171)';
      form.querySelector('[name="email"]').focus(); return;
    }
    const toEmail = window._formEmail;
    if (!toEmail) {
      status.textContent = t('form.notConfigured'); status.style.color = 'var(--error, #f87171)'; return;
    }

    const btn = form.querySelector('button[type="submit"]');
    const orig = btn ? btn.innerHTML : '';
    if (btn) { btn.disabled = true; btn.textContent = t('form.sending'); btn.classList.add('sending'); }
    status.style.color = 'var(--accent-2)';
    status.textContent = t('form.uplink');

    const subject = `🎮 Portfolio message from ${d.name}`;
    const post = async (url, body, ms) => {
      // never leave the visitor waiting forever
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), ms);
      try {
        const res = await fetch(url, {
          method: 'POST', signal: ctrl.signal,
          headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
          body: JSON.stringify(body)
        });
        const json = await res.json().catch(() => ({}));
        if (!res.ok || json.success === 'false' || json.success === false) throw new Error(json.message || `HTTP ${res.status}`);
      } finally { clearTimeout(timer); }
    };
    const viaFormSubmit = () => post(`https://formsubmit.co/ajax/${encodeURIComponent(toEmail)}`,
      { name: d.name, email: d.email, message: d.message, _subject: subject, _template: 'table' }, 20000);
    try {
      if (window._formKey) {
        // Web3Forms answers in well under a second; if it fails, try FormSubmit once
        try {
          await post('https://api.web3forms.com/submit',
            { access_key: window._formKey, name: d.name, email: d.email, message: d.message, subject, from_name: 'Portfolio' }, 12000);
        } catch (err) {
          console.warn('Contact form: Web3Forms failed (' + (err && err.message) + '), trying FormSubmit');
          await viaFormSubmit();
        }
      } else {
        await viaFormSubmit();
      }

      status.textContent = t('form.sent');
      status.style.color = 'var(--accent-2)';
      form.reset();
      unlock('first-contact', '📡', t('achv.contact'));
    } catch (err) {
      // FormSubmit answers "This form needs Activation" until the owner clicks the link it emailed them
      const inactive = /activat/i.test(err && err.message || '');
      if (inactive) console.warn('Contact form: FormSubmit says the form is not activated yet - look for its email (also in Spam) and click Activate Form.');
      status.innerHTML = `${esc(t(inactive ? 'form.inactive' : 'form.failed'))} <a href="mailto:${esc(toEmail)}" style="color:var(--accent-2)" dir="ltr">${esc(toEmail)}</a>`;
      status.style.color = 'var(--error, #f87171)';
    } finally {
      if (btn) { btn.disabled = false; btn.innerHTML = orig; btn.classList.remove('sending'); }
    }
    setTimeout(() => { status.textContent = ''; }, 8000);
  });
}
