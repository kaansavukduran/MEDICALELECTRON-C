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

// ---------- MODÜL 5 · osilometrik tansiyon ve güvenlik bekçisi ----------
{
  const bp = await import(pathToFileURL(join(SIM, "bp.js")));
  const ref = JSON.parse(readFileSync(join(SIM, "bp-ref.json"), "utf8"));
  const same = (name, a, b) => { count++; if (a !== b) { fail++; console.log(`HATA ${name}: ${a} ≠ ${b}`); } };
  for (const [i, c] of ref.cases.entries()) {
    const s = bp.synth(c.synth);
    for (const [k, v] of Object.entries(c.probe)) expect(`m05 synth[${i}] press[${k}]`, s.press[k], v, 1e-9);
    const r = bp.run(s.press);
    same(`m05 run[${i}].ok`, r.ok, c.ok); same(`m05 run[${i}].artifact`, r.artifact, c.artifact); same(`m05 run[${i}].beats`, r.beats, c.beats);
    for (const k of ["sys", "map", "dia"]) expect(`m05 run[${i}].${k}`, r[k], c[k], 1e-6);
    for (const [j, pr] of c.pairs.entries()) { expect(`m05 run[${i}].pairs[${j}].p`, r.pairs[j]?.[0], pr[0], 1e-6); expect(`m05 run[${i}].pairs[${j}].a`, r.pairs[j]?.[1], pr[1], 1e-6); }
  }
  for (const [gi, list] of ref.guard.entries()) {
    const g = new bp.Guard();
    for (const [k, [p, t, open, reason]] of list.entries()) { same(`m05 guard[${gi}][${k}].open`, g.step(p, t), open); same(`m05 guard[${gi}][${k}].reason`, g.reason, reason); }
  }
  const st = ref.stream, r = bp.run(st.press);
  for (const k of ["sys", "map", "dia"]) expect(`m05 stream.${k}`, r[k], st[k], 1e-6);
  same("m05 stream.beats", r.beats, st.beats);
  const h = join(ROOT, "firmware", "m05-tansiyon", "include", "bp_math.h");
  if (gpp && existsSync(h)) {
    const body = `static const double P[] = {${st.press.join(",")}};\nbp::Osc o(40);\nfor (unsigned k = 0; k < sizeof(P) / sizeof(P[0]); k++) o.push(P[k]);\nbp::Result r = o.finish();\nprintf("%.12g\\n%.12g\\n%.12g\\n%d\\n", r.sys, r.map, r.dia, r.beats);\nbp::Guard g; double G[][2] = {${ref.guard[0].map((x) => `{${x[0]},${x[1]}}`).join(",")}};\nfor (auto& q : G) { int op = (int)g.step(q[0], q[1]); printf("%d\\n%d\\n", op, g.reason); }`;
    const o = runCpp(h, body);
    expect("m05 C++ sys", o[0], st.sys, 1e-6); expect("m05 C++ map", o[1], st.map, 1e-6); expect("m05 C++ dia", o[2], st.dia, 1e-6); same("m05 C++ beats", o[3], st.beats);
    ref.guard[0].forEach(([, , open, reason], k) => { same(`m05 C++ guard[${k}].open`, o[4 + 2 * k], open ? 1 : 0); same(`m05 C++ guard[${k}].reason`, o[5 + 2 * k], reason); });
  }
}

