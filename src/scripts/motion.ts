// Site-wide motion: smooth scrolling, scroll reveals, hero intro, page transitions and micro-interactions.
// Add behaviour from markup with data attributes (see the README "Animations" section):
//   data-reveal              fade + rise on scroll (also "fade", "left", "right", "scale", "clip", "split", "stagger")
//   data-reveal-delay="0.2"  delay in seconds
//   data-count               count a number up when it scrolls into view ("1000+", "6", "28+")
//   data-parallax="0.15"     move against scroll (fraction of the element's height)
//   data-magnetic            button gently follows the pointer
//   data-hero                part of the home/page hero intro timeline (data-hero="1", "2"â€¦ sets the order)
//   data-scrub-words         paragraph whose words light up as you scroll
//   data-hscroll             horizontal pinned scroller (desktop); its track is [data-hscroll-track]
//   data-marquee             infinite marquee; its track is [data-marquee-track]
//   data-slideshow           crossfading Ken Burns slideshow of [data-slide] children
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger, SplitText);

const root = document.documentElement;
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = window.matchMedia('(pointer: fine)').matches;
// Every page except the home page gets calmer motion: shorter, smaller moves and fewer effects (Sarah, 22 Dec 2026).
const calm = location.pathname !== '/';
/** Pick the home-page value or the calmer value used on the other pages. */
const c = <T,>(home: T, other: T): T => (calm ? other : home);
const $$ = <T extends Element = HTMLElement>(sel: string, scope: ParentNode = document) => [...scope.querySelectorAll<T>(sel)];

declare global { interface Window { __motion?: boolean; __lenis?: Lenis } }
window.__motion = true;

if (reduce) {
  root.classList.add('motion-off');
} else {
  gsap.defaults(calm ? { ease: 'power2.out', duration: 0.7 } : { ease: 'expo.out', duration: 1.1 });
  initSmoothScroll();
  initCurtain();
  initHero();
  initReveals();
  initCounters();
  initParallax();
  initTimelineLines();
  initScrubWords();
  initHorizontal();
  initMarquee();
  initSlideshow();
  if (!calm) initMagnetic();
  initHeader();
  initProgress();
  window.addEventListener('load', () => ScrollTrigger.refresh());
}
initMobileMenu();
initScrolledState();

/* ---------------- Solid header once the page is scrolled ---------------- */
function initScrolledState() {
  const header = document.querySelector<HTMLElement>('[data-header]');
  if (!header) return;
  const onScroll = () => header.toggleAttribute('data-scrolled', window.scrollY > 40);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
}

/* ---------------- Smooth scroll ---------------- */
function initSmoothScroll() {
  const lenis = new Lenis({ duration: 1.15, anchors: { offset: -90 }, autoRaf: false });
  window.__lenis = lenis;
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}

/* ---------------- Page transitions ---------------- */
function initCurtain() {
  const curtain = document.querySelector<HTMLElement>('[data-curtain]');
  if (!curtain) return;
  const label = curtain.querySelector('[data-curtain-label]');
  // Reveal the page
  gsap.timeline()
    .to(label, { autoAlpha: 0, y: -20, duration: 0.4, ease: 'power2.in' })
    .to(curtain, { yPercent: -100, duration: 0.9, ease: 'expo.inOut' }, '<0.05')
    .set(curtain, { display: 'none' });

  // Cover the page before leaving it for another internal page
  document.addEventListener('click', (e) => {
    const a = (e.target as Element).closest<HTMLAnchorElement>('a[href]');
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (a.target && a.target !== '_self') return;
    if (a.hasAttribute('download') || a.hasAttribute('data-lightbox') || a.hasAttribute('data-no-transition')) return;
    const url = new URL(a.href, location.href);
    if (url.origin !== location.origin) return;
    if (url.pathname === location.pathname && url.search === location.search) return; // same page / hash link
    e.preventDefault();
    gsap.timeline({ onComplete: () => { location.href = url.href; } })
      .set(curtain, { display: 'flex', yPercent: 100 })
      .set(label, { autoAlpha: 0, y: 20 })
      .to(curtain, { yPercent: 0, duration: 0.6, ease: 'expo.inOut' })
      .to(label, { autoAlpha: 1, y: 0, duration: 0.3 }, '-=0.2');
  });
  // Coming back with the browser's back button restores a frozen page: make sure it is uncovered.
  window.addEventListener('pageshow', (e) => { if (e.persisted) gsap.set(curtain, { display: 'none' }); });
}

