/**
 * Mehrwöchige Bildungsgänge (Fortbildung) und Online-Schulungen.
 * Quelle: Faltblätter und Infoblätter im Downloadbereich der bestehenden
 * Website (Stand November 2026 bzw. 29.10.2026). Werte unverändert übernommen.
 */
export interface Programme {
  id: string;
  title: string;
  kind: 'Fachberater' | 'Lehrgang' | 'Fortbildung' | 'Qualifizierung';
  audience: string;
  scope?: string;
  start?: string;
  fee?: string;
  requirements?: string;
  certificate?: string;
  pdf?: string;
  sections?: string[];
}

export const programmes: Programme[] = [
  {
    id: 'fachberater-leistungen',
    title: 'Fachberater/in Leistungen',
    kind: 'Fachberater',
    audience:
      'Neu eingestellte und erfahrene Mitarbeitende in den Bereichen Leistungen und/oder Erstattungsansprüche gegen andere Leistungsträger – ausdrücklich auch Quer- und Seiteneinsteigende.',
    scope: 'ca. 260 Unterrichtsstunden in 6 Abschnitten (6 × 1 Woche)',
    start: '10.05.2027',
    fee: '7.980,00 €',
    requirements:
      'Baut nicht auf der Ausbildung zur/zum Sozialversicherungsfachangestellten auf; auch für Ausgebildete zur Auffrischung geeignet.',
    sections: ['10.05.–15.05.2027', '28.06.–03.07.2027', '26.07.–31.07.2027', '30.08.–03.09.2027', '11.10.–16.10.2027', '22.11.–26.11.2027', 'Schriftliche Prüfung 27.11.2027'],
    pdf: '/downloads/FB_LEI.pdf',
  },
  {
    id: 'fachberater-meldungen-beitraege',
    title: 'Fachberater/in Meldungen und Beiträge',
    kind: 'Fachberater',
    audience:
      'Neu eingestellte und erfahrene Mitarbeitende in den Bereichen Versicherung und/oder Beiträge – auch Quer- und Seiteneinsteigende.',
    scope: 'ca. 320 Unterrichtsstunden in 8 Abschnitten (8 × 1 Woche)',
    start: '10.05.2027',
    fee: '9.840,00 €',
    sections: ['10.05.–14.05.2027', '14.06.–18.06.2027', '19.07.–23.07.2027', '16.08.–20.08.2027', '13.09.–17.09.2027', '11.10.–15.10.2027', '08.11.–12.11.2027', '06.12.–10.12.2027', 'Schriftliche Prüfung Januar 2028'],
    pdf: '/downloads/FB_MB.pdf',
  },
  {
    id: 'fachberater-krankengeldfallmanagement',
    title: 'Fachberater/in Krankengeldfallmanagement',
    kind: 'Fachberater',
    audience: 'Mitarbeitende, für die eine klassische Fortbildung zum Krankenkassenfachwirt (KKFW) nicht in Frage kommt.',
    scope: 'ca. 240 Unterrichtsstunden in 6 Abschnitten (6 × 1 Woche)',
    start: '10.05.2027',
    fee: '7.380,00 €',
    requirements:
      'Abschluss als Sozialversicherungsfachangestellte/r oder Fachberater/in Leistungen oder mehrjährige Berufserfahrung im Leistungsbereich/Entgeltersatzleistungen.',
    sections: ['10.05.–15.05.2027', '07.06.–12.06.2027', '12.07.–17.07.2027', '06.09.–11.09.2027', '25.10.–30.10.2027', '30.11.–02.12.2027', 'Schriftliche Prüfung 03.12.2027', 'Mündliche Prüfung Januar 2028'],
    pdf: '/downloads/FB_KGFM.pdf',
  },
  {
    id: 'fachberater-reha-fallmanagement',
    title: 'Fachberater/in Reha-Fallmanagement',
    kind: 'Fachberater',
    audience: 'Mitarbeitende, für die eine klassische Fortbildung zum Krankenkassenfachwirt (KKFW) nicht in Frage kommt.',
    scope: 'ca. 200 Unterrichtsstunden in 6 Abschnitten (6 × 1 Woche), inkl. geplanter Klinikhospitationen',
    fee: '6.150,00 €',
    requirements:
      'Abschluss als Sozialversicherungsfachangestellte/r oder Fachberater/in Leistungen oder mehrjährige Berufserfahrung im Leistungsbereich.',
    certificate: 'Schriftliche Prüfungsklausur (3 Zeitstunden) und mündliche Prüfung (Beratungsgespräch); Zertifikat als Prüfungsnachweis.',
    pdf: '/downloads/FB_REHA.pdf',
  },
  {
    id: 'fachberater-soziale-pflegeversicherung',
    title: 'Fachberater/in Soziale Pflegeversicherung',
    kind: 'Fachberater',
    audience:
      'Mitarbeitende im Bereich der Pflegeversicherung mit mehrjähriger Berufserfahrung und abgeschlossener Berufsausbildung (z. B. Sozialversicherungsfachangestellte, Medizinische Fachangestellte, examinierte Alten-/Krankenpflege, Kaufleute im Gesundheitswesen).',
    scope: '5 Abschnitte',
    start: '18.05.2027',
    fee: '5.225,00 €',
    requirements: 'Kenntnisse aus dem Weiterbildungsseminar „Soziale Pflegeversicherung – Teil 1“.',
    sections: ['18.05.–22.05.2027', '21.06.–25.06.2027', '23.08.–27.08.2027', '28.09.–01.10.2027', '15.11.–19.11.2027', 'Schriftliche Prüfung 19.11.2027', 'Mündliche Prüfung 14.12.–15.12.2027'],
    pdf: '/downloads/FB_Soziale_Pflegeversicherung.pdf',
  },
  {
    id: 'sachkundelehrgang-rentenberater',
    title: 'Sachkundelehrgang Rentenberater/in',
    kind: 'Lehrgang',
    audience: 'Mitarbeitende der Krankenkassen und sonstige Interessierte mit fundiertem Grundwissen in der Sozialversicherung.',
    scope: 'ca. 220 Unterrichtsstunden; theoretische Sachkunde nach § 4 RDV; in Kooperation mit dem Bundesverband der Rentenberater e. V.',
    start: '31.05.2027',
    fee: '8.500,00 € inkl. Prüfungsgebühr',
    sections: ['31.05.–05.06.2027', '05.07.–09.07.2027', '23.08.–28.08.2027', '27.09.–01.10.2027', '08.11.–13.11.2027', 'Mündliche Prüfung 13.12.–14.12.2027'],
    pdf: '/downloads/Sachkundelehrgang_Rentenberater.pdf',
  },
  {
    id: 'krankenkassenfachwirt',
    title: 'Krankenkassenfachwirt/in (KKFW)',
    kind: 'Fortbildung',
    audience: 'Sozialversicherungsfachangestellte, die ihre Fachkompetenz vertiefen und Versicherte in allen Fragen der Sozialversicherung beraten möchten.',
    scope: '15-monatige Bildungsmaßnahme',
    pdf: '/downloads/PO_KKFW.pdf',
  },
  {
    id: 'fachwirt-management-fuehrung',
    title: 'Fachwirt/in für Management und Führung (FWMF)',
    kind: 'Fortbildung',
    audience: 'Mitarbeitende mit Führungsfunktionen, die fundierte betriebswirtschaftliche und juristische Kenntnisse benötigen.',
    scope: '15-monatige Fortbildung',
    pdf: '/downloads/Pruefungsordnung_FW_Management.pdf',
  },
  {
    id: 'sozq',
    title: 'Sozialrechtliche Qualifizierung (SozQ)',
    kind: 'Qualifizierung',
    audience:
      'Auszubildende anderer Berufe – z. B. Kaufleute für Büromanagement, im Gesundheitswesen oder für Dialogmarketing – die in Sozialrecht und Krankenversicherungsrecht fit werden sollen.',
    scope: 'ca. 140 Unterrichtsstunden in 4 Abschnitten (4 × 1 Woche)',
    pdf: '/downloads/SozQ.pdf',
  },
];