// ---------- MODÜL 6 · hasta başı monitörü: alarm motoru ----------
{
  const al = await import(pathToFileURL(join(SIM, "alarm.js")));
  const ref = JSON.parse(readFileSync(join(SIM, "alarm-ref.json"), "utf8"));
  const sameList = (name, a, b) => { count++; const A = JSON.stringify(a), B = JSON.stringify(b); if (A !== B) { fail++; console.log(`HATA ${name}: ${A.slice(0, 80)} ≠ ${B.slice(0, 80)}`); } };
  sameList("m06 kurallar", al.AL_RULES, ref.rules);
  expect("m06 ACK_PAUSE_S", al.AL_ACK_PAUSE_S, ref.const.ACK_PAUSE_S, 0);
  expect("m06 ESCALATE_S", al.AL_ESCALATE_S, ref.const.ESCALATE_S, 0);
  for (const [i, t0, d, rp, v] of ref.shape) expect(`m06 shape(${i},${t0},${d},${rp})`, al.alShape(i, t0, d, rp), v, 1e-12);
  for (const c of ref.cases) {
    const st = al.alScenario(c.name);
    for (const [k, list] of Object.entries(c.probe)) [0, 17, 150, 333, 599].forEach((idx, j) => expect(`m06 ${c.name} ${k}[${idx}]`, st[k][idx], list[j], 1e-9));
    sameList(`m06 ${c.name} acks`, al.AL_SCENARIO_ACKS[c.name] || [], c.acks);
    for (const [mode, smart] of [["akilli", true], ["ham", false]]) {
      const r = al.alarmRun(st, smart, c.acks), w = c[mode];
      sameList(`m06 ${c.name} ${mode} top`, r.top, w.top);
      sameList(`m06 ${c.name} ${mode} new`, r.new, w.new);
      sameList(`m06 ${c.name} ${mode} paused`, r.paused, w.paused);
      expect(`m06 ${c.name} ${mode} episodes`, r.episodes, w.episodes, 0);
      sameList(`m06 ${c.name} ${mode} by_prio`, r.byPrio, w.by_prio);
    }
  }
  const st = ref.stream;
  const r = al.alarmRun(st.vitals, true, st.acks);
  sameList("m06 stream top", r.top, st.top); sameList("m06 stream new", r.new, st.new); sameList("m06 stream paused", r.paused, st.paused);
  const h = join(ROOT, "firmware", "m06-monitor", "include", "alarm_math.h");
  if (gpp && existsSync(h)) {
    const n = st.vitals.hr.length;
    const arr = (k) => `static const double V_${k}[] = {${st.vitals[k].join(",")}};`;
    const body = `${al.AL_PARAMS.map(arr).join("\n")}\nstatic const long ACK[] = {${st.acks.join(",")}};\nalarms::Monitor m(true);\nfor (long t = 0; t < ${n}; t++) {\n  double v[8] = {${al.AL_PARAMS.map((k) => `V_${k}[t]`).join(",")}};\n  bool a = false; for (long q : ACK) if (q == t) a = true;\n  alarms::Out o = m.step(v, t, a);\n  printf("%d\\n%d\\n%d\\n", o.top, (int)o.paused, o.nFresh);\n  for (int k = 0; k < o.nFresh; k++) printf("%d\\n", o.fresh[k]);\n}\nprintf("%d\\n", m.episodes);`;
    const o = runCpp(h, body);
    const top = [], paused = [], fresh = [];
    let k = 0;
    for (let t = 0; t < n; t++) { top.push(o[k++]); paused.push(o[k++]); const f = o[k++]; for (let j = 0; j < f; j++) fresh.push([t, o[k++]]); }
    sameList("m06 C++ top", top, st.top); sameList("m06 C++ paused", paused, st.paused); sameList("m06 C++ new", fresh, st.new);
    expect("m06 C++ episodes", o[k], st.episodes, 0);
    // Ham kip ve her senaryo: C++ en yüksek öncelik dizisi Python ile aynı mı?
    for (const c of ref.cases) {
      const sc = al.alScenario(c.name);
      for (const [mode, smart] of [["akilli", true], ["ham", false]]) {
        const b = `${al.AL_PARAMS.map((q) => `static const double V_${q}[] = {${sc[q].join(",")}};`).join("\n")}\nstatic const long ACK[] = {${[...c.acks, -1].join(",")}};\nalarms::Monitor m(${smart});\nfor (long t = 0; t < ${sc.hr.length}; t++) {\n  double v[8] = {${al.AL_PARAMS.map((q) => `V_${q}[t]`).join(",")}};\n  bool a = false; for (long q : ACK) if (q == t) a = true;\n  printf("%d\\n", m.step(v, t, a).top);\n}\nprintf("%d\\n", m.episodes);`;
        const oc = runCpp(h, b);
        sameList(`m06 C++ ${c.name} ${mode} top`, oc.slice(0, -1), c[mode].top);
        expect(`m06 C++ ${c.name} ${mode} episodes`, oc[oc.length - 1], c[mode].episodes, 0);
      }
    }
  }
}

if (fail) { console.error(`model denetimi: ${fail} / ${count} hata`); process.exit(1); }
console.log(`model denetimi geçti (${count} karşılaştırma)`);
