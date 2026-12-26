/* ui.js
 * Semua urusan tampilan: kontrol, tabel, grafik canvas, dan memuat CSV.
 */
(function () {
  'use strict';
  var Algo = AKA.Algo, Data = AKA.Data, Bench = AKA.Bench;
  var $ = function (id) { return document.getElementById(id); };

  var state = { depot: null, pool: [], order: [], rows: [] };

  function setData(d) {
    state.depot = d.depot;
    state.pool = d.points;
    state.order = Data.shuffledOrder(d.points.length, Math.floor(Math.random() * 1e9));
    state.rows = [];
  }

  function getMatrix(n) {
    var pts = [state.depot];
    for (var i = 0; i < n; i++) pts.push(state.pool[state.order[i]]);
    return Algo.buildMatrix(pts);
  }

  function fmt(x) { return x < 10 ? x.toFixed(3) : x < 1000 ? x.toFixed(1) : x.toFixed(0); }
  function cell(v, f) { return v == null ? '-' : f(v); }

  function renderTable() {
    var tb = $('tbl').querySelector('tbody');
    tb.innerHTML = '';
    state.rows.forEach(function (r) {
      var tr = document.createElement('tr');
      tr.innerHTML =
        '<td>' + r.n + '</td><td>' + r.perms.toLocaleString('id-ID') + '</td>' +
        '<td class="it">' + cell(r.tIter, fmt) + '</td><td class="rc">' + cell(r.tRec, fmt) + '</td>' +
        '<td>' + cell(r.dIter, function (v) { return v.toFixed(2); }) + '</td>' +
        '<td>' + cell(r.dRec, function (v) { return v.toFixed(2); }) + '</td>';
      tb.appendChild(tr);
    });
    var last = state.rows[state.rows.length - 1];
    if (last) {
      var path = last.pIter || last.pRec, d = last.dIter != null ? last.dIter : last.dRec;
      $('best').textContent = 'Rute terpendek untuk n = ' + last.n + ': Depot → ' +
        path.map(function (x) { return 'T' + x; }).join(' → ') + ' → Depot, total ' + d.toFixed(2) + ' km.';
    } else {
      $('best').textContent = '';
    }
  }

  function drawChart() {
    var cv = $('cv'), dpr = window.devicePixelRatio || 1, w = cv.clientWidth, h = cv.clientHeight;
    cv.width = w * dpr; cv.height = h * dpr;
    var g = cv.getContext('2d');
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    var css = getComputedStyle(document.documentElement);
    var ink = css.getPropertyValue('--mut').trim(), line = css.getPropertyValue('--line').trim();
    var cIt = css.getPropertyValue('--it').trim(), cRc = css.getPropertyValue('--rc').trim();
    var rows = state.rows, L = 56, R = 14, T = 12, B = 34, useLog = $('log').checked;
    g.clearRect(0, 0, w, h);
    g.font = '12px sans-serif';
    if (!rows.length) { g.fillStyle = ink; g.fillText('Jalankan benchmark untuk melihat grafik.', L, h / 2); return; }

    var vals = [];
    rows.forEach(function (r) { if (r.tIter != null) vals.push(r.tIter); if (r.tRec != null) vals.push(r.tRec); });
    var mx = Math.max.apply(null, vals), mn = Math.max(Math.min.apply(null, vals), 1e-3);
    function Y(v) {
      var f = useLog ? (Math.log(Math.max(v, 1e-3)) - Math.log(mn)) / ((Math.log(mx) - Math.log(mn)) || 1) : v / (mx || 1);
      return h - B - f * (h - B - T);
    }
    var n0 = rows[0].n, n1 = rows[rows.length - 1].n;
    function X(n) { return rows.length === 1 ? L + (w - L - R) / 2 : L + (n - n0) / (n1 - n0) * (w - L - R); }

    for (var k = 0; k <= 4; k++) {
      var f = k / 4, y = h - B - f * (h - B - T);
      var v = useLog ? Math.exp(Math.log(mn) + f * (Math.log(mx) - Math.log(mn))) : f * mx;
      g.strokeStyle = line; g.beginPath(); g.moveTo(L, y); g.lineTo(w - R, y); g.stroke();
      g.fillStyle = ink; g.textAlign = 'right'; g.fillText(fmt(v), L - 6, y + 4);
    }
    g.textAlign = 'center';
    rows.forEach(function (r) { g.fillStyle = ink; g.fillText(r.n, X(r.n), h - B + 16); });
    g.fillText('ukuran input n (titik tujuan)', (L + w - R) / 2, h - 4);

    function plot(key, color) {
      g.strokeStyle = color; g.fillStyle = color; g.lineWidth = 2.5; g.beginPath();
      var started = false;
      rows.forEach(function (r) {
        if (r[key] == null) return;
        var x = X(r.n), y = Y(r[key]);
        if (!started) { g.moveTo(x, y); started = true; } else g.lineTo(x, y);
      });
      g.stroke();
      rows.forEach(function (r) {
        if (r[key] == null) return;
        g.beginPath(); g.arc(X(r.n), Y(r[key]), 3.5, 0, 7); g.fill();
      });
    }
    plot('tIter', cIt); plot('tRec', cRc);
    g.lineWidth = 1;
  }

  function refresh() { renderTable(); drawChart(); }

  function onRun() {
    var n = Math.max(4, Math.min(10, parseInt($('n').value, 10) || 8));
    $('n').value = n;
    var sizes = [], i;
    if ($('mode').value === 'single') sizes = [n]; else for (i = 4; i <= n; i++) sizes.push(i);
    state.rows = []; refresh();
    $('run').disabled = true;
    Bench.runBenchmark(sizes, $('algo').value, getMatrix, function (row, rows) {
      state.rows = rows.slice(); refresh();
    }).then(function () { $('run').disabled = false; });
  }

  function onCSV(e) {
    var f = e.target.files[0];
    if (!f) return;
    var reader = new FileReader();
    reader.onload = function () {
      try {
        var d = Data.parseCSV(reader.result);
        setData(d); refresh();
        $('status').textContent = 'Dataset dimuat: depot dari Store_Latitude/Longitude baris valid pertama, ' +
          d.points.length + ' titik Drop unik dalam radius 1° dari depot (koordinat 0 dibuang).';
      } catch (err) {
        $('status').textContent = 'Gagal memuat: ' + err.message;
      }
    };
    reader.readAsText(f);
  }

  function init() {
    setData(Data.makeSample());
    $('run').addEventListener('click', onRun);
    $('csv').addEventListener('change', onCSV);
    $('shuffle').addEventListener('click', function () { setData({ depot: state.depot, points: state.pool }); refresh(); });
    $('log').addEventListener('change', drawChart);
    window.addEventListener('resize', drawChart);
    refresh();
  }
  init();
})();