export interface ELearning {
  id: string;
  title: string;
  lessons: number;
  price: string;
  topics: string[];
  pdf: string;
}

/** Webbasierte Schulungen über die Lernplattform KV-Akademie (Codes 2 Jahre gültig, 90 Tage Bearbeitungszeit). */
export const elearning: ELearning[] = [
  { id: 'compliance', title: 'BKK Compliance-Schulung', lessons: 3, price: '2,50 € je Mitarbeitendem', topics: ['Einführung und Grundbegriffe', 'Das Compliance-Management-System', 'Compliance im Arbeitsalltag, Hinweisgebersystem'], pdf: '/downloads/Flyer_Schulung_-_Compliance.pdf' },
  { id: 'datenschutz', title: 'BKK Basisschulung Datenschutz', lessons: 6, price: '2,90 € je Mitarbeitendem', topics: ['DSGVO', 'Technische und organisatorische Maßnahmen', 'Kommunikationswege', 'Datenschutzvorfälle', 'Einwilligungen', 'Übermittlung von Sozialdaten'], pdf: '/downloads/Flyer_Schulung_-_Datenschutz.pdf' },
  { id: 'cyber-security', title: 'BKK Cyber-Security-Schulung', lessons: 0, price: '2,50 € je Mitarbeitendem', topics: [], pdf: '/downloads/Flyer_Schulung_-_Cyber_Security.pdf' },
  { id: 'ki', title: 'BKK Schulung KI in der GKV', lessons: 5, price: '2,50 € je Mitarbeitendem', topics: ['Grundlagen der künstlichen Intelligenz', 'Rechtlicher Rahmen', 'KI im Arbeitsalltag', 'Datenschutz, Ethik und Bias', 'Anwendungsbeispiele in der Kasse'], pdf: '/downloads/Flyer_Schulung_-_kuenstliche_Intelligenz.pdf' },
  { id: 'vollmachten', title: 'BKK Schulung Vollmachten und Betreuungen', lessons: 1, price: '2,50 € je Mitarbeitendem', topics: [], pdf: '/downloads/Flyer_Schulung_-_Vollmachten_und_Betreuungen.pdf' },
];
