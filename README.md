# Amer Karim - Circle Theorems

The Thanawiya circle theorems as a working page: pick the situation, type the angle you know, and get
the angle you want with the rule and the arithmetic shown. Every answer comes from `lib.js`, the file
the test suite runs.

Built by **Amer Karim**.

- Live page: https://amerkarimhm.github.io/Amer-Karim-Circle-Theorems/
- Source: https://github.com/amerkarimhm/Amer-Karim-Circle-Theorems

## The seven situations

| Situation | Rule | Example |
|---|---|---|
| Angle at the centre | twice the angle at the circumference | 40° → 80° |
| Angle at the circumference | half the angle at the centre | 80° → 40° |
| Angle in a semicircle | always 90° | → 90° |
| Cyclic quadrilateral | opposite angles add to 180° | 110° → 70° |
| Tangent and chord | alternate segment angle is equal | 30° → 30° |
| Same segment | angles in the same segment are equal | 55° → 55° |
| Tangent and radius | always 90° at the point of contact | → 90° |

There is also a cyclic-quadrilateral checker: type all four angles and it says whether the
quadrilateral is cyclic (both opposite pairs must add to 180°) and reports the sum, plus a
triangle-angle helper for diagrams split into triangles.

## A real bug this pass found and fixed

The tool doubled the angle at the circumference without checking the result: an inscribed angle of
120° produced "the angle at the centre is 240°", which is a reflex angle, not the angle the theorem
is about. It now refuses anything at or above 90° with the reason and points at the reflex case
(360° − 2 × the angle). A regression test pins the refusal at 90°, 100° and 120°, and pins that 89°
still doubles to 178°.

## Tests

```bash
npm test          # node --test, 11 groups
```

Covered: every theorem's id, name and factor; the doubling and halving; the 180° pair; the two equal
angle cases; both fixed 90° cases; refusal of 0°, 180°, negatives, non-numbers, an angle above 180°
and an unknown theorem id; the cyclic checker on a real cyclic quadrilateral, on a square, on a
non-cyclic one, and on invalid angles; and the triangle-angle helper including the case where the two
angles already fill 180°.

CI runs `node --check lib.js`, the suite on Node 18, 20 and 22, and checks the page still loads
`lib.js`.

## Layout

```
index.html   the page: situation picker, angle input, answer with the rule and the arithmetic
lib.js       the library (UMD: browser global CircleLib, or require in Node)
test/        node:test suite against lib.js
```

## Limits

- Angles in degrees only, and only the non-reflex case for the centre angle.
- It checks one step at a time; a multi-step exam proof is still yours to write.
- The cyclic checker tests opposite pairs; it does not prove the four points are concyclic from
  other data.

## License

MIT, Copyright (c) 2026 Amer Karim. See [LICENSE](LICENSE).

الصفحة عربية بالكامل: العنوان والحالات السبع والتلميحات وجداول النتائج ورسائل الرفض، مع عزل الأرقام في اتجاه من اليسار إلى اليمين.