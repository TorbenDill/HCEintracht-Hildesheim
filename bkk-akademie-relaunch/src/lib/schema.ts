/** JSON-LD-Bausteine – ausschließlich auf belegten Angaben basierend. */
import { org, facts } from '../data/site';
import type { Seminar } from './seminars';

export const address = {
  '@type': 'PostalAddress', streetAddress: org.street, postalCode: org.zip, addressLocality: org.city, addressRegion: org.region, addressCountry: org.country,
};
export const geo = { '@type': 'GeoCoordinates', latitude: org.geo.lat, longitude: org.geo.lng };

export function orgSchema() {
  return {
    '@type': ['EducationalOrganization', 'Organization'],
    '@id': `${org.url}/#organization`,
    name: org.name, alternateName: org.shortName, slogan: org.claim, url: `${org.url}/`,
    logo: `${org.url}/logo-bkk-akademie.png`,
    foundingDate: org.founded,
    description: 'Überbetrieblicher Bildungsträger der Betriebskrankenkassen für Aus-, Fort- und Weiterbildung mit Bezug zum Sozialversicherungsrecht; Bildungs- und Tagungszentrum mit 218 Zimmern in Rotenburg an der Fulda.',
    address, geo, telephone: org.phone, faxNumber: org.fax, email: org.email,
    numberOfEmployees: { '@type': 'QuantitativeValue', minValue: 90 },
    areaServed: { '@type': 'Country', name: 'Deutschland' },
    knowsAbout: ['Gesetzliche Krankenversicherung', 'Sozialversicherungsrecht', 'Krankengeld', 'Pflegeversicherung', 'Rehabilitation', 'Risikostrukturausgleich', 'Ausbildung Sozialversicherungsfachangestellte', 'Führungskräfteentwicklung'],
    sameAs: ['https://de-de.facebook.com/BKKAkademie/'],
  };
}

export function placeSchema() {
  return {
    '@type': ['Place', 'LodgingBusiness'],
    '@id': `${org.url}/bildungszentrum#place`,
    name: 'Bildungszentrum der BKK Akademie',
    address, geo, telephone: org.phone,
    numberOfRooms: facts.rooms,
    checkinTime: '16:00', checkoutTime: '09:00',
    amenityFeature: ['Schwimmbad', 'Sauna', 'Dampfbad', 'Fitnessraum', 'WLAN kostenfrei', 'Parkplätze kostenfrei', 'E-Ladestation', 'Barrierefreie Zimmer'].map((n) => ({ '@type': 'LocationFeatureSpecification', name: n, value: true })),
    containedInPlace: { '@type': 'City', name: 'Rotenburg an der Fulda' },
    parentOrganization: { '@id': `${org.url}/#organization` },
  };
}

const priceNum = (s: Seminar) => (s.fee != null ? s.fee.toFixed(2) : undefined);
export function courseSchema(s: Seminar, url: string) {
  return {
    '@type': 'Course', '@id': `${url}#course`, name: s.title, description: s.teaser || s.audience, url,
    inLanguage: 'de', educationalLevel: s.level,
    provider: { '@id': `${org.url}/#organization` },
    audience: { '@type': 'Audience', audienceType: s.audience.slice(0, 300) },
    teaches: s.goals.map((g) => g.t),
    offers: priceNum(s) ? { '@type': 'Offer', price: priceNum(s), priceCurrency: 'EUR', category: 'Seminargebühr zzgl. Unterkunft und Verpflegung' } : undefined,
    hasCourseInstance: s.dates.length
      ? s.dates.map((d) => ({
          '@type': 'CourseInstance', courseMode: 'onsite', startDate: `${d.start}T${d.startTime}`, endDate: `${d.end}T${d.endTime}`,
          location: { '@type': 'Place', name: 'BKK Akademie', address },
          instructor: s.trainers.map((t) => ({ '@type': 'Person', name: t })),
        }))
      : [{ '@type': 'CourseInstance', courseMode: 'onsite', courseWorkload: s.durationLabel, location: { '@type': 'Place', name: 'BKK Akademie', address } }],
  };
}
