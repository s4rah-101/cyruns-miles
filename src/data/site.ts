// Site-wide content for CYRUNS Miles. Edit here to update text across the site.

export const ASSETS = '/assets/img'; // images live in public/assets/img (copied from the old miles.cyruns.com site)

export const site = {
  name: 'CYRUNS Miles',
  tagline: 'Run the world. We handle the rest.',
  description:
    'CYRUNS Miles creates complete marathon travel packages for runners: guaranteed race entry, travel, stay and on-ground support for SuperHalfs, World Marathon Majors and races across India.',
  email: 'miles@cyruns.com',
  supportEmail: 'support@cyruns.com',
  address: 'E-496, SOBO Center, South Bopal, Ahmedabad, Gujarat 380058, India',
  mapsHref: 'https://www.google.com/maps/search/?api=1&query=SOBO+Center+South+Bopal+Ahmedabad',
  phone: '+91 97147 17722',
  phoneHref: 'tel:+919714717722',
  whatsapp: '919714717722',
  logo: `${ASSETS}/logo/cyruns_miles_logo_small.png`,
  parentSite: 'https://cyruns.com/',
  yearsInBusiness: 10,
  socials: [
    { label: 'Instagram', href: 'https://instagram.com/Cyruns.miles' },
    { label: 'Facebook', href: 'https://www.facebook.com/profile.php?id=61558856407422' },
    { label: 'YouTube', href: 'https://www.youtube.com/channel/UCCLtzEInWuGDopplP0yJ1lg' },
    { label: 'LinkedIn', href: 'https://www.linkedin.com/company/cyruns-miles' },
    { label: 'X', href: 'https://twitter.com/Cyrunsmiles' },
  ],
  atoaiCertificate: `${ASSETS}/images/atoai-certi-big2.jpg`,
};

export const nav = [
  { label: 'Events', href: '/events/' },
  { label: 'SuperHalfs', href: '/superhalfs/' },
  { label: 'Gallery', href: '/gallery/' },
  { label: 'About', href: '/about/' },
  { label: 'Contact', href: '/contact/' },
];

export const heroSlides = [
  { src: `${ASSETS}/slider/slider-1.jpg`, alt: 'Runners at the start line of a CYRUNS Miles race' },
  { src: `${ASSETS}/slider/slider-2.jpg`, alt: 'CYRUNS Miles runners on course' },
  { src: `${ASSETS}/slider/slider-3.jpg`, alt: 'CYRUNS Miles runners celebrating a finish' },
];

export const values = [
  { title: 'Respect', text: 'As runners ourselves, we hold our fellow runners in the highest regard. Everything we do is delivered with respect.' },
  { title: 'Transparency', text: 'Clear, value-for-money packages with nothing hidden. We aim to build a vibrant community of achievers.' },
  { title: 'Honesty', text: 'Honesty is the bedrock of how we work, and we never compromise on it.' },
  { title: 'Dedication', text: 'Dedicated, hard-working professionals who will go the extra mile for you.' },
];

// From the previous site's "Commitment from CYRUNS MILES" list.
export const commitments = [
  { title: 'Guaranteed race entry', text: 'Guaranteed race entry, accessible to runners of every level.' },
  { title: 'Experienced team', text: 'A team with vast experience to take care of all your needs.' },
  { title: 'Athlete-first itineraries', text: 'Itineraries built around what athletes need: rest, carb-loading, kit collection and recovery.' },
  { title: 'Unmatched logistics', text: 'Logistics support that lets you focus solely on your performance.' },
  { title: 'A dedicated team on your trip', text: 'Best-in-class service, with a dedicated team available throughout your trip.' },
  { title: 'A real community', text: 'A strong community of endurance athletes to train, travel and celebrate with.' },
  { title: 'Plans tailored to you', text: 'Plans tailored to your goals, budget and travel dates.' },
  { title: 'Led by a marathoner', text: 'Our founder is a marathoner and coach with 220+ international and national marathons and half marathons, so our services are built around runners.' },
  { title: 'A trusted name', text: 'CYRUNS is known for reliability and a commitment to excellence.' },
  { title: 'Comfortable stays', text: 'Value-for-money, comfortable accommodation close to the action.' },
];