/* ---------------- Hero intro ---------------- */
function initHero() {
  const parts = $$('[data-hero]').sort((a, b) => Number(a.dataset.hero || 0) - Number(b.dataset.hero || 0));
  if (!parts.length) return;
  const tl = gsap.timeline({ delay: c(0.55, 0.35) });
  parts.forEach((el, i) => {
    const at = i === 0 ? 0 : c('-=0.85', '-=0.55');
    if (el.dataset.heroType === 'split' && !calm) {
      const split = SplitText.create(el, { type: 'lines,words', mask: 'lines', linesClass: 'split-mask' });
      tl.set(el, { autoAlpha: 1 }, at).from(split.words, { yPercent: 115, rotate: 4, duration: 1.3, stagger: 0.06 }, '<');
    } else if (el.dataset.heroType === 'image') {
      tl.fromTo(el, { autoAlpha: 0, scale: c(1.25, 1.06) }, { autoAlpha: 1, scale: 1, duration: c(2.2, 1.2), ease: 'power3.out' }, 0);
    } else {
      tl.fromTo(el, { autoAlpha: 0, y: c(40, 16) }, { autoAlpha: 1, y: 0 }, at);
    }
  });

  // Hero content drifts up and fades as you scroll away
  if (!calm) $$('[data-hero-scroll]').forEach((el) => {
    gsap.to(el, {
      yPercent: -25, opacity: 0, ease: 'none',
      scrollTrigger: { trigger: el.closest('section') ?? el, start: 'top top', end: 'bottom top', scrub: true },
    });
  });
}

/* ---------------- Scroll reveals ---------------- */
function initReveals() {
  $$('[data-reveal]').forEach((el) => {
    let type = el.dataset.reveal || 'up';
    // Calm pages: no word-by-word or clip-wipe reveals, just a gentle fade-up.
    if (calm && (type === 'split' || type === 'clip')) type = 'up';
    const delay = Number(el.dataset.revealDelay || 0);
    const st = { trigger: el, start: 'top 88%', once: true };

    switch (type) {
      case 'stagger': {
        gsap.set(el, { autoAlpha: 1 });
        // Explicit end values (not gsap.from): children with CSS transitions would otherwise be read mid-transition and stay hidden.
        gsap.fromTo(el.children, { autoAlpha: 0, y: c(50, 18) }, {
          autoAlpha: 1, y: 0, stagger: c(0.09, 0.05), delay, scrollTrigger: st,
          onComplete: () => { gsap.set(el.children, { clearProps: 'transform,translate,opacity,visibility' }); },
        });
        break;
      }
      case 'split': {
        const split = SplitText.create(el, { type: 'lines,words', mask: 'lines', linesClass: 'split-mask' });
        gsap.set(el, { autoAlpha: 1 });
        gsap.from(split.words, { yPercent: 115, duration: 1.2, stagger: 0.04, delay, scrollTrigger: st });
        break;
      }
      case 'clip': {
        const img = el.querySelector('img');
        gsap.fromTo(el, { autoAlpha: 1, clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.4, ease: 'expo.inOut', delay, scrollTrigger: st });
        if (img) gsap.from(img, { scale: 1.35, duration: 1.8, ease: 'expo.out', delay, scrollTrigger: st });
        break;
      }
      default: {
        const from: gsap.TweenVars = { autoAlpha: 0 };
        if (type === 'up') from.y = c(50, 18);
        if (type === 'left') from.x = c(-60, -20);
        if (type === 'right') from.x = c(60, 20);
        if (type === 'scale') from.scale = c(0.9, 0.97);
        gsap.fromTo(el, from, { autoAlpha: 1, x: 0, y: 0, scale: 1, delay, scrollTrigger: st });
      }
    }
  });
}

/* ---------------- Number counters ---------------- */
function initCounters() {
  $$('[data-count]').forEach((el) => {
    const m = el.textContent!.trim().match(/^(\D*)([\d,]+)(.*)$/);
    if (!m) return;
    const [, pre, num, post] = m;
    const target = Number(num.replace(/,/g, ''));
    const obj = { v: 0 };
    el.textContent = `${pre}0${post}`;
    gsap.to(obj, {
      v: target, duration: c(2, 1.2), ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 90%', once: true },
      onUpdate: () => { el.textContent = `${pre}${Math.round(obj.v).toLocaleString('en-IN')}${post}`; },
    });
  });
}

