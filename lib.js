(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.CircleLib = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  function fin(x) { return typeof x === 'number' && isFinite(x); }
  function okAngle(a) { return fin(a) && a > 0 && a < 180; }

  var THEOREMS = [
    { id: 'centre', name: 'Angle at the centre is twice the angle at the circumference', known: 'the angle at the circumference', unknown: 'the angle at the centre', factor: 2 },
    { id: 'inscribed', name: 'Angle at the circumference is half the angle at the centre', known: 'the angle at the centre', unknown: 'the angle at the circumference', factor: 0.5 },
    { id: 'semicircle', name: 'The angle in a semicircle is a right angle', known: 'nothing, it is always the same', unknown: 'the angle in the semicircle', factor: 0 },
    { id: 'cyclic', name: 'Opposite angles of a cyclic quadrilateral add to 180', known: 'the opposite angle', unknown: 'the angle you want', factor: -1 },
    { id: 'tangentChord', name: 'Tangent and chord: the alternate segment angle is equal', known: 'the angle between the tangent and the chord', unknown: 'the angle in the alternate segment', factor: 1 },
    { id: 'sameSegment', name: 'Angles in the same segment are equal', known: 'the angle in that segment', unknown: 'the other angle in the same segment', factor: 1 },
    { id: 'tangentRadius', name: 'A tangent is perpendicular to the radius at the point of contact', known: 'nothing, it is always the same', unknown: 'the angle between the tangent and the radius', factor: 0 }
  ];

  function theoremById(id) {
    for (var i = 0; i < THEOREMS.length; i++) if (THEOREMS[i].id === id) return THEOREMS[i];
    return null;
  }

  function solveAngle(id, known) {
    var t = theoremById(id);
    if (!t) return { ok: false, reason: 'Pick one of the listed situations.' };
    if (t.factor === 0) {
      var fixed = id === 'tangentRadius' ? 90 : 90;
      return { ok: true, answer: fixed, rule: t.name, why: id === 'semicircle' ? 'the angle in a semicircle is always 90 degrees' : 'the tangent meets the radius at 90 degrees' };
    }
    if (!okAngle(known)) return { ok: false, reason: 'The angle must be between 0 and 180 degrees.' };
    if (id === 'cyclic') {
      return { ok: true, answer: 180 - known, rule: t.name, why: '180 − ' + known + ' = ' + (180 - known) };
    }
    if (id === 'centre') {
      // The theorem as taught gives the non-reflex angle at the centre. An inscribed angle of 90 or
      // more would need a reflex angle at the centre (240 for 120), which this tool used to print as
      // if it were an ordinary angle. Refuse it and say why instead.
      if (2 * known >= 180) return { ok: false, reason: 'An angle at the centre of 180 degrees or more is a reflex angle; the angle at the circumference must be below 90 degrees for this theorem. Use the reflex case: 360 − 2 × ' + known + '.' };
      return { ok: true, answer: 2 * known, rule: t.name, why: '2 × ' + known + ' = ' + (2 * known) };
    }
    if (id === 'inscribed') return { ok: true, answer: known / 2, rule: t.name, why: known + ' ÷ 2 = ' + (known / 2) };
    return { ok: true, answer: known, rule: t.name, why: 'the two angles are equal, so it is also ' + known };
  }

  function checkCyclic(a, b, c, d) {
    var vals = [a, b, c, d], i;
    for (i = 0; i < 4; i++) if (!fin(vals[i]) || vals[i] <= 0 || vals[i] >= 180) return { ok: false, reason: 'Every angle must be between 0 and 180 degrees.' };
    var sum = a + b + c + d;
    var pairs = [{ p: a + c, label: 'A + C' }, { p: b + d, label: 'B + D' }];
    return {
      ok: true, sum: sum, pairs: pairs,
      cyclic: Math.abs(a + c - 180) < 1e-9 && Math.abs(b + d - 180) < 1e-9,
      missingC: 180 - a, missingD: 180 - b
    };
  }

  // Angles of a triangle from two of them, useful when a diagram is split into triangles.
  function triangleAngle(a, b) {
    if (!okAngle(a) || !okAngle(b)) return { ok: false, reason: 'Both angles must be between 0 and 180 degrees.' };
    if (a + b >= 180) return { ok: false, reason: 'Those two angles already add to 180 or more, so no triangle is left.' };
    return { ok: true, answer: 180 - a - b };
  }

  return { THEOREMS: THEOREMS, theoremById: theoremById, solveAngle: solveAngle, checkCyclic: checkCyclic, triangleAngle: triangleAngle };
});