// A five-point star for the illustrated objects: its outline, plus the five facets on the
// clockwise side of each point, shaded to make the star read as a bevelled inlay.
export function star(cx: number, cy: number, R: number, r = R * 0.42) {
  const pt = (rad: number, deg: number) => {
    const a = ((deg - 90) * Math.PI) / 180;
    return [+(cx + rad * Math.cos(a)).toFixed(2), +(cy + rad * Math.sin(a)).toFixed(2)];
  };
  const outer = [0, 1, 2, 3, 4].map((k) => pt(R, k * 72));
  const inner = [0, 1, 2, 3, 4].map((k) => pt(r, k * 72 + 36));
  const outline = 'M' + outer.flatMap((o, k) => [o, inner[k]]).map((p) => p.join(' ')).join(' L') + ' Z';
  const facets = outer.map((o, k) => `M${cx} ${cy} L${o.join(' ')} L${inner[k].join(' ')} Z`).join(' ');
  return { outline, facets };
}
