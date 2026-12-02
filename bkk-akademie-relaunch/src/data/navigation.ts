/** Informationsarchitektur – Hauptnavigation (5 Bereiche) und Schnellzugriffe. */
export interface NavItem { label: string; href: string; text?: string }
export interface NavSection { id: string; label: string; href: string; intro: string; items: NavItem[]; feature?: NavItem }

export const mainNav: NavSection[] = [
  {
    id: 'bildung', label: 'Weiterbildung', href: '/bildung',
    intro: 'Aus-, Fort- und Weiterbildung für die gesetzliche Krankenversicherung.',
    feature: { label: 'Seminarfinder', href: '/bildung/seminarfinder', text: '140 Seminare aus dem aktuellen Programm durchsuchen' },
    items: [
      { label: 'Themenbereiche', href: '/bildung/themen' },
      { label: 'Fachberater & Lehrgänge', href: '/bildung/fortbildung' },
      { label: 'Ausbildung & duales Studium', href: '/bildung/ausbildung' },
      { label: 'Online-Seminare', href: '/bildung/online-seminare' },
      { label: 'Online-Schulungen (E-Learning)', href: '/bildung/online-schulungen' },
      { label: 'Für Personalverantwortliche', href: '/bildung/personalentwicklung' },
      { label: 'Bildungsbeirat', href: '/bildung/bildungsbeirat' },
    ],
  },
  {
    id: 'tagungen', label: 'Tagungen', href: '/bildungszentrum/tagungen',
    intro: '22 Tagungs- und Gruppenräume für bis zu 218 Personen – mit Übernachtung im Haus.',
    feature: { label: 'Tagung anfragen', href: '/bildungszentrum/tagungen/anfrage', text: 'In vier kurzen Schritten zur unverbindlichen Anfrage' },
    items: [
      { label: 'Tagen in der BKK Akademie', href: '/bildungszentrum/tagungen' },
      { label: 'Raumfinder & Tagungsräume', href: '/bildungszentrum/tagungen/tagungsraeume' },
      { label: 'Bestuhlung & Grundrisse', href: '/bildungszentrum/tagungen/tagungsraeume/seminarraeume' },
      { label: 'Zimmer für Ihre Gäste', href: '/bildungszentrum/zimmer' },
    ],
  },
  {
    id: 'haus', label: 'Haus & Aufenthalt', href: '/bildungszentrum',
    intro: 'Zimmer, Gastronomie und Freizeit im Bildungszentrum Rotenburg an der Fulda.',
    feature: { label: 'Gäste-Service', href: '/gaeste', text: 'Alles Wichtige für Ihren Aufenthalt – auf einen Blick' },
    items: [
      { label: 'Das Bildungszentrum', href: '/bildungszentrum' },
      { label: 'Zimmer', href: '/bildungszentrum/zimmer' },
      { label: 'Gastronomie', href: '/bildungszentrum/gastronomie' },
      { label: 'Speiseplan', href: '/bildungszentrum/speiseplan' },
      { label: 'Freizeit & Entspannung', href: '/bildungszentrum/freizeit-entspannung' },
      { label: 'Gäste-ABC', href: '/akademie/gaeste-abc' },
      { label: 'Anreise', href: '/anreise' },
    ],
  },
  {
    id: 'akademie', label: 'Akademie', href: '/akademie',
    intro: 'Seit 1975 Bildungsträger der Betriebskrankenkassen.',
    feature: { label: 'Karriere', href: '/akademie/karriere', text: 'Arbeiten in Lehre, Verwaltung und Service' },
    items: [
      { label: 'Über uns', href: '/akademie' },
      { label: 'Team & Ansprechpartner', href: '/akademie/ueber-uns/team' },
      { label: 'Leitbild', href: '/akademie/unser-leitbild' },
      { label: 'Stellenangebote', href: '/akademie/karriere/stellenangebote' },
      { label: 'Hausordnung', href: '/akademie/hausordnung' },
      { label: 'Hinweisgebersystem', href: '/akademie/hinweisgeber' },
      { label: 'Prävention sexualisierter Gewalt', href: '/akademie/praevention-sexualisierter-gewalt' },
    ],
  },
  {
    id: 'service', label: 'Service', href: '/service',
    intro: 'Downloads, häufige Fragen, Portale und Kontakt.',
    feature: { label: 'Kontakt', href: '/kontakt', text: 'Telefon +49 6623 84-0 · Kontaktformular' },
    items: [
      { label: 'Aktuelles', href: '/aktuelles' },
      { label: 'Downloads', href: '/service/downloads' },
      { label: 'Häufige Fragen', href: '/service/hilfefaq' },
      { label: 'Newsletter', href: '/service/newsletter' },
      { label: 'Portale & Login', href: '/portale' },
    ],
  },
];

export const quickNav: NavItem[] = [
  { label: 'Seminar finden', href: '/bildung/seminarfinder' },
  { label: 'Portale', href: '/portale' },
  { label: 'Kontakt', href: '/kontakt' },
];
