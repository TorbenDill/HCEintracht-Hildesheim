// Holt Koerpermasse, Hometown und Class aus den Roster-Seiten der Colleges.
//
// Warum ueberhaupt: Die All-America-Listen von AP und D3football.com nennen nur
// Name, Schule und Position. Ohne Groesse und Gewicht ist ein Eintrag fuer einen
// europaeischen Klub praktisch wertlos - Import-Slots werden nach Rahmen und
// Produktion besetzt, nicht nach Auszeichnung allein.
//
// Quelle ist immer die offizielle Athletics-Seite des Colleges (fast alle
// laufen auf Sidearm). Der Weg: archivierte Roster-Saison -> rp_id des Spielers
// aus dem JSON-LD -> Spielerseite -> Felder "Height", "Weight", "Hometown",
// "Class". Nur was dort steht, wird uebernommen; kein Schaetzen, kein
// Hochrechnen aus Positionsdurchschnitten.
//
// Aufruf:  node crawl-roster.mjs            (alle Luecken aus europe-talents.json)
//          node crawl-roster.mjs "Name"     (nur dieser Spieler)
import fs from "node:fs";

const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36";

// College -> Athletics-Host. Die Zuordnung laesst sich nicht raten (Wabash
// liegt auf sports.wabash.edu, Hobart teilt die Seite mit William Smith),
// deshalb steht sie hier explizit und wird beim Erweitern der Liste ergaenzt.
const HOSTS = {
  "St. John’s": "gojohnnies.com",
  "St. John's": "gojohnnies.com",
  "Saint John's (Minn.)": "gojohnnies.com",
  Utica: "uticapioneers.com",
  Wabash: "sports.wabash.edu",
  "Grove City": "athletics.gcc.edu",
  "Johns Hopkins": "hopkinssports.com",
  "Baldwin Wallace": "bwyellowjackets.com",
  "Mount Union": "athletics.mountunion.edu",
  "North Central (Ill.)": "northcentralcardinals.com",
  "UW-La Crosse": "uwlathletics.com",
  Hobart: "hwsathletics.com",
  Susquehanna: "suriverhawks.com",
  "Marian (Ind.)": "muknights.com",
  "Siena Heights (Mich.)": "shuathletics.com",
  "Northwestern (Iowa)": "nwcraiders.com",
  "Montana Western": "umwbulldogs.com",
  "Indiana Wesleyan": "iwuwildcats.com",
  "Carleton College": "athletics.carleton.edu",
  Carleton: "athletics.carleton.edu",
  Kutztown: "kubears.com",
  Newberry: "newberrywolves.com",
  Wingate: "wingatebulldogs.com",
  "Bethel (MN)": "athletics.bethel.edu",
  "Hardin-Simmons": "hsuathletics.com",
  Ithaca: "athletics.ithaca.edu",
  Cortland: "cortlandreddragons.com",
  "Southwestern (Texas)": "southwesternpirates.com",
  // Ohio Northern laeuft auf PrestoSports statt Sidearm - dort gibt es keine
  // rp_id-Profile, der Weg unten greift nicht. Bewusst nicht hinterlegt.
  // Die Hochschulen der Produktionsfuehrer der Saison 2026.
  "Augustana (S.D.)": "goaugie.com",
  "West Liberty": "hilltoppersports.com",
  "Grand Valley State": "gvsulakers.com",
  Davenport: "dupanthers.com",
  "Northern State": "nsuwolves.com",
  "Minnesota State": "msumavericks.com",
  "Texas A&M-Kingsville": "javelinaathletics.com",
  "Central Missouri": "ucmathletics.com",
  "Monmouth (Ill.)": "monmouthscots.com",
  // Per find-hosts.mjs ermittelt, per verify-hosts.mjs gegen den Kader geprueft.
  "Adrian": "adrianbulldogs.com",
  "Angelo State": "angelosports.com",
  "Ashland": "goashlandeagles.com",
  "Aurora": "athletics.aurora.edu",
  "Black Hills State": "bhsuathletics.com",
  "Brockport": "gobrockport.com",
  "CSU Pueblo": "gothunderwolves.com",
  "Carroll (Mont.)": "carrollathletics.com",
  "Central (Iowa)": "athletics.central.edu",
  "Central Oklahoma": "bronchosports.com",
  "College of Idaho": "yoteathletics.com",
  "DePauw": "depauwtigers.com",
  "Delaware Valley": "athletics.delval.edu",
  "Dordt (Iowa)": "godordt.com",
  "Emporia State": "esuhornets.com",
  "Franklin and Marshall": "godiplomats.com",
  "Friends (Kan.)": "friendsathletics.com",
  "Grand View (Iowa)": "gvvikings.com",
  "Hanover": "athletics.hanover.edu",
  "Harding": "hardingsports.com",
  "Indianapolis": "athletics.uindy.edu",
  "Johnson C. Smith": "goldenbullsports.com",
  "Livingstone": "bluebearathletics.com",
  "Louisiana Christian": "lcwildcats.net",
  "Minnesota State Moorhead": "msumdragons.com",
  "Montana Tech": "godiggers.com",
  "Northeastern State": "goriverhawksgo.com",
  "Northwest Missouri State": "bearcatsports.com",
  "Randolph-Macon": "rmcathletics.com",
  "Saint Xavier (Ill.)": "sxucougars.com",
  "Salisbury": "suseagulls.com",
  "Southeastern University (FL)": "fire.seu.edu",
  "Springfield": "springfieldcollegepride.com",
  "Tabor (Kan.)": "taborbluejays.com",
  "UT Permian Basin": "utpbfalcons.com",
  "Upper Iowa": "uiupeacocks.com",
  "Valdosta State": "vstateblazers.com",
  "Wartburg": "go-knights.net",
  "Wheaton (Ill.)": "athletics.wheaton.edu",
  // Per find-hosts.mjs ermittelt, per verify-hosts.mjs gegen den Kader geprueft.
  "Benedictine (Kan.)": "ravenathletics.com",
  "Central Washington": "wildcatsports.com",
  "Hampden-Sydney": "hscathletics.com",
  "Hope": "athletics.hope.edu",
  "Keiser (Fla.)": "kuseahawks.com",
  "Lenoir-Rhyne": "lrbears.com",
  "Mount St. Joseph": "msjlions.com",
  "Pittsburg State": "pittstategorillas.com",
  "UNC Pembroke": "uncpbraves.com",
  "UW-River Falls": "uwrfsports.com",
  "West Alabama": "uwaathletics.com",
  // Per find-hosts.mjs ermittelt, per verify-hosts.mjs gegen den Kader geprueft.
  "Western Colorado": "gomountaineers.com",
  "Slippery Rock": "rockathletics.com",
  "Hillsdale": "hillsdalechargers.com",
  "Lake Forest": "goforesters.com",
  "Trinity (Texas)": "trinitytigers.com",
  "Lindsey Wilson (Ky.)": "lindseyathletics.com",
  "Eastern Oregon": "eousports.com",
  "Benedict": "benedicttigers.com",
  "California (Pa.)": "calvulcans.com",
  "Alma": "almascots.com",
  "John Carroll": "jcusports.com",
  "Berry": "berryvikings.com",
  "Wesleyan": "athletics.wesleyan.edu",
  "Evangel (Mo.)": "evangelathletics.com",
  // Per find-hosts.mjs ermittelt, per verify-hosts.mjs gegen den Kader geprueft.
  "Chadron State": "chadroneagles.com",
  "Fort Valley State": "fvsusports.com",
  "Minnesota Duluth": "umdbulldogs.com",
  "West Florida": "goargos.com",
  "Mary Hardin-Baylor": "cruathletics.com",
  "Texas Wesleyan": "ramsports.net",
  // Per find-hosts.mjs ermittelt, per verify-hosts.mjs gegen den Kader geprueft.
  "Carroll (Wis.)": "gopios.com",
  "Catawba": "catawbaathletics.com",
  "N.C. Wesleyan": "ncwsports.com",
  "East Texas Baptist": "goetbutigers.com",
  "Maryville": "mcscots.com",
  "Cumberlands (Ky.)": "cumberlandspatriots.com",
  "Cumberland (Tenn.)": "gocumberlandathletics.com",
  "Southwestern (Kan.)": "buildersports.com",
  "Dickinson": "dickinsonathletics.com",
  "Calvin": "calvinknights.com",
  "Belhaven": "blazers.belhaven.edu",
  "Linfield": "golinfieldwildcats.com",
  "St. Thomas (Fla.)": "stubobcats.com",
  "Kansas Wesleyan": "kwucoyotes.com",
  "McPherson (Kan.)": "macbulldogs.com",
  "Assumption": "assumptiongreyhounds.com",
  "Albany State": "asugoldenrams.com",
  "Michigan Tech": "michigantechhuskies.com",
  "East Stroudsburg": "esuwarriors.com",
  "UW-Whitewater": "uwwsports.com",
  "Christopher Newport": "cnusports.com",
  "Marietta": "pioneers.marietta.edu",
  "Roanoke": "roanokemaroons.com",
  "Hendrix": "hendrixwarriors.com",
  "Illinois Wesleyan": "iwusports.com",
  "Chicago": "athletics.uchicago.edu",
  "Dakota State": "dsuathletics.com",
  "Campbellsville (Ky.)": "campbellsvilletigers.com",
};