// Package options offered in the previous site's event enquiry form.
export const packages = [
  { name: 'Explorer package', value: 'Explorer Package (Entry + Stay + Air ticket + Visa Guidance)', includes: ['Guaranteed race entry', 'Hotel stay', 'Air tickets', 'Visa guidance'], featured: true },
  { name: 'Classic package', value: 'Classic package (Entry + Stay)', includes: ['Guaranteed race entry', 'Hotel stay'], featured: false },
];


export const founder = {
  name: 'Our founder', // TODO: add name and photo
  role: 'Marathoner, coach and founder of CYRUNS',
  bio: 'A marathoner and coach with over 220 international and national marathons and half marathons behind him, and 30+ years in wellness and hospitality. Every CYRUNS Miles package is built around what runners actually need.',
  linkedin: 'https://www.linkedin.com/in/rahulsharma1',
};

export const stats = [
  { value: '10+', label: 'Years in sports travel' },
  { value: '220+', label: 'Marathons run by our founder' },
  { value: '12', label: 'SuperHalfs cities' },
  { value: '30+', label: 'Years in wellness & hospitality' },
];

export const testimonials = [
  { name: 'Sandhya Chaudhary', place: 'Ahmedabad, India', photo: `${ASSETS}/images/sandhya-chaudhary.jpg`, race: 'SuperHalfs Prague & Berlin', quote: 'I recently participated in the Super Half Marathon 2025 at Prague and Berlin, and CYRUNS truly delivered the ultimate marathon experience! Their seamless handling of logistics ensured I could focus solely on enjoying the race. Kudos to the CYRUNS team for their professionalism, energy, and making it truly unforgettable.' },
  { name: 'Deepankar Mogha', place: 'Mumbai, India', photo: `${ASSETS}/images/deepankar_mogha.jpg`, race: 'SuperHalfs Lisbon', quote: 'A wonderful experience of running in Lisbon along with CYRUNS. People with passion, making it a comfortable, light-budget, no-stress trip. Waiting for more in this 6 run circuit!' },
  { name: 'Ghanshyam Sudani', place: 'Athlete', photo: `${ASSETS}/images/ghanshyam.png`, race: 'Training camp, Iten, Kenya', quote: 'My running training camp trip to Iten, Kenya was a dream come true. From arranging itinerary, visa, air-tickets, local travel, stay, food and coach for my training. Meeting elite runners like Kipchoge was the best, everything was perfect. Strongly endorsed.' },
  { name: 'Dr. Meeta Goel', place: 'Runner', photo: `${ASSETS}/images/meeta_goyal.png`, race: 'Satara Hill Half Marathon', quote: 'CYRUNS Miles is my go-to place for any kind of planning and arrangements for outstation running events. They took care of all our travel, accommodation, and local sightseeing needs. Highly recommended.' },
  { name: 'Ravi Praturi', place: 'Running enthusiast', photo: `${ASSETS}/images/ravi_praturi.jpg`, race: 'Tawang Marathon', quote: 'Amazing guidance during the Tawang Marathon was invaluable. From travel arrangements to event participation and local sightseeing, everything was taken care of seamlessly. I recommend them to all.' },
  { name: 'Anita Jha', place: 'Pinkathon Ambassador', photo: `${ASSETS}/images/anita_jha.jpg`, race: 'Tata Mumbai Marathon', quote: 'CYRUNS team were amazing during the Tata Mumbai Marathon. They were available 24/7 for any last-minute needs, making our trip hassle-free and enjoyable. Each time I choose them for my running tours.' },
  { name: 'Love Kumar', place: 'Entrepreneur & Runner', photo: `${ASSETS}/images/love_kumar.jpg`, race: 'Airtel Delhi Half Marathon', quote: 'Arrangements for the Airtel Delhi Half Marathon were exceptional. From travel and accommodation to local shopping and tasting local food, every detail was well taken care of.' },
];

