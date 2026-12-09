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
    name: decode(a.event_name || raw.title?.rendered || ''),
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
    cache = events;
  } catch (err) {
    console.warn(`[events] Using bundled snapshot; could not load ${api}: ${(err as Error).message}`);
    cache = (snapshot as any[]).map(fromWordPress).filter(Boolean) as MilesEvent[];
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
