// Parallel rays, linearly interpolated detector bins. Coordinates are in pixel pitches.
export function project(pixels, n, angles, bins) {
  const center = (n - 1) / 2, middle = (bins - 1) / 2;
  return Array.from({length: angles}, (_, angle) => {
    const row = new Float64Array(bins), a = angle * Math.PI / angles;
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const t = middle + (x-center)*Math.cos(a) + (y-center)*Math.sin(a);
      const i = Math.floor(t), f = t-i, value = pixels[y*n+x];
      if (i >= 0 && i < bins) row[i] += value*(1-f);
      if (i+1 >= 0 && i+1 < bins) row[i+1] += value*f;
    }
    return row;
  });
}

export function reconstruct(rows, n, filtered = true) {
  const bins = rows[0].length, result = new Float64Array(n*n);
  const kernel = Array.from({length: bins}, (_, k) => k === 0 ? .25 : k % 2 ? -1/(Math.PI*k)**2 : 0);
  rows.forEach((raw, angle) => {
    const row = filtered ? raw.map((_, i) => raw.reduce((sum, v, j) => sum+v*kernel[Math.abs(i-j)],0)) : raw;
    const a = angle*Math.PI/rows.length;
    for (let y=0; y<n; y++) for (let x=0; x<n; x++) {
      const t = (bins-1)/2 + (x-(n-1)/2)*Math.cos(a) + (y-(n-1)/2)*Math.sin(a);
      const i = Math.floor(t), f = t-i;
      if (i>=0 && i+1<bins) result[y*n+x] += ((1-f)*row[i]+f*row[i+1])*Math.PI/rows.length;
    }
  });
  return result;
}

export function heatmap(canvas, values, width, height) {
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d"), pixels = ctx.createImageData(width,height);
  const max = values.reduce((a,b) => Math.max(a,b), 0) || 1;
  values.forEach((v,i) => {
    const l = Math.min(255, Math.max(0,Math.round(255*v/max)));
    pixels.data.set([l,l,l,255],i*4);
  });
  ctx.putImageData(pixels,0,0);
}
