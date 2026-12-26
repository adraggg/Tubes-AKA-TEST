(function () {
  var AKA = window.AKA;
  var res = [];
  var $ = function (id) { return document.getElementById(id); };

  function fmt(x) {
    return x < 10 ? x.toFixed(3) : x < 1000 ? x.toFixed(1) : x.toFixed(0);
  }

  function renderTable() {
    var tb = $("tbl").querySelector("tbody");
    tb.innerHTML = "";
    res.forEach(function (r) {
      var tr = document.createElement("tr");
      tr.innerHTML =
        "<td>" + r.n + "</td>" +
        "<td>" + r.f.toLocaleString("id-ID") + "</td>" +
        "<td class='it'>" + (r.ti == null ? "-" : fmt(r.ti)) + "</td>" +
        "<td class='rc'>" + (r.tr == null ? "-" : fmt(r.tr)) + "</td>" +
        "<td>" + (r.di == null ? "-" : r.di.toFixed(2)) + "</td>" +
        "<td>" + (r.dr == null ? "-" : r.dr.toFixed(2)) + "</td>";
      tb.appendChild(tr);
    });
    var l = res[res.length - 1];
    $("best").textContent = "";
    if (l) {
      var p = l.pi || l.pr;
      $("best").textContent =
        "Rute terpendek untuk n = " + l.n + ": Depot → " +
        p.map(function (x) { return "T" + x; }).join(" → ") +
        " → Depot, total " + (l.di != null ? l.di : l.dr).toFixed(2) + " km.";
    }
  }

  function draw() {
    var cv = $("cv"),
        dpr = window.devicePixelRatio || 1,
        w = cv.clientWidth,
        h = cv.clientHeight;
    cv.width = w * dpr;
    cv.height = h * dpr;
    var g = cv.getContext("2d");
    g.setTransform(dpr, 0, 0, dpr, 0, 0);

    var cs = getComputedStyle(document.documentElement),
        ink = cs.getPropertyValue("--mut").trim(),
        line = cs.getPropertyValue("--line").trim(),
        ci = cs.getPropertyValue("--it").trim(),
        cr = cs.getPropertyValue("--rc").trim();
    g.clearRect(0, 0, w, h);
    g.font = "12px sans-serif";
    var L = 56, R = 14, T = 12, B = 34, lg = $("log").checked;

    if (!res.length) {
      g.fillStyle = ink;
      g.fillText("Jalankan benchmark untuk melihat grafik.", L, h / 2);
      return;
    }

    var vals = [];
    res.forEach(function (r) {
      if (r.ti != null) vals.push(r.ti);
      if (r.tr != null) vals.push(r.tr);
    });
    var mx = Math.max.apply(null, vals),
        mn = Math.max(Math.min.apply(null, vals), 1e-3);

    function Y(v) {
      var f = lg
        ? (Math.log(Math.max(v, 1e-3)) - Math.log(mn)) / ((Math.log(mx) - Math.log(mn)) || 1)
        : v / (mx || 1);
      return h - B - f * (h - B - T);
    }

    var n0 = res[0].n, n1 = res[res.length - 1].n;

    function X(n) {
      return res.length === 1 ? L + (w - L - R) / 2 : L + (n - n0) / (n1 - n0) * (w - L - R);
    }

    for (var k = 0; k <= 4; k++) {
      var f = k / 4,
          y = h - B - f * (h - B - T),
          v = lg ? Math.exp(Math.log(mn) + f * (Math.log(mx) - Math.log(mn))) : f * mx;
      g.strokeStyle = line;
      g.beginPath();
      g.moveTo(L, y);
      g.lineTo(w - R, y);
      g.stroke();
      g.fillStyle = ink;
      g.textAlign = "right";
      g.fillText(fmt(v), L - 6, y + 4);
    }

    g.textAlign = "center";
    res.forEach(function (r) {
      g.fillStyle = ink;
      g.fillText(r.n, X(r.n), h - B + 16);
    });
    g.fillText("ukuran input n (titik tujuan)", (L + w - R) / 2, h - 4);

    function series(key, col) {
      g.strokeStyle = col;
      g.fillStyle = col;
      g.lineWidth = 2.5;
      g.beginPath();
      var started = false;
      res.forEach(function (r) {
        if (r[key] == null) return;
        var x = X(r.n), yy = Y(r[key]);
        if (!started) { g.moveTo(x, yy); started = true; }
        else g.lineTo(x, yy);
      });
      g.stroke();
      res.forEach(function (r) {
        if (r[key] == null) return;
        g.beginPath();
        g.arc(X(r.n), Y(r[key]), 3.5, 0, 7);
        g.fill();
      });
    }

    series("ti", ci);
    series("tr", cr);
    g.lineWidth = 1;
  }

  function refresh() {
    renderTable();
    draw();
  }

  function run() {
    var B = AKA.Benchmark;
    var n = B.clampN($("n").value),
        which = $("algo").value,
        sizes = B.sizesFor(n, $("mode").value);
    $("n").value = n;

    res = [];
    refresh();
    var btn = $("run");
    btn.disabled = true;
    var idx = 0;

    (function step() {
      if (idx >= sizes.length) { btn.disabled = false; return; }
      var s = sizes[idx++];
      setTimeout(function () {
        res.push(B.runSize(s, which));
        refresh();
        step();
      }, 30);
    })();
  }

  $("csv").addEventListener("change", function (e) {
    var f = e.target.files[0];
    if (!f) return;
    var r = new FileReader();
    r.onload = function () {
      try {
        var count = AKA.Benchmark.loadCSV(r.result);
        res = [];
        refresh();
        $("status").textContent =
          "Dataset dimuat: depot dari Store_Latitude/Longitude baris valid pertama, " +
          count + " titik Drop unik dalam radius 1° dari depot (koordinat 0 dibuang).";
      } catch (err) {
        $("status").textContent = "Gagal memuat: " + err.message;
      }
    };
    r.readAsText(f);
  });

  $("shuffle").onclick = function () { AKA.Benchmark.shuffle(); res = []; refresh(); };
  $("run").onclick = run;
  $("log").onchange = draw;
  window.addEventListener("resize", draw);

  AKA.Benchmark.useSample();
  refresh();
})();
