// Hastane cihazlarının 3B modelleri. Birim: metre. y yukarı. Her cihazın tabanı y = 0'da, ortası x = z = 0'dadır.
// Her cihaz kendi dosyasındadır: site/app/dev/<id>.js (info, build, q). Ortak yapıcılar: site/app/dev/lib.js.
// Modeller şematiktir: gerçek cihazın parça düzenini öğretir, ölçüleri yaklaşıktır.
export { M, box, cyl, tube, screenTexture, tickScreens } from "./dev/lib.js";
import * as d_numunekabi from "./dev/numunekabi.js";
import * as d_atesolcer from "./dev/atesolcer.js";
import * as d_oksimetre from "./dev/oksimetre.js";
import * as d_steteskop from "./dev/steteskop.js";
import * as d_tansiyon from "./dev/tansiyon.js";
import * as d_ekg from "./dev/ekg.js";
import * as d_monitor from "./dev/monitor.js";
import * as d_spirometre from "./dev/spirometre.js";
import * as d_pompa from "./dev/pompa.js";
import * as d_ventilator from "./dev/ventilator.js";
import * as d_defibrilator from "./dev/defibrilator.js";
import * as d_ultrason from "./dev/ultrason.js";
import * as d_bt from "./dev/bt.js";
import * as d_mri from "./dev/mri.js";
import * as d_pet from "./dev/pet.js";
import * as d_gamaKamera from "./dev/gamaKamera.js";
import * as d_anestezi from "./dev/anestezi.js";
import * as d_elektrokoter from "./dev/elektrokoter.js";
import * as d_endoskop from "./dev/endoskop.js";
import * as d_santrifuj from "./dev/santrifuj.js";
import * as d_inkubator from "./dev/inkubator.js";
import * as d_otoklav from "./dev/otoklav.js";
import * as d_esp32 from "./dev/esp32.js";
import * as d_multimetre from "./dev/multimetre.js";
import * as d_havya from "./dev/havya.js";
import * as d_breadboard from "./dev/breadboard.js";

import { additions } from "./wards/index.js";
import { model } from "./wards/model.js";
const MODS = { ...Object.fromEntries(additions.map(item=>[item.id,model(item)])), numunekabi: d_numunekabi, atesolcer: d_atesolcer, oksimetre: d_oksimetre, steteskop: d_steteskop, tansiyon: d_tansiyon, ekg: d_ekg, monitor: d_monitor, spirometre: d_spirometre, pompa: d_pompa, ventilator: d_ventilator, defibrilator: d_defibrilator, ultrason: d_ultrason, bt: d_bt, mri: d_mri, pet: d_pet, gamaKamera: d_gamaKamera, anestezi: d_anestezi, elektrokoter: d_elektrokoter, endoskop: d_endoskop, santrifuj: d_santrifuj, inkubator: d_inkubator, otoklav: d_otoklav, esp32: d_esp32, multimetre: d_multimetre, havya: d_havya, breadboard: d_breadboard };
// parts: { anahtar: [ad, görev] }. klinikte: cihaz hastanede ne yapar.
export const DEVICES = Object.fromEntries(Object.entries(MODS).map(([k, m]) => [k, m.info]));
export const DEV_Q = Object.fromEntries(Object.entries(MODS).map(([k, m]) => [k, m.q || {}]));

export function makeDevice(id) {
  const g = MODS[id].build();
  g.userData.device = id;
  g.traverse((o) => { if (o.userData.part) o.userData.home = o.position.clone(); });
  return g;
}
export const DEVICE_IDS = Object.keys(MODS);
