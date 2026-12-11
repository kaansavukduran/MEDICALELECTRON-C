// Şırınga pompası simülatörü: hız ve şırınga seç, başlat, verilen hacmi izle, hattı tıka, alarmı ve bolusu gör.
// Hesap: pump.js (notebook ve firmware ile aynı). Model her 0,1 s bir adım ilerler.
// Üst düzey adlar PUA ön ekiyle başlar: build-site bu dosyayı pump.js ve plot.js ile tek betikte birleştirir.
// EĞİTİM MODELİ – TANI İÇİN DEĞİL. Sadece su. İnsana bağlanmaz.
import * as pu from "./pump.js";
import { plot } from "./plot.js";

const $ = (s) => document.querySelector(s);
const PUA_IDS = ["rate", "fill", "derr"];
const PUA_FMT = { rate: (v) => `${v.toFixed(1)} mL/sa`, fill: (v) => `${v.toFixed(0)} mL`, derr: (v) => `${v >= 0 ? "+" : ""}${v.toFixed(1)} %` };
let PUA = null, PUA_P = {}, puaTimer = 0, puaSpeed = 10, puaFrac = 0, puaTr = null;

function puaParams() {
  const syr = Number($("#syr").value), fill = $("#fill");
  fill.max = String(syr);
  if (Number(fill.value) > syr) fill.value = String(syr);
  for (const id of PUA_IDS) { PUA_P[id] = Number($("#" + id).value); $("#v-" + id).textContent = PUA_FMT[id](PUA_P[id]); }
  PUA_P.syr = syr; PUA_P.approach = $("#approach").checked; PUA_P.backoff = $("#backoff").checked; PUA_P.palarm = Number($("#palarm").value);
  const d = pu.puDiameter(syr), sps = pu.puSpsOfRate(PUA_P.rate, d);
  $("#geo").innerHTML = `İç çap <b>${d.toFixed(1)} mm</b> · alan <b>${pu.puArea(d).toFixed(1)} mm²</b> · bir mikro adım <b>${(pu.puUlPerStep(d) * 1000).toFixed(1)} nL</b> · `
    + `<b>${sps.toFixed(2)} adım/s</b> · itici hızı <b>${((sps / pu.puStepsPerMm()) * 3600).toFixed(1)} mm/sa</b>`;
}
// Yeni şırınga: model baştan kurulur. Hız değişikliği çalışan modele hemen gider.
function puaReset() {
  puaStop();
  puaParams();
  const pm = new pu.PuPump({ rate: PUA_P.rate, syr: PUA_P.syr, fill: PUA_P.fill, dErr: PUA_P.derr / 100, approach: PUA_P.approach, backoff: PUA_P.backoff, pAlarm: PUA_P.palarm, seed: 11 });
  PUA = { pm, t: [0], vout: [0], disp: [0], ideal: [0], pres: [0], pest: [0], scale: [0], runT: 0, tOcc: -1, tRel: -1, vRel: 0, bolus: null, ack: false, lastAlarm: 0, marks: [] };
  puaDraw();
}
function puaStep() {
  const P = PUA, pm = P.pm;
  const prev = pm.state;
  pm.step();
  if (pm.state === pu.PU_RUN || pm.state === pu.PU_APPROACH) P.runT += pu.PU_DT;
  if (pm.k % 10 === 0) {
    P.t.push(pm.t / 60); P.vout.push(pm.vout / 1000); P.disp.push(pm.deliveredMl()); P.ideal.push((PUA_P.rate * P.runT) / 3600);
    P.pres.push(pm.pres); P.pest.push(pm.det.pEst());
  }
  if (pm.k % pu.puRound(pu.PU_SCALE_S / pu.PU_DT) === 0) P.scale.push(pu.puScaleRead(pm.vout));
  if (pm.alarm !== P.lastAlarm && pm.alarm !== pu.PU_A_NONE) { P.ack = false; P.marks.push({ at: pm.t / 60, label: pu.PU_ALARM_NAME[pm.alarm], color: pm.alarm === pu.PU_A_NEAR ? "--color-warn-ink" : "--color-danger" }); }
  P.lastAlarm = pm.alarm;
  if (P.tRel >= 0 && P.bolus === null && pm.t - P.tRel >= 20) P.bolus = { v: pm.vout - P.vRel, run: prev === pu.PU_RUN };
}
function puaTick() {
  puaFrac += (puaSpeed * 0.05) / pu.PU_DT;
  let n = Math.floor(puaFrac);
  puaFrac -= n;
  while (n-- > 0) puaStep();
  puaDraw();
}
function puaStart() { if (!puaTimer) puaTimer = setInterval(puaTick, 50); }
function puaStop() { clearInterval(puaTimer); puaTimer = 0; }

