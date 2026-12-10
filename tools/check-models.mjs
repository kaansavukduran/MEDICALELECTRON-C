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

if (fail) { console.error(`model denetimi: ${fail} / ${count} hata`); process.exit(1); }
console.log(`model denetimi geçti (${count} karşılaştırma)`);
