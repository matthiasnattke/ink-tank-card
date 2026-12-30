/* Ink Tank Card – printer with ink or toner levels, an estimate how long they last and printed pages.
   All Home Assistant languages, follows the user's language.  MIT License – see LICENSE */
const ITC_VERSION = '1.1.0';
// English and German are built in. All other languages of Home Assistant are in ink-tank-card-lang.js (made from translations/*.json) and are loaded when needed.
const ITC_ALIAS = { 'es-419': 'es', gsw: 'de', nn: 'nb', no: 'nb' };
const ITC_CODES = ['af', 'ar', 'bg', 'bn', 'bs', 'ca', 'cs', 'cy', 'da', 'el', 'eo', 'es', 'et', 'eu', 'fa', 'fi', 'fr', 'fy', 'ga', 'gl', 'he', 'hi', 'hr', 'hu', 'hy', 'id', 'is', 'it', 'ja', 'ka', 'ko', 'lb', 'lt', 'lv', 'mk', 'ml', 'ms', 'nb', 'nl', 'pl', 'pt', 'pt-BR', 'ro', 'ru', 'sk', 'sl', 'sq', 'sr', 'sr-Latn', 'sv', 'ta', 'te', 'th', 'tr', 'uk', 'ur', 'vi', 'zh-Hans', 'zh-Hant'];
const ITC_CARDS = new Set(), ITC_WAIT = {};
const ITC_LOAD = (l) => {
  if (ITC_WAIT[l]) return;
  ITC_WAIT[l] = import(new URL('./ink-tank-card-lang.js?v=' + ITC_VERSION, import.meta.url)).then((m) => {
    const x = m.load(l); if (!x) return;
    ITC_FORM[l] = x.ITC_FORM; ITC_I18N[l] = x.ITC_I18N;
    ITC_CARDS.forEach((ref) => { const c = ref.deref(); if (!c) { ITC_CARDS.delete(ref); return; } const h = c._hass || c._h; if (h) { c._sig = null; c.hass = h; } });
  }).catch((e) => console.warn('ink-tank-card: language file not loaded, texts stay in English', e));
};
const ITC_LANG = (h) => {
  const w = String((h && ((h.locale && h.locale.language) || h.language)) || 'en'), l = ITC_ALIAS[w] || (ITC_CODES.includes(w) ? w : w.split('-')[0]);
  if (ITC_I18N[l]) return l;
  if (ITC_CODES.includes(l)) ITC_LOAD(l);
  return 'en';
};
const ITC_I18N = {
  en: {
    low: "Almost empty",
    lasts: "{0} lasts about {1} more days at this pace",
    gone: "not available",
    pages: "Printed pages",
    total: "Total",
    day: "Day",
    week: "Week",
    month: "Month",
    none: "No data in this period",
    loading: "Loading …",
    noink: "No ink levels found",
    black: "Black",
    cyan: "Cyan",
    magenta: "Magenta",
    yellow: "Yellow",
    color: "In colour",
    bw: "Black and white",
    duplex: "Double-sided",
    ink: "Ink levels over time",
  },
  de: {
    low: "Fast leer",
    lasts: "{0} reicht bei diesem Tempo noch etwa {1} Tage",
    gone: "nicht erreichbar",
    pages: "Gedruckte Seiten",
    total: "Gesamt",
    day: "Tag",
    week: "Woche",
    month: "Monat",
    none: "Keine Daten in diesem Zeitraum",
    loading: "Lädt …",
    noink: "Keine Tintenstände gefunden",
    black: "Schwarz",
    cyan: "Cyan",
    magenta: "Magenta",
    yellow: "Gelb",
    color: "in Farbe",
    bw: "Schwarz-Weiß",
    duplex: "beidseitig",
    ink: "Tintenverlauf",
  },
};
// Labels of the visual editor follow the language of the Home Assistant user.
const ITC_UI = (o) => { const el = document.querySelector('home-assistant'); return o[ITC_LANG(el && el.hass)]; };
const ITC_FORM = {
  en: {
    entity: "Status of the printer",
    title: "Title",
    inks: "Ink or toner levels",
    pages: "Page counter",
    problems: "Problem sensors",
    low: "Almost empty below",
    sensors: "Choose entities yourself",
    color: "In colour",
    bw: "Black and white",
    duplex: "Double-sided",
  },
  de: {
    entity: "Status des Druckers",
    title: "Titel",
    inks: "Tinten- oder Tonerstände",
    pages: "Seitenzähler",
    problems: "Störungssensoren",
    low: "Fast leer unter",
    sensors: "Entitäten selbst wählen",
    color: "in Farbe",
    bw: "Schwarz-Weiß",
    duplex: "beidseitig",
  },
};
// Numbers and times follow the user's Home Assistant profile (number format, 12/24 hours).
let ITC_F = { n: 'en', t: {} }, ITC_L = null;
const ITC_SYNC = (h) => {
  const l = (h && h.locale) || null; if (!l || l === ITC_L) return; ITC_L = l;
  const num = { comma_decimal: 'en-US', decimal_comma: 'de', space_comma: 'fr', quote_decimal: 'de-CH', system: undefined }, f = l.number_format in num ? num[l.number_format] : l.language || 'en';
  let n = f; try { new Intl.NumberFormat(f); } catch (e) { n = 'en'; }
  ITC_F = { n, t: l.time_format === '12' ? { hour: 'numeric', hour12: true } : l.time_format === '24' ? { hourCycle: 'h23' } : {} };
};
// Accessibility: keyboard operation, names for screen readers, visible focus, no motion when the system asks for it.
const ITC_A11Y = (card, o) => {
  if (!card._i18n) { card._i18n = true; ITC_CARDS.add(new WeakRef(card)); }
  const root = card.shadowRoot; if (!root || root._a11y) return; root._a11y = true;
  try { const s = new CSSStyleSheet(); s.replaceSync('@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important}}svg{direction:ltr}:is(button,a,input,select,[tabindex]):focus-visible{outline:2px solid var(--primary-color,#03a9f4);outline-offset:-2px}'); root.adoptedStyleSheets = [...root.adoptedStyleSheets, s]; } catch (e) { /* old browser */ }
  const all = (q) => (q ? [...root.querySelectorAll(q)] : []), set = (e, k, v) => { if (v && !e.hasAttribute(k)) e.setAttribute(k, v); }, txt = (e) => (e ? e.textContent.replace(/\s+/g, ' ').trim() : '');
  const foc = () => all('button,a[href],input,select,[tabindex="0"]');
  // Name of a field or group: the label in front of it; for a switch the chosen side.
  const before = (e) => { for (let n = e; n && n !== root; n = n.parentNode) for (let p = n.previousElementSibling; p; p = p.previousElementSibling) if (p.matches(o.label)) return txt(p.querySelector('.on') || p); return ''; };
  const calm = window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches;
  let last = null;
  // Right-to-left languages: a number and its unit stay together and in their order.
  const ltr = () => {
    if (getComputedStyle(card).direction !== 'rtl') return;
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), l = []; while (w.nextNode()) l.push(w.currentNode);
    const unit = '(?:°[CF]?|%|mph|km\\/h|m\\/s|kn|Bft|mm|cm|in|hPa|mbar|inHg|mmHg|kPa|psi|kg|g|AM|PM|min|h|s)(?:\\/h)?(?![A-Za-z])(?:\\s?\\/\\s?3\\s?h)?', num = '\\d(?:[\\d.,:/–]*\\d)?'; const re = new RegExp(`(?<![\\w.,])(?:[-+−]?${num}\\s?${unit}|[-+−]${num})|°[CF]`, 'g');
    l.forEach((n) => { if (/[\d°]/.test(n.data) && !n.data.includes('\u2066') && !n.parentNode.closest('style,svg,option')) n.data = n.data.replace(re, '\u2066$&\u2069'); });
  };
  const run = () => {
    ltr();
    all(o.keys).forEach((e) => { if (!e.matches('button,a')) { set(e, 'tabindex', '0'); set(e, 'role', 'button'); } });
    all(o.toggles).forEach((e) => set(e, 'aria-pressed', String(e.classList.contains('on'))));
    all(o.hide).forEach((e) => set(e, 'aria-hidden', 'true'));
    all(o.alert).forEach((e) => set(e, 'role', 'alert'));
    if (o.label) { all('input:not([type=checkbox]),select').forEach((e) => set(e, 'aria-label', before(e))); all(o.groups).forEach((e) => { set(e, 'role', 'group'); set(e, 'aria-label', before(e)); }); }
    all('svg').forEach((e) => { const n = o.svg ? o.svg(e, txt, card) : ''; if (n) { set(e, 'role', 'img'); set(e, 'aria-label', n); } else if (!e.hasAttribute('role')) set(e, 'aria-hidden', 'true'); });
    if (o.more) o.more(root, set, card);
    if (calm) all('animate,animateTransform,animateMotion').forEach((e) => e.remove());
    // The card is redrawn on updates: give the focus back to the same control.
    if (last && !last.el.isConnected && !root.activeElement) { const n = foc()[last.i]; if (n && n.tagName === last.el.tagName) setTimeout(() => { if (n.isConnected && !root.activeElement) n.focus({ preventScroll: true }); }); else last = null; }
  };
  root.addEventListener('focusin', (e) => { last = { el: e.target, i: foc().indexOf(e.target) }; });
  root.addEventListener('focusout', (e) => { const el = e.target; setTimeout(() => { if (last && last.el === el && el.isConnected) last = null; }); });
  root.addEventListener('keydown', (e) => { const t = e.target; if ((e.key === 'Enter' || e.key === ' ') && !e.repeat && o.keys && t.matches(o.keys) && !t.matches('button,a')) { e.preventDefault(); t.dispatchEvent(new MouseEvent('click', { bubbles: true, composed: true })); } });
  new MutationObserver(run).observe(root, { childList: true });  new MutationObserver(ltr).observe(root, { childList: true, subtree: true }); run();
};
const ITC_FILL = (s, ...a) => a.reduce((t, v, i) => t.split(`{${i}}`).join(v), s);
const ITC_ESC = (t) => String(t == null ? '' : t).replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
const ITC_REG = (h, id) => (h && h.entities && h.entities[id]) || {};
const ITC_OK = (s) => !!s && !['unknown', 'unavailable', ''].includes(s.state);
const ITC_NUM = (h, id) => { const s = id && h.states[id], v = ITC_OK(s) ? parseFloat(s.state) : NaN; return Number.isFinite(v) ? v : null; };
// All entities of the same device, without hidden ones.
const ITC_SIB = (h, id) => { const d = ITC_REG(h, id).device_id; return d ? Object.keys(h.entities).filter((i) => h.entities[i].device_id === d && h.states[i] && !h.entities[i].hidden) : []; };
// State and name in the user's language, as Home Assistant itself shows them.
const ITC_TXT = (h, id) => { const s = id && h.states[id]; if (!s) return ''; let t = s.state; try { if (h.formatEntityState) t = h.formatEntityState(s); } catch (e) { /* raw state */ } return t === s.state ? t.replace(/_/g, ' ') : t; };
const ITC_NAME = (h, id, short) => { const s = h.states[id], r = ITC_REG(h, id), d = h.devices && h.devices[r.device_id]; let n = String((s && s.attributes.friendly_name) || id || ''); const p = d && (d.name_by_user || d.name); if (short && p && n.startsWith(p + ' ')) n = n.slice(p.length + 1); return n; };
const ITC_MORE = (el, entityId) => entityId && el.dispatchEvent(new CustomEvent('hass-more-info', { detail: { entityId }, bubbles: true, composed: true }));
const ITC_NF = (v, d = 0) => (v == null ? '–' : Number(v).toLocaleString(ITC_F.n, { maximumFractionDigits: d }));
const ITC_LOC = (h) => { const l = (h.locale && h.locale.language) || h.language || 'en'; try { new Intl.DateTimeFormat(l); return l; } catch (e) { return 'en'; } };
// Right-to-left languages: number and unit stay together in their order.
const ITC_U = (t) => `\u2066${t}\u2069`;
const ITC_FORMOF = (schema) => { const T = ITC_UI(ITC_FORM); return { schema: schema(T), computeLabel: (s) => T[s.name] || s.title || '' }; };
const ITC_CSS = `ha-card{display:block;padding:16px;container-type:inline-size;box-sizing:border-box;--mut:var(--secondary-text-color,#666);--fg:var(--primary-text-color,#212121);--line:var(--divider-color,#ddd);--soft:color-mix(in srgb,var(--fg) 8%,transparent);color:var(--fg)}
.hd{display:flex;justify-content:space-between;align-items:baseline;gap:4px 12px;flex-wrap:wrap}.ti{font-size:19px;overflow-wrap:anywhere}.mu{font-size:13px;color:var(--mut);overflow-wrap:anywhere}
button{font:inherit;font-size:13px;border:0;border-radius:99px;padding:7px 14px;min-height:34px;cursor:pointer;background:var(--soft);color:var(--fg)}button:disabled{cursor:default;opacity:.6}
svg text{font-family:inherit}`;
const ITC_COL = [['black', /black|schwarz|noir|negro|nero|zwart|(^|[_\s])(bk|k|pk|mk)([_\s]|$)/, '#30343b'], ['cyan', /cyan|zyan|(^|[_\s])c([_\s]|$)/, '#00a3d9'], ['magenta', /magenta|(^|[_\s])m([_\s]|$)/, '#d6249f'], ['yellow', /yellow|gelb|jaune|amarillo|giallo|geel|(^|[_\s])y([_\s]|$)/, '#f2c200']];
const itcInk = (h, i) => { const s = h.states[i], t = `${ITC_REG(h, i).translation_key || ''} ${i.split('.')[1]} ${s.attributes.friendly_name || ''}`.toLowerCase(); return i.startsWith('sensor.') && s.attributes.unit_of_measurement === '%' && !/drum|trommel|waste|belt|fuser|battery|humidity|signal/.test(t) && (/ink|toner|tinte|cartridge|patrone|marker/.test(t) || s.attributes.marker_type || ITC_COL.some((c) => c[1].test(t))); };
const itcIs = (h, i) => i.startsWith('sensor.') && /printer|drucker|status|current_state/.test(i) && ITC_SIB(h, i).filter((e) => itcInk(h, e)).length > 0 && !itcInk(h, i);
class InkTankCard extends HTMLElement {
  static getStubConfig(h) { const S = (h && h.states) || {}; return { entity: Object.keys(S).find((i) => itcIs(h, i)) || '' }; }
  static getConfigForm() {
    const E = (o) => ({ entity: { filter: { domain: 'sensor' }, ...o } });
    return ITC_FORMOF((T) => [
      { name: 'entity', required: true, selector: E() }, { name: 'title', selector: { text: {} } }, { name: 'low', selector: { number: { min: 1, max: 50, unit_of_measurement: '%' } } },
      { type: 'expandable', name: '', title: T.sensors, schema: [{ name: 'inks', selector: E({ multiple: true, reorder: true }) }, { name: 'pages', selector: E() }, { name: 'color', selector: E() }, { name: 'bw', selector: E() }, { name: 'duplex', selector: E() }, { name: 'problems', selector: { entity: { multiple: true, filter: { domain: 'binary_sensor' } } } }] },
    ]);
  }
  setConfig(c) {
    if (!c || !String(c.entity || '').startsWith('sensor.')) throw new Error('entity (status of the printer) is required');
    this._c = c; this._sig = null; this._per = 'day'; this._tab = 'p'; this._sel = null; this._d = {}; if (!this.shadowRoot) this.attachShadow({ mode: 'open' });
    ITC_A11Y(this, { keys: '.pic,.tk,.ce', toggles: '[data-p],[data-t]', svg: (e, t, card) => (e.classList.contains('pic') ? card._label : card._bars) });
  }
  getCardSize() { return 6; }
  getGridOptions() { return { columns: 12, rows: 'auto', min_columns: 6 }; }

