// Model hesap denetimi: tarayıcı simülatörü (JS), firmware (C++) ve notebook (Python) aynı sonucu verir mi?
// Her modülün referans tablosu notebook kütüphanesinden üretilir (site/sim/*-ref.json).
// Bu betik JS hesabını tabloyla karşılaştırır. g++ varsa firmware başlık dosyasını derler ve onu da karşılaştırır.
// Çalıştır: node tools/check-models.mjs
import { readFileSync, writeFileSync, mkdtempSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const SIM = join(ROOT, "site", "sim");
let fail = 0, count = 0;
const near = (a, b, tol) => Math.abs(a - b) <= tol;
function expect(name, got, want, tol) {
  count++;
  if (!near(got, want, tol)) { fail++; console.log(`HATA ${name}: ${got} ≠ ${want} (tolerans ${tol})`); }
}
// Python sözlük anahtarı (snake_case) → JS parametresi (camelCase).
const camel = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k.replace(/_(\w)/g, (_, c) => c.toUpperCase()), v]));
let gpp = null;
try { execFileSync("g++", ["--version"], { stdio: "ignore" }); gpp = "g++"; } catch { console.log("not: g++ yok; C++ karşılaştırması atlandı"); }

// C++ başlık dosyasını küçük bir test programıyla derler ve çıktısını satır satır döndürür.
function runCpp(header, body) {
  const dir = mkdtempSync(join(tmpdir(), "model-"));
  const src = join(dir, "t.cpp");
  writeFileSync(src, `#include <cstdio>\n#include "${header}"\nint main(){\n${body}\nreturn 0;}\n`);
  execFileSync(gpp, ["-std=c++17", "-O1", "-o", join(dir, "t"), src]);
  return execFileSync(join(dir, "t"), { encoding: "utf8" }).trim().split("\n").map(Number);
}

// ---------- MODÜL 1 · ateşölçer ----------
{
  const ir = await import(pathToFileURL(join(SIM, "ir.js")));
  const ref = JSON.parse(readFileSync(join(SIM, "ir-ref.json"), "utf8"));
  const tol = ref.tol;
  for (const [i, c] of ref.reading.entries()) {
    const got = ir.reading(c.in);
    for (const k of Object.keys(c.out)) expect(`m01 reading[${i}].${k}`, got[k], c.out[k], tol);
  }
  for (const c of ref.emissivityCorrect) expect(`m01 emissivityCorrect(${c.in})`, ir.emissivityCorrect(...c.in), c.out, 1e-6);
  for (const c of ref.bandRadiance) expect(`m01 bandRadiance(${c.in})`, ir.bandRadiance(c.in), c.out, c.out * 1e-9);
  const fl = ir.fitLinear(...ref.fitLinear.in);
  expect("m01 fitLinear.gain", fl.gain, ref.fitLinear.out.gain, 1e-9);
  expect("m01 fitLinear.offset", fl.offset, ref.fitLinear.out.offset, 1e-9);
  const h = join(ROOT, "firmware", "m01-atesolcer", "include", "ir_math.h");
  if (gpp && existsSync(h)) {
    const lines = [
      ...ref.emissivityCorrect.map((c) => `printf("%.6f\\n", emissivityCorrect((float)${c.in[0]}, (float)${c.in[1]}, (float)${c.in[2]}));`),
      ...ref.crc8.map((c) => `{ const uint8_t d[] = {${c.in.join(",")}}; printf("%d\\n", crc8(d, ${c.in.length})); }`),
      `{ Window<4> w; w.push(1); w.push(2); w.push(3); w.push(6); w.push(5); printf("%.4f\\n%.4f\\n", w.mean(), w.span()); }`,
      `printf("%.4f\\n", mlxRawToC(0x3AD2));`,
    ].join("\n");
    const out = runCpp(h, lines);
    let k = 0;
    for (const c of ref.emissivityCorrect) expect(`m01 C++ emissivityCorrect(${c.in})`, out[k++], c.out, 0.01);
    for (const c of ref.crc8) expect(`m01 C++ crc8(${c.in})`, out[k++], c.out, 0);
    expect("m01 C++ Window.mean", out[k++], 4, 1e-4); // pencere: 2, 3, 6, 5
    expect("m01 C++ Window.span", out[k++], 4, 1e-4);
    expect("m01 C++ mlxRawToC(0x3AD2)", out[k++], 0x3ad2 * 0.02 - 273.15, 0.01);
  }
}

