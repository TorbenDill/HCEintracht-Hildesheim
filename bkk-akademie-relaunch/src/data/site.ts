/**
 * Zentrale, konsistente Unternehmensangaben (NAP) – Quelle: Impressum und
 * Kontaktseite der bestehenden Website (abgerufen 02.12.2026).
 * Werden für Footer, Kontaktseiten und strukturierte Daten (JSON-LD) genutzt.
 */
export const org = {
  name: 'BKK Akademie GmbH',
  shortName: 'BKK Akademie',
  claim: 'Bildung auf höchstem Niveau',
  street: 'Am Alten Feld 30',
  zip: '36199',
  city: 'Rotenburg an der Fulda',
  region: 'Hessen',
  country: 'DE',
  phone: '+49 6623 84-0',
  phoneHref: '+496623840',
  fax: '+49 6623 84-3192',
  email: 'info@bkk-akademie.de',
  emailBildung: 'Bildung@bkk-akademie.de',
  emailEmpfang: 'empfang@bkk-akademie.de',
  geo: { lat: 50.99904, lng: 9.74339 },
  founded: '1975',
  url: 'https://www.bkk-akademie.de',
  register: 'Registergericht Bad Hersfeld, HRB 2297',
  vatId: 'DE 265164651',
  management: 'Maren von der Ehe (Geschäftsführerin)',
  supervisoryChair: 'Mario Heise',
  authority: 'Bundesamt für Soziale Sicherung, Friedrich-Ebert-Allee 38, 53113 Bonn',
} as const;

/** Kennzahlen – ausschließlich wörtlich von der bestehenden Website übernommen. */
export const facts = {
  rooms: 218,
  singleRooms: 187,
  doubleRooms: 31,
  meetingRooms: 22,
  meetingRoomSize: '41 bis 420 m²',
  maxPersons: 218,
  area: '13.000 m²',
  staff: 'mehr als 90',
  parking: 142,
  since: 1975,
} as const;

/** Externe Portale (nur Verlinkung, keine Integration) */
export const portals = [
  {
    id: 'seminarportal',
    name: 'Seminarportal',
    audience: 'Für Teilnehmende an Aus-, Fort- und Weiterbildung',
    text: 'Seminarunterlagen, Seminarpläne und Noten; Anmeldung für die eigene Person.',
    url: 'https://web.antragocloud.de/BKK/prod/app/seminarportal_mit_login/',
  },
  {
    id: 'firmenportal',
    name: 'Firmenportal',
    audience: 'Für Ausbildende und Personalverantwortliche',
    text: 'Mitarbeitende anmelden, gemeldete Teilnehmende einsehen, Stornierungen vornehmen.',
    url: 'https://web.antragocloud.de/BKK/prod/app/firmenportal/',
  },
  {
    id: 'lernplattform',
    name: 'Lernplattform KV@kademie',
    audience: 'Für Seminarteilnehmende in Aus- und Fortbildung',
    text: 'Seminareinladungen, Seminarpläne, Online-Kurse, Notenübersichten und weitere Dokumente.',
    url: 'https://kv-akademie.de/login/index.php',
  },
] as const;

/** Externe Links aus dem Bestand (geprüft im Crawl vom 02.12.2026) */
export const external = {
  antragoKatalog: 'https://web.antragocloud.de/BKK/prod/app/seminarportal_mit_login/Course/Katalog',
  hinweisgeber: 'https://bkk-akademie.vispato.com/',
  bkkStellenportal: 'https://www.bkk-dachverband.de/karriere/stellenportal/stellenangebote/list/Stellenangebote/',
  hwgStudium: 'https://www.hwg-lu.de/studium/bachelor/gesundheitsoekonomie-bsc',
  nvv: 'https://www.nvv.de/fahrtinfo/fahrplaene/persoenliches-fahrplanbuch/linie-300-391-bus-und-ast-im-kreis-hersfeld-rotenburg',
  formSchaden: 'https://forms.office.com/Pages/ResponsePage.aspx?id=O9O61tVlU0WmwAs9SG6c4WVY8WaZ2PpCgdSPf0cWl65UMEdDSkI1QTZaSlVNMTNJVTYwRVZMQTNCWC4u',
  formMittagessen: 'https://forms.office.com/Pages/ResponsePage.aspx?id=O9O61tVlU0WmwAs9SG6c4WVY8WaZ2PpCgdSPf0cWl65UNEE0QzVNV0FHVERZRkE5R0RQWkZEUEZZSy4u',
  formFehlzeit: 'https://forms.office.com/Pages/ResponsePage.aspx?id=O9O61tVlU0WmwAs9SG6c4cgpIvSlwAtIjzQomDswcT1UOVU2M1hRVlhSWkhOUFZOR1NOS1oyR0NBNy4u',
  wortreich: 'https://www.wortreich-badhersfeld.de/',
  highwalk: 'https://www.highwalk.de/',
  facebook: 'https://de-de.facebook.com/BKKAkademie/',
  newsletterArchiv: 'https://ea.newscpt.com/_ns.php?&nid=5212049&npw=e6adcf99ec09bc076f3791e5c',
  schlichtung: 'https://www.schlichtungsstelle-bgg.de/',
  googleRoute: 'https://www.google.com/maps/dir/?api=1&destination=Am+Alten+Feld+30,+36199+Rotenburg+an+der+Fulda',
  bibbVertrag: 'https://www.bwp-zeitschrift.de/dienst/publikationen/de/download/1499',
} as const;
