/**
 * Gäste-ABC – inhaltlich unverändert aus /akademie/gaeste-abc übernommen
 * (Abruf 02.12.2026), redaktionell in Einzelbegriffe gegliedert.
 * `text` darf einfache Inline-Links im Format [Text](URL) enthalten.
 */
import { external, org } from './site';

export interface AbcEntry { term: string; text: string[]; tags?: string[] }

export const abc: AbcEntry[] = [
  { term: 'Allergene und Allergien', tags: ['Unverträglichkeit', 'Küche'], text: ['Bei Allergien und Lebensmittelunverträglichkeiten kontaktieren Sie bitte unsere Küche telefonisch unter [06623 84-3142](tel:+496623843142), per E-Mail an [koechin@bkk-akademie.de](mailto:koechin@bkk-akademie.de) oder direkt vor Ort.'] },
  { term: 'An- und Abreisezeit', tags: ['Check-in', 'Check-out', 'Zimmer'], text: ['Ab 16:00 Uhr stehen die reservierten Zimmer zur Verfügung. Bitte stellen Sie sicher, dass die Anreise bis spätestens 22:00 Uhr erfolgt.', 'Am Abreisetag geben Sie die Zimmer bitte bis 09:00 Uhr frei.'] },
  { term: 'Anreise', tags: ['Auto', 'Bahn', 'Parken'], text: ['Alle Wegbeschreibungen mit Auto, Bahn und Bus finden Sie auf der Seite [Anreise](/anreise). Für unsere Gäste stehen 142 kostenlose Parkplätze direkt am Haus zur Verfügung.'] },
  { term: 'Arzt und Apotheke', text: ['Informationen erhalten Sie am Empfang.'] },
  { term: 'Bauernstube und Biergarten', tags: ['Abend', 'Getränke'], text: ['Die Bauernstube hat täglich von 19:00 bis 24:00 Uhr geöffnet. Von Mai bis September ist an warmen Tagen der Biergarten von 18:00 bis 23:00 Uhr geöffnet und die Bauernstube bleibt geschlossen. Ab 22:00 Uhr ist im Biergarten die Nachtruhe einzuhalten.', 'Fremdalkohol ist auf dem gesamten Gelände der BKK Akademie nicht gestattet.'] },
  { term: 'Beschädigungen und Verschmutzungen', tags: ['Schaden', 'Mangel'], text: [`Sollten Sie in Ihrem Zimmer einen Mangel entdecken oder verursachen, setzen Sie sich bitte mit dem Empfang in Verbindung oder nutzen Sie das [Formular zur Schadensmeldung](${external.formSchaden}).`] },
  { term: 'Dampfbad', tags: ['Wellness'], text: ['Unser Dampfbad finden Sie im Saunabereich. Geöffnet Montag bis Freitag 18:00–21:30 Uhr, Samstag, Sonn- und Feiertage 14:00–21:30 Uhr. Handtücher liegen dort für Sie bereit.'] },
  { term: 'Defibrillator', tags: ['Notfall'], text: ['Am Empfang hängt für Notfälle ein Defibrillator.'] },
  { term: 'Disco', tags: ['Freizeit'], text: ['Täglich ab 19:00 Uhr ist unsere „Disco 84“ für Sie geöffnet. Die Sound- und Lichtanlage lässt sich intuitiv bedienen.'] },
  { term: 'Drogen', tags: ['Cannabis'], text: ['Auf dem gesamten Gelände der BKK Akademie ist der Konsum von Drogen, auch der Konsum legalisierter Produkte wie z. B. Cannabis, verboten. Der Konsum von Drogen führt zum sofortigen Hausverweis durch die Geschäftsführung. Bei Konsum oder Weitergabe illegaler Drogen wird die Polizei eingeschaltet.', 'Nach § 5 Abs. 2 Nr. 2 Konsumcannabisgesetz ist auch der Konsum legalisierter Cannabis-Produkte vor dem Gelände verboten, da sich in unmittelbarer Nähe der Haupteingang zu einem Kinderspielplatz befindet.'] },
  { term: 'E-Ladestation', tags: ['Elektroauto', 'Parken'], text: ['An unserer E-Ladestation können Sie Ihren E- oder Hybrid-Pkw aufladen. Eine Ladekarte und Auskunft zum aktuellen Preis erhalten Sie am Empfang. Das Parken an der Ladestation ist nur für die Dauer des Ladevorgangs erlaubt.'] },
  { term: 'Elektrogeräte', text: ['Mitgebrachte Elektrogeräte dürfen nicht in Betrieb genommen werden – ausgenommen elektrische Medizinprodukte, Haarstylinggeräte und elektrische Rasierapparate bzw. Zahnbürsten. Das gilt insbesondere für Wasserkocher, Herdplatten und Bügeleisen. Das Laden von Handys, Laptops und Tablets ist gestattet.'] },
  { term: 'E-Mail', text: [`Unsere allgemeine E-Mail-Adresse lautet [${org.email}](mailto:${org.email}).`] },
  { term: 'Empfang', tags: ['Rezeption', 'Kontakt'], text: [`Sie erreichen den Empfang per E-Mail an [${org.emailEmpfang}](mailto:${org.emailEmpfang}) und im Haus unter der Telefonnummer 3100.`, 'An Samstagen ist der Empfang von 15:00 bis 23:00 Uhr nicht besetzt. In dieser Zeit werden Sie zur Rufbereitschaft der Haustechnik weitergeleitet. Wir halten eine Auswahl von Hygiene- und Pflegeartikeln für Sie vor.'] },
  { term: 'Fahrräder', tags: ['Freizeit'], text: ['In den Sommermonaten können Sie sich am Empfang kostenfrei Fahrräder ausleihen.'] },
  { term: 'Fehlzeiten von Auszubildenden', tags: ['Krankmeldung', 'Azubi'], text: [`Fehlzeiten und Krankmeldungen von Auszubildenden melden Sie bitte über das [Formular „Fehlzeit Meldung Teilnehmer“](${external.formFehlzeit}).`] },
  { term: 'Fenster', text: ['Die Fenster sind mit dem zusätzlichen kleinen Schlüssel vollständig zu öffnen. Aus sicherheitstechnischen Gründen ist es untersagt, Lebensmittel oder andere Gegenstände auf den äußeren Fensterbänken abzulegen.'] },
  { term: 'Fernsehgerät', text: ['Mit unseren Fernsehgeräten können Sie TV-Programme und Radiosender empfangen.'] },
  { term: 'Feuer und Brandschutz', tags: ['Notfall', 'Fluchtweg'], text: ['Bitte entnehmen Sie alle Hinweise dem Aushang „Fluchtwegeplan“ in Ihrem Zimmer. Alle Zimmer sind durch unsere Brandmeldeanlage überwacht; bei starker Rauch- oder Dampfentwicklung wird automatisch Alarm bei der örtlichen Feuerwehrleitstelle ausgelöst.', 'Besucherinnen und Besucher sind zwingend am Empfang an- und abzumelden. Feuerlöscher befinden sich auf jeder Etage.'] },
  { term: 'Freizeit', tags: ['Sport', 'Wellness'], text: [`Disco, Fitnessraum (06:00–24:00 Uhr), Freizeitraum mit Billard, Tischtennis und Kicker (06:00–24:00 Uhr), Kleinsportplatz, Schwimmbad, Sauna und Dampfbad. In der Region: [wortReich Bad Hersfeld](${external.wortreich}) – vergünstigt bei Vorlage des Seminarausweises – und [Highwalk Rotenburg](${external.highwalk}) – vergünstigte Karten am Empfang.`] },
  { term: 'Geldautomaten', tags: ['Bank', 'Bargeld'], text: ['Sparkasse Bad Hersfeld-Rotenburg, Poststraße 10–12 (1,7 km) und Breitenstraße 19–23 (2,0 km); VR-Bankverein Bad Hersfeld-Rotenburg eG, Steinweg 11–13 (1,5 km) und Kasseler Straße 70 (1,6 km) – jeweils 36199 Rotenburg an der Fulda.'] },
  { term: 'Gepäck', text: ['Sie können Ihr Gepäck am An- und Abreisetag in unserem Gepäckraum am Empfang deponieren. Für Ihr Gepäck können wir keine Haftung übernehmen.'] },
  { term: 'Getränkeautomat', text: ['Alkoholfreie Getränke erhalten Sie rund um die Uhr an unserem Getränkeautomaten.'] },
  { term: 'Hausordnung', text: ['Die vollständige [Hausordnung](/akademie/hausordnung) finden Sie hier.'] },
  { term: 'Haustiere', text: ['Unseren Gästen ist das Mitbringen von Haustieren nicht erlaubt.'] },
  { term: 'Kaffee- und Teebar', text: ['An unseren beiden Kaffeebars bieten wir Kaffeespezialitäten, Wasser und Tee in großer Auswahl.'] },
  { term: 'Kleidung', text: ['Wir bitten Sie, sich während des Aufenthalts in unserem Haus angemessen zu kleiden.'] },
  { term: 'Kleinsportplatz', tags: ['Sport'], text: ['Equipment für Tischtennis, Federball, Fußball, Football, Basketball, Volleyball und Wikingerschach halten wir für Sie bereit. Der Zugang erfolgt durch den Biergarten. Bitte beachten Sie auch hier die Nachtruhe.'] },
  { term: 'Lernräume', tags: ['Lernen', 'Gruppenraum'], text: ['Außerhalb des Unterrichts können Sie in unseren Lerninseln, Gruppen- oder Seminarräumen in Ruhe lernen. Die Lerninseln sind ganztägig frei zugänglich; Schlüssel für Gruppen- und Seminarräume erhalten Sie am Empfang.'] },
  { term: 'Lunchpakete', tags: ['Abreise', 'Verpflegung'], text: [`Am Abreisetag können Sie zwischen Mittagsbüfett und Lunchpaket wählen. Bitte fragen Sie beim Frühstück nach dem Basis-Lunchpaket. Wenn Sie lieber zu Mittag essen möchten, teilen Sie uns das frühzeitig über das [Anmeldeformular für das Mittagessen](${external.formMittagessen}) mit.`] },
  { term: 'Nachtruhe', text: ['Die Nachtruhe beginnt um 22:00 Uhr – aus Rücksicht auf Nachbarn auch im Biergarten, auf dem Kleinsportplatz und in angrenzenden öffentlichen Bereichen.'] },
  { term: 'Nordic Walking', tags: ['Sport'], text: ['Nordic-Walking-Stöcke erhalten Sie am Empfang.'] },
  { term: 'Notausgänge', tags: ['Notfall'], text: ['Bitte folgen Sie im Notfall den in Ihrem Zimmer aushängenden Fluchtplänen und beachten Sie die Beschilderung im Haus.'] },
  { term: 'Notfalltelefon', tags: ['Notfall'], text: ['Im Notfall wählen Sie vom Haustelefon die Nummer 3222. Der Notruf 112 kann über die Zimmertelefone abgesetzt werden.'] },
  { term: 'Öffentliche Verkehrsmittel', tags: ['Bahn', 'Bus'], text: [`Der Bahnhof ist ca. 15 bis 20 Minuten Fußweg entfernt (überwiegend steil bergauf). Bus- und Zugfahrpläne erhalten Sie am Empfang, beim [NVV](${external.nvv}) und am „Schwarzen Brett“.`] },
  { term: 'Parkplätze', tags: ['Auto'], text: ['Parkplätze stehen kostenfrei zur Verfügung; bitte nutzen Sie auch das obere und untere Parkdeck. Das Parken geschieht auf eigene Gefahr. Es gilt die StVO.'] },
  { term: 'Post und Pakete', text: ['Briefmarken und Umschläge erhalten Sie am Empfang; dort nehmen wir auch frankierte Ausgangspost entgegen. Eingangspost finden Sie in den Postfächern am Empfang.', 'Private Pakete können wir nicht für Sie annehmen – bitte nutzen Sie Pack- oder Abholstationen. Dienstliche Pakete Ihres Arbeitgebers, adressiert an die BKK Akademie GmbH, nehmen wir weiterhin entgegen.'] },
  { term: 'Rauchen', text: ['Das Rauchen ist ausschließlich im Raucherbereich im Biergarten gestattet. Mitbringen und Inbetriebnahme von Wasserpfeifen sind auf dem gesamten Gelände untersagt.'] },
  { term: 'Restaurant', tags: ['Frühstück', 'Mittagessen', 'Abendessen', 'Öffnungszeiten'], text: ['Alle Mahlzeiten werden in Büfettform angeboten. Bitte bedienen Sie sich nur in dem Umfang, den Sie auch verzehren – das schont die Umwelt.', 'Öffnungszeiten finden Sie auf der Seite [Restaurant](/bildungszentrum/gastronomie/restaurant).'] },
  { term: 'Safe', tags: ['Wertsachen'], text: ['In jedem Zimmer befindet sich ein Safe im Kleiderschrank; der Schlüssel hängt am Zimmerschlüsselbund.'] },
  { term: 'Sauna', tags: ['Wellness'], text: ['Die Sauna finden Sie im hinteren Schwimmbadbereich. Geöffnet Montag bis Freitag 18:00–21:30 Uhr, Samstag, Sonn- und Feiertage 14:00–21:30 Uhr. Handtücher liegen bereit.'] },
  { term: 'Schlüssel', text: ['Ist der Empfang nicht besetzt, öffnen Sie die Außentür am Haupteingang mit dem Zimmerchip. Ihre Zimmertür verschließt sich beim Verlassen – bitte lassen Sie den Chip nicht im Zimmer.'] },
  { term: 'Schwimmbad', tags: ['Wellness', 'Sport'], text: ['Unser Schwimmbad ist täglich von 06:00 bis 22:00 Uhr geöffnet.'] },
  { term: 'Seminarräume', text: ['Die Seminarräume sind auch als Lernräume nutzbar. Den Schlüssel erhalten Sie gegen Unterschrift am Empfang. Eine Nutzung für private Zwecke ist nicht gestattet.'] },
  { term: 'Speiseplan', tags: ['Essen'], text: ['Den aktuellen [Speiseplan](/bildungszentrum/speiseplan) finden Sie online. Die Kennzeichnung von Zusatzstoffen und Allergenen finden Sie im Restaurant.'] },
  { term: 'Taxi', text: ['Taxi Marggraff: [06623 7840](tel:+4966237840) oder [06623 6907](tel:+4966236907) · Taxi Engel: [06623 2525](tel:+4966232525)'] },
  { term: 'Telefon', text: ['Die Zimmertelefone können nicht für ausgehende externe Gespräche genutzt werden; der Notruf 112 ist möglich. Für interne Gespräche wählen Sie die Zimmernummer. Sie sind erreichbar unter 06623 84 + Zimmernummer.'] },
  { term: 'Verpflegung', tags: ['vegetarisch', 'vegan', 'glutenfrei', 'laktosefrei'], text: ['Unser Küchenteam versorgt Sie mit regionalen und saisonalen Produkten. Sie wählen zwischen vegetarischen und nicht-vegetarischen Gerichten. Vegane, laktosefreie oder glutenfreie Speisen finden Sie an unserer „Frei & Ohne“-Theke.', 'Die BKK Akademie übernimmt keine Haftung für den Verzehr mitgebrachter Speisen.'] },
  { term: 'Wäsche', text: ['Ihnen stehen Waschmaschine, Wäschetrockner und Bügelbrett zur Verfügung. Waschtabs und ein Bügeleisen erhalten Sie am Empfang.'] },
  { term: 'Wertsachen', text: ['Für Gepäck und Wertgegenstände übernehmen wir keine Haftung. Bitte bewahren Sie Bargeld, Wertpapiere und andere Wertsachen – auch Laptops und Tablets – im kostenfreien Zimmersafe auf und nehmen Sie Wertsachen nach dem Seminartag mit auf Ihr Zimmer.'] },
  { term: 'WLAN', tags: ['Internet'], text: ['Kostenfreies WLAN steht Ihnen im ganzen Haus zur Verfügung. Die Zugangsdaten erhalten Sie am Empfang oder in den Seminarräumen.'] },
  { term: 'Zahlungsmöglichkeiten', tags: ['Karte', 'bar'], text: ['Wir akzeptieren girocard, Mastercard, Visa und Barzahlung. In Bauernstube und Biergarten ist keine Kartenzahlung möglich; Getränke können Sie auf Ihr Zimmer buchen lassen und bei der Abreise am Empfang bezahlen.'] },
  { term: 'Zimmer', tags: ['Reinigung'], text: ['Die Gästezimmer sind mit Bettwäsche und Handtüchern ausgestattet. Die Reinigung erfolgt dreimal wöchentlich ab 09:00 Uhr. Mängel melden Sie bitte am Empfang oder über das Formular zur Schadensmeldung.'] },
  { term: 'Zimmerwünsche', tags: ['Belegung'], text: [`Wünsche zur Zimmerbelegung nimmt der Empfang per E-Mail an [${org.emailEmpfang}](mailto:${org.emailEmpfang}) entgegen und setzt sie, sofern es die Belegung zulässt, gerne um. Sie können die Zimmereinteilung im Seminar abstimmen und die Liste vor der Anreise an den Empfang senden.`] },
];

export const letters = [...new Set(abc.map((e) => e.term[0]!.toUpperCase().replace('Ö', 'O')))];