  _ids(h) {
    const c = this._c, sib = ITC_SIB(h, c.entity), base = sib.length ? sib : [];
    const inks = (Array.isArray(c.inks) && c.inks.length ? c.inks.map(String).filter((i) => h.states[i]) : base.filter((i) => itcInk(h, i))).slice(0, 12).map((id) => { const t = `${ITC_REG(h, id).translation_key || ''} ${id.split('.')[1]} ${h.states[id].attributes.friendly_name || ''}`.toLowerCase(), k = ITC_COL.findIndex((x) => x[1].test(t)); return { id, k, col: k < 0 ? '#7b8794' : ITC_COL[k][2] }; }).sort((a, b) => (Array.isArray(c.inks) && c.inks.length ? 0 : (a.k + 9) % 9 - (b.k + 9) % 9));
    const page = (i) => /page|seite|impression/.test(`${ITC_REG(h, i).translation_key || ''} ${i}`.toLowerCase()) && !['%', 'min'].includes(h.states[i].attributes.unit_of_measurement) && ITC_NUM(h, i) != null && !/drum|remain|per_|color|colour|black|duplex|bw|b_w|scan|copy|fax/.test(`${ITC_REG(h, i).translation_key || ''} ${i}`.toLowerCase());
    // Colour, black and white and double-sided pages have counters of their own on some printers.
    const kind = (re, no) => base.find((i) => { const t = `${ITC_REG(h, i).translation_key || ''} ${i.split('.')[1]}`.toLowerCase(); return i.startsWith('sensor.') && /page|seite|counter|zahler|druck/.test(t) && re.test(t) && !(no && no.test(t)) && !/remain|drum|per_|toner|ink|scan|copy|fax/.test(t) && h.states[i].attributes.unit_of_measurement !== '%' && ITC_NUM(h, i) != null; });
    return { inks, color: c.color || kind(/colou?r|farb/), bw: c.bw || kind(/black|b_w|bw_|_bw|mono|schwarz/), duplex: c.duplex || kind(/duplex|beidseit|double/), pages: c.pages || base.find((i) => i.startsWith('sensor.') && page(i)), bad: Array.isArray(c.problems) && c.problems.length ? c.problems.map(String) : base.filter((i) => i.startsWith('binary_sensor.') && h.states[i].attributes.device_class === 'problem') };
  }
  set hass(h) {
    if (!h) return; ITC_SYNC(h); this._hass = h; const I = this._i = this._ids(h);
    const sig = ITC_LANG(h) + [this._c.entity, I.pages, I.color, I.bw, I.duplex, ...I.inks.map((x) => x.id), ...I.bad].map((e) => (e && h.states[e] ? h.states[e].state : '-')).join('|');
    if (sig !== this._sig) { this._sig = sig; this._render(); }
    this._load();
  }
  async _load() {
    const h = this._hass, I = this._i, per = this._per, q = async (key, ids, start, period, types) => {
      if (!ids.length || (this._d[key] && Date.now() - this._d[key].t < 9e5)) return false;
      this._d[key] = { t: Date.now(), r: this._d[key] && this._d[key].r };
      try { this._d[key].r = await h.callWS({ type: 'recorder/statistics_during_period', start_time: start.toISOString(), statistic_ids: ids, period, types }); } catch (e) { this._d[key].r = {}; } return true;
    };
    const s = new Date(); s.setHours(0, 0, 0, 0); if (per === 'day') s.setDate(s.getDate() - 14); else if (per === 'week') s.setDate(s.getDate() - 91); else s.setMonth(s.getMonth() - 12, 1);
    const a = await Promise.all([q('ink', I.inks.map((x) => x.id), new Date(Date.now() - 45 * 864e5), 'day', ['mean']), q(per, (I.color && I.bw ? [I.color, I.bw] : [I.pages]).filter(Boolean), s, per, ['change', 'max'])]);
    if (a.some(Boolean)) this._render();
  }
  // Days left: how fast the level has fallen since the last refill, at least three days and one percent.
  _days(id, now) {
    const p = (((this._d.ink || {}).r || {})[id] || []).filter((x) => x.mean != null).map((x) => ({ t: new Date(x.start).getTime(), v: x.mean })); if (p.length < 4 || now == null) return null;
    let s = 0; p.forEach((x, i) => { if (i && x.v - p[i - 1].v > 10) s = i; }); const a = p[s], b = p[p.length - 1], d = (b.t - a.t) / 864e5, f = a.v - b.v; return d >= 3 && f >= 1 ? Math.round(now / (f / d)) : null;
  }

