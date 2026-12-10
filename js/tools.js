// Free tools on the home page (#Tools): an ROI calculator, a cost estimator and a use case finder.
// A page of its own can show one of them alone and open (scripts/pages/company.mjs, "home: cost-estimator").
// Every figure is worked out here in the browser from the numbers in <script id="tools-data">, which
// _tools/build.py writes (TOOLS_* there). Nothing is sent anywhere. Money = build hours x rate.
(function () {
  const root = document.getElementById('Tools');
  const dataEl = document.getElementById('tools-data');
  if (!root || !dataEl) return;
  const D = JSON.parse(dataEl.textContent);

  const money = (n) => '$' + Math.round(n).toLocaleString('en-US');
  const roundTo = (n, step) => Math.round(n / step) * step;
  const range = (lo, hi, fmt) => (fmt(lo) === fmt(hi) ? fmt(lo) : `${fmt(lo)}–${fmt(hi)}`);
  const hoursText = (n) => Math.round(n).toLocaleString('en-US');
  const budget = (lo, hi) => range(roundTo(lo * D.rate, 100), roundTo(hi * D.rate, 100), money);
  const num = (input) => Math.max(0, Number(input.value) || 0);

  // Opening and closing: one tool at a time, under the strip of cards.
  // On phones the cards stack, so the open tool moves inside its own card instead of under the third one.
  const buttons = [...root.querySelectorAll('[data-tool-open]')];
  const home = root.querySelector('.tools__panel');
  const phone = matchMedia('(max-width: 767px)');
  function place() {
    buttons.forEach((b) => {
      const panel = document.getElementById(`tool-${b.dataset.toolOpen}`);
      const parent = phone.matches ? b.closest('[data-tool-card]') : home;
      if (panel.parentNode !== parent) parent.append(panel);
    });
  }
  place();
  phone.addEventListener('change', place);
  function open(key) {
    buttons.forEach((b) => {
      const on = b.dataset.toolOpen === key;
      b.setAttribute('aria-expanded', String(on));
      b.closest('[data-tool-card]').classList.toggle('is-open', on);
      document.getElementById(`tool-${b.dataset.toolOpen}`).hidden = !on;
    });
    if (key) {
      const panel = document.getElementById(`tool-${key}`);
      update(panel);
      const first = panel.querySelector('input, select');
      if (first) first.focus({ preventScroll: true });
      panel.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    }
  }
  buttons.forEach((b) => b.addEventListener('click', () => open(b.getAttribute('aria-expanded') === 'true' ? '' : b.dataset.toolOpen)));

  const set = (panel, key, text) => { panel.querySelector(`[data-out="${key}"]`).textContent = text; };

  const tools = {
    roi(panel, f) {
      const share = num(f.share) / 100;
      f.shareOut.value = `${f.share.value}%`;
      const saved = num(f.hours) * share * 52 / 12;
      const monthly = saved * num(f.cost);
      const t = D.types[f.type.value];
      const buildMid = (t.low + t.high) / 2 * D.rate;
      set(panel, 'saved', `${hoursText(saved)} h`);
      set(panel, 'monthly', money(monthly));
      set(panel, 'build', budget(t.low, t.high));
      const months = monthly > 0 ? buildMid / monthly : Infinity;
      set(panel, 'breakeven', !isFinite(months) ? 'No savings yet' : months < 1 ? 'Under 1 month' : months > 60 ? 'Over 5 years' : `${months.toFixed(1)} months`);
      const net = monthly * 12 - buildMid;
      set(panel, 'net', (net < 0 ? '−' : '') + money(Math.abs(net)));
    },
    cost(panel, f) {
      const t = D.types[f.type.value];
      const m = D.complexity[f.complexity.value];
      const extra = D.integrations[f.integrations.value];
      let lo = t.low * m + extra[0];
      let hi = t.high * m + extra[1];
      if (f.design.checked) { lo += D.design[0]; hi += D.design[1]; }
      if (f.sensitive.checked) { lo *= D.sensitive; hi *= D.sensitive; }
      lo = roundTo(lo, 10); hi = roundTo(hi, 10);
      set(panel, 'hours', `${range(lo, hi, hoursText)} hours`);
      set(panel, 'budget', budget(lo, hi));
      set(panel, 'weeks', `${range(Math.max(1, Math.ceil(lo / 40)), Math.max(1, Math.ceil(hi / 40)), String)} weeks`);
    },
    usecase(panel, f) {
      const ind = D.industries[f.industry.value];
      const pains = [...panel.querySelectorAll('[name="pain"]:checked')].map((c) => c.value);
      const seen = new Set();
      const pool = [...ind.cases, ...D.generic].filter((c) => !seen.has(c.name) && seen.add(c.name));
      const score = (c) => c.pains.filter((p) => pains.includes(p)).length;
      const picks = pool.map((c, i) => ({ c, i, s: score(c) }))
        .sort((a, b) => b.s - a.s || a.i - b.i)
        .slice(0, 3).map((x) => x.c);
      const list = panel.querySelector('[data-out="ideas"]');
      list.replaceChildren(...picks.map((c) => {
        const t = D.types[c.type];
        const li = document.createElement('li');
        li.className = 'tool__idea';
        const h = document.createElement('p'); h.className = 'tool__idea-name'; h.textContent = c.name;
        const p = document.createElement('p'); p.className = 'tool__idea-line'; p.textContent = c.line;
        const meta = document.createElement('p'); meta.className = 'tool__idea-meta';
        meta.textContent = `Typical build: ${range(t.low, t.high, hoursText)} h · ${budget(t.low, t.high)}`;
        li.append(h, p, meta);
        if (c.href) {
          const a = document.createElement('a'); a.className = 'tool__link'; a.href = c.href; a.textContent = 'See a similar project →';
          li.append(a);
        }
        return li;
      }));
      const more = panel.querySelector('[data-out="more"]');
      more.hidden = !ind.page;
      if (ind.page) {
        const a = document.createElement('a'); a.className = 'tool__link'; a.href = ind.page; a.textContent = `More on AI for ${ind.name.toLowerCase()} →`;
        more.replaceChildren(a);
      }
    },
  };

  function update(panel) {
    const f = panel.querySelector('form');
    tools[panel.dataset.tool](panel, f.elements);
  }
  root.querySelectorAll('[data-tool]').forEach((panel) => {
    const f = panel.querySelector('form');
    f.addEventListener('input', () => update(panel));
    f.addEventListener('change', () => update(panel));
    f.addEventListener('submit', (e) => e.preventDefault());
    // A tool that is open from the start (the estimator on its own page) shows its result at once.
    if (!panel.hidden) update(panel);
  });
})();