/* ---------------- Parallax ---------------- */
function initParallax() {
  $$('[data-parallax]').forEach((el) => {
    const amount = Number(el.dataset.parallax || 0.15) * 100 * c(1, 0.35);
    gsap.fromTo(el, { yPercent: -amount / 2 }, {
      yPercent: amount / 2, ease: 'none',
      scrollTrigger: { trigger: el.parentElement ?? el, start: 'top bottom', end: 'bottom top', scrub: true },
    });
  });
}

/* ---------------- Vertical progress lines (e.g. SuperHalfs calendar) ---------------- */
function initTimelineLines() {
  $$('[data-timeline-line]').forEach((line) => {
    const box = line.closest('ol, ul, section') ?? line;
    gsap.fromTo(line, { scaleY: 0 }, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: box, start: 'top 70%', end: 'bottom 70%', scrub: true } });
  });
}

/* ---------------- Scroll-scrubbed statement text ---------------- */
function initScrubWords() {
  $$('[data-scrub-words]').forEach((el) => {
    const split = SplitText.create(el, { type: 'words' });
    gsap.fromTo(split.words, { opacity: 0.15 }, {
      opacity: 1, stagger: 0.1, ease: 'none',
      scrollTrigger: { trigger: el, start: 'top 80%', end: 'bottom 45%', scrub: true },
    });
  });
}

/* ---------------- Horizontal pinned scroller ---------------- */
function initHorizontal() {
  const mm = gsap.matchMedia();
  $$('[data-hscroll]').forEach((section) => {
    const track = section.querySelector<HTMLElement>('[data-hscroll-track]');
    const bar = section.querySelector<HTMLElement>('[data-hscroll-bar]');
    if (!track) return;
    mm.add('(min-width: 1024px)', () => {
      const distance = () => Math.max(0, track.scrollWidth - track.clientWidth);
      const tween = gsap.to(track, {
        x: () => -distance(), ease: 'none',
        scrollTrigger: {
          trigger: section, start: 'top top', end: () => `+=${distance()}`,
          pin: true, scrub: 0.8, invalidateOnRefresh: true, anticipatePin: 1,
          onUpdate: (self) => bar && gsap.set(bar, { scaleX: self.progress }),
        },
      });
      // Cards inside tilt slightly with the scroll velocity
      const cards = $$(':scope > *', track);
      const skew = gsap.quickTo(cards, 'skewX', { duration: 0.5, ease: 'power3' });
      const st = tween.scrollTrigger!;
      const onTick = () => { skew(gsap.utils.clamp(-6, 6, st.getVelocity() / -400)); };
      gsap.ticker.add(onTick);
      return () => { gsap.ticker.remove(onTick); gsap.set(cards, { skewX: 0 }); };
    });
  });
}

/* ---------------- Marquee ---------------- */
function initMarquee() {
  $$('[data-marquee]').forEach((m) => {
    const track = m.querySelector<HTMLElement>('[data-marquee-track]');
    if (!track) return;
    const dir = m.dataset.marquee === 'reverse' ? 1 : -1;
    const loop = gsap.fromTo(track, { xPercent: dir === -1 ? 0 : -50 }, { xPercent: dir === -1 ? -50 : 0, duration: Number(m.dataset.speed || 40), ease: 'none', repeat: -1 });
    // Speeds up while you scroll, then eases back
    let boost: gsap.core.Timeline | undefined;
    ScrollTrigger.create({
      trigger: m, start: 'top bottom', end: 'bottom top',
      onUpdate: (self) => {
        const v = gsap.utils.clamp(1, 5, Math.abs(self.getVelocity()) / 250);
        boost?.kill();
        boost = gsap.timeline().to(loop, { timeScale: v, duration: 0.2 }).to(loop, { timeScale: 1, duration: 1.2 });
      },
    });
  });
}

