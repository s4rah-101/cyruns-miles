// Saves the current CYRUNS Miles events from WordPress into src/data/events.snapshot.json.
// The site uses this copy only when the WordPress API can't be reached during a build.
// Run with: npm run snapshot
import { writeFile } from 'node:fs/promises';

const api = process.env.CYRUNS_EVENTS_API || 'https://cyruns.com/wp-json/wp/v2/events/?acf_format=standard&per_page=100';
const res = await fetch(api);
if (!res.ok) throw new Error(`HTTP ${res.status} from ${api}`);
const all = await res.json();
const miles = all
  .filter((e) => ['only_miles', 'on_both'].includes(e?.acf?.event_visibility))
  .map(({ id, slug, title, acf }) => ({ id, slug, title, acf }));
await writeFile(new URL('../src/data/events.snapshot.json', import.meta.url), JSON.stringify(miles, null, 1) + '\n');
console.log(`Saved ${miles.length} events to src/data/events.snapshot.json`);
