// The pages you buy from and write to (css/shop.css). What they share: the language switch of the front page,
// a buy button that opens the checkout itself, a bar that keeps that button in reach, and the ways to reach us.
// English is the page as written; the other languages come from the page's own text.js and replace it in place.
const store = {
  get(k) { try { return localStorage.getItem(k); } catch (err) { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch (err) { /* private mode: nothing is kept */ } }
};
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
export const ARROW = '<svg viewBox="0 0 10 10" aria-hidden="true"><path d="M2 8 8 2M3.5 2H8v4.5"/></svg>';
const HTML = { en: 'en', zh: 'zh-Hant', ja: 'ja' };
// words every one of these pages says
const COMMON = {
  zh: { 'c.works': '全部作品', 'c.contact': '聯絡我們', 'c.by': 'Deepnong 的工具', 'c.buy': '購買' },
  ja: { 'c.works': 'すべての作品', 'c.contact': 'お問い合わせ', 'c.by': 'Deepnong のツール', 'c.buy': '購入' }
};

export function start({ text = {}, onLang } = {}) {
  let lang = HTML[store.get('dn.lang')] ? store.get('dn.lang') : 'en';
  const first = new Map($$('[data-t]').map(n => [n, n.innerHTML]));
  const say = key => (text[lang] && text[lang][key]) ?? (COMMON[lang] && COMMON[lang][key]) ?? null;
  function draw() {
    document.documentElement.lang = HTML[lang];
    for (const [n, html] of first) { const v = say(n.dataset.t); n.innerHTML = v != null ? v : html; }
    for (const b of $$('.lang button')) b.setAttribute('aria-pressed', String(b.dataset.lang === lang));
    if (onLang) onLang(lang);
  }
  for (const b of $$('.lang button')) b.addEventListener('click', () => { lang = b.dataset.lang; store.set('dn.lang', lang); draw(); });
  for (const a of $$('a[data-buy]')) a.addEventListener('click', checkout);
  follow();
  draw();
  return { get lang() { return lang; }, say };
}

// The checkout is itch.io's purchase page for the tool. On a desktop it opens as the small window itch.io's own
// buy button opens (same address, same window name), so the visitor pays without leaving this page.
// On a phone, or where the window is blocked, the link is simply followed: the same page, as a tab.
function checkout(e) {
  if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  if (matchMedia('(pointer:coarse)').matches || Math.min(screen.width, screen.height) < 700) return;
  const a = e.currentTarget, w = 680, h = Math.min(760, screen.availHeight - 80);
  const at = `scrollbars=1, resizable=yes, width=${w}, height=${h}, top=${Math.max(0, (screen.height - h) / 2)}, left=${Math.max(0, (screen.width - w) / 2)}`;
  let win = null;
  try { win = window.open(a.href + (a.href.includes('?') ? '&' : '?') + 'popup=1', 'purchase', at); } catch (err) { /* then the link does it */ }
  if (!win) return;
  e.preventDefault();
  if (typeof win.focus === 'function') win.focus();
}

// once no buy button of the page is in sight, one follows along the bottom edge
function follow() {
  const bar = $('.buybar'), marks = $$('a[data-buy]').filter(a => !a.closest('.buybar'));
  if (!bar || !marks.length || !('IntersectionObserver' in window)) return;
  const seen = new Set();
  const io = new IntersectionObserver(list => {
    for (const it of list) { if (it.isIntersecting) seen.add(it.target); else seen.delete(it.target); }
    bar.classList.toggle('on', seen.size === 0);
  });
  for (const a of marks) io.observe(a);
}

// ---------- the ways to reach us: data/links.json, the same file the front page reads ----------
// { group: "contact", label, url, show?, note?, note_zh?, note_ja? }; a name with no address has `copy` in place of `url`
export async function reach(url) {
  try { const r = await fetch(url); const l = r.ok ? await r.json() : []; return (Array.isArray(l) ? l : []).filter(x => x && x.group === 'contact' && (x.url || x.copy)); }
  catch (err) { return []; }
}
export const shown = l => l.show || l.copy || String(l.url).replace(/^mailto:/, '').replace(/^https?:\/\//, '').replace(/\/$/, '');
export const noteOf = (l, lang) => (lang === 'zh' && l.note_zh) || (lang === 'ja' && l.note_ja) || l.note || '';
export function outward(a, url) { a.href = url; if (/^https?:/.test(url)) { a.target = '_blank'; a.rel = 'noopener'; } return a; }
export function drawReach(ul, list) {
  if (!ul || !list.length) return;
  ul.textContent = '';
  for (const l of list.filter(x => x.url)) { const li = el('li'); li.append(outward(el('a', '', l.label), l.url)); ul.append(li); }
}
