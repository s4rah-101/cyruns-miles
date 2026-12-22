// The 12 SuperHalfs races, in two series, as listed on superhalfs.com (checked 22 Dec 2026).
// Sources: https://www.superhalfs.com/en/events/<city>/ and https://www.superhalfs.com/en/faqs/
// Photos of the Originals are the race photos from superhalfs.com (public/assets/img/superhalfs-originals).
// Dates are the next edition shown on superhalfs.com. Update them each year.

export interface SuperHalfRace {
  city: string;
  country: string;
  name: string;
  date: string; // ISO yyyy-mm-dd
  about: string;
  capacity: string;
  cutoff?: string;
  recordMen: string;
  recordWomen: string;
  /** Our own race page on this site, if there is one. */
  slug?: string;
  image?: string;
}

export const superhalfsSeries = {
  originals: {
    name: 'SuperHalfs Originals',
    intro: 'The six founding races of the series. Run all six, in any order and with no time limit, to earn the Originals SuperMedal.',
  },
  europa: {
    name: 'SuperHalfs Europa by Generali',
    intro: 'A second six-race series, launched in November 2026 and supported by Generali. It has its own SuperPassport stamps and its own SuperMedal.',
  },
};

/** Slug of the race page we build for each Europa race (see EXTRA_EVENTS in lib/events.ts). */
export const europaSlug = (city: string) => `superhalfs-europa-${city.toLowerCase()}-half-marathon`;

const europaImg = (city: string) => `/assets/img/superhalfs-europa/${city.toLowerCase()}.jpg`;

export const originals: SuperHalfRace[] = [
  {
    city: 'Lisbon', country: 'Portugal', name: 'EDP Lisbon Half Marathon', date: '2027-03-07',
    about: 'Starts on the 25 de Abril bridge high above the Tagus, then runs flat and fast along the river to finish at the Jerónimos Monastery. The course has seen the half marathon world record set three times.',
    capacity: '21,000', cutoff: '3:00', recordMen: '57:20 · Jacob Kiplimo (2026)', recordWomen: '1:05:30 · Almaz Ayana (2023)',
    slug: 'superhalfs-edp-lisbon-half-marathon', image: '/assets/img/superhalfs-originals/lisbon.jpg',
  },
  {
    city: 'Prague', country: 'Czech Republic', name: 'Generali Prague Half Marathon', date: '2027-04-03',
    about: 'A flat, fast loop through the historic centre with views of Prague Castle and a run past Charles Bridge. The race motto: “All runners are beautiful.”',
    capacity: '16,000', cutoff: '3:00', recordMen: '58:47 · Atsedu Tsegay (2012)', recordWomen: '1:04:52 · Joyciline Jepkosgei (2017)',
    slug: 'superhalfs-prague-half-marathon', image: '/assets/img/superhalfs-originals/prague.jpg',
  },
  {
    city: 'Berlin', country: 'Germany', name: 'Generali Berlin Half Marathon', date: '2027-04-04',
    about: 'A flat, super-fast sightseeing course that starts and finishes by the Chancellery, the Reichstag and the Brandenburg Gate. The race expo runs at the old Tempelhof Airport in the two days before.',
    capacity: '43,000', cutoff: '3:15', recordMen: '58:42 · Eric Kiptanui (2018)', recordWomen: '1:05:02 · Sheila Kiprotich Chepkirui (2022)',
    slug: 'superhalfs-generali-berlin-half-marathon', image: '/assets/img/superhalfs-originals/berlin.jpg',
  },
  {
    city: 'Copenhagen', country: 'Denmark', name: 'Copenhagen Half Marathon', date: '2027-09-19',
    about: 'Wide, flat, traffic-free roads through Nørrebro, Vesterbro and the inner city, finishing on Øster Allé. Geoffrey Kamworor set the half marathon world record here in 2019.',
    capacity: '30,000', cutoff: '3:00', recordMen: '58:01 · Geoffrey Kamworor (2019)', recordWomen: '1:04:44 · Likini Amebaw (2025)',
    slug: 'superhalfs-copenhagen-half-marathon', image: '/assets/img/superhalfs-originals/copenhagen.jpg',
  },
  {
    city: 'Cardiff', country: 'Wales, UK', name: 'Cardiff Half Marathon', date: '2027-10-03',
    about: 'Runs past the Principality Stadium, Cardiff Castle, the Civic Centre and Cardiff Bay. Founded in 2003, it hosted the World Half Marathon Championships in 2016.',
    capacity: '27,500', cutoff: '4:00', recordMen: '59:30 · Leonard Langat (2019)', recordWomen: '1:05:52 · Edith Chelimo (2017)',
    slug: 'superhalfs-pbs-cardiff-half-marathon', image: '/assets/img/superhalfs-originals/cardiff.jpg',
  },
  {
    city: 'Valencia', country: 'Spain', name: 'Valencia Half Marathon Trinidad Alfonso', date: '2027-10-24',
    about: 'A city-centre course through Valencia’s streets and Maritime Quarter, rated Spain’s best and fastest half marathon. Letesenbet Gidey ran a world record here in 2021.',
    capacity: '25,000', cutoff: '2:45', recordMen: '57:30 · Yomif Kejelcha (2024)', recordWomen: '1:02:52 · Letesenbet Gidey (2021, WR)',
    slug: 'superhalfs-valencia-half-marathon-trinidad-alfonso-zurich', image: '/assets/img/superhalfs-originals/valencia.jpg',
  },
];

