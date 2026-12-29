'use strict';
/* 每一幕解完之後，用白話說一次剛剛做了什麼。只在解完後出現，不先講答案。 */
const PLAIN = {
  1: ['像切披薩。', '量一片的邊有多長，再數幾片能拼成一圈，就知道整圈多長。', '太陽很遠，照到兩個城市的光是平行的。一邊有影子，一邊沒有，代表兩邊的地面朝著不同方向，所以地是彎的。兩個城市之間，就是其中一片。'],
  2: ['像看遠處的人。', '知道他有多高，再看他看起來多小，就知道他站多遠。', '地球的影子蓋過月亮，讓你知道月亮大約是地球的幾分之一。再用一枚錢剛好遮住它，就知道它有多遠。'],
  3: ['像一張沒有比例尺的地圖。', '每條路的形狀都對，但不知道一格是幾公里。', '從兩個地方看同一個東西，兩條視線交叉的點，就是它的位置。火星每 687 天回到原地，地球那時在別的地方，剛好湊成兩個位置。'],
  4: ['像兩個人看同一根柱子。', '坐的位置不同，柱子擋住的背景就不同。', '柱子是金星，背景是太陽。兩個人看到的位置差多少，能換算出距離。哈雷想出了辦法，但那一天要等到他過世以後。'],
  5: ['他要做的，就是哈雷說的那件事。', '記下金星從太陽前面走過的那條線。', '這種事一次錯過，要等八年。再錯過，要等一百多年。他兩次都到了，兩次都沒有量成。'],
  6: ['那張地圖，終於有比例尺了。', '只要量出一段真的距離，其他每一段就都知道了。', '兩個人站在地球兩頭，看到金星走過的線差了一點點。用這條縫，加上地球的大小，就算出太陽有多遠。'],
  7: ['像輪流閉左眼和右眼。', '眼前的手指會跳，越近的東西跳得越多。', '地球半年後跑到太陽的另一邊，就像換了一隻眼睛。兩隻眼睛隔多寬，上一段已經量到了。星星跳了多少，也看到了，就能算出它多遠。'],
  8: ['像夜裡看到一盞燈。', '看起來暗，可能是小燈在近處，也可能是大燈在遠處。', '要是知道它是幾瓦，就能算出多遠。她發現有一種星，閃得越慢，燈就越大。閃的節奏，等於寫在星星上的瓦數。'],
  9: ['一盞很大的燈，看起來卻很暗。', '那它一定非常遠。', '那團光裡有一顆會閃的星。閃得很慢，所以是大燈；在底片上卻快看不見。算出來的距離，遠到銀河外面，所以那一團是另一個銀河。']
};
const STEPS = [['地球', 1], ['月亮', 2], ['太陽', 6], ['星星', 7], ['那團光', 9]];
SCENES[11] = { pal: { bg: '#101a2b', ink: '#e3e8f1' }, notes: [], draw(t) { nightSky(t, .35); } };
/* 從第 i-1 幕走到第 i 幕，中間停一頁 */
async function onward(i) {
  const k = i - 1, p = PLAIN[k], me = ++G.rid;
  $('go').classList.remove('on'); $('pick').textContent = ''; help(); G.ch = i; save(); hush(); place();
  G.wipeCol = SCENES[11].pal.bg; await anim(1300, q => { G.wipe = q; });
  if (me !== G.rid) return;
  G.sc = SCENES[11]; document.body.style.setProperty('--ink', '#e3e8f1'); document.body.style.setProperty('--top', '#e3e8f1'); document.body.style.background = '#101a2b';
  $('rlike').textContent = p[0]; $('rwhy').textContent = p[1]; $('rhow').textContent = p[2];
  const ol = $('rsteps'); ol.textContent = '';
  for (const [n, at] of STEPS) { const li = document.createElement('li'); li.textContent = n; if (at <= k) li.className = 'got'; ol.appendChild(li); }
  $('recap').classList.add('on'); $('recap').scrollTop = 0;
  await anim(1100, q => { G.wipe = 1 - q; });
  await new Promise(r => { $('rgo').onclick = () => { $('rgo').onclick = null; A.tap(); r(); }; });
  $('recap').classList.remove('on'); go(i);
}
