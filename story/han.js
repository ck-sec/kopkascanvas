/* Ten Chinese characters as neon tubes: every stroke is a line through a few points on a field of 100 by 100. All ten look the same in Vienna's textbooks and on Hong Kong's signs. */
export const HAN = {
  tea: { han: '茶', say: 'chá', s: [[[8, 19], [92, 19]], [[33, 7], [35, 31]], [[67, 7], [65, 31]], [[50, 30], [36, 46], [10, 59]], [[50, 30], [66, 46], [91, 58]], [[25, 61], [76, 61]], [[50, 47], [50, 94]], [[37, 71], [22, 88]], [[63, 71], [79, 87]]] },
  water: { han: '水', say: 'shuǐ', s: [[[50, 7], [50, 90], [38, 81]], [[12, 34], [40, 34], [30, 57], [10, 77]], [[84, 22], [58, 45]], [[54, 42], [68, 62], [92, 78]]] },
  fire: { han: '火', say: 'huǒ', s: [[[21, 32], [30, 53]], [[80, 27], [68, 48]], [[50, 9], [49, 44], [38, 70], [12, 91]], [[51, 46], [64, 72], [90, 90]]] },
  mountain: { han: '山', say: 'shān', s: [[[50, 12], [50, 80]], [[16, 40], [16, 83], [84, 83]], [[84, 40], [84, 92]]] },
  person: { han: '人', say: 'rén', s: [[[50, 10], [46, 42], [33, 69], [9, 90]], [[48, 38], [63, 68], [91, 90]]] },
  big: { han: '大', say: 'dà', s: [[[10, 37], [90, 37]], [[50, 9], [47, 44], [35, 70], [10, 91]], [[50, 41], [64, 69], [91, 91]]] },
  moon: { han: '月', say: 'yuè', s: [[[29, 11], [29, 58], [24, 77], [12, 92]], [[29, 11], [76, 11], [76, 90], [62, 84]], [[29, 36], [76, 36]], [[29, 60], [76, 60]]] },
  sun: { han: '日', say: 'rì', s: [[[25, 11], [25, 91]], [[25, 11], [75, 11], [75, 91]], [[25, 50], [75, 50]], [[25, 88], [75, 88]]] },
  tree: { han: '木', say: 'mù', s: [[[9, 33], [91, 33]], [[50, 7], [50, 94]], [[48, 35], [34, 60], [10, 80]], [[52, 35], [66, 60], [91, 79]]] },
  cow: { han: '牛', say: 'niú', s: [[[29, 10], [23, 27], [12, 43]], [[24, 31], [81, 31]], [[8, 58], [92, 58]], [[50, 7], [50, 95]]] }
};
/* draws one of them into a square of the given size */
export function drawHan(x, key, left, top, size, colour, thick = 8, core = '#ffffff') {
  const k = size / 100; x.save(); x.translate(left, top); x.scale(k, k); x.lineCap = x.lineJoin = 'round';
  const run = () => { for (const s of HAN[key].s) { x.beginPath(); s.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); x.stroke(); } };
  if (core) { x.shadowColor = colour; x.shadowBlur = 14 * k; x.strokeStyle = colour; x.lineWidth = thick * 1.5; run(); x.shadowBlur = 0; x.lineWidth = thick * 1.2; run(); x.strokeStyle = core; x.lineWidth = thick * .55; run(); } else { x.strokeStyle = colour; x.lineWidth = thick; run(); }
  x.restore();
}
