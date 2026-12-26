/* algorithms.js
 * Logika inti (tanpa DOM): jarak haversine, matriks jarak, dan dua algoritma
 * brute force TSP: iteratif (algoritma Heap) dan rekursif (swap backtracking).
 * Indeks 0 = depot, indeks 1..n = titik tujuan.
 */
(function (root) {
  'use strict';

  function haversine(a, b) {
    var R = 6371, d = Math.PI / 180;
    var dLat = (b[0] - a[0]) * d, dLon = (b[1] - a[1]) * d;
    var h = Math.pow(Math.sin(dLat / 2), 2) +
            Math.cos(a[0] * d) * Math.cos(b[0] * d) * Math.pow(Math.sin(dLon / 2), 2);
    return 2 * R * Math.asin(Math.sqrt(h));
  }

  /** points[0] = depot. Mengembalikan matriks jarak (km) ukuran (n+1)x(n+1). */
  function buildMatrix(points) {
    var D = [], i, j;
    for (i = 0; i < points.length; i++) {
      D.push([]);
      for (j = 0; j < points.length; j++) D[i].push(haversine(points[i], points[j]));
    }
    return D;
  }

  function factorial(n) {
    var f = 1;
    for (var i = 2; i <= n; i++) f *= i;
    return f;
  }

  /** Total jarak: depot -> perm[0] -> ... -> perm[n-1] -> depot. Biaya O(n). */
  function routeCost(D, perm, n) {
    var c = D[0][perm[0]];
    for (var i = 0; i < n - 1; i++) c += D[perm[i]][perm[i + 1]];
    return c + D[perm[n - 1]][0];
  }

  /** ITERATIF: algoritma Heap non-rekursif. Mengevaluasi n! permutasi. */
  function solveIterative(D, n) {
    var a = [], c = [], i, t, v;
    for (i = 0; i < n; i++) { a.push(i + 1); c.push(0); }
    var best = routeCost(D, a, n), bestPerm = a.slice(), count = 1;
    i = 0;
    while (i < n) {
      if (c[i] < i) {
        if (i % 2 === 0) { t = a[0]; a[0] = a[i]; a[i] = t; }
        else { t = a[c[i]]; a[c[i]] = a[i]; a[i] = t; }
        v = routeCost(D, a, n); count++;
        if (v < best) { best = v; bestPerm = a.slice(); }
        c[i]++;
        i = 0;
      } else {
        c[i] = 0;
        i++;
      }
    }
    return { distance: best, path: bestPerm, count: count };
  }

  /** REKURSIF: swap backtracking. Mengevaluasi n! permutasi di daun rekursi. */
  function solveRecursive(D, n) {
    var a = [], i, best = Infinity, bestPerm = null, count = 0;
    for (i = 0; i < n; i++) a.push(i + 1);
    function go(k) {
      if (k === n) {
        var v = routeCost(D, a, n); count++;
        if (v < best) { best = v; bestPerm = a.slice(); }
        return;
      }
      for (var j = k; j < n; j++) {
        var t = a[k]; a[k] = a[j]; a[j] = t;
        go(k + 1);
        t = a[k]; a[k] = a[j]; a[j] = t;
      }
    }
    go(0);
    return { distance: best, path: bestPerm, count: count };
  }

  var api = {
    haversine: haversine, buildMatrix: buildMatrix, factorial: factorial,
    routeCost: routeCost, solveIterative: solveIterative, solveRecursive: solveRecursive
  };
  root.AKA = root.AKA || {};
  root.AKA.Algo = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