  // Counters without "change" in the statistics: difference of the highest values of two periods.
  _ser(id) { const d = this._d[this._per], rs = (d && d.r && d.r[id]) || []; return rs.map((r, i) => ({ t: new Date(r.start).getTime(), v: r.change != null ? r.change : i && r.max != null && rs[i - 1].max != null ? r.max - rs[i - 1].max : null })).filter((x) => x.v != null).map((x) => ({ t: x.t, v: Math.max(0, x.v) })); }
  _inkChart(ink, T) {
    const r = (this._d.ink || {}).r, now = Date.now(), t0 = now - 45 * 864e5, X = (t) => (4 + 332 * (t - t0) / (now - t0)).toFixed(1), Y = (v) => (6 + 106 * (1 - Math.min(100, Math.max(0, v)) / 100)).toFixed(1); this._bars = `${T.ink}: ${ink.map((x) => `${x.n} ${x.v == null ? '–' : ITC_NF(x.v) + ' %'}`).join(', ')}`;
    if (!r) return `<div class="mu em">${T.loading}</div>`;
    const l = ink.map((x) => { const p = (r[x.id] || []).filter((y) => y.mean != null); return p.length > 1 ? `<polyline points="${p.map((y) => `${X(new Date(y.start).getTime())},${Y(y.mean)}`).join(' ')}" stroke="${x.k === 0 ? 'var(--fg)' : x.col}"/>` : ''; }).join('');
    return l ? `<svg viewBox="0 0 340 118" class="ln">${[0, 50, 100].map((v) => `<path d="M4,${Y(v)}H336"/><text x="6" y="${+Y(v) - 2}">${v} %</text>`).join('')}${l}</svg><div class="mu ax"><span>${ITC_ESC(new Date(t0).toLocaleDateString(ITC_LOC(this._hass), { day: 'numeric', month: 'short' }))}</span><span>${ITC_ESC(new Date(now).toLocaleDateString(ITC_LOC(this._hass), { day: 'numeric', month: 'short' }))}</span></div>` : `<div class="mu em">${T.none}</div>`;
  }
  _pageChart(I, T) {
    const h = this._hass, per = this._per, loc = ITC_LOC(h), two = !!(I.color && I.bw), lab = (t) => new Date(t).toLocaleDateString(loc, per === 'month' ? { month: 'short', year: '2-digit' } : per === 'week' ? { day: 'numeric', month: 'numeric' } : { weekday: 'short', day: 'numeric', month: 'numeric' }), m = {};
    if (!this._d[per] || !this._d[per].r) return `<div class="mu em">${T.loading}</div>`;
    if (two) { this._ser(I.color).forEach((x) => { (m[x.t] = m[x.t] || { c: 0, b: 0 }).c = x.v; }); this._ser(I.bw).forEach((x) => { (m[x.t] = m[x.t] || { c: 0, b: 0 }).b = x.v; }); } else this._ser(I.pages).forEach((x) => { m[x.t] = { c: x.v, b: 0 }; });
    const b = Object.keys(m).map(Number).sort((x, y) => x - y).map((t) => ({ t, ...m[t] })); if (!b.length) return `<div class="mu em">${T.none}</div>`;
    const mx = Math.max(1, ...b.map((x) => x.c + x.b)), w = 332 / b.length, Y = (v) => 100 * v / mx, say = (x) => `${lab(x.t)}: ${ITC_NF(x.c + x.b)}${two ? ` (${T.color} ${ITC_NF(x.c)}, ${T.bw} ${ITC_NF(x.b)})` : ''}`, sum = b.reduce((a, x) => a + x.c + x.b, 0), sc = b.reduce((a, x) => a + x.c, 0), sel = b[this._sel];
    this._bars = `${T.pages}: ${ITC_NF(sum)}. ${b.map(say).join('. ')}`;
    return `<svg viewBox="0 0 340 108" class="bars">${b.map((x, i) => { const X = 4 + i * w + w * 0.14, W = (w * 0.72).toFixed(1), c = Y(x.c), k = Y(x.b); return `<g data-i="${i}"${this._sel === i ? ' class="on"' : ''}><rect x="${(4 + i * w).toFixed(1)}" y="0" width="${w.toFixed(1)}" height="108" class="hit"/><rect x="${X.toFixed(1)}" y="${(104 - c).toFixed(1)}" width="${W}" height="${Math.max(c, x.c + x.b ? 0 : 1.5).toFixed(1)}" rx="2" class="c"/><rect x="${X.toFixed(1)}" y="${(104 - c - k).toFixed(1)}" width="${W}" height="${k.toFixed(1)}" rx="2" class="k"/><title>${ITC_ESC(say(x))}</title></g>`; }).join('')}</svg><div class="mu ax"><span>${ITC_ESC(lab(b[0].t))}</span><span>${ITC_ESC(lab(b[b.length - 1].t))}</span></div>${two ? `<div class="mu lg"><i class="c"></i>${T.color}<i class="k"></i>${T.bw}</div>` : ''}<div class="inf">${sel ? ITC_ESC(say(sel)) : `<b>${T.total}: ${ITC_NF(sum)}</b>${two ? ` · ${T.color} ${ITC_NF(sc)}` : ''}`}</div>`;
  }
  // The printer as a drawing: open cover, paper jam, empty tray, running print and the levels in the small window.
  _pic(o) {
    const w = '#ff5a4f', edge = o.paper ? ` stroke="${w}" stroke-width="2.5"` : '';
    return `<svg viewBox="22 8 256 176" class="pic"><ellipse cx="150" cy="174" rx="128" ry="8" fill="#000" fill-opacity=".18"/><g${o.cover ? ' transform="rotate(-9 36 64)"' : ''}><rect x="34" y="40" width="232" height="26" rx="6" fill="#4a515c"${o.cover ? ` stroke="${w}" stroke-width="2.5"` : ''}/><rect x="62" y="24" width="150" height="18" rx="5" fill="#5a626e"/><path d="M74,24l10,-9h106l10,9" fill="none" stroke="#6a727e" stroke-width="2"/><rect x="216" y="29" width="42" height="9" rx="3" fill="#2f343c"/></g>
<rect x="30" y="62" width="240" height="106" rx="9" fill="#2f343c"/><rect x="30" y="62" width="240" height="8" rx="4" fill="#3d434d"/><rect x="92" y="72" width="116" height="26" rx="4" fill="#191c20"/><rect x="104" y="76" width="46" height="18" rx="2" fill="${o.led}"${o.busy ? ' class="bl"' : ''}/><circle cx="166" cy="85" r="4" fill="#5a626e"/><circle cx="180" cy="85" r="4" fill="#5a626e"/><circle cx="194" cy="85" r="4" fill="${o.off ? '#5a626e' : '#43d17a'}"/><rect x="66" y="104" width="168" height="11" rx="3" fill="#0e1012"/>
${o.jam ? `<path d="M84,108l14,9l14,-7l14,9l14,-7l14,9l14,-7l14,9l14,-7v16h-112z" fill="#fff" stroke="${w}" stroke-width="2" class="bl"/>` : o.busy ? '<rect x="84" y="108" width="132" height="20" fill="#fff" class="pa"/>' : '<rect x="84" y="108" width="132" height="5" fill="#f4f4f4" fill-opacity=".85"/>'}
<rect x="48" y="126" width="204" height="17" rx="3" fill="#454c57"${edge}/><rect x="130" y="131" width="40" height="5" rx="2.5" fill="#22262b"/><rect x="48" y="146" width="204" height="17" rx="3" fill="#454c57"${edge}/><rect x="130" y="151" width="40" height="5" rx="2.5" fill="#22262b"/><rect x="238" y="100" width="26" height="22" rx="3" fill="#1f2227"/>${o.ink.slice(0, 4).map((x, n) => `<rect x="${241 + n * 5.4}" y="103" width="4" height="16" rx="1" fill="${x.v != null && x.v <= o.low ? '#ff8a3d' : x.k === 0 ? '#9aa3ad' : x.col}"/>`).join('')}</svg>`;
  }

