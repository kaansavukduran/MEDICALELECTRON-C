// Internal engineering lessons only. These pages do not validate clinical use.
const theory={
  atesolcer:["m01-atesolcer/01-kizilotesi","Kızılötesi ölçüm"],
  oksimetre:["m02-nabiz-oksimetre/01-ppg","Işık ve nabız dalgası"],
  ekg:["m03-ekg/01-kalp-elektrigi","Kalbin elektrik sinyali"],
  steteskop:["m04-steteskop/01-kalp-sesleri","Kalp sesleri"],
  tansiyon:["m05-tansiyon/01-osilometri","Manşetteki salınımlar"],
  monitor:["m06-hasta-basi-monitoru/01-alarm-tasarimi","Alarm tasarımı"],
  spirometre:["m07-spirometre/01-pnomotakograf","Akışın ölçülmesi"],
  pompa:["m08-siringa-pompasi/01-hacim","Şırıngada hacim"]
};
export function theoryLink(id){
  const ref=theory[id];
  return ref ? `<a class="theory" href="../${ref[0]}.html" aria-label="Ders notu · ${ref[1]}" title="${ref[1]}">Ders notu</a>` : "";
}