const txt = (s) =>
  s
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, "&")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();

async function get(url) {
  const res = await fetch(url, { headers: { "user-agent": UA }, redirect: "follow" });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.text();
}

// Height steht auf den Roster-Seiten als "6-2", auf der Seite brauchen wir 6'2".
const feet = (h) => {
  const m = /^(\d)[-'](\d{1,2})/.exec(h.trim());
  return m ? `${m[1]}'${m[2]}"` : null;
};

// Kein RegExp-Bau aus Strings: Die Feldnamen stehen fest, der Textschnitt ist
// robuster als ein zusammengesetztes Muster.
const field = (html, label) => {
  const anchor = `>${label}</span>`;
  const i = html.indexOf(anchor);
  if (i < 0) return null;
  const rest = html.slice(i + anchor.length, i + anchor.length + 400);
  const a = rest.indexOf("<span>");
  if (a < 0) return null;
  const b = rest.indexOf("</span>", a);
  return b < 0 ? null : txt(rest.slice(a + 6, b));
};

// Zweiter Seitentyp (Johns Hopkins u. a.): <dt>Height:</dt> <dd>5-11</dd>
const fieldDl = (html, label) => {
  const anchor = `<dt>${label}:</dt>`;
  const i = html.indexOf(anchor);
  if (i < 0) return null;
  const rest = html.slice(i + anchor.length, i + anchor.length + 300);
  const a = rest.indexOf("<dd>");
  if (a < 0) return null;
  const b = rest.indexOf("</dd>", a);
  return b < 0 ? null : txt(rest.slice(a + 4, b));
};

const value = (html, label) => field(html, label) ?? fieldDl(html, label);

// Hometown kommt als "St. Paul, Minn." - auf der Seite wollen wir den
// ausgeschriebenen Bundesstaat, weil die Karten ihn so zeigen.
const STATE = {
  Ala: "Alabama", Ariz: "Arizona", Ark: "Arkansas", Calif: "California", Colo: "Colorado",
  Conn: "Connecticut", Del: "Delaware", Fla: "Florida", Ga: "Georgia", Ill: "Illinois",
  Ind: "Indiana", Kan: "Kansas", Ky: "Kentucky", La: "Louisiana", Md: "Maryland",
  Mass: "Massachusetts", Mich: "Michigan", Minn: "Minnesota", Miss: "Mississippi",
  Mo: "Missouri", Mont: "Montana", Neb: "Nebraska", Nev: "Nevada", Okla: "Oklahoma",
  Ore: "Oregon", Pa: "Pennsylvania", Tenn: "Tennessee", Tex: "Texas", Va: "Virginia",
  Vt: "Vermont", Wash: "Washington", Wis: "Wisconsin", Wyo: "Wyoming", Ohio: "Ohio",
  Iowa: "Iowa", Utah: "Utah", Idaho: "Idaho", Maine: "Maine", "N.C.": "North Carolina",
  "S.C.": "South Carolina", "N.D.": "North Dakota", "S.D.": "South Dakota",
  "N.Y.": "New York", "N.J.": "New Jersey", "N.H.": "New Hampshire", "N.M.": "New Mexico",
  "W.Va.": "West Virginia", "R.I.": "Rhode Island", "D.C.": "District of Columbia",
  // Manche Kader schreiben den Postcode statt der AP-Abkuerzung.
  AL: "Alabama", AK: "Alaska", AZ: "Arizona", AR: "Arkansas", CA: "California",
  CO: "Colorado", CT: "Connecticut", DE: "Delaware", FL: "Florida", GA: "Georgia",
  HI: "Hawaii", ID: "Idaho", IL: "Illinois", IN: "Indiana", IA: "Iowa", KS: "Kansas",
  KY: "Kentucky", LA: "Louisiana", ME: "Maine", MD: "Maryland", MA: "Massachusetts",
  MI: "Michigan", MN: "Minnesota", MS: "Mississippi", MO: "Missouri", MT: "Montana",
  NE: "Nebraska", NV: "Nevada", NH: "New Hampshire", NJ: "New Jersey", NM: "New Mexico",
  NY: "New York", NC: "North Carolina", ND: "North Dakota", OH: "Ohio", OK: "Oklahoma",
  OR: "Oregon", PA: "Pennsylvania", RI: "Rhode Island", SC: "South Carolina",
  SD: "South Dakota", TN: "Tennessee", TX: "Texas", UT: "Utah", VT: "Vermont",
  VA: "Virginia", WA: "Washington", WV: "West Virginia", WI: "Wisconsin", WY: "Wyoming",
  DC: "District of Columbia",
};
const hometown = (s) => {
  if (!s) return null;
  const parts = s.split(",").map((x) => x.trim());
  if (parts.length < 2) return s;
  const raw = parts[1];
  const st = STATE[raw] ?? STATE[raw.replace(/\.$/, "")] ?? null;
  return `${parts[0]}, ${st ?? raw}`;
};

// Reihenfolge der Kader-Saisons: zuerst die laufende. Wer noch spielt, hat dort
// die aktuellen Masse; wer fertig ist, taucht erst in der aelteren auf.
async function lookup(name, college, seasons = ["2026", "2025", "2024"]) {
  const host = HOSTS[college];
  if (!host) return { error: `kein Host fuer "${college}" hinterlegt` };
  for (const season of seasons) {
    let roster;
    try {
      roster = await get(`https://${host}/sports/football/roster/${season}`);
    } catch (e) {
      continue;
    }
    // rp_id aus dem JSON-LD der Roster-Seite: dort steht jeder Spieler einmal
    // mit Name und Profil-URL. Exakter Namensvergleich, damit nicht der zweite
    // Wheeler im Kader erwischt wird.
    const re = /"name":"([^"]+)","gender":"M","url":"([^"]*rp_id=\d+)"/g;
    let m, id = null;
    while ((m = re.exec(roster))) {
      const got = txt(m[1]).toLowerCase();
      const want = name.toLowerCase();
      // Kader schreiben Suffixe mit ("PJ Pollock Jr."), die Auswahlteams nicht.
      // Praefix-Treffer sind erlaubt, solange nur der Suffix folgt.
      if (got === want || /^(jr\.?|ii|iii|iv|sr\.?)$/.test(got.slice(want.length).trim()) && got.startsWith(want)) {
        id = m[2];
        break;
      }
    }
    if (!id) continue;
    const page = await get(id.startsWith("http") ? id : `https://${host}${id}`);
    const h = value(page, "Height");
    const w = value(page, "Weight");
    return {
      season,
      url: id,
      height: h ? feet(h) : null,
      weight: w ? `${w.replace(/[^0-9]/g, "")} lbs` : null,
      hometown: hometown(value(page, "Hometown")),
      class_year: value(page, "Class"),
    };
  }
  return { error: "nicht im Kader gefunden" };
}

const only = process.argv[2];
// Luecken aus beiden Datendateien: Die Detailprofile oben auf der Seite und die
// Radar-Eintraege sind zwei Bestaende, Koerpermasse fehlen in beiden.
const read = (f) => JSON.parse(fs.readFileSync(new URL(f, import.meta.url), "utf8")).players;
const alle = [...read("../../data/europe-talents.json"), ...read("../../data/europe-radar.json")];
const seen = new Set();
// Luecke = fehlende Koerpermasse ODER (im Radar) fehlende Hometown. Die
// Hometown ist nicht Kosmetik: Sie ist das einzige breit verfuegbare Signal
// dafuer, ob ein Spieler aus Europa stammt und damit nach § 68 BSO ohne
// A-Kennzeichnung spielen darf (siehe check-passport.mjs).
const todo = alle.filter((p) => {
  if (only ? p.name !== only : p.height && p.weight && p.hometown !== null) return false;
  const k = `${p.name}|${p.college}`;
  if (seen.has(k)) return false;
  seen.add(k);
  return true;
});
console.log(`${todo.length} Spieler mit Luecke`);
const out = {};
for (const p of todo) {
  const r = await lookup(p.name, p.college);
  out[p.name] = { college: p.college, ...r };
  console.log(
    `${p.name.padEnd(22)} ${p.college.padEnd(24)} ` +
      (r.error ? `FEHLT: ${r.error}` : `${r.height ?? "?"} / ${r.weight ?? "?"} / ${r.hometown ?? "?"} / ${r.class_year ?? "?"} (${r.season})`),
  );
}
fs.writeFileSync(new URL("roster-measured.json", import.meta.url), JSON.stringify(out, null, 2));