const puaRow = (k, v) => `<div><span>${k}</span><b>${v}</b></div>`;
const puaNice = (x, step) => step * Math.ceil(x / step);
function puaDraw() {
  const P = PUA, pm = P.pm, tNow = pm.t / 60;
  const tmax = puaNice(Math.max(5, tNow), tNow > 60 ? 30 : 5);
  const vmax = puaNice(Math.max(0.5, ...P.ideal, ...P.vout) * 1.1, 0.5);
  plot($("#vol"), [
    { x: P.t, y: P.ideal, color: "--color-muted", dash: [4, 3] },
    { x: P.t, y: P.disp, color: "--color-ok", width: 1.4 },
    { x: P.t, y: P.vout, color: "--color-accent", width: 2 },
  ], { xmin: 0, xmax: tmax, ymin: 0, ymax: vmax, xlabel: "zaman (dk)", ylabel: "hacim (mL)", marks: P.marks, digits: vmax < 5 ? 2 : 1 });
  const pmax = puaNice(Math.max(50, PUA_P.palarm * 1.3, ...P.pres) , 50);
  plot($("#pres"), [{ x: P.t, y: P.pres, color: "--color-accent", width: 2 }, { x: P.t, y: P.pest, color: "--color-danger", dash: [4, 3] }],
    { xmin: 0, xmax: tmax, ymin: 0, ymax: pmax, xlabel: "zaman (dk)", ylabel: "basınç (mmHg)", digits: 0, hbands: [{ from: PUA_P.palarm, to: pmax, color: "rgba(230,80,80,.12)" }], marks: P.marks });
  const fl = pu.puFlowCurve(P.scale), ft = fl.map((_, j) => ((j + 1) * pu.PU_SCALE_S) / 60);
  const fmax = puaNice(Math.max(PUA_P.rate * 1.6, ...fl.slice(-60)), PUA_P.rate < 5 ? 0.5 : 5);
  plot($("#flow"), [{ x: [0, tmax], y: [PUA_P.rate, PUA_P.rate], color: "--color-muted", dash: [4, 3] }, { x: ft, y: fl, color: "--color-accent", width: 1.6 }],
    { xmin: 0, xmax: tmax, ymin: 0, ymax: fmax, xlabel: "zaman (dk)", ylabel: "akış (mL/sa), 30 s", digits: fmax < 5 ? 1 : 0 });
  // Ekran (OLED benzeri)
  const st = pm.state, al = pm.alarm, sounding = al !== pu.PU_A_NONE && al !== pu.PU_A_NEAR && !P.ack;
  $("#screen-v").textContent = `${PUA_P.rate.toFixed(1)} mL/sa`;
  $("#screen-l2").textContent = al !== pu.PU_A_NONE ? `!! ${pu.PU_ALARM_NAME[al]}` : pu.PU_STATE_NAME[st];
  $("#screen-l3").textContent = `Verilen ${pm.deliveredMl().toFixed(3)} mL`;
  $("#screen-l4").textContent = st === pu.PU_RUN || st === pu.PU_ALARM || st === pu.PU_BACKOFF ? `P ${Math.max(0, pm.det.pEst()).toFixed(0)} mmHg  F ${pm.force.toFixed(1)} N` : `Kalan ${pm.remainingMl().toFixed(2)} mL`;
  const bar = $("#abar");
  bar.className = "abar " + (sounding ? "on" : al === pu.PU_A_NEAR ? "near" : "off");
  $("#a-txt").textContent = sounding ? `ALARM: ${pu.PU_ALARM_NAME[al]} – motor durdu` : al === pu.PU_A_NEAR ? "UYARI: ŞIRINGA BİTİYOR" : al !== pu.PU_A_NONE ? `${pu.PU_ALARM_NAME[al]} (onaylandı)` : pm.occluded ? "Hat tıkalı (alarm bekleniyor)" : "Alarm yok";
  const target = (PUA_P.rate * P.runT) / 3600, w = (P.scale[P.scale.length - 1] || 0) / pu.PU_RHO;
  let rows = puaRow("Zaman", `${tNow.toFixed(2)} dk`) + puaRow("Durum", pu.PU_STATE_NAME[st]) + puaRow("Hedef hacim (hız × çalışma süresi)", `${target.toFixed(3)} mL`)
    + puaRow("Çıkan su (gerçek)", `${(pm.vout / 1000).toFixed(3)} mL`) + puaRow("Ekrandaki hacim (adım sayısı)", `${pm.deliveredMl().toFixed(3)} mL`)
    + puaRow("Terazi (30 s'de bir)", `${(P.scale[P.scale.length - 1] || 0).toFixed(2)} g → ${w.toFixed(2)} mL`)
    + puaRow("Hacim hatası (gerçek / hedef)", target > 0.01 ? `${((100 * (pm.vout / 1000 - target)) / target).toFixed(2)} %` : "--")
    + puaRow("Hat basıncı (gerçek)", `${pm.pres.toFixed(1)} mmHg`) + puaRow("Kuvvet sensörü", `${pm.force.toFixed(2)} N (taban ${pm.det.base.toFixed(2)} N)`)
    + puaRow("Alarm eşiği", `${PUA_P.palarm} mmHg = +${pu.puDforceAlarm(pu.puDiameter(PUA_P.syr), PUA_P.palarm).toFixed(1)} N`)
    + puaRow("Kalan (yazılım)", `${pm.remainingMl().toFixed(2)} mL`);
  if (P.tOcc >= 0) rows += puaRow("Tıkanma başladı", `${(P.tOcc / 60).toFixed(2)} dk`) + puaRow("Tıkanmadan alarma", pm.tAlarm >= P.tOcc ? `${(pm.tAlarm - P.tOcc).toFixed(1)} s (tahmin ${pu.puAlarmTime(PUA_P.rate, pu.puDiameter(PUA_P.syr), PUA_P.palarm).toFixed(0)} s)` : "bekleniyor");
  if (pm.tAlarm >= 0 && pm.alarm === pu.PU_A_OCC) rows += puaRow("Alarm anında basınç", `${pm.pAlarmTrue.toFixed(0)} mmHg`);
  if (P.bolus) rows += puaRow("Klemp açılınca 20 s'de çıkan", `${(P.bolus.v).toFixed(0)} µL${P.bolus.run ? " (pompa çalışıyordu)" : " = bolus"}`);
  else if (P.tRel >= 0) rows += puaRow("Bolus", "ölçülüyor (20 s)");
  $("#out").innerHTML = rows;
  $("#go").textContent = st === pu.PU_RUN || st === pu.PU_APPROACH ? "Durdur" : "Başlat";
  $("#clamp").textContent = pm.occ && pm.occ[1] > 1e11 ? "Klempi aç" : "Hattı tıka (klemp)";
  $("#ack").disabled = !sounding;
}