// ---------- MODÜL 2 · nabız oksimetre ----------
{
  const ppg = await import(pathToFileURL(join(SIM, "ppg.js")));
  const ref = JSON.parse(readFileSync(join(SIM, "ppg-ref.json"), "utf8"));
  const sameList = (name, a, b) => { count++; if (a.length !== b.length || a.some((v, i) => v !== b[i])) { fail++; console.log(`HATA ${name}: [${a.slice(0, 8)}…] ≠ [${b.slice(0, 8)}…]`); } };
  for (const [i, c] of ref.cases.entries()) {
    const { red, ir } = ppg.synth({ seconds: 15, ...camel(c.synth) });
    for (const [k, [r0, i0]] of Object.entries(c.probe)) { expect(`m02 synth[${i}] red[${k}]`, red[k], r0, Math.abs(r0) * 1e-9); expect(`m02 synth[${i}] ir[${k}]`, ir[k], i0, Math.abs(i0) * 1e-9); }
    const out = ppg.run(red, ir);
    for (const k of ["hr", "r", "spo2", "pi"]) expect(`m02 run[${i}].${k}`, out[k], c.out[k], 1e-6);
    sameList(`m02 run[${i}].beats`, out.beats, c.beats);
  }
  const st = ref.stream, out = ppg.run(st.red, st.ir);
  for (const k of ["hr", "r", "spo2", "pi"]) expect(`m02 stream.${k}`, out[k], st.out[k], 1e-6);
  sameList("m02 stream.beats", out.beats, st.beats);
  const h = join(ROOT, "firmware", "m02-nabiz-oksimetre", "include", "ppg_math.h");
  if (gpp && existsSync(h)) {
    const body = `static const double R[] = {${st.red.join(",")}};\nstatic const double I[] = {${st.ir.join(",")}};\nppg::Ppg p(100);\nfor (int k = 0; k < ${st.red.length}; k++) if (p.push(R[k], I[k])) printf("%d\\n", k);\nprintf("%.9f\\n%.9f\\n%.9f\\n%.9f\\n", p.hr, p.r, p.spo2, p.pi);`;
    const o = runCpp(h, body);
    const beats = o.slice(0, o.length - 4);
    sameList("m02 C++ beats", beats, st.beats);
    ["hr", "r", "spo2", "pi"].forEach((k, j) => expect(`m02 C++ ${k}`, o[o.length - 4 + j], st.out[k], 1e-6));
  }
}