  _render() {
    const h = this._hass, c = this._c, T = ITC_I18N[ITC_LANG(h)], esc = ITC_ESC, I = this._i, s = h.states[c.entity], off = !ITC_OK(s), low = Number(c.low) > 0 ? Number(c.low) : 15, raw = off ? '' : s.state.toLowerCase(), busy = /print|druck|busy/.test(raw) && !/ready|bereit/.test(raw);
    const bad = I.bad.filter((e) => h.states[e] && h.states[e].state === 'on'), ink = I.inks.map((x) => ({ ...x, v: ITC_NUM(h, x.id), n: x.k >= 0 && I.inks.filter((y) => y.k === x.k).length === 1 ? T[ITC_COL[x.k][0]] : ITC_NAME(h, x.id, true) })), empty = ink.filter((x) => x.v != null && x.v <= low), is = (re) => bad.some((e) => re.test(e.toLowerCase()));
    const dev = (h.devices && h.devices[ITC_REG(h, c.entity).device_id]) || {}, title = c.title != null ? c.title : dev.name_by_user || dev.name || ITC_NAME(h, c.entity), st = off ? T.gone : ITC_TXT(h, c.entity), model = [dev.manufacturer, dev.model].filter(Boolean).join(' '); this._label = [title, st, ...bad.map((e) => ITC_NAME(h, e, true))].join(', ');
    const left = ink.map((x) => ({ ...x, d: this._days(x.id, x.v) })).filter((x) => x.d != null && x.d < 1000).sort((a, b) => a.d - b.d)[0], led = off ? '#555' : bad.length ? '#ff5a4f' : busy ? '#43d17a' : empty.length ? '#ffb300' : '#5bc0ff';
    const pic = this._pic({ off, busy, low, led, ink, jam: is(/jam|stau/), cover: is(/cover|door|lid|klappe|abdeckung/), paper: is(/paper|papier|tray|media/) && !is(/jam|stau/) });
    const tanks = ink.map((x) => { const lo = x.v != null && x.v <= low; return `<div class="tk${lo ? ' lo' : ''}" data-e="${esc(x.id)}"><div class="tb" aria-hidden="true"><i style="height:${Math.max(0, Math.min(100, x.v || 0)).toFixed(0)}%;background:${x.col}"></i>${lo ? '<u>!</u>' : ''}</div><b>${x.v == null ? '–' : ITC_U(`${ITC_NF(x.v)} %`)}</b><span>${esc(x.n)}</span></div>`; }).join('') || `<div class="mu">${T.noink}</div>`;
    const chips = bad.map((e) => `<span class="cp bad">⚠️ ${esc(ITC_NAME(h, e, true))}</span>`).join('') + (empty.length ? `<span class="cp">💧 ${T.low}: ${empty.map((x) => esc(x.n)).join(', ')}</span>` : ''), msg = !off && typeof s.attributes.state_message === 'string' && s.attributes.state_message ? s.attributes.state_message : '';
    const tot = ITC_NUM(h, I.pages), cells = [[I.pages, T.pages], [I.color, T.color], [I.bw, T.bw], [I.duplex, T.duplex]].filter((x) => ITC_NUM(h, x[0]) != null).map(([id, l], i) => { const v = ITC_NUM(h, id); return `<div class="ce" data-e="${esc(id)}"><b>${ITC_NF(v)}</b><span>${l}</span>${i && tot ? `<span>${ITC_U(`${ITC_NF(100 * v / tot)} %`)}</span>` : ''}</div>`; });
    const has = !!(I.pages || (I.color && I.bw)), tab = has ? this._tab : 'i', B = (k, l, on, a) => `<button data-${a}="${k}" class="${on ? 'on' : ''}">${l}</button>`;
    const tabs = has || ink.length ? `<div class="bt">${has ? B('p', T.pages, tab === 'p', 't') : ''}${ink.length ? B('i', T.ink, tab === 'i', 't') : ''}${tab === 'p' ? `<span class="pr">${['day', 'week', 'month'].map((k) => B(k, T[k], k === this._per, 'p')).join('')}</span>` : ''}</div>${tab === 'p' ? this._pageChart(I, T) : this._inkChart(ink, T)}` : '';
    this.shadowRoot.innerHTML = `<style>${ITC_CSS}
.hd{align-items:flex-start;flex-wrap:nowrap}.pl{flex:none;max-width:45%;font-size:13px;font-weight:600;padding:3px 11px;border-radius:99px;background:color-mix(in srgb,#43b96b 20%,transparent);overflow-wrap:anywhere}.pl.bad{background:color-mix(in srgb,#e53935 18%,transparent)}.pl.warn{background:color-mix(in srgb,#ffb300 24%,transparent)}.pl.off{background:var(--soft)}
.top{display:flex;flex-wrap:wrap;gap:12px;align-items:flex-end;margin-top:8px}.pic{flex:1.25 1 180px;max-width:300px;margin:0 auto;min-width:0;height:auto;cursor:pointer}.tks{flex:1 1 170px;display:flex;flex-wrap:wrap;gap:10px 4px;justify-content:space-around}
.tk{text-align:center;cursor:pointer;flex:0 1 auto;min-width:38px;max-width:76px}.tb{position:relative;width:34px;height:104px;margin:0 auto 4px;border-radius:8px 8px 10px 10px;background:var(--soft);border:2px solid var(--line);overflow:hidden;display:flex;align-items:flex-end}.tb i{width:100%}.tb u{position:absolute;top:5px;left:0;right:0;font-weight:800;text-decoration:none;color:var(--fg)}.lo .tb{border-color:#e0681c}.tk b,.tk span{display:block;font-size:12px}.tk span{color:var(--mut);overflow-wrap:anywhere}.tk b{font-size:14px}
.cps{display:flex;flex-wrap:wrap;gap:6px;margin-top:12px}.cp{font-size:13px;font-weight:600;padding:4px 11px;border-radius:99px;background:color-mix(in srgb,#ffb300 24%,transparent);overflow-wrap:anywhere}.cp.bad{background:color-mix(in srgb,#e53935 18%,transparent)}.es{margin-top:10px}
.cs{display:grid;grid-template-columns:repeat(auto-fit,minmax(74px,1fr));gap:6px;margin-top:12px}.ce{background:var(--soft);border-radius:10px;padding:8px 6px;text-align:center;cursor:pointer}.ce b{display:block;font-size:17px}.ce span{display:block;font-size:12px;overflow-wrap:anywhere}
.bt{display:flex;gap:6px;flex-wrap:wrap;margin-top:16px}.pr{display:flex;gap:6px;margin-inline-start:auto}button.on{background:var(--primary-color,#03a9f4);background:color-mix(in srgb,var(--primary-color,#03a9f4) 70%,#000);color:#fff}.bars,.ln{display:block;width:100%;margin-top:10px}.bars g{cursor:pointer}.hit{fill:transparent}.on .hit{fill:var(--soft)}.c{fill:#00a3d9;background:#00a3d9}.k{fill:var(--fg);fill-opacity:.75;background:var(--fg);opacity:.85}
.ln path{stroke:var(--line);stroke-width:1}.ln text{font-size:9px;fill:var(--mut)}.ln polyline{fill:none;stroke-width:2.2;stroke-linejoin:round;stroke-linecap:round}.ax{display:flex;justify-content:space-between}.lg{display:flex;align-items:center;gap:6px;flex-wrap:wrap}.lg i{width:10px;height:10px;border-radius:3px}.inf{font-size:13px;margin-top:6px;min-height:18px}.em{padding:20px 0}
.pa{animation:pa 2.4s ease-in-out infinite;transform-origin:0 108px}@keyframes pa{0%,100%{transform:scaleY(.1)}50%{transform:scaleY(1.1)}}.bl{animation:bl 1.2s ease-in-out infinite}@keyframes bl{50%{opacity:.5}}
</style><ha-card><div class="hd"><div>${title === '' ? '' : `<div class="ti">${esc(title)}</div>`}${model && model !== title ? `<div class="mu">${esc(model)}</div>` : ''}</div><div class="pl ${off ? 'off' : bad.length ? 'bad' : empty.length ? 'warn' : ''}">${esc(st)}</div></div><div class="top">${pic}<div class="tks">${tanks}</div></div>
${chips ? `<div class="cps">${chips}</div>` : ''}${msg ? `<div class="mu es">💬 ${esc(msg)}</div>` : ''}${left ? `<div class="mu es">${ITC_FILL(T.lasts, esc(left.n), ITC_NF(left.d))}</div>` : ''}${cells.length ? `<div class="cs">${cells.join('')}</div>` : ''}${tabs}</ha-card>`;
    const root = this.shadowRoot; root.querySelector('.pic').addEventListener('click', () => ITC_MORE(this, c.entity)); root.querySelectorAll('[data-e]').forEach((e) => e.addEventListener('click', () => ITC_MORE(this, e.dataset.e)));
    root.querySelectorAll('[data-p]').forEach((b) => b.addEventListener('click', () => { this._per = b.dataset.p; this._sel = null; this._render(); this._load(); })); root.querySelectorAll('[data-t]').forEach((b) => b.addEventListener('click', () => { this._tab = b.dataset.t; this._render(); }));
    root.querySelectorAll('[data-i]').forEach((g) => g.addEventListener('click', () => { const i = Number(g.dataset.i); this._sel = this._sel === i ? null : i; this._render(); }));
  }
}
if (!customElements.get('ink-tank-card')) customElements.define('ink-tank-card', InkTankCard);
window.customCards = window.customCards || [];
if (!window.customCards.some((c) => c.type === 'ink-tank-card')) window.customCards.push({ type: 'ink-tank-card', name: 'Ink Tank Card', description: 'Printer with ink or toner levels, an estimate how long they last and printed pages', preview: true, documentationURL: 'https://github.com/matthiasnattke/ink-tank-card', getEntitySuggestion: (h, id) => { const e = !h || !h.states || !h.states[id] ? null : itcIs(h, id) ? id : itcInk(h, id) ? ITC_SIB(h, id).find((i) => itcIs(h, i)) : null; return e ? { config: { type: 'custom:ink-tank-card', entity: e } } : null; } });
console.info(`%c INK-TANK-CARD %c ${ITC_VERSION} `, 'color:#fff;background:#00718f;font-weight:700', 'color:#00718f;background:#fff');
{ const el = document.querySelector('home-assistant'); if (el && el.hass) ITC_LANG(el.hass); }
