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

// ---------- MODÜL 7 · spirometre: akış, hacim, FEV1, FVC, PEF, BTPS, şırınga kalibrasyonu ----------
{
  const sp = await import(pathToFileURL(join(SIM, "spiro.js")));
  const ref = JSON.parse(readFileSync(join(SIM, "spiro-ref.json"), "utf8"));
  const same = (name, a, b) => { count++; if (a !== b) { fail++; console.log(`HATA ${name}: ${a} ≠ ${b}`); } };
  const NUM = ["fvc", "fev1", "ratio", "pef", "bev", "t0", "fet", "offset"], BOOL = ["ok", "slow_start", "cough", "small"], INT = ["end_reason", "kb", "ke", "ip"];
  const cmp = (name, r, w) => {
    for (const k of NUM) expect(`${name}.${k}`, r[k], w[k], 1e-6);
    for (const k of BOOL) same(`${name}.${k}`, r[k], w[k]);
    for (const k of INT) same(`${name}.${k}`, r[k], w[k]);
  };
  const dps = [];
  for (const [i, c] of ref.cases.entries()) {
    const s = sp.spSynth(camel(c.synth));
    same(`m07 synth[${i}].n`, s.dp.length, c.n);
    for (const [k, v] of Object.entries(c.probe)) expect(`m07 synth[${i}] dp[${k}]`, s.dp[k], v, 1e-9);
    sp.spShape(c.synth.fvc, c.synth.ratio, c.synth.pef, c.synth.rise ?? 0.1).forEach((v, j) => expect(`m07 shape[${i}][${j}]`, v, c.shape[j], 1e-9 * Math.max(1, Math.abs(v))));
    const r = sp.spRun(s.dp, { btps: c.synth.btps ?? 1.0 });
    cmp(`m07 run[${i}]`, r, c.res);
    for (const [j, t, v, q] of c.curve) { expect(`m07 run[${i}].t[${j}]`, r.t[j], t, 1e-6); expect(`m07 run[${i}].vol[${j}]`, r.vol[j], v, 1e-6); expect(`m07 run[${i}].flow[${j}]`, r.flow[j], q, 1e-6); }
    dps.push([s.dp, c.synth.btps ?? 1.0, c.res]);
  }
  for (const [name, r2] of [["linear", 0.0], ["quad", sp.SP_R2]]) {
    const t = ref.cal[name];
    const g = sp.spCalGain(sp.spSyringeVolume(1.0, 1.0, r2, 1.08));
    expect(`m07 cal.${name}.gain`, g, t.gain, 1e-9);
    for (const row of t.rows) {
      const v0 = sp.spSyringeVolume(row.dur, 1.0, r2, 1.08), v1 = sp.spSyringeVolume(row.dur, g, r2, 1.08);
      expect(`m07 cal.${name}[${row.dur}].v_raw`, v0, row.v_raw, 1e-9); expect(`m07 cal.${name}[${row.dur}].v`, v1, row.v, 1e-9);
      expect(`m07 cal.${name}[${row.dur}].err`, sp.spCalCheck(v1).err, row.err, 1e-7); same(`m07 cal.${name}[${row.dur}].pass`, sp.spCalCheck(v1).pass, row.pass);
    }
  }
  for (const [t, p, h, f] of ref.btps) expect(`m07 btps(${t},${p},${h})`, sp.spBtps(t, p, h), f, 1e-12);
  for (const [d, fq, fl] of ref.flow) { expect(`m07 flowOf(${d})`, sp.spFlowOf(d), fq, 1e-12); expect(`m07 flowOf(${d}, lineer)`, sp.spFlowOf(d, sp.SP_R1, 0), fl, 1e-12); }
  cmp("m07 stream", sp.spRun(ref.stream.dp), ref.stream.res);
  const sy = ref.syringe, rs = sp.spRun(sy.dp, { gain: sy.gain });
  expect("m07 syringe.fvc", rs.fvc, sy.fvc, 1e-9); expect("m07 syringe.err", sp.spCalCheck(rs.fvc).err, sy.err, 1e-7); expect("m07 syringe.new_gain", sp.spCalGain(rs.fvc, sy.gain), sy.new_gain, 1e-9);
  const h = join(ROOT, "firmware", "m07-spirometre", "include", "spiro_math.h");
  if (gpp && existsSync(h)) {
    // Her durum: C++ aynı sensör örneklerini alır. Çıktı: 8 sayı + 4 bayrak + 4 tamsayı.
    const all = [[ref.stream.dp, 1.0, 1.0, ref.stream.res], [sy.dp, 1.0, sy.gain, null], ...dps.map(([d, b, r]) => [d, b, 1.0, r])];
    const runs = all.map(([d, b, g], i) => `{ static const double D${i}[] = {${d.join(",")}};\n S.begin(100, 25.0, 0.5, ${g}, ${b});\n for (unsigned k = 0; k < sizeof(D${i}) / sizeof(D${i}[0]); k++) if (S.push(D${i}[k]) == spiro::DONE) break;\n const spiro::Result& r = S.finish();\n printf("%.12g\\n%.12g\\n%.12g\\n%.12g\\n%.12g\\n%.12g\\n%.12g\\n%.12g\\n%d\\n%d\\n%d\\n%d\\n%d\\n%ld\\n%ld\\n%ld\\n", r.fvc, r.fev1, r.ratio, r.pef, r.bev, r.t0, r.fet, S.offset, (int)r.ok, (int)r.slowStart, (int)r.cough, (int)r.small, r.endReason, r.kb, r.ke, r.ip); }`).join("\n");
    const extra = [...ref.btps.map(([t, p, hh]) => `printf("%.15g\\n", spiro::btpsFactor(${t}, ${p}, ${hh}));`), ...ref.flow.map(([d]) => `printf("%.15g\\n%.15g\\n", spiro::flowOf(${d}, 25.0, 0.5), spiro::flowOf(${d}, 25.0, 0.0));`),
      `printf("%.15g\\n%.15g\\n%d\\n", spiro::calError(${sy.fvc}), spiro::calGain(${sy.fvc}, ${sy.gain}), (int)spiro::calPass(${sy.fvc}));`].join("\n");
    const o = runCpp(h, `static spiro::Spiro S;\n${runs}\n${extra}`);
    let k = 0;
    for (const [i, [, , , w]] of all.entries()) {
      const name = i === 0 ? "m07 C++ stream" : i === 1 ? "m07 C++ syringe" : `m07 C++ case[${i - 2}]`;
      const r = {}; for (const key of [...NUM, ...BOOL, ...INT]) r[key] = o[k++];
      if (w) { for (const key of NUM) expect(`${name}.${key}`, r[key], w[key], 1e-6); for (const key of BOOL) same(`${name}.${key}`, r[key], w[key] ? 1 : 0); for (const key of INT) same(`${name}.${key}`, r[key], w[key]); }
      else expect(`${name}.fvc`, r.fvc, sy.fvc, 1e-9);
    }
    for (const [t, p, hh, f] of ref.btps) expect(`m07 C++ btps(${t},${p},${hh})`, o[k++], f, 1e-12);
    for (const [d, fq, fl] of ref.flow) { expect(`m07 C++ flowOf(${d})`, o[k++], fq, 1e-12); expect(`m07 C++ flowOf(${d}, lineer)`, o[k++], fl, 1e-12); }
    expect("m07 C++ calError", o[k++], sy.err, 1e-7); expect("m07 C++ calGain", o[k++], sy.new_gain, 1e-9); same("m07 C++ calPass", o[k++], Math.abs(sy.err) <= 5 ? 1 : 0);
  }
}

