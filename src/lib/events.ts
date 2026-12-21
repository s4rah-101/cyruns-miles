/**
 * Upcoming events for CYRUNS Miles.
 *
 * Events are managed in the existing WordPress "events" list on cyruns.com and
 * fetched once at build time, so pages render instantly with no loading
 * placeholders. If the API can't be reached (offline build, outage) we fall
 * back to the snapshot in src/data/events.snapshot.json so a build never fails.
 * Refresh the snapshot with `npm run snapshot`.
 */
import snapshot from '../data/events.snapshot.json';

export interface MilesEvent {
  slug: string;
  name: string;
  /** ISO date, YYYY-MM-DD */
  date: string;
  location: string;
  tags: string;
  status: 'Open' | 'Closed' | string;
  registrationCode: string;
  registrationUrl: string;
  poster: string | null;
  banner: string | null;
  /** Paragraphs of description; lines like "Distance: 21 KM" are parsed into facts. */
  body: string[];
  /** Hashtags, without the # */
  hashtags: string[];
  organizer: { name: string; logo: string | null } | null;
  managedBy: { name: string; logo: string | null } | null;
  /** Photos attached to the event in WordPress */
  gallery: { thumb: string; full: string }[];
  /** Google Maps embed or link, if one was added in WordPress */
  map: string | null;
}

const DEFAULT_API =
  'https://cyruns.com/wp-json/wp/v2/events/?acf_format=standard&per_page=100';

const VISIBLE_ON_MILES = new Set(['only_miles', 'on_both']);

