(function (root) {
  var AKA = (root.AKA = root.AKA || {});
  var MIN_N = 4, MAX_N = 10;

  var pool = [];
  var depot = null;
  var order = [];

  function rng(s) {
    return function () {
      s |= 0;
      s = (s + 0x6D2B79F5) | 0;
      var t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function haversine(a, b) {
    var R = 6371, d = Math.PI / 180,
        x = (b[0] - a[0]) * d,
        y = (b[1] - a[1]) * d;
    var h = Math.sin(x / 2) * Math.sin(x / 2) +
            Math.cos(a[0] * d) * Math.cos(b[0] * d) * Math.sin(y / 2) * Math.sin(y / 2);
    return 2 * R * Math.asin(Math.sqrt(h));
  }

  function shuffle() {
    var r = rng(Math.floor(Math.random() * 1e9));
    order = pool.map(function (_, i) { return i; });
    for (var i = order.length - 1; i > 0; i--) {
      var j = Math.floor(r() * (i + 1));
      var t = order[i];
      order[i] = order[j];
      order[j] = t;
    }
  }

  function useSample() {
    var r = rng(7);
    depot = [12.97, 77.59];
    pool = [];
    for (var i = 0; i < 12; i++) pool.push([12.85 + r() * 0.25, 77.45 + r() * 0.3]);
    shuffle();
  }

  function buildMatrix(n) {
    var p = [depot];
    for (var i = 0; i < n; i++) p.push(pool[order[i]]);
    var D = [];
    for (var r = 0; r <= n; r++) {
      D.push([]);
      for (var c = 0; c <= n; c++) D[r].push(haversine(p[r], p[c]));
    }
    return D;
  }

  function parseCSV(t) {
    var ls = t.split(/\r?\n/),
        h = ls[0].split(",").map(function (s) { return s.trim(); });
    var a = h.indexOf("Drop_Latitude"),
        b = h.indexOf("Drop_Longitude"),
        c = h.indexOf("Store_Latitude"),
        d = h.indexOf("Store_Longitude");
    if (a < 0 || b < 0 || c < 0 || d < 0)
      throw new Error("Kolom Drop_Latitude/Drop_Longitude/Store_Latitude/Store_Longitude tidak ditemukan.");

    var seen = {}, out = [], st = null, bad = 0;
    for (var i = 1; i < ls.length && out.length < 500; i++) {
      var p = ls[i].split(",");
      var la = parseFloat(p[a]), lo = parseFloat(p[b]),
          sa = parseFloat(p[c]), so = parseFloat(p[d]);
      if (!la || !lo || !sa || !so || isNaN(la) || isNaN(lo)) { bad++; continue; }
      if (!st) st = [sa, so];
      var k = la.toFixed(4) + "," + lo.toFixed(4);
      if (seen[k]) continue;
      seen[k] = 1;
      if (Math.abs(la - st[0]) < 1 && Math.abs(lo - st[1]) < 1) out.push([la, lo]);
    }
    if (out.length < 10) throw new Error("Titik valid kurang dari 10.");
    return { depot: st, pts: out, bad: bad };
  }

  function loadCSV(text) {
    var d = parseCSV(text);
    depot = d.depot;
    pool = d.pts;
    shuffle();
    return pool.length;
  }

  function clampN(value) {
    var n = parseInt(value, 10) || 8;
    return Math.max(MIN_N, Math.min(MAX_N, n));
  }

  function sizesFor(n, mode) {
    var sizes = [];
    if (mode === "single") sizes.push(n);
    else for (var i = MIN_N; i <= n; i++) sizes.push(i);
    return sizes;
  }

  function measure(fn, D, n) {
    var reps = n <= 7 ? 5 : 1, ts = [], r;
    for (var k = 0; k < reps; k++) {
      var s = performance.now();
      r = fn(D, n);
      ts.push(performance.now() - s);
    }
    ts.sort(function (a, b) { return a - b; });
    return { t: ts[Math.floor(ts.length / 2)], r: r };
  }

  function runSize(n, which) {
    var A = AKA.Algorithms;
    var D = buildMatrix(n), o = { n: n, f: A.fact(n) };
    if (which !== "rc") {
      var x = measure(A.iterative, D, n);
      o.ti = x.t; o.di = x.r.d; o.pi = x.r.p;
    }
    if (which !== "it") {
      var y = measure(A.recursive, D, n);
      o.tr = y.t; o.dr = y.r.d; o.pr = y.r.p;
    }
    return o;
  }

  AKA.Benchmark = {
    MIN_N: MIN_N,
    MAX_N: MAX_N,
    haversine: haversine,
    useSample: useSample,
    shuffle: shuffle,
    buildMatrix: buildMatrix,
    parseCSV: parseCSV,
    loadCSV: loadCSV,
    clampN: clampN,
    sizesFor: sizesFor,
    measure: measure,
    runSize: runSize
  };
})(window);
