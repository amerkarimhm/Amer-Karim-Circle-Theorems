(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.CircleLib = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  function fin(x) { return typeof x === 'number' && isFinite(x); }
  function okAngle(a) { return fin(a) && a > 0 && a < 180; }

  var THEOREMS = [
    { id: 'centre', name: 'الزاوية عند المركز ضعف الزاوية عند المحيط', known: 'الزاوية عند المحيط', unknown: 'الزاوية عند المركز', factor: 2 },
    { id: 'inscribed', name: 'الزاوية عند المحيط نصف الزاوية عند المركز', known: 'الزاوية عند المركز', unknown: 'الزاوية عند المحيط', factor: 0.5 },
    { id: 'semicircle', name: 'الزاوية في نصف الدائرة زاوية قائمة', known: 'لا شيء، فهي ثابتة دائمًا', unknown: 'الزاوية في نصف الدائرة', factor: 0 },
    { id: 'cyclic', name: 'كل زاويتين متقابلتين في الرباعي الدائري تجمعان 180', known: 'الزاوية المقابلة', unknown: 'الزاوية المطلوبة', factor: -1 },
    { id: 'tangentChord', name: 'المماس والوتر: الزاوية في القطعة المتبادلة تساويها', known: 'الزاوية بين المماس والوتر', unknown: 'الزاوية في القطعة المتبادلة', factor: 1 },
    { id: 'sameSegment', name: 'الزوايا في القطعة الواحدة متساوية', known: 'الزاوية في تلك القطعة', unknown: 'الزاوية الأخرى في القطعة نفسها', factor: 1 },
    { id: 'tangentRadius', name: 'المماس عمودي على نصف القطر عند نقطة التماس', known: 'لا شيء، فهي ثابتة دائمًا', unknown: 'الزاوية بين المماس ونصف القطر', factor: 0 }
  ];

  function theoremById(id) {
    for (var i = 0; i < THEOREMS.length; i++) if (THEOREMS[i].id === id) return THEOREMS[i];
    return null;
  }

  function solveAngle(id, known) {
    var t = theoremById(id);
    if (!t) return { ok: false, reason: 'اختر إحدى الحالات المدرجة.' };
    if (t.factor === 0) {
      var fixed = id === 'tangentRadius' ? 90 : 90;
      return { ok: true, answer: fixed, rule: t.name, why: id === 'semicircle' ? 'الزاوية في نصف الدائرة دائمًا قائمة' : 'المماس يلتقي بنصف القطر عموديًا' };
    }
    if (!okAngle(known)) return { ok: false, reason: 'الزاوية يجب أن تكون بين 0 و 180 درجة.' };
    if (id === 'cyclic') {
      return { ok: true, answer: 180 - known, rule: t.name, why: '180 − ' + known + ' = ' + (180 - known) };
    }
    if (id === 'centre') {
      // The theorem as taught gives the non-reflex angle at the centre. An inscribed angle of 90 or
      // more would need a reflex angle at the centre (240 for 120), which this tool used to print as
      // if it were an ordinary angle. Refuse it and say why instead.
      if (2 * known >= 180) return { ok: false, reason: 'زاوية عند المركز مقدارها 180 درجة أو أكثر تكون زاوية انعكاسية، وزاوية المحيط لهذه النظرية يجب أن تقل عن 90 درجة. استخدم حالة الانعكاس بطرحها من 360.' };
      return { ok: true, answer: 2 * known, rule: t.name, why: '2 × ' + known + ' = ' + (2 * known) };
    }
    if (id === 'inscribed') return { ok: true, answer: known / 2, rule: t.name, why: known + ' ÷ 2 = ' + (known / 2) };
    return { ok: true, answer: known, rule: t.name, why: 'الزاويتان متساويتان، فالمطلوبة تساوي المعلومة' };
  }

  function checkCyclic(a, b, c, d) {
    var vals = [a, b, c, d], i;
    for (i = 0; i < 4; i++) if (!fin(vals[i]) || vals[i] <= 0 || vals[i] >= 180) return { ok: false, reason: 'كل زاوية يجب أن تكون بين 0 و 180 درجة.' };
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
    if (!okAngle(a) || !okAngle(b)) return { ok: false, reason: 'كلتا الزاويتين يجب أن تكون بين 0 و 180 درجة.' };
    if (a + b >= 180) return { ok: false, reason: 'هاتان الزاويتان تجمعان 180 أو أكثر، فلا يبقى مثلث.' };
    return { ok: true, answer: 180 - a - b };
  }

  return { THEOREMS: THEOREMS, theoremById: theoremById, solveAngle: solveAngle, checkCyclic: checkCyclic, triangleAngle: triangleAngle };
});