function decode(s: string): string {
  return s
    .replace(/&#8211;|&ndash;/g, '–')
    .replace(/&#8212;|&mdash;/g, '—')
    .replace(/&#8217;|&rsquo;/g, '’')
    .replace(/&#8216;|&lsquo;/g, '‘')
    .replace(/&#8220;|&ldquo;/g, '“')
    .replace(/&#8221;|&rdquo;/g, '”')
    .replace(/&#038;|&amp;/g, '&')
    .replace(/&nbsp;/g, ' ')
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)));
}

function htmlToParagraphs(html: string): string[] {
  return decode(
    (html || '')
      .replace(/<\/(p|h\d|li|div)>|<br\s*\/?>/gi, '\n')
      .replace(/<[^>]+>/g, ''),
  )
    .split('\n')
    .map((s) => s.replace(/[⁠​]/g, '').replace(/^[•·\-\s]+/, '').replace(/\s+/g, ' ').trim())
    .filter(Boolean);
}

function ddmmyyyyToIso(d: string): string {
  const [day, month, year] = d.split('/');
  return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
}

function imageUrl(img: any): string | null {
  if (!img || typeof img !== 'object') return null;
  return img.sizes?.large || img.url || null;
}

function party(name: unknown, img: any) {
  const n = typeof name === 'string' ? decode(name).trim() : '';
  const logo = imageUrl(img);
  return n || logo ? { name: n, logo } : null;
}

/** ACF map field: an <iframe> embed, a URL, or false. Returns a URL usable as an iframe/link. */
function mapUrl(v: unknown): string | null {
  if (typeof v !== 'string' || !v.trim()) return null;
  const src = v.match(/src=["']([^"']+)["']/i)?.[1] ?? v.trim();
  return /^https:\/\//.test(src) ? src : null;
}

const GALLERY_FIELDS = ['event_gallery_image1', 'event_gallery_image_2', 'event_gallery_image_3', 'event_gallery_image_4', 'event_gallery_image_5'];

export function fromWordPress(raw: any): MilesEvent | null {
  const a = raw?.acf;
  if (!a?.event_date || !VISIBLE_ON_MILES.has(a.event_visibility)) return null;
  return {
    slug: raw.slug,
    // Sarah (21 Dec 2026): the Dubai race is called "Burj to Burj" on Miles, whatever WordPress says.
    name: decode(a.event_name || raw.title?.rendered || '').replace(/Burj Race 2/gi, 'Burj to Burj'),
    date: ddmmyyyyToIso(a.event_date),
    location: a.event_location || '',
    tags: a.event_tags || '',
    status: a.event_registration_status || 'Open',
    registrationCode: a.event_registration_code || '',
    registrationUrl: a.event_registration_url || '',
    poster: imageUrl(a.event_poster),
    banner: imageUrl(a.event_banner),
    body: htmlToParagraphs(a.event_details),
    hashtags: [...new Set<string>((a.event_tags || '').match(/#[\p{L}\p{N}_]+/gu) ?? [])].map((t) => t.slice(1)),
    organizer: party(a.organizer_name, a.organizer_image),
    managedBy: party(a.managed_by, a.manager_logo),
    gallery: GALLERY_FIELDS.map((k) => a[k]).filter((img) => img && typeof img === 'object' && img.url)
      .map((img: any) => ({ thumb: img.sizes?.medium_large || img.sizes?.medium || img.url, full: img.url })),
    map: mapUrl(a.event_map),
  };
}

/**
 * Races added on the website itself rather than in WordPress, written in the same shape as
 * the WordPress API so they render exactly like the others. If the same race is later added
 * in WordPress (same slug), the WordPress version wins.
 */
const EXTRA_EVENTS: any[] = [
  {
    // Sarah (21 Dec 2026). Details from chicagomarathon.com (Abbott World Marathon Majors race).
    slug: 'bank-of-america-chicago-marathon-2027',
    acf: {
      event_visibility: 'only_miles',
      event_name: 'Bank of America Chicago Marathon 2027',
      event_date: '10/10/2027',
      event_location: 'Chicago, USA',
      event_tags: '#ChicagoMarathon #ChicagoMarathon2027 #AbbottWMM #WorldMarathonMajors #RunChicago #Marathon2027 #42K #RunTheWorld',
      event_registration_status: 'Open',
      event_registration_code: '',
      event_registration_url: '',
      organizer_name: 'Bank of America Chicago Marathon',
      managed_by: 'Cyruns Miles',
      event_map: false,
      event_poster: {
        url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5d/2011_Chicago_Marathon_runners.jpg/1280px-2011_Chicago_Marathon_runners.jpg',
      },
      event_banner: {
        url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5d/2011_Chicago_Marathon_runners.jpg/1280px-2011_Chicago_Marathon_runners.jpg',
      },
      event_details: `
<p>Run one of the six-star World Marathon Majors through the streets of the Windy City.</p>
<p>The Bank of America Chicago Marathon is one of the Abbott World Marathon Majors, alongside Tokyo, Boston, London, Berlin, New York and Sydney. Held every year on the second Sunday of October, it draws around 55,000 runners from more than 100 countries.</p>
<p>The course is a single loop that starts and finishes in Grant Park and takes you through 29 of Chicago’s neighbourhoods. It is famously flat and fast: eight world records have been set here, making it one of the best places in the world to chase a personal best.</p>
<p>Around 1.7 million spectators line the streets, with 20 aid stations along the route. The final stretch brings you down Columbus Drive to the finish in Grant Park.</p>
<p>General entry for 2027 is closed, but guaranteed entries are still available through the official Tour Operator Program. Talk to us about a package with race entry, travel and stay.</p>
<p>Race Detail:</p>
<p>Race Date: Sunday, 10th October 2027<br />
Distance: 42.195 KM (Marathon)<br />
Start Time: 7:30 AM (professional start); waves from 7:35 AM<br />
Start Location: Grant Park, Chicago<br />
Finish Line: Grant Park, Chicago (via Columbus Drive)</p>
<p>Course time limit is 6 hours 30 minutes (about 9:19 min/km). Details are from the official Chicago Marathon website and may change. Photo: Benjamin Lipsman, CC BY 2.0, via Wikimedia Commons.</p>`,
    },
  },
];

function withExtras(events: MilesEvent[]): MilesEvent[] {
  const slugs = new Set(events.map((e) => e.slug));
  const extras = EXTRA_EVENTS.map(fromWordPress).filter((e): e is MilesEvent => !!e && !slugs.has(e.slug));
  return [...events, ...extras];
}

let cache: MilesEvent[] | undefined;

async function loadAll(): Promise<MilesEvent[]> {
  if (cache) return cache;
  const api = import.meta.env.CYRUNS_EVENTS_API || DEFAULT_API;
  try {
    const res = await fetch(api, { signal: AbortSignal.timeout(15_000) });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    const events = (data as any[]).map(fromWordPress).filter(Boolean) as MilesEvent[];
    if (!events.length) throw new Error('no events returned');
    cache = withExtras(events);
  } catch (err) {
    console.warn(`[events] Using bundled snapshot; could not load ${api}: ${(err as Error).message}`);
    cache = withExtras((snapshot as any[]).map(fromWordPress).filter(Boolean) as MilesEvent[]);
  }
  return cache;
}

const today = () => new Date().toISOString().slice(0, 10);

export async function getUpcomingEvents(): Promise<MilesEvent[]> {
  const t = today();
  return (await loadAll()).filter((e) => e.date >= t).sort((a, b) => a.date.localeCompare(b.date));
}

export async function getPastEvents(): Promise<MilesEvent[]> {
  const t = today();
  return (await loadAll()).filter((e) => e.date < t).sort((a, b) => b.date.localeCompare(a.date));
}

export const isSuperHalf = (e: MilesEvent) => /superhalf/i.test(e.name) || /#SuperHalfs/i.test(e.tags);

/** "SuperHalfs - EDP LISBON Half Marathon" -> "EDP Lisbon Half Marathon" */
export function displayName(e: MilesEvent): string {
  return e.name
    .replace(/^SuperHalfs\s*[-–—]\s*/i, '')
    .replace(/\b([A-Z]{3,})\b/g, (w) => (['EDP', 'TCS'].includes(w) ? w : w[0] + w.slice(1).toLowerCase()));
}

export function formatDate(iso: string, opts: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short', year: 'numeric' }) {
  return new Date(iso + 'T00:00:00Z').toLocaleDateString('en-GB', { ...opts, timeZone: 'UTC' });
}

export interface EventFacts {
  intro: string[];
  facts: { label: string; value: string }[];
}

/** Split body into narrative paragraphs and "Label: value" race facts. */
export function splitFacts(e: MilesEvent): EventFacts {
  const intro: string[] = [];
  const facts: { label: string; value: string }[] = [];
  const known = /^(Race Date|Distance|Start Time|Start Location|Finish Line)\s*:\s*(.+)$/i;
  for (const p of e.body) {
    const m = p.match(known);
    if (m) facts.push({ label: m[1].replace(/\b\w/g, (c) => c.toUpperCase()), value: m[2] });
    else if (/^race detail:?$/i.test(p)) continue;
    else intro.push(p);
  }
  return { intro, facts };
}

export function cityOf(e: MilesEvent): string {
  return e.location.split(',')[0].trim();
}