// Trompet eğrisi: seçili ayarlarla 70 dakikalık deney hemen hesaplanır (terazi her 30 s).
function puaTrumpet() {
  puaParams();
  const opts = { syr: PUA_P.syr, dErr: PUA_P.derr / 100, approach: PUA_P.approach, seed: 8 };
  const need = (PUA_P.rate * (pu.PU_TR_T0_MIN + pu.PU_TR_LEN_MIN)) / 60;
  if (need > PUA_P.syr) { puaTr = { need }; puaTrumpetDraw(); return; }
  const o = pu.puRun(PUA_P.rate, pu.PU_TR_T0_MIN + pu.PU_TR_LEN_MIN, opts, false);
  puaTr = { tp: pu.puTrumpet(o.scale, PUA_P.rate), e30: pu.puVolumeError(o.scale.slice(0, 61), PUA_P.rate, 30) };
  puaTrumpetDraw();
}
function puaTrumpetDraw() {
  if (!puaTr) return;
  if (!puaTr.tp) {
    $("#tr-note").textContent = `Bu hızda 70 dakika için ${puaTr.need.toFixed(1)} mL gerekir. Daha büyük şırınga veya daha düşük hız seç.`;
    plot($("#trumpet"), [], { xmin: 0, xmax: 32, ymin: -10, ymax: 10, xlabel: "pencere (dk)", ylabel: "hata (%)" });
    return;
  }
  const tp = puaTr.tp, lim = puaNice(Math.max(2, ...tp.emax.map(Math.abs), ...tp.emin.map(Math.abs)) * 1.2, 2);
  plot($("#trumpet"), [
    { x: tp.windows, y: tp.emax, color: "--color-accent", width: 2 }, { x: tp.windows, y: tp.emin, color: "--color-accent", width: 2 },
    { x: [0, 32], y: [tp.overall, tp.overall], color: "--color-ok", dash: [4, 3] },
  ], { xmin: 0, xmax: 32, ymin: -lim, ymax: lim, xlabel: "pencere (dk)", ylabel: "hata (%)" });
  $("#tr-note").innerHTML = `Analiz ${pu.PU_TR_T0_MIN}–${pu.PU_TR_T0_MIN + pu.PU_TR_LEN_MIN}. dakika. Toplam hata <b>${tp.overall.toFixed(2)} %</b>. `
    + tp.windows.map((p, i) => `${p} dk: <b>${tp.emin[i].toFixed(1)} … +${tp.emax[i].toFixed(1)} %</b>`).join(" · ")
    + `. İlk 30 dakikanın hatası (kabul ölçütü) <b>${puaTr.e30.toFixed(2)} %</b>.`;
}
// Tıkanmadan alarma süre: t = C · P_alarm / Q (seçili şırınga ve eşik).
function puaAlarmTable() {
  const d = pu.puDiameter(PUA_P.syr), c = pu.puCompliance(d);
  $("#atbl").innerHTML = [0.5, 1, 2, 5, 10, 25, 50, 100].map((r) => {
    const t = pu.puAlarmTime(r, d, PUA_P.palarm);
    return `<tr><td>${r}</td><td>${t >= 120 ? (t / 60).toFixed(1) + " dk" : t.toFixed(0) + " s"}</td><td>${(c * PUA_P.palarm).toFixed(0)}</td></tr>`;
  }).join("");
  $("#c-v").textContent = `${c.toFixed(2)} µL/mmHg`;
}

