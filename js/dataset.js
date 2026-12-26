/* dataset.js
 * Memuat titik lokasi: data contoh sintetis atau CSV Amazon Delivery Dataset.
 */
(function (root) {
  'use strict';

  function seededRandom(seed) {
    return function () {
      seed |= 0; seed = seed + 0x6D2B79F5 | 0;
      var t = Math.imul(seed ^ seed >>> 15, 1 | seed);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }

  /** 12 titik sintetis di sekitar Bengaluru (dipakai kalau belum ada CSV). */
  function makeSample() {
    var r = seededRandom(7), pts = [];
    for (var i = 0; i < 12; i++) pts.push([12.85 + r() * 0.25, 77.45 + r() * 0.3]);
    return { depot: [12.97, 77.59], points: pts, info: 'sample' };
  }

  /** Urutan indeks acak (Fisher-Yates) agar pemilihan titik bisa diacak ulang. */
  function shuffledOrder(len, seed) {
    var r = seededRandom(seed), o = [], i, j, t;
    for (i = 0; i < len; i++) o.push(i);
    for (i = len - 1; i > 0; i--) { j = Math.floor(r() * (i + 1)); t = o[i]; o[i] = o[j]; o[j] = t; }
    return o;
  }

  /** Parse teks CSV Amazon Delivery Dataset. */
  function parseCSV(text) {
    var lines = text.split(/\r?\n/);
    var head = lines[0].replace(/^\uFEFF/, '').split(',').map(function (s) { return s.trim(); });
    var iDLat = head.indexOf('Drop_Latitude'), iDLon = head.indexOf('Drop_Longitude');
    var iSLat = head.indexOf('Store_Latitude'), iSLon = head.indexOf('Store_Longitude');
    if (iDLat < 0 || iDLon < 0 || iSLat < 0 || iSLon < 0) {
      throw new Error('Kolom Drop_Latitude/Drop_Longitude/Store_Latitude/Store_Longitude tidak ditemukan.');
    }
    var seen = {}, pts = [], depot = null, skipped = 0;
    for (var i = 1; i < lines.length && pts.length < 500; i++) {
      if (!lines[i].trim()) continue;              // baris kosong diabaikan
      var p = lines[i].split(',');
      var la = parseFloat(p[iDLat]), lo = parseFloat(p[iDLon]);
      var sa = parseFloat(p[iSLat]), so = parseFloat(p[iSLon]);
      if (!la || !lo || !sa || !so) { skipped++; continue; }   // koordinat 0/NaN dibuang
      if (!depot) depot = [sa, so];
      var key = la.toFixed(4) + ',' + lo.toFixed(4);
      if (seen[key]) continue;
      seen[key] = 1;
      if (Math.abs(la - depot[0]) < 1 && Math.abs(lo - depot[1]) < 1) pts.push([la, lo]);
    }
    if (pts.length < 10) throw new Error('Titik valid kurang dari 10.');
    return { depot: depot, points: pts, info: 'csv', skipped: skipped };
  }

  var api = { makeSample: makeSample, shuffledOrder: shuffledOrder, parseCSV: parseCSV };
  root.AKA = root.AKA || {};
  root.AKA.Data = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
