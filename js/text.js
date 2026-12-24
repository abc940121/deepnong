// Every word the page and the film say. The film says almost nothing: how to move, once, how far from home you are,
// and the names of the few things out there that everyone knows.
// English is the original; zh and ja follow it line by line. Two lines stay in English everywhere
// and live in index.html: the motto on the page and the last line of the credits.
export const STR = {
  en: {
    html: 'en',
    letgo: 'Let go', sound: 'Sound', unlit: 'Not lit yet', free: 'Free', tool: 'Tool', game: 'Game',
    esc: 'Esc: back to the page', escTouch: 'Back to the page',
    how: 'Scroll to hurry. Look around.', howTouch: 'Drag to look. Hold to hurry.',
    go: 'Go again', by: 'A passage by Deepnong', contact: 'Contact',
    km: '{n} km', ls: '{n} light-seconds', lm: '{n} light-minutes', lh: '{n} light-hours', ld: '{n} light-days', ly: '{n} light-years',
    big: [[1e9, '{n} billion light-years'], [1e6, '{n} million light-years']],
    names: { earth: 'Earth', moon: 'Moon', sun: 'Sun', mercury: 'Mercury', venus: 'Venus', mars: 'Mars', jupiter: 'Jupiter', saturn: 'Saturn', uranus: 'Uranus', neptune: 'Neptune',
      solar: 'Solar System', acen: 'Alpha Centauri', sirius: 'Sirius', altair: 'Altair', vega: 'Vega', milky: 'Milky Way', andromeda: 'Andromeda', all: 'Observable universe' }
  },
  zh: {
    html: 'zh-Hant',
    letgo: '放手', sound: '聲音', unlit: '尚未點亮', free: '免費', tool: '工具', game: '遊戲',
    esc: 'Esc：回到頁面', escTouch: '回到頁面',
    how: '滾動可以走快一點。四處看看。', howTouch: '拖曳可以轉頭。按住可以走快一點。',
    go: '再走一次', by: 'Deepnong 的作品', contact: '聯絡我們',
    km: '{n} 公里', ls: '{n} 光秒', lm: '{n} 光分', lh: '{n} 光時', ld: '{n} 光日', ly: '{n} 光年',
    big: [[1e8, '{n} 億光年'], [1e4, '{n} 萬光年']],
    names: { earth: '地球', moon: '月球', sun: '太陽', mercury: '水星', venus: '金星', mars: '火星', jupiter: '木星', saturn: '土星', uranus: '天王星', neptune: '海王星',
      solar: '太陽系', acen: '半人馬座 α', sirius: '天狼星', altair: '牛郎星', vega: '織女星', milky: '銀河系', andromeda: '仙女座星系', all: '可觀測宇宙' }
  },
  ja: {
    html: 'ja',
    letgo: '手を放す', sound: '音', unlit: 'まだ灯っていない', free: '無料', tool: 'ツール', game: 'ゲーム',
    esc: 'Esc：ページに戻る', escTouch: 'ページに戻る',
    how: 'スクロールで速く。まわりを見て。', howTouch: 'ドラッグで見まわす。長押しで速く。',
    go: 'もう一度', by: 'Deepnong の作品', contact: 'お問い合わせ',
    km: '{n} km', ls: '{n} 光秒', lm: '{n} 光分', lh: '{n} 光時', ld: '{n} 光日', ly: '{n} 光年',
    big: [[1e8, '{n} 億光年'], [1e4, '{n} 万光年']],
    names: { earth: '地球', moon: '月', sun: '太陽', mercury: '水星', venus: '金星', mars: '火星', jupiter: '木星', saturn: '土星', uranus: '天王星', neptune: '海王星',
      solar: '太陽系', acen: 'ケンタウルス座 α', sirius: 'シリウス', altair: 'アルタイル', vega: 'ベガ', milky: '天の川銀河', andromeda: 'アンドロメダ銀河', all: '観測可能な宇宙' }
  }
};

export function fill(text, vars) {
  return String(text).replace(/\{(\w+)\}/g, (m, k) => (vars && k in vars ? vars[k] : m));
}

// a distance in km, said the way it is easiest to feel: in km near home, then in how long light takes
const num = x => { if (x < 100) return x.toFixed(1); const p = Math.pow(10, Math.floor(Math.log10(x)) - 2); return (Math.round(x / p) * p).toLocaleString('en-US'); };
export function far(lang, km) {
  const L = STR[lang] || STR.en, ls = km / 299792.458, ly = ls / 31557600;
  if (ls < 1) return fill(L.km, { n: num(Math.max(100, km)) });
  if (ls < 60) return fill(L.ls, { n: num(ls) });
  if (ls < 3600) return fill(L.lm, { n: num(ls / 60) });
  if (ls < 86400) return fill(L.lh, { n: num(ls / 3600) });
  if (ly < 1) return fill(L.ld, { n: num(ls / 86400) });
  for (const [size, text] of L.big) if (ly >= size) return fill(text, { n: num(ly / size) });
  return fill(L.ly, { n: num(ly) });
}