for (const id of PUA_IDS) $("#" + id).addEventListener("input", () => {
  puaParams();
  if (id === "rate" && PUA) PUA.pm.rate = PUA_P.rate; // çalışan pompa yeni hıza hemen geçer
  else if (!puaTimer) puaReset();
});
for (const id of ["syr", "approach", "backoff", "palarm"]) $("#" + id).addEventListener("change", () => { puaReset(); puaAlarmTable(); });
$("#speed").addEventListener("change", (e) => { puaSpeed = Number(e.target.value); });
$("#go").addEventListener("click", () => {
  const pm = PUA.pm;
  if (pm.state === pu.PU_RUN || pm.state === pu.PU_APPROACH) { pm.stop(); puaDraw(); return; }
  if (pm.state === pu.PU_EMPTY) { puaReset(); }
  PUA.pm.rate = PUA_P.rate; PUA.pm.start(); PUA.ack = false; PUA.lastAlarm = 0; puaStart(); puaDraw();
});
$("#clamp").addEventListener("click", () => {
  const P = PUA, pm = P.pm;
  if (pm.occ && pm.occ[1] > 1e11) { pm.occ = [pm.occ[0], pm.t]; P.tRel = pm.t; P.vRel = pm.vout; P.bolus = null; P.marks.push({ at: pm.t / 60, label: "klemp açıldı", color: "--color-ok" }); }
  else { pm.occ = [pm.t, 1e12]; P.tOcc = pm.t; P.tRel = -1; P.bolus = null; P.marks.push({ at: pm.t / 60, label: "tıkandı", color: "--color-muted" }); }
  puaStart(); puaDraw();
});
$("#ack").addEventListener("click", () => { PUA.ack = true; puaDraw(); });
$("#reset").addEventListener("click", puaReset);
$("#trbtn").addEventListener("click", puaTrumpet);
puaSpeed = Number($("#speed").value);
puaReset();
puaAlarmTable();
puaTrumpet();
window.addEventListener("resize", () => { puaDraw(); puaTrumpetDraw(); });
