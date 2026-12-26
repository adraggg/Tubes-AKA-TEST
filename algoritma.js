(function (root) {
  var AKA = (root.AKA = root.AKA || {});

  function fact(n) {
    var f = 1;
    for (var i = 2; i <= n; i++) f *= i;
    return f;
  }

  function cost(D, a, n) {
    var c = D[0][a[0]];
    for (var i = 0; i < n - 1; i++) c += D[a[i]][a[i + 1]];
    return c + D[a[n - 1]][0];
  }

  function iterative(D, n) {
    var a = [], c = [], i, t;
    for (i = 0; i < n; i++) {
      a.push(i + 1);
      c.push(0);
    }
    var best = cost(D, a, n), ba = a.slice();
    i = 0;
    while (i < n) {
      if (c[i] < i) {
        if (i % 2 === 0) {
          t = a[0]; a[0] = a[i]; a[i] = t;
        } else {
          t = a[c[i]]; a[c[i]] = a[i]; a[i] = t;
        }
        var v = cost(D, a, n);
        if (v < best) { best = v; ba = a.slice(); }
        c[i]++;
        i = 0;
      } else {
        c[i] = 0;
        i++;
      }
    }
    return { d: best, p: ba };
  }

  function recursive(D, n) {
    var a = [], i;
    for (i = 0; i < n; i++) a.push(i + 1);
    var best = Infinity, ba = null;

    function go(k) {
      if (k === n) {
        var v = cost(D, a, n);
        if (v < best) { best = v; ba = a.slice(); }
        return;
      }
      for (var j = k; j < n; j++) {
        var t = a[k]; a[k] = a[j]; a[j] = t;
        go(k + 1);
        t = a[k]; a[k] = a[j]; a[j] = t;
      }
    }

    go(0);
    return { d: best, p: ba };
  }

  AKA.Algorithms = { fact: fact, cost: cost, iterative: iterative, recursive: recursive };
})(window);