/* ---------------- Hero slideshow ---------------- */
function initSlideshow() {
  $$('[data-slideshow]').forEach((show) => {
    const slides = $$('[data-slide]', show);
    const dots = $$('[data-slide-dot]');
    if (slides.length < 2) return;
    gsap.set(slides, { autoAlpha: 0 });
    gsap.set(slides[0], { autoAlpha: 1 });
    let i = 0;
    const kenBurns = (s: HTMLElement) => gsap.fromTo(s.querySelector('img'), { scale: 1.12 }, { scale: 1, duration: 7, ease: 'none' });
    const setDot = (n: number) => dots.forEach((d, k) => d.toggleAttribute('data-active', k === n));
    kenBurns(slides[0]); setDot(0);
    const next = () => {
      const cur = slides[i];
      i = (i + 1) % slides.length;
      const nxt = slides[i];
      gsap.set(nxt, { zIndex: 2 }); gsap.set(cur, { zIndex: 1 });
      gsap.fromTo(nxt, { autoAlpha: 0, clipPath: 'inset(0% 0% 0% 100%)' }, { autoAlpha: 1, clipPath: 'inset(0% 0% 0% 0%)', duration: 1.4, ease: 'expo.inOut', onComplete: () => gsap.set(cur, { autoAlpha: 0 }) });
      kenBurns(nxt); setDot(i);
    };
    gsap.delayedCall(6, function cycle() { next(); gsap.delayedCall(6, cycle); });
  });
}

/* ---------------- Magnetic buttons ---------------- */
function initMagnetic() {
  if (!finePointer) return;
  $$('[data-magnetic]').forEach((el) => {
    const x = gsap.quickTo(el, 'x', { duration: 0.6, ease: 'elastic.out(1, 0.4)' });
    const y = gsap.quickTo(el, 'y', { duration: 0.6, ease: 'elastic.out(1, 0.4)' });
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      x((e.clientX - r.left - r.width / 2) * 0.3);
      y((e.clientY - r.top - r.height / 2) * 0.4);
    });
    el.addEventListener('pointerleave', () => { x(0); y(0); });
  });
}

/* ---------------- Header: hide on scroll down, show on scroll up ---------------- */
function initHeader() {
  const header = document.querySelector<HTMLElement>('[data-header]');
  if (!header) return;
  const show = gsap.to(header, { yPercent: -110, duration: 0.45, ease: 'power3.inOut', paused: true }).reverse();
  ScrollTrigger.create({
    start: 0, end: 'max',
    onUpdate: (self) => {
      if (document.body.hasAttribute('data-menu-open')) return;
      if (self.direction === 1 && self.scroll() > 300) show.play(); else show.reverse();
    },
  });
}

/* ---------------- Scroll progress bar ---------------- */
function initProgress() {
  const bar = document.querySelector('[data-progress]');
  if (!bar) return;
  gsap.to(bar, { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: 0.3 } });
}

/* ---------------- Mobile menu (works with or without motion) ---------------- */
function initMobileMenu() {
  const menu = document.querySelector<HTMLElement>('[data-menu]');
  const openBtn = document.querySelector<HTMLButtonElement>('[data-menu-open]');
  const closeBtn = document.querySelector<HTMLButtonElement>('[data-menu-close]');
  if (!menu || !openBtn || !closeBtn) return;
  const links = $$('[data-menu-item]', menu);
  let tl: gsap.core.Timeline | null = null;
  const setOpen = (open: boolean) => {
    openBtn.setAttribute('aria-expanded', String(open));
    document.body.toggleAttribute('data-menu-open', open);
    if (open) { window.__lenis?.stop(); menu.hidden = false; } else window.__lenis?.start();
    if (reduce) { menu.hidden = !open; (open ? closeBtn : openBtn).focus(); return; }
    tl?.kill();
    if (open) {
      tl = gsap.timeline()
        .fromTo(menu, { clipPath: 'circle(0% at 100% 0%)' }, { clipPath: 'circle(150% at 100% 0%)', duration: 0.9, ease: 'expo.inOut' })
        .fromTo(links, { yPercent: 100, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, stagger: 0.06, duration: 0.8 }, '-=0.45');
      closeBtn.focus();
    } else {
      tl = gsap.timeline({ onComplete: () => { menu.hidden = true; } })
        .to(menu, { clipPath: 'circle(0% at 100% 0%)', duration: 0.6, ease: 'expo.inOut' });
      openBtn.focus();
    }
  };
  openBtn.addEventListener('click', () => setOpen(true));
  closeBtn.addEventListener('click', () => setOpen(false));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !menu.hidden) setOpen(false); });
}
