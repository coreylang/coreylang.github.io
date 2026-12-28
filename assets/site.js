// Shared behavior for the three page views: resume rendering helpers, footer,
// print resume, JSON export and the illustration animations.
(function () {
  const R = window.RESUME, root = document.documentElement;
  const link = u => `<a href="${u}">${u.replace('https://', '')}</a>`;

  /* ---------- Rendering helpers used by the views ---------- */
  window.Site = {
    // The Legal Aid Management System write-up under AFCA (2011–2020).
    extra(job) {
      const x = job.extra;
      if (!x) return '';
      return `<div class="lams"><p>${x.intro}</p><ul class="features">${x.features.map(f => `<li>${f}</li>`).join('')}</ul>
        <h4>${x.appsTitle}</h4><ul>${x.apps.map(a => `<li><strong>${a.url ? `<a href="${a.url}">${a.name}</a>` : a.name}</strong>: ${a.desc}</li>`).join('')}</ul></div>`;
    },
    earlier: () => { const p = R.personal[0]; return `<strong>${p.name}, 1998</strong>: ${p.desc}`; },
    education: () => R.education.concat({ school: 'PayPal Certified Developer', dates: '2010' }),
    // Dates for a job, with an optional note such as "6 month contract" underneath.
    dates: j => `<time>${j.dates}${j.note ? `<em>${j.note}</em>` : ''}</time>`,
    references: () => R.references.map(r => `<li><strong>${r.name}</strong><a href="tel:+1${r.phone.replace(/\D/g, '')}">${r.phone}</a><a href="mailto:${r.email}">${r.email}</a></li>`).join(''),
    // Old shared links such as /?company=novatech still jump to that job.
    deepLink() {
      const id = new URLSearchParams(location.search).get('company');
      const el = id && document.getElementById(id);
      if (!el) return;
      if (el.tagName === 'DETAILS') el.open = true;
      el.scrollIntoView({ block: 'start' });
      el.classList.add('flash');
    }
  };

  /* ---------- Footer ---------- */
  const foot = document.querySelector('.site-footer');
  if (foot) {
    foot.innerHTML = `<ul>
        <li><a href="Christopher_Corey_Lang_Resume.pdf">Download resume (PDF)</a></li>
        <li><a href="print.html">Print friendly version</a></li>
        <li><button type="button" data-do="json" aria-expanded="false">View resume as JSON</button></li>
        <li><a href="https://github.com/coreylang">GitHub</a></li>
        <li><a href="https://www.linkedin.com/in/corey-lang-2b3b28185/">LinkedIn</a></li>
        <li><button type="button" data-do="theme"></button></li>
      </ul><pre hidden tabindex="0"></pre>
      <p>© ${new Date().getFullYear()} Christopher "Corey" Lang. Licensed under <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>. <span data-version></span></p>
      <p class="old">Previous versions: <span data-old-versions></span></p>`;
    const pre = foot.querySelector('pre'), btn = n => foot.querySelector(`[data-do=${n}]`);
    btn('json').onclick = e => {
      pre.hidden = !pre.hidden;
      pre.textContent = pre.hidden ? '' : JSON.stringify(R, null, 2);
      e.target.textContent = pre.hidden ? 'View resume as JSON' : 'Hide JSON';
      e.target.setAttribute('aria-expanded', !pre.hidden);
    };
    const label = () => { btn('theme').textContent = root.classList.contains('dark') ? 'Use light colors' : 'Use dark colors'; };
    btn('theme').onclick = () => {
      const dark = root.classList.toggle('dark');
      try { localStorage.setItem('theme', dark ? 'dark' : 'light'); } catch (_) {}
      label();
    };
    label();
  }

  /* ---------- Print resume (styles in print.css) ---------- */
  const items = (list, cls) => `<ul${cls ? ` class="${cls}"` : ''}>${list.map(([t, sub]) => `<li>${t}${sub ? `<br /><em>${sub}</em>` : ''}</li>`).join('')}</ul>`;
  const head = (a, b, d) => `<h3 class="pr-job"><span><strong>${a}</strong>${b ? ` <i>|</i> <b>${b}</b>` : ''}</span><time>${d}</time></h3>`;
  const sec = (t, body) => `<section><h2>${t}</h2>${body}</section>`;
  const pr = document.createElement('div');
  pr.className = 'print-resume';
  pr.innerHTML = `<header><div id="print-qr-code"><img src="assets/qr.svg" alt="QR code for ${R.site}" /></div>
      <h1>${R.name}</h1><p class="pr-title">${R.title}</p>
      <p class="pr-contact">${R.location} <i>|</i> ${R.phone} <i>|</i> <a href="mailto:${R.email}">${R.email}</a><br /><a href="https://${R.site}">${R.site}</a></p></header>`
    + sec('Professional Summary', `<p>${R.summary}</p>`)
    + sec('Skills', `<dl class="pr-skills">${R.skills.map(s => `<dt>${s.group}</dt><dd>${s.list.join(', ')}</dd>`).join('')}</dl>`)
    + sec('Professional Experience', R.jobs.map(j => head(j.title, j.company, j.dates + (j.note ? `<em>${j.note}</em>` : '')) + items(j.items.map(i => [i.text, i.tech]))
      + (j.extra ? `<p class="pr-lams">${j.extra.intro}</p>${items(j.extra.features.map(f => [f]), 'pr-cols')}<h4>${j.extra.appsTitle}</h4>${items(j.extra.apps.map(a => [`<strong>${a.name}</strong> – ${a.desc}`, a.tech]))}` : '')).join(''))
    + sec('Personal Projects', items(R.personal.map(p => [`<strong>${p.name}</strong> – ${p.desc}${p.dates ? ` <span class="pr-dim">(${p.dates})</span>` : ''}`, p.url && link(p.url)])))
    + sec('Education', R.education.map(e => head(e.school, e.detail, e.dates)).join(''));
  document.body.append(pr);

  /* ---------- Illustration animation ---------- */
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const anims = [];
  window.Scene = {
    still,
    // Loop keyframes on el. Nothing moves when the visitor prefers reduced motion.
    loop(el, frames, duration, extra) {
      if (still || !el) return;
      anims.push(el.animate(frames, Object.assign({ duration, iterations: Infinity, easing: 'ease-in-out' }, extra)));
    },
    // Show el at `from` (0..1) of a long loop, hide it again at the end.
    reveal(el, from, len, loop, prop) {
      const off = prop === 'scaleX' ? { transform: 'scaleX(0)' } : { opacity: 0 };
      const on = prop === 'scaleX' ? { transform: 'scaleX(1)' } : { opacity: 1 };
      this.loop(el, [{ ...off, offset: 0 }, { ...off, offset: from }, { ...on, offset: from + len }, { ...on, offset: 0.95 }, { ...off, offset: 0.985 }, { ...off, offset: 1 }],
        loop, { easing: 'linear', delay: -loop * 0.5 }); // start mid-way so the screens are never blank on load
    },
    blink(el) { this.loop(el, [{ transform: 'scaleY(1)', offset: 0 }, { transform: 'scaleY(1)', offset: .95 }, { transform: 'scaleY(.1)', offset: .975 }, { transform: 'scaleY(1)', offset: 1 }], 4200); },
    steam(els) { els.forEach((s, i) => this.loop(s, [{ opacity: 0, transform: 'translateY(4px)' }, { opacity: .9 }, { opacity: 0, transform: 'translateY(-8px)' }], 3200, { delay: i * 900 })); },
    // Pause button; also pauses while the scene is scrolled out of view.
    control(btn, scene, onChange) {
      if (still) { btn.hidden = true; return; }
      let paused = false, visible = true;
      const apply = () => { const run = !paused && visible; anims.forEach(a => run ? a.play() : a.pause()); if (onChange) onChange(run); };
      btn.addEventListener('click', () => { paused = !paused; btn.classList.toggle('paused', paused); btn.textContent = paused ? 'Play animation' : 'Pause animation'; apply(); });
      new IntersectionObserver(([e]) => { visible = e.isIntersecting; apply(); }).observe(scene);
    }
  };
})();