// ---------- MODÜL 3 · EKG (Pan-Tompkins) ----------
{
  const ecg = await import(pathToFileURL(join(SIM, "ecg.js")));
  const ref = JSON.parse(readFileSync(join(SIM, "ecg-ref.json"), "utf8"));
  const sameList = (name, a, b) => { count++; if (a.length !== b.length || a.some((v, i) => v !== b[i])) { fail++; console.log(`HATA ${name}: [${a.slice(0, 8)}…] ≠ [${b.slice(0, 8)}…]`); } };
  for (const [i, c] of ref.cases.entries()) {
    const s = ecg.synth({ seconds: 12, ...camel(c.synth) });
    for (const [k, v] of Object.entries(c.probe)) expect(`m03 synth[${i}] sig[${k}]`, s.sig[k], v, 1e-9);
    sameList(`m03 synth[${i}].r`, s.r, c.true_r);
    sameList(`m03 synth[${i}].kinds`, s.kinds, c.kinds);
    const out = ecg.run(s.sig, 250, c.notch);
    for (const k of ["hr", "spki", "npki"]) expect(`m03 run[${i}].${k}`, out[k], c.out[k], Math.max(1e-9, Math.abs(c.out[k]) * 1e-6));
    sameList(`m03 run[${i}].r`, out.r, c.r);
  }
  const st = ref.stream, out = ecg.run(st.sig);
  for (const k of ["hr", "spki", "npki"]) expect(`m03 stream.${k}`, out[k], st.out[k], Math.max(1e-9, Math.abs(st.out[k]) * 1e-6));
  sameList("m03 stream.r", out.r, st.r);
  const h = join(ROOT, "firmware", "m03-ekg", "include", "ecg_math.h");
  if (gpp && existsSync(h)) {
    const body = `static const double S[] = {${st.sig.join(",")}};\necg::PanTompkins p(250, true);\nfor (int k = 0; k < ${st.sig.length}; k++) if (p.push(S[k])) printf("%ld\\n", p.rIndex);\nprintf("%.12g\\n%.12g\\n%.12g\\n", p.hr, p.spki, p.npki);`;
    const o = runCpp(h, body);
    sameList("m03 C++ r", o.slice(0, o.length - 3), st.r);
    ["hr", "spki", "npki"].forEach((k, j) => expect(`m03 C++ ${k}`, o[o.length - 3 + j], st.out[k], Math.max(1e-9, Math.abs(st.out[k]) * 1e-6)));
  }
}

// ---------- MODÜL 4 · elektronik steteskop (kalp sesi) ----------
{
  const pcg = await import(pathToFileURL(join(SIM, "pcg.js")));
  const ref = JSON.parse(readFileSync(join(SIM, "pcg-ref.json"), "utf8"));
  const sameList = (name, a, b) => { count++; const A = JSON.stringify(a), B = JSON.stringify(b); if (A !== B) { fail++; console.log(`HATA ${name}: ${A.slice(0, 80)} ≠ ${B.slice(0, 80)}`); } };
  for (const [i, c] of ref.cases.entries()) {
    const s = pcg.synth({ seconds: 8, ...camel(c.synth) });
    for (const [k, v] of Object.entries(c.probe)) expect(`m04 synth[${i}] sig[${k}]`, s.sig[k], v, 1e-9);
    sameList(`m04 synth[${i}].s1`, s.s1, c.s1);
    sameList(`m04 synth[${i}].s2`, s.s2, c.s2);
    const out = pcg.run(s.sig);
    expect(`m04 run[${i}].hr`, out.hr, c.hr, 1e-6);
    sameList(`m04 run[${i}].events`, out.events, c.events);
  }
  const st = ref.stream, out = pcg.run(st.sig);
  expect("m04 stream.hr", out.hr, st.hr, 1e-6);
  sameList("m04 stream.events", out.events, st.events);
  const h = join(ROOT, "firmware", "m04-steteskop", "include", "pcg_math.h");
  if (gpp && existsSync(h)) {
    const body = `static const double S[] = {${st.sig.join(",")}};\npcg::Pcg p(2000);\nfor (int k = 0; k < ${st.sig.length}; k++) if (p.push(S[k])) printf("%ld\\n%d\\n", p.labelIdx, p.label);\nprintf("%.12g\\n", p.hr);`;
    const o = runCpp(h, body);
    const ev = [];
    for (let k = 0; k + 1 < o.length - 1; k += 2) ev.push([o[k], o[k + 1]]);
    sameList("m04 C++ events", ev, st.events);
    expect("m04 C++ hr", o[o.length - 1], st.hr, 1e-6);
  }
}

if (fail) { console.error(`model denetimi: ${fail} / ${count} hata`); process.exit(1); }
console.log(`model denetimi geçti (${count} karşılaştırma)`);
