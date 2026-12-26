/* Jalankan: node test/test.js */
const assert = require('assert');
const A = require('../js/algorithms.js');
const D = require('../js/dataset.js');

function permsLex(arr) {            // pembanding independen (lexicographic)
  if (arr.length <= 1) return [arr];
  const out = [];
  arr.forEach((x, i) => permsLex(arr.filter((_, j) => j !== i)).forEach(p => out.push([x, ...p])));
  return out;
}

const s = D.makeSample();
let ok = 0;
for (let n = 4; n <= 8; n++) {
  const pts = [s.depot, ...s.points.slice(0, n)];
  const M = A.buildMatrix(pts);
  const it = A.solveIterative(M, n), rc = A.solveRecursive(M, n);
  assert.strictEqual(it.count, A.factorial(n), 'iteratif harus mengevaluasi n! permutasi');
  assert.strictEqual(rc.count, A.factorial(n), 'rekursif harus mengevaluasi n! permutasi');
  assert(Math.abs(it.distance - rc.distance) < 1e-9, 'jarak harus sama');
  if (n <= 7) {
    const idx = Array.from({ length: n }, (_, i) => i + 1);
    const ref = Math.min(...permsLex(idx).map(p => A.routeCost(M, p, n)));
    assert(Math.abs(ref - it.distance) < 1e-9, 'harus sama dengan pembanding independen');
  }
  ok++;
  console.log('n=' + n + ' OK  jarak=' + it.distance.toFixed(2) + ' km  permutasi=' + it.count);
}
const csv = 'Order_ID,Store_Latitude,Store_Longitude,Drop_Latitude,Drop_Longitude\n' +
  Array.from({ length: 15 }, (_, i) => `x${i},12.97,77.59,${(13 + i * 0.01).toFixed(4)},${(77.6 + i * 0.01).toFixed(4)}`).join('\n') +
  '\ny,0,0,0,0\n';
const parsed = D.parseCSV(csv);
assert.strictEqual(parsed.points.length, 15);
assert.strictEqual(parsed.skipped, 1);
console.log('parseCSV OK');
console.log('Semua tes lulus (' + ok + ' ukuran input).');
