'use strict';

function rng(seed) {
  let x = seed >>> 0;
  return () => {
    x = (Math.imul(x, 1664525) + 1013904223) >>> 0;
    return x / 4294967296;
  };
}
function generate(seed, level = 'deep') {
  const r = rng(seed),
    ri = (a, b) => a + Math.floor(r() * (b - a + 1));
  let names = ['A', 'B', 'C', 'D', 'E'];
  for (let i = 4; i > 0; i--) {
    let j = ri(0, i);
    [names[i], names[j]] = [names[j], names[i]];
  }
  let [a, b, c, d, e] = names;
  // A planted permutation guarantees feasibility; independently enumerate all solutions.
  let planted = [1, 2, 3, 4, 5];
  for (let i = 4; i > 0; i--) {
    let j = ri(0, i);
    [planted[i], planted[j]] = [planted[j], planted[i]];
  }
  let target = planted[0] + planted[1],
    lt = planted[2] < planted[3],
    gt = planted[0] > planted[2],
    ex = (planted[4] % 5) + 1,
    ex2 = (planted[1] % 5) + 1;
  let sols = [];
  for (let A = 1; A <= 5; A++)
    for (let B = 1; B <= 5; B++)
      for (let C = 1; C <= 5; C++)
        for (let D = 1; D <= 5; D++)
          for (let E = 1; E <= 5; E++) {
            if (
              new Set([A, B, C, D, E]).size === 5 &&
              A + B === target &&
              C < D === lt &&
              E !== ex &&
              A > C === gt &&
              B !== ex2
            )
              sols.push([A, B, C, D, E]);
          }
  let q1 = `1) Kısıt problemi: ${a},${b},${c},${d},${e} değerleri 1,2,3,4,5 sayılarının bir permütasyonu. ${a}+${b}=${target}; ${c}${lt ? '<' : '>'}${d}; ${e}≠${ex}; ${a}${gt ? '>' : '<'}${c}; ${b}≠${ex2}. (1a) Geçerli atama sayısı; (1b) tüm geçerli atamalarda ${a} değerlerinin toplamı.`;
  let p = Array.from({ length: 4 }, () => ri(1, 7)),
    k = ri(2, 4),
    arr = p.slice(),
    z = 0;
  for (let i = 0; i < 4; i++) {
    let j = (i + 1) % 4;
    arr[j] = (arr[j] + arr[i] + i) % 9;
    z += arr[j] * (i + 1);
    if (arr[j] % k === 0) arr[i] = (arr[i] + 2) % 9;
  }
  let q2 = `2) Python kodu. (2a) son z; (2b) son a listesinin toplamı.\na = [${p.join(', ')}]\nz = 0\nfor i in range(4):\n    j = (i+1)%4\n    a[j] = (a[j]+a[i]+i)%9\n    z += a[j]*(i+1)\n    if a[j]%${k} == 0:\n        a[i] = (a[i]+2)%9`;
  let base = [
    ['S', 'A', 0],
    ['S', 'B', 1],
    ['S', 'C', 0],
    ['A', 'B', 0],
    ['A', 'D', 1],
    ['B', 'C', 0],
    ['B', 'D', 0],
    ['B', 'T', 1],
    ['C', 'D', 1],
    ['C', 'T', 0],
    ['D', 'T', 0],
  ];
  let edges = base.map(([u, v, red]) => [u, v, ri(1, 6), red]);
  let costs = [];
  function walk(u, cost, reds) {
    if (u === 'T') {
      costs.push(cost);
      return;
    }
    for (let [a, b, w, red] of edges)
      if (a === u && reds + red <= 1) walk(b, cost + w, reds + red);
  }
  walk('S', 0, 0);
  let min = Math.min(...costs);
  let q3 = `3) Yönlü graf. Her kenar (başlangıç,bitiş,maliyet,kırmızı:1 veya 0): ${edges.map((x) => '(' + x.join(',') + ')').join(' ')}. S'den T'ye en fazla bir kırmızı kenar kullanabilirsin. (3a) minimum maliyet; (3b) bu maliyete sahip farklı yolların sayısı.`;
  let leaves = Array.from({ length: 8 }, () =>
    Array.from({ length: 3 }, () => ri(0, 9)),
  );
  let vals = leaves.slice();
  for (let player = 2; player >= 0; player--) {
    let next = [];
    for (let i = 0; i < vals.length; i += 2)
      next.push(vals[i][player] >= vals[i + 1][player] ? vals[i] : vals[i + 1]);
    if (player === 0) var choice = vals[0][0] >= vals[1][0] ? 0 : 1;
    vals = next;
  }
  let q4 = `4) Üç oyunculu MaxN ağacı: sırasıyla P0 kökte, P1 ikinci katmanda, P2 üçüncü katmanda oynar. Her düğümde sol=0, sağ=1. Her oyuncu kendi bileşenini maksimize eder, eşitlikte solu seçer. Yapraklar 000,001,010,011,100,101,110,111 sırasıyla (P0,P1,P2): ${leaves.map((x) => '(' + x.join(',') + ')').join(' ')}. (4a) P0'ın seçeceği kök hamle (0/1); (4b) sonuçtaki P0 değeri.`;
  let weights = [ri(2, 4), ri(2, 4), ri(3, 5), ri(2, 4), ri(3, 5), ri(1, 3)],
    values = Array.from({ length: 6 }, () => ri(3, 10)),
    budget = ri(8, 11),
    best = -1,
    bmask = 0;
  for (let mask = 0; mask < 64; mask++) {
    let has = (i) => !!(mask & (1 << i));
    if ((has(2) && !has(0)) || (has(4) && !has(1)) || (has(3) && has(5)))
      continue;
    let w = 0,
      v = 0;
    for (let i = 0; i < 6; i++)
      if (has(i)) {
        w += weights[i];
        v += values[i];
      }
    if (w <= budget && v > best) {
      best = v;
      bmask = mask;
    }
  }
  let q5 = `5) Altı proje: A,B,C,D,E,F. Maliyetler: ${weights.join(', ')}. Değerler: ${values.join(', ')}. Bütçe ${budget}. C seçilirse A zorunlu; E seçilirse B zorunlu; D ve F birlikte seçilemez. (5a) erişilebilecek maksimum toplam değer; (5b) bu değeri sağlayan en küçük bit maskesi. Maske ağırlıkları A=1,B=2,C=4,D=8,E=16,F=32; seçilen ağırlıkları topla.`;
  let qs = [q1, q2, q3, q4, q5],
    key = [
      sols.length,
      sols.reduce((n, x) => n + x[0], 0),
      z,
      arr.reduce((a, b) => a + b, 0),
      min,
      costs.filter((x) => x === min).length,
      choice,
      vals[0][0],
      best,
      bmask,
    ];
  if (level !== 'quick') {
    let l = Array.from({ length: 16 }, () =>
        Array.from({ length: 4 }, () => ri(0, 9)),
      ),
      v = l.slice(),
      ch = 0;
    for (let k = 3; k >= 0; k--) {
      if (k === 0) ch = v[0][0] >= v[1][0] ? 0 : 1;
      let n = [];
      for (let i = 0; i < v.length; i += 2)
        n.push(v[i][k] >= v[i + 1][k] ? v[i] : v[i + 1]);
      v = n;
    }
    qs.push(
      `6) Dört oyunculu MaxN ağacı. Katmanlarda P0,P1,P2,P3 sırasıyla oynar. Her oyuncu kendi bileşenini maksimize eder, eşitlikte solu seçer. 0000–1111 ikili sırasıyla yaprak vektörleri: ${l.map((x) => '(' + x.join(',') + ')').join(' ')}. (6a) kök seçimi sol=0 sağ=1; (6b) seçilen yaprağın P0 değeri.`,
    );
    key.push(ch, v[0][0]);
    let mod = ri(7, 11),
      a = Array.from({ length: 5 }, () => ri(1, 9)),
      t = a.slice(),
      sum = 0;
    for (let i = 0; i < 7; i++) {
      let j = (i * 2 + 1) % 5,
        k = (i + 3) % 5;
      t[j] = (t[j] * 2 + t[k] + i) % mod;
      if (t[j] % 2 === 0) t[k] = (t[k] + t[j] + 1) % mod;
      sum += t[j];
    }
    qs.push(
      `7) Kod izleme. (7a) son s; (7b) son a listesinin toplamı.\na = [${a.join(', ')}]\ns = 0\nfor i in range(7):\n    j = (i*2+1)%5\n    k = (i+3)%5\n    a[j] = (2*a[j]+a[k]+i)%${mod}\n    if a[j]%2 == 0:\n        a[k] = (a[k]+a[j]+1)%${mod}\n    s += a[j]`,
    );
    key.push(
      sum,
      t.reduce((x, y) => x + y, 0),
    );
    let ws = Array.from({ length: 8 }, () => ri(1, 5)),
      vs = Array.from({ length: 8 }, () => ri(3, 13)),
      cap = ri(10, 14),
      mx = -1,
      maskBest = 0;
    for (let m = 0; m < 256; m++) {
      let h = (i) => !!(m & (1 << i));
      if (
        (h(2) && !h(0)) ||
        (h(3) && !h(1)) ||
        (h(5) && !h(4)) ||
        (h(6) && h(7)) ||
        (h(0) && h(4)) ||
        (h(1) && !h(7))
      )
        continue;
      let w = 0,
        v = 0;
      for (let i = 0; i < 8; i++)
        if (h(i)) {
          w += ws[i];
          v += vs[i];
        }
      if (w <= cap && v > mx) {
        mx = v;
        maskBest = m;
      }
    }
    qs.push(
      `8) A–H adlı sekiz proje. Maliyetler ${ws.join(', ')}; değerler ${vs.join(', ')}; bütçe ${cap}. C⇒A, D⇒B, F⇒E, B⇒H; G ve H birlikte olamaz, A ve E birlikte olamaz. (8a) maksimum toplam değer; (8b) optimum sağlayan en küçük bit maskesi (A=1,B=2,C=4,D=8,E=16,F=32,G=64,H=128).`,
    );
    key.push(mx, maskBest);
  }
  if (level === 'challenge') {
    // Weighted inversion count after deterministic swaps.
    let x = Array.from({ length: 8 }, () => ri(1, 20)),
      y = x.slice(),
      acc = 0;
    for (let i = 0; i < 8; i++) {
      let j = (3 * i + 2) % 8;
      if (y[i] > y[j]) [y[i], y[j]] = [y[j], y[i]];
      acc += y[j];
    }
    let inv = 0;
    for (let i = 0; i < 8; i++)
      for (let j = i + 1; j < 8; j++) if (y[i] > y[j]) inv++;
    qs.push(
      `9) Liste ${x.join(', ')}. i=0..7 için j=(3i+2) mod 8; a[i]>a[j] ise ikisini değiştir; her adımda değişim sonrasındaki a[j] değerini s toplamına ekle (başlangıç 0). (9a) s; (9b) son listede i<j ve a[i]>a[j] olan çift sayısı.`,
    );
    key.push(acc, inv);
    let mod = ri(7, 12),
      a0 = ri(1, mod - 1),
      b0 = ri(1, mod - 1),
      c0 = ri(1, mod - 1),
      a1 = a0,
      b1 = b0,
      c1 = c0,
      zero = 0;
    for (let i = 0; i < 12; i++) {
      [a1, b1, c1] = [
        (a1 + 2 * b1 + i) % mod,
        (b1 + c1 + a1) % mod,
        (2 * c1 + a1) % mod,
      ];
      if (a1 === b1) zero++;
    }
    qs.push(
      `10) Başlangıç (a,b,c)=(${a0},${b0},${c0}). i=0..11 için EŞZAMANLI olarak (a,b,c)=((a+2b+i) mod ${mod},(b+c+a) mod ${mod},(2c+a) mod ${mod}). (10a) son a+b+c; (10b) güncelleme sonrasında a=b olan adım sayısı.`,
    );
    key.push(a1 + b1 + c1, zero);
    let w = Array.from({ length: 12 }, () => ri(1, 9));
    let mx = -1,
      count = 0;
    for (let m = 0; m < 4096; m++) {
      let n = 0,
        v = 0,
        valid = true;
      for (let i = 0; i < 12; i++)
        if (m & (1 << i)) {
          n++;
          v += w[i];
          if (m & (1 << (i + 1) % 12)) valid = false;
        }
      if (!valid || n !== 4) continue;
      if (v > mx) {
        mx = v;
        count = 1;
      } else if (v === mx) count++;
    }
    qs.push(
      `11) 12 elemanlı çemberin ağırlıkları sırasıyla ${w.join(', ')}. Tam olarak dört eleman seç; komşu iki eleman (ilk ve son dahil) birlikte seçilemez. (11a) maksimum toplam ağırlık; (11b) maksimumu sağlayan farklı seçim kümelerinin sayısı.`,
    );
    key.push(mx, count);
    let aa = ri(2, 6),
      bb = ri(3, 8),
      cc = ri(2, 7),
      dd = ri(4, 9),
      nn = ri(20, 35),
      ct = 0,
      ss = 0;
    for (let x = 0; x <= nn; x++)
      for (let y = 0; y <= nn - x; y++)
        if ((aa * x + bb * y) % cc === 0 && (x + 2 * y) % dd === 1) {
          ct++;
          ss += x + y;
        }
    qs.push(
      `12) x,y negatif olmayan tam sayılar, x+y≤${nn}; (${aa}x+${bb}y) mod ${cc}=0; (x+2y) mod ${dd}=1. (12a) geçerli (x,y) sayısı; (12b) tüm geçerli çiftler için x+y toplamı.`,
    );
    key.push(ct, ss);
  }
  return { questions: qs, key, prompt: `${qs.join('\n\n')}` };
}
module.exports = { generate };
