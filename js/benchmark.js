/* benchmark.js
 * Mengukur running time kedua algoritma untuk berbagai ukuran input n.
 */
(function (root) {
  'use strict';
  var Algo = (typeof require === 'function' && typeof module !== 'undefined')
    ? require('./algorithms.js') : root.AKA.Algo;

  /** Median waktu (ms). n kecil diulang 5x supaya stabil, n besar cukup 1x. */
  function measure(solver, D, n) {
    var reps = n <= 7 ? 5 : 1, times = [], result, s, k;
    for (k = 0; k < reps; k++) {
      s = performance.now();
      result = solver(D, n);
      times.push(performance.now() - s);
    }
    times.sort(function (a, b) { return a - b; });
    return { ms: times[Math.floor(times.length / 2)], result: result };
  }

  /** Satu baris hasil untuk ukuran n. algo: 'it' | 'rc' | 'both'. */
  function benchmarkOne(D, n, algo) {
    var row = { n: n, perms: Algo.factorial(n) };
    if (algo !== 'rc') {
      var a = measure(Algo.solveIterative, D, n);
      row.tIter = a.ms; row.dIter = a.result.distance; row.pIter = a.result.path;
    }
    if (algo !== 'it') {
      var b = measure(Algo.solveRecursive, D, n);
      row.tRec = b.ms; row.dRec = b.result.distance; row.pRec = b.result.path;
    }
    return row;
  }

  /**
   * Jalankan berurutan untuk daftar sizes. getMatrix(n) -> matriks jarak.
   * onRow dipanggil setiap selesai satu n (supaya UI bisa update bertahap).
   */
  function runBenchmark(sizes, algo, getMatrix, onRow) {
    return new Promise(function (resolve) {
      var idx = 0, rows = [];
      (function step() {
        if (idx >= sizes.length) return resolve(rows);
        var n = sizes[idx++];
        setTimeout(function () {
          var row = benchmarkOne(getMatrix(n), n, algo);
          rows.push(row);
          if (onRow) onRow(row, rows);
          step();
        }, 30);
      })();
    });
  }

  var api = { measure: measure, benchmarkOne: benchmarkOne, runBenchmark: runBenchmark };
  root.AKA = root.AKA || {};
  root.AKA.Bench = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