const g = (file: string, city: string, alt: string) => ({ src: `${ASSETS}/gallery/${file}`, city, alt });
export const gallery = [
  g('Prague_2026_1.jpeg', 'Prague', 'CYRUNS Miles runners at the Prague Half Marathon 2026'),
  g('Prague_2026_2.jpeg', 'Prague', 'Team photo in Prague'),
  g('Prague_2026_3.jpeg', 'Prague', 'Runners with medals in Prague'),
  g('Prague_2026_4.jpeg', 'Prague', 'On course in Prague'),
  g('Prague_2026_5.jpeg', 'Prague', 'Celebrating in Prague'),
  g('prague.jpeg', 'Prague', 'Prague Half Marathon'),
  g('Berlin_2026_1.jpeg', 'Berlin', 'CYRUNS Miles runners at the Berlin Half Marathon 2026'),
  g('Berlin_2026_2.jpeg', 'Berlin', 'Team photo in Berlin'),
  g('Berlin_2026_3.jpeg', 'Berlin', 'Runners with medals in Berlin'),
  g('berlin.jpeg', 'Berlin', 'Berlin Half Marathon'),
  g('Cardiff.jpeg', 'Cardiff', 'Cardiff Half Marathon'),
  g('Cardiff2.jpeg', 'Cardiff', 'CYRUNS Miles runners in Cardiff'),
  g('Cardiff3.jpeg', 'Cardiff', 'Finish line in Cardiff'),
  g('valencia.jpeg', 'Valencia', 'Valencia Half Marathon'),
  g('valencia2.jpeg', 'Valencia', 'CYRUNS Miles runners in Valencia'),
  g('valencia3.jpeg', 'Valencia', 'On course in Valencia'),
  g('valencia4.jpeg', 'Valencia', 'Celebrating in Valencia'),
  g('lisbon.jpeg', 'Lisbon', 'Lisbon Half Marathon'),
  g('image_11.jpeg', 'More', 'CYRUNS Miles runners'),
  g('image_12.jpeg', 'More', 'CYRUNS Miles runners'),
  g('image_13.jpeg', 'More', 'CYRUNS Miles runners'),
];

export const superhalfs = {
  logo: `${ASSETS}/images/super-half-logo.png`,
  image: `${ASSETS}/images/superhalf-about-new.jpg`,
  intro:
    'SuperHalfs is designed to kickstart your personal running adventure, whether you’re a seasoned enthusiast or just starting out. It’s not about chasing headlines or podium finishes. It’s about the pure joy of running, the excitement of exploration, and the satisfaction of achieving your goals.',
  credentials:
    'Every SuperHalfs race is either a World Athletics Elite Road Race Label event or run on a World Championship course, certified by AIMS or awarded a 5 Star Road Race standard by European Athletics. Many have seen world-record performances.',
  stats: [
    { value: '12', label: 'Races' },
    { value: '60', label: 'Months to complete' },
    { value: '1', label: 'SuperMedal' },
  ],
  cities: ['Lisbon', 'Prague', 'Berlin', 'Copenhagen', 'Cardiff', 'Valencia', 'Napoli', 'Warsaw', 'Belgrade', 'Vienna', 'Riga', 'Stockholm'],
};

// DRAFT answers written for the rebuild: confirm with the CYRUNS team before launch.
export const faqs = [
  { q: 'What is included in a CYRUNS Miles package?', a: 'Packages are tailored, but typically include guaranteed race entry, accommodation near the start, airport and race-day transfers, bib collection support, and an on-ground team. Flights, visas and sightseeing can be added on request.' },
  { q: 'I’m a first-time international runner. Is this for me?', a: 'Yes. We work with runners of every level and plan the trip around race day, so you can focus on running. Many of our runners did their first overseas race with us.' },
  { q: 'Do you help with visas?', a: 'Yes. We guide you through the visa process and provide the supporting documents you need for race travel.' },
  { q: 'What is the SuperHalfs SuperMedal?', a: 'SuperHalfs now has two six-race series, each with its own SuperMedal. Finish all six Originals (Lisbon, Prague, Berlin, Copenhagen, Cardiff, Valencia) or all six of SuperHalfs Europa by Generali (Napoli, Warsaw, Belgrade, Vienna, Riga, Stockholm), in any order and with no time limit.' },
  { q: 'How do I book?', a: 'Send us an enquiry through the contact form or WhatsApp with the race you’re interested in. We’ll share package options and pricing, and secure your entry once you confirm.' },
];
