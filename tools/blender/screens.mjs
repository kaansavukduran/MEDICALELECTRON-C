// Optional regeneration of the packed materials. Serve site/ at the supplied local URL.
import { chromium } from "playwright";
import { mkdir, writeFile } from "node:fs/promises";

const target = new URL("./screens/", import.meta.url);
await mkdir(target, {recursive:true});
const browser = await chromium.launch({executablePath:process.env.CHROME});
try {
  const page = await browser.newPage();
  await page.goto(new URL("cihaz/monitor.html",process.argv[2]).href);
  for (const kind of ["monitor","ecg","spo2","bp"]) {
    const uri = await page.evaluate(async kind=>{
      const {screenTexture} = await import("../app/dev/lib.js");
      const random = Math.random;
      try {
        Math.random = ()=>0.5; // fixed phase for the still illustration
        const size = kind==="monitor" ? [1125,789] : [];
        return screenTexture(kind,...size).image.toDataURL();
      } finally { Math.random = random; }
    },kind);
    await writeFile(new URL(kind+".png",target),Buffer.from(uri.split(",")[1],"base64"));
  }
} finally { await browser.close(); }
