// Açılar merkez çizgisine göre derece, uzaklıklar cm, süreler µs.
export function cartesian(angle, echoUs, speed = 343) {
  const r = speed * echoUs / 20000;
  const a = angle * Math.PI / 180;
  return [r * Math.sin(a), r * Math.cos(a)];
}
export function scan(offset, speed = 343) {
  const points = [];
  for (let a = -60; a <= 60; a += 2) {
    const rad = a * Math.PI / 180;
    const u = Math.sin(rad), v = Math.cos(rad);
    const distances = [65 / v];
    for (const [x,y,r] of [[offset,38,8],[-22,45,6]]) {
      const projection = u*x+v*y, discriminant = projection*projection-x*x-y*y+r*r;
      if (discriminant >= 0 && projection > 0) distances.push(projection-Math.sqrt(discriminant));
    }
    const us = Math.round(20000 * Math.min(...distances) / speed);
    points.push({a,us});
  }
  return points;
}