export const europa: SuperHalfRace[] = [
  {
    city: 'Napoli', country: 'Italy', name: 'Coelmo Napoli City Half Marathon', date: '2027-02-21',
    about: 'Runs along the bay with Vesuvius in view, then into the historic streets. Yeman Crippa set an Italian record here in 2026.',
    capacity: '12,000', cutoff: '3:30', recordMen: '59:01 · Yeman Crippa (2026)', recordWomen: '1:06:47 · Violah Cheptoo (2020)',
  },
  {
    city: 'Warsaw', country: 'Poland', name: 'Warsaw Half Marathon', date: '2027-03-14',
    about: 'Poland’s biggest half marathon, in a city of contrasts: the rebuilt Old Town, the Vistula boulevards and Łazienki Park.',
    capacity: '28,000', cutoff: '3:30', recordMen: '1:00:30 · Emmanuel Ginika Gisamoda (2022)', recordWomen: '1:07:08 · Amina Abde (2023)',
  },
  {
    city: 'Belgrade', country: 'Serbia', name: 'Belgrade Half Marathon', date: '2027-04-17',
    about: 'Run through the Serbian capital where the Sava meets the Danube, below the Kalemegdan fortress. Both course records fell in 2026.',
    capacity: '10,000', cutoff: '3:00', recordMen: '1:00:47 · Francis Abong Koumwa (2026)', recordWomen: '1:10:47 · Valentine Jebet (2026)',
  },
  {
    city: 'Vienna', country: 'Austria', name: 'Wiener Städtische Half Marathon', date: '2027-04-18',
    about: 'Part of the Vienna City Marathon weekend: along the Danube past the UN headquarters, the State Opera and Schönbrunn, then down the fast, tree-lined Prater Hauptallee.',
    capacity: '11,000', cutoff: '3:20 to 4:00 by wave', recordMen: '1:00:18 · Haile Gebrselassie (2011)', recordWomen: '1:12:03 · Paula Radcliffe (2012)',
  },
  {
    city: 'Riga', country: 'Latvia', name: 'Rimi Riga Half Marathon', date: '2027-05-16',
    about: 'Fast, flat racing through the old Hanseatic city, with local singers and dancers along the course. Riga hosted the first World Athletics Road Running Championships in 2023.',
    capacity: '15,000', cutoff: '3:00', recordMen: '59:10 · Sabastian Sawe (2023)', recordWomen: '1:04:22 · Ejgayehu Taye (2026)',
  },
  {
    city: 'Stockholm', country: 'Sweden', name: 'adidas Stockholm Half Marathon', date: '2027-08-21',
    about: 'A late-summer race through the city centre with fast sections and waterfront views across the islands of Stockholm.',
    capacity: '20,000', recordMen: '1:03:03 · Diego Estrada (2023)', recordWomen: '1:11:07 · Isabellah Andersson (2011)',
  },
].map((r) => ({ ...r, image: europaImg(r.city), slug: europaSlug(r.city) }));
