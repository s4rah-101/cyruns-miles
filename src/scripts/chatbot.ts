// "Ask Miles" guided chat assistant. No AI service and nothing stored: it matches keywords
// to help people find races and pages, and hands any question to the team as an enquiry
// through the same mailer as the contact form (/mail/enquiry.php).
import { gsap } from 'gsap';

interface Race { name: string; slug: string; city: string; country: string; date: string; superhalf: boolean; closed: boolean }
interface Data {
  races: Race[]; packages: { name: string; includes: string[] }[]; superhalfCities: string[];
  phone: string; phoneHref: string; email: string; whatsapp: string; address: string; endpoint: string;
}
type Chip = { label: string; run: () => void };
type Link = { label: string; href: string; external?: boolean };

const root = document.querySelector<HTMLElement>('[data-chat]');
const raw = document.querySelector('[data-chat-data]')?.textContent;
if (root && raw) init(root, JSON.parse(raw) as Data);

function init(root: HTMLElement, d: Data) {
  const panel = root.querySelector<HTMLElement>('[data-chat-panel]')!;
  const toggle = root.querySelector<HTMLButtonElement>('[data-chat-toggle]')!;
  const closeBtn = root.querySelector<HTMLButtonElement>('[data-chat-close]')!;
  const log = root.querySelector<HTMLOListElement>('[data-chat-log]')!;
  const chips = root.querySelector<HTMLElement>('[data-chat-chips]')!;
  const form = root.querySelector<HTMLFormElement>('[data-chat-form]')!;
  const input = root.querySelector<HTMLInputElement>('[data-chat-input]')!;
  const badge = root.querySelector<HTMLElement>('[data-chat-badge]');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let started = false;
  let awaitingQuestion = false;

  /* ---------- rendering ---------- */
  const scrollDown = () => log.scrollTo({ top: log.scrollHeight, behavior: reduce ? 'auto' : 'smooth' });
  const animateIn = (el: HTMLElement) => { if (!reduce) gsap.from(el, { autoAlpha: 0, y: 14, duration: 0.5, ease: 'expo.out' }); };

  function bubble(from: 'bot' | 'user', text: string, links: Link[] = []) {
    const li = document.createElement('li');
    li.className = from === 'bot' ? 'flex' : 'flex justify-end';
    const b = document.createElement('div');
    b.className = from === 'bot'
      ? 'max-w-[85%] rounded-2xl rounded-tl-md bg-white px-4 py-3 text-sm leading-relaxed text-navy-900 shadow-sm ring-1 ring-navy-100'
      : 'max-w-[85%] rounded-2xl rounded-tr-md bg-navy-900 px-4 py-3 text-sm leading-relaxed text-white';
    text.split('\n').forEach((line, i) => {
      if (i) b.append(document.createElement('br'));
      b.append(document.createTextNode(line));
    });
    if (links.length) {
      const wrap = document.createElement('div');
      wrap.className = 'mt-3 grid gap-2';
      links.forEach((l) => {
        const a = document.createElement('a');
        a.href = l.href;
        a.textContent = l.label;
        a.className = 'flex items-center justify-between gap-3 rounded-xl bg-navy-50 px-3 py-2 font-semibold text-navy-900 transition hover:bg-flame-500 hover:text-white';
        a.insertAdjacentHTML('beforeend', '<span aria-hidden="true">→</span>');
        if (l.external) { a.target = '_blank'; a.rel = 'noopener'; }
        wrap.append(a);
      });
      b.append(wrap);
    }
    li.append(b);
    log.append(li);
    animateIn(li);
    scrollDown();
    return li;
  }

  function typing(then: () => void) {
    const li = document.createElement('li');
    li.className = 'flex';
    li.innerHTML = '<div class="flex gap-1 rounded-2xl rounded-tl-md bg-white px-4 py-4 shadow-sm ring-1 ring-navy-100" aria-label="Typing">'
      + [0, 1, 2].map((i) => `<span class="size-1.5 animate-bounce rounded-full bg-navy-300" style="animation-delay:${i * 0.15}s"></span>`).join('') + '</div>';
    log.append(li);
    scrollDown();
    setTimeout(() => { li.remove(); then(); }, reduce ? 0 : 550);
  }

  const say = (text: string, links: Link[] = [], next: Chip[] = mainChips()) => typing(() => { bubble('bot', text, links); setChips(next); });

  function setChips(list: Chip[]) {
    chips.replaceChildren();
    list.forEach((c) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = c.label;
      b.className = 'shrink-0 rounded-full border border-navy-200 px-3.5 py-1.5 text-xs font-semibold text-navy-900 transition hover:border-flame-500 hover:bg-flame-500 hover:text-white';
      b.addEventListener('click', () => { awaitingQuestion = false; bubble('user', c.label); c.run(); });
      chips.append(b);
    });
    if (!reduce && list.length) gsap.from(chips.children, { autoAlpha: 0, x: 12, stagger: 0.04, duration: 0.4, ease: 'power3.out' });
  }

  /* ---------- answers ---------- */
  const raceLink = (r: Race): Link => ({ label: `${r.name} · ${r.date}${r.closed ? ' (sold out)' : ''}`, href: `/events/${r.slug}/` });
  const enquireChip: Chip = { label: 'Ask the team', run: () => askTeam() };

  function mainChips(): Chip[] {
    return [
      { label: 'Upcoming races', run: showRaces },
      { label: 'SuperHalfs', run: showSuperHalfs },
      { label: 'Packages', run: showPackages },
      { label: 'Ask the team a question', run: () => askTeam() },
      { label: 'About us', run: () => say('CYRUNS Miles was founded by a marathoner and coach with 220+ races behind him. We’ve planned race trips for runners for over 10 years.', [{ label: 'Our story', href: '/about/' }]) },
      { label: 'Gallery', run: () => say('Here are photos from our trips to Prague, Berlin, Cardiff, Valencia, Lisbon and more.', [{ label: 'Open the gallery', href: '/gallery/' }]) },
      { label: 'Contact details', run: showContact },
    ];
  }

  function showRaces() {
    say(`We have ${d.races.length} races coming up. Here are the next few:`,
      [...d.races.slice(0, 5).map(raceLink), { label: 'See the full calendar', href: '/events/' }],
      [enquireChip, ...mainChips().filter((c) => c.label !== 'Upcoming races')]);
  }
  function showSuperHalfs() {
    const sh = d.races.filter((r) => r.superhalf);
    say(`SuperHalfs now runs in ${d.superhalfCities.length} cities: ${d.superhalfCities.join(', ')}. Finish the six original races within 60 months to earn the SuperMedal.`,
      [{ label: 'About the series', href: '/superhalfs/' }, ...sh.slice(0, 4).map(raceLink)]);
  }
  function showPackages() {
    say(`We offer two packages, both tailored to your dates:\n${d.packages.map((p) => `• ${p.name}: ${p.includes.join(', ')}`).join('\n')}\nOur team shares the exact price when you enquire.`,
      [], [{ label: 'Get a price', run: () => askTeam('I’d like pricing for a race package.') }, ...mainChips().filter((c) => c.label !== 'Packages')]);
  }
  function showContact() {
    say(`You can reach us at:\nPhone: ${d.phone}\nEmail: ${d.email}\nOffice: ${d.address}`,
      [{ label: 'WhatsApp us', href: `https://wa.me/${d.whatsapp}`, external: true }, { label: `Call ${d.phone}`, href: d.phoneHref }, { label: 'Contact page', href: '/contact/' }]);
  }

  /* ---------- hand questions to the team ---------- */
  function askTeam(question = '') {
    if (!question) {
      awaitingQuestion = true;
      say('Sure. Type your question below and I’ll pass it to our team. They’ll get back to you personally.', [], []);
      input.focus();
      return;
    }
    typing(() => {
      bubble('bot', 'Our team will answer that personally. Leave your details and I’ll send your question to them now.');
      enquiryForm(question);
      setChips([{ label: 'Use the full enquiry form', run: () => { location.href = `/contact/?message=${encodeURIComponent(question)}`; } }, ...mainChips().slice(0, 3)]);
    });
  }

  function enquiryForm(question: string) {
    const li = document.createElement('li');
    li.className = 'flex';
    const f = document.createElement('form');
    f.className = 'grid w-full gap-2.5 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-navy-100';
    const field = 'w-full rounded-xl border border-navy-200 px-3 py-2 text-sm text-navy-900 focus:border-flame-500 focus:outline-none';
    f.innerHTML = `
      <p class="text-xs font-bold uppercase tracking-wider text-flame-500">Send to the CYRUNS team</p>
      <input name="name" required autocomplete="name" placeholder="Your name" class="${field}" />
      <input name="email" type="email" required autocomplete="email" placeholder="Email" class="${field}" />
      <input name="phone" type="tel" required autocomplete="tel" pattern="[+0-9 \\(\\)\\.\\-]{7,22}" title="Phone number with country code, e.g. +91 98765 43210 or +1 312 555 0199" placeholder="Phone / WhatsApp with country code" class="${field}" />
      <textarea name="message" required rows="3" class="${field}"></textarea>
      <button type="submit" class="btn-primary !py-2.5">Send to the team</button>
      <p class="text-[11px] leading-snug text-navy-900/50">We’ll email it to our team and open WhatsApp so you can send it to ${d.phone} too.</p>`;
    (f.elements.namedItem('message') as HTMLTextAreaElement).value = question;
    f.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!f.reportValidity()) return;
      const fd = new FormData(f);
      const body = new URLSearchParams({
        name: String(fd.get('name')), email: String(fd.get('email')), phone: String(fd.get('phone')),
        subject: 'Question from the website chat', message: String(fd.get('message')), action: 'cyruns_enquiry',
      });
      const text = `Hi CYRUNS Miles, I'm ${body.get('name')}.\n${body.get('message')}\nEmail: ${body.get('email')} | Phone: ${body.get('phone')}`;
      const waUrl = `https://wa.me/${d.whatsapp}?text=${encodeURIComponent(text)}`;
      // Open WhatsApp straight away (browsers only allow this directly after a click), with the enquiry typed out,
      // so it reaches the team's WhatsApp number as well as their inbox.
      const waWindow = window.open(waUrl, '_blank'); // ("noopener" would make this always return null)
      if (waWindow) waWindow.opener = null;
      const btn = f.querySelector('button')!;
      btn.disabled = true; btn.textContent = 'Sending…';
      let ok = false;
      try {
        const res = await fetch(d.endpoint, { method: 'POST', body, headers: { Accept: 'application/json' } });
        ok = res.ok && (await res.json())?.success === true;
      } catch { ok = false; }
      if (ok) {
        f.replaceWith(Object.assign(document.createElement('div'), {
          className: 'w-full rounded-2xl bg-green-50 p-4 text-sm font-semibold text-green-800',
          textContent: `Sent! Thanks ${body.get('name')}, our team will get back to you soon on ${body.get('email')} or ${body.get('phone')}.`,
        }));
        say(`To make sure it reaches us on WhatsApp too, press send in the WhatsApp chat${waWindow ? ' that just opened' : ''}. Anything else I can help you find?`,
          [{ label: waWindow ? 'Open WhatsApp again' : 'Send on WhatsApp', href: waUrl, external: true }]);
      } else {
        btn.disabled = false; btn.textContent = 'Send to the team';
        say('Sorry, I couldn’t send that just now. Please send it to us on WhatsApp or by email instead. I’ve written it out for you.', [
          { label: 'Send on WhatsApp', href: waUrl, external: true },
          { label: 'Send by email', href: `mailto:${d.email}?subject=${encodeURIComponent('Question from the website')}&body=${encodeURIComponent(text)}` },
        ]);
      }
    });
    li.append(f);
    log.append(li);
    animateIn(li);
    scrollDown();
    (f.elements.namedItem('name') as HTMLInputElement).focus({ preventScroll: true });
  }

  /* ---------- understanding typed messages ---------- */
  const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  const has = (q: string, words: string[]) => words.some((w) => new RegExp(`\\b${w}`, 'i').test(q));

  // Distinctive words for each race (city, country, sponsor), ignoring generic ones like "marathon".
  const GENERIC = new Set(['marathon', 'half', 'race', 'the', 'authentic', 'old', 'town', 'square', 'olympic', 'stadium', 'superhalfs', 'run', 'city']);
  const raceWords = (r: Race) => norm(`${r.name} ${r.city} ${r.country}`).split(/[^a-z0-9]+/).filter((w) => w.length > 3 && !GENERIC.has(w) && !/^\d+$/.test(w));

  function respond(text: string) {
    const q = norm(text);
    // A specific race or city?
    const qWords = new Set(q.split(/[^a-z0-9]+/));
    const hits = d.races.filter((r) => raceWords(r).some((w) => qWords.has(w)));
    const isQuestion = text.trim().split(/\s+/).length > 3 || text.includes('?');

    if (has(q, ['hi', 'hello', 'hey', 'namaste'] ) && q.split(/\s+/).length <= 3) return say('Hello! 👋 What can I help you with?');
    if (has(q, ['thank', 'thanks', 'great', 'ok', 'okay', 'cool']) && q.split(/\s+/).length <= 3) return say('You’re welcome! Anything else?');
    if (hits.length && isQuestion) {
      // Show the matching race page, and still hand the question itself to the team.
      return typing(() => {
        bubble('bot', 'You’ll find the full details on the race page. Our team will also answer your question personally. Leave your details and I’ll send it to them.', hits.slice(0, 3).map(raceLink));
        enquiryForm(text);
        setChips([{ label: 'Use the full enquiry form', run: () => { location.href = `/contact/?message=${encodeURIComponent(text)}`; } }, ...mainChips().slice(0, 3)]);
      });
    }
    if (hits.length) {
      const words =hits.length === 1 ? 'Here’s the race page with all the details:' : 'These races match:';
      return say(isQuestion ? `${words} For anything not covered there, our team can answer directly.` : words,
        hits.slice(0, 5).map(raceLink), [{ label: 'Ask the team about this', run: () => askTeam(text) }, ...mainChips().slice(0, 3)]);
    }
    if (has(q, ['superhalf', 'super half', 'supermedal', 'medal'])) return showSuperHalfs();
    if (has(q, ['contact', 'phone', 'call', 'number', 'whatsapp', 'email', 'address', 'office'])) return showContact();
    if (has(q, ['gallery', 'photo', 'picture', 'pics'])) return say('Here you go:', [{ label: 'Open the gallery', href: '/gallery/' }]);
    if (has(q, ['about', 'founder', 'who are', 'company', 'team'])) return say('We’re a team of runners who plan race trips for runners.', [{ label: 'Our story', href: '/about/' }]);
    if (!isQuestion && has(q, ['race', 'event', 'marathon', 'calendar', 'upcoming', 'half', 'run'])) return showRaces();
    if (!isQuestion && has(q, ['package', 'price', 'cost', 'include'])) return showPackages();
    // Anything else is a question for the team.
    askTeam(text);
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = input.value.trim();
    if (!text) return;
    input.value = '';
    bubble('user', text);
    if (awaitingQuestion) { awaitingQuestion = false; askTeam(text); return; } // answering "type your question"
    respond(text);
  });

  /* ---------- open / close ---------- */
  function start() {
    started = true;
    bubble('bot', 'Hi! I’m Miles, the CYRUNS Miles assistant. 🏃 I can help you find a race, explain our packages, or pass your question to our team.');
    setChips(mainChips());
  }
  function setOpen(open: boolean) {
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close chat' : 'Open chat');
    badge?.remove();
    if (open) {
      panel.hidden = false;
      if (!reduce) gsap.fromTo(panel, { autoAlpha: 0, scale: 0.85, y: 20 }, { autoAlpha: 1, scale: 1, y: 0, duration: 0.6, ease: 'expo.out' });
      if (!started) start();
      input.focus({ preventScroll: true });
    } else if (reduce) {
      panel.hidden = true;
    } else {
      gsap.to(panel, { autoAlpha: 0, scale: 0.9, y: 16, duration: 0.3, ease: 'power3.in', onComplete: () => { panel.hidden = true; } });
    }
  }
  toggle.addEventListener('click', () => setOpen(toggle.getAttribute('aria-expanded') !== 'true'));
  closeBtn.addEventListener('click', () => { setOpen(false); toggle.focus(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !panel.hidden) { setOpen(false); toggle.focus(); } });
}