// ---------- MODÜL 8 · şırınga pompası: adım hızı, DDA, kompliyans, tıkanma bulucu, bolus, trompet eğrisi ----------
{
  const pu = await import(pathToFileURL(join(SIM, "pump.js")));
  const ref = JSON.parse(readFileSync(join(SIM, "pump-ref.json"), "utf8"));
  const same = (name, a, b) => { count++; if (a !== b) { fail++; console.log(`HATA ${name}: ${a} ≠ ${b}`); } };
  const rel = (name, a, b, r = 1e-9) => expect(name, a, b, r * Math.max(1, Math.abs(b)));
  for (const g of ref.geom) {
    const n = `m08 geom[${g.syr} mL, ${g.rate} mL/sa]`;
    rel(`${n}.area`, pu.puArea(g.d), g.area, 1e-12); rel(`${n}.ul_step`, pu.puUlPerStep(g.d), g.ul_step, 1e-12); rel(`${n}.sps`, pu.puSpsOfRate(g.rate, g.d), g.sps, 1e-12);
    same(`${n}.inc`, pu.puDdaInc(g.sps), g.inc); rel(`${n}.rate_act`, pu.puRateOfInc(g.inc, g.d), g.rate_act, 1e-12);
    rel(`${n}.c`, pu.puCompliance(g.d), g.c, 1e-12); rel(`${n}.df_alarm`, pu.puDforceAlarm(g.d), g.df_alarm, 1e-12); rel(`${n}.t_alarm`, pu.puAlarmTime(g.rate, g.d), g.t_alarm, 1e-12);
  }
  for (const [acc, inc, n, s, a] of ref.dda) { const [s2, a2] = pu.puDdaSteps(acc, inc, n); same(`m08 dda(${acc},${inc},${n}).steps`, s2, s); same(`m08 dda(${acc},${inc},${n}).acc`, a2, a); }
  for (const r of ref.runs) {
    const c = r.case, opts = camel(Object.fromEntries(Object.entries(c).filter(([k]) => !["name", "rate", "minutes"].includes(k))));
    const o = pu.puRun(c.rate, c.minutes, opts), pm = o.pump, n = `m08 run[${c.name}]`;
    same(`${n}.scale_n`, o.scale.length, r.scale_n); expect(`${n}.scale_last`, o.scale[o.scale.length - 1], r.scale_last, 1e-9);
    [1, 2, 10, o.scale.length - 1].forEach((j, i) => expect(`${n}.scale[${j}]`, o.scale[j], r.scale_probe[i], 1e-9));
    expect(`${n}.err`, pu.puVolumeError(o.scale, c.rate, c.minutes), r.err, 1e-7); rel(`${n}.vout`, pm.vout, r.vout, 1e-9); rel(`${n}.delivered`, pm.deliveredMl(), r.delivered, 1e-12);
    for (const k of ["steps", "end_steps", "run_steps", "state", "alarm"]) same(`${n}.${k}`, { steps: pm.steps, end_steps: pm.endSteps, run_steps: pm.runSteps, state: pm.state, alarm: pm.alarm }[k], r[k]);
    rel(`${n}.remaining`, pm.remainingMl(), r.remaining, 1e-9); expect(`${n}.t_near`, pm.tNear, r.t_near, 1e-9); expect(`${n}.t_empty`, pm.tEmpty, r.t_empty, 1e-9); expect(`${n}.base`, pm.det.base, r.base, 1e-9);
    for (const [i, v, p, f, s] of r.probes) { rel(`${n}.vout[${i}]`, o.trace.vout[i], v, 1e-9); expect(`${n}.pres[${i}]`, o.trace.pres[i], p, 1e-7); expect(`${n}.force[${i}]`, o.trace.force[i], f, 1e-9); same(`${n}.state[${i}]`, o.trace.state[i], s); }
  }
  for (const o of ref.occ) {
    const g = pu.puOcclusionRun(camel(o.case)), n = `m08 occ[${JSON.stringify(o.case)}]`;
    same(`${n}.alarm`, g.alarm, o.alarm); same(`${n}.reason`, g.reason, o.reason);
    for (const k of ["t_alarm", "p_alarm", "p_release", "bolus", "p_est", "base"]) expect(`${n}.${k}`, g[k], o[k], 1e-6);
  }
  for (const [rt, ta, ts, pa, b] of ref.alarm_tbl) {
    const g = pu.puOcclusionRun({ rate: rt, seed: 7 });
    expect(`m08 alarm_tbl[${rt}].tahmin`, pu.puAlarmTime(rt, pu.puDiameter(20)), ta, 1e-9); expect(`m08 alarm_tbl[${rt}].t`, g.t_alarm, ts, 1e-6);
    expect(`m08 alarm_tbl[${rt}].p`, g.p_alarm, pa, 1e-6); expect(`m08 alarm_tbl[${rt}].bolus`, g.bolus, b, 1e-6);
  }
  {
    const o = pu.puRun(10.0, pu.PU_TR_T0_MIN + pu.PU_TR_LEN_MIN, { seed: 8 }, false), tp = pu.puTrumpet(o.scale, 10.0), fc = pu.puFlowCurve(o.scale), t = ref.trumpet;
    same("m08 trumpet.scale_n", o.scale.length, t.scale_n); expect("m08 trumpet.overall", tp.overall, t.overall, 1e-9);
    t.emax.forEach((v, i) => { expect(`m08 trumpet.emax[${t.windows[i]}]`, tp.emax[i], v, 1e-9); expect(`m08 trumpet.emin[${t.windows[i]}]`, tp.emin[i], t.emin[i], 1e-9); });
    [0, 1, 2, 19, fc.length - 1].forEach((j, i) => expect(`m08 trumpet.flow[${j}]`, fc[j], t.flow_probe[i], 1e-9));
  }
  const sm = ref.stream;
  {
    const pm = new pu.PuPump({ rate: 10.0, occ: [120.0, 1e12], seed: 9, backoff: false });
    pm.start();
    const fs = [];
    while (pm.t < 400.0) { pm.step(); fs.push(pm.force); }
    same("m08 stream.n", fs.length, sm.forces.length);
    let bad = 0; for (let i = 0; i < fs.length; i++) if (Math.abs(fs[i] - sm.forces[i]) > 1e-9) bad++;
    same("m08 stream.forces (farklı örnek)", bad, 0);
    const det = new pu.PuDetector(pu.puDiameter(20)), st = [], fl = [];
    let ka = -1;
    sm.forces.forEach((f, i) => { const s = det.push(f); st.push(s); fl.push(det.filt); if (s === pu.PU_D_ALARM && ka < 0) ka = i; });
    same("m08 stream.k_alarm", ka, sm.k_alarm); expect("m08 stream.base", det.base, sm.base, 1e-12); same("m08 stream.reason", det.reason, sm.reason); expect("m08 stream.p_est", det.pEst(), sm.p_est, 1e-9);
    for (const [i, s, f] of sm.probe) { same(`m08 stream.state[${i}]`, st[i], s); expect(`m08 stream.filt[${i}]`, fl[i], f, 1e-12); }
  }
  for (const [rt, v] of ref.near) expect(`m08 near(${rt})`, pu.puNearLimit(rt), v, 1e-12);
  const h = join(ROOT, "firmware", "m08-siringa-pompasi", "include", "pump_math.h");
  if (gpp && existsSync(h)) {
    // C++: geometri, DDA (kapalı biçim ve kesme döngüsü), tıkanma bulucu (aynı kuvvet örnekleri), kalan hacim.
    const P = (x) => `printf("%.17g\\n", (double)(${x}));`;
    const lines = [];
    for (const g of ref.geom) lines.push(P(`pump::areaMm2(${g.d})`), P(`pump::ulPerStep(${g.d}, 1.0, 200, 16)`), P(`pump::spsOfRate(${g.rate}, ${g.d}, 1.0, 200, 16)`),
      P(`pump::ddaInc(pump::spsOfRate(${g.rate}, ${g.d}, 1.0, 200, 16), 20000)`), P(`pump::rateOfInc(${g.inc}u, ${g.d}, 20000, 1.0, 200, 16)`), P(`pump::complianceUl(${g.d})`), P(`pump::dforceAlarm(${g.d}, 300.0)`), P(`pump::alarmTimeS(${g.rate}, ${g.d}, 300.0)`));
    for (const [acc, inc, n] of ref.dda) {
      lines.push(`{ uint32_t a = ${acc}u; uint64_t s = pump::ddaSteps(a, ${inc}u, ${n}ull); printf("%llu\\n%u\\n", (unsigned long long)s, a); }`);
      lines.push(`{ pump::Dda q; q.acc = ${acc}u; q.inc = ${inc}u; unsigned long long s = 0; for (unsigned long long i = 0; i < ${n}ull; i++) if (q.tick()) s++; printf("%llu\\n%u\\n", s, (uint32_t)q.acc); }`);
    }
    lines.push(`{ static const double F[] = {${sm.forces.join(",")}}; pump::Detector D; D.begin(19.1, 300.0); long ka = -1; const unsigned N = sizeof(F) / sizeof(F[0]);
      static int st[${sm.forces.length}]; static double fl[${sm.forces.length}];
      for (unsigned i = 0; i < N; i++) { st[i] = D.push(F[i]); fl[i] = D.filt; if (st[i] == pump::D_ALARM && ka < 0) ka = i; }
      printf("%ld\\n%.17g\\n%d\\n%.17g\\n", ka, D.base, D.reason, D.pEst());
      ${sm.probe.map(([i]) => `printf("%d\\n%.17g\\n", st[${i}], fl[${i}]);`).join(" ")} }`);
    for (const [rt] of ref.near) lines.push(P(`pump::nearLimitMl(${rt})`));
    for (const r of ref.runs) lines.push(P(`pump::remainingMl(${r.end_steps}, ${r.steps}, pump::ulPerStep(${pu.puDiameter(r.case.syr ?? 20)}, 1.0, 200, 16))`));
    const o = runCpp(h, lines.join("\n"));
    let k = 0;
    for (const g of ref.geom) {
      const n = `m08 C++ geom[${g.syr} mL, ${g.rate} mL/sa]`;
      rel(`${n}.area`, o[k++], g.area, 1e-12); rel(`${n}.ul_step`, o[k++], g.ul_step, 1e-12); rel(`${n}.sps`, o[k++], g.sps, 1e-12); same(`${n}.inc`, o[k++], g.inc);
      rel(`${n}.rate_act`, o[k++], g.rate_act, 1e-12); rel(`${n}.c`, o[k++], g.c, 1e-12); rel(`${n}.df_alarm`, o[k++], g.df_alarm, 1e-12); rel(`${n}.t_alarm`, o[k++], g.t_alarm, 1e-12);
    }
    for (const [acc, inc, n, s, a] of ref.dda) for (const how of ["kapalı", "kesme"]) { same(`m08 C++ dda ${how}(${acc},${inc},${n}).steps`, o[k++], s); same(`m08 C++ dda ${how}(${acc},${inc},${n}).acc`, o[k++], a); }
    same("m08 C++ stream.k_alarm", o[k++], sm.k_alarm); expect("m08 C++ stream.base", o[k++], sm.base, 1e-12); same("m08 C++ stream.reason", o[k++], sm.reason); expect("m08 C++ stream.p_est", o[k++], sm.p_est, 1e-9);
    for (const [i, s, f] of sm.probe) { same(`m08 C++ stream.state[${i}]`, o[k++], s); expect(`m08 C++ stream.filt[${i}]`, o[k++], f, 1e-12); }
    for (const [rt, v] of ref.near) expect(`m08 C++ near(${rt})`, o[k++], v, 1e-12);
    for (const r of ref.runs) rel(`m08 C++ remaining[${r.case.name}]`, o[k++], r.remaining, 1e-12);
  }
}

{
  const { balloonTrace } = await import(pathToFileURL(join(SIM, "vent.js")));
  const cases = JSON.parse(readFileSync(join(SIM, "vent-ref.json"), "utf8"));
  for (const c of cases) {
    const r = balloonTrace(c);
    expect("m09 basınç tepesi", Math.max(...r.pressure), c.peak, 1e-7);
    expect("m09 dönüş akışı", Math.min(...r.flow), c.minimum_flow, 1e-7);
    expect("m09 hacim kaybı", r.loss, c.loss, 1e-7);
    expect("m09 alarm", +r.alarm, +(c.loss > 0.25), 0);
  }
  if (gpp) {
    const header = join(ROOT,"firmware/m09-ventilator/include/vent_math.h");
    const results = runCpp(header, cases.map(c => `printf("%d\\n", unreturnedVolume(100.f, ${100*(1-c.loss)}));`).join("\n"));
    cases.forEach((c,i) => expect("m09 ESP32 alarm", results[i], +(c.loss > 0.25), 0));
  }
}

if (fail) { console.error(`model denetimi: ${fail} / ${count} hata`); process.exit(1); }
console.log(`model denetimi geçti (${count} karşılaştırma)`);
