/* NAVIGATION BAR: solid background after scrolling */
const navbar = document.getElementById('nav-fixed');
const navbarHeightPx = 90;

function updateNavbar() {
  navbar.classList.toggle('scrolled', window.scrollY > navbarHeightPx);
}
window.addEventListener('scroll', updateNavbar, { passive: true });
updateNavbar();

/* STICKY BARS: the glass bars sit right under the header, whose height changes with the breakpoints */
const siteHeader = document.querySelector('header');
let barTop = 0;

function setBarTop() {
  barTop = (parseFloat(getComputedStyle(siteHeader).top) || 0) + siteHeader.offsetHeight + 8;
  document.documentElement.style.setProperty('--bar-top', barTop + 'px');
}
setBarTop();
if ('ResizeObserver' in window) new ResizeObserver(setBarTop).observe(siteHeader);
else window.addEventListener('resize', setBarTop);

/* EXPERIENCE TABS (accessible: click, Enter/Space, arrow keys) */
const tabs = Array.from(document.querySelectorAll('.wrapper_left [role="tab"]'));
const tabBar = document.querySelector('.wrapper_left');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function selectTab(tab, moveFocus) {
  tabs.forEach(t => {
    const selected = t === tab;
    t.classList.toggle('active', selected);
    t.setAttribute('aria-selected', String(selected));
    t.tabIndex = selected ? 0 : -1;
    document.getElementById(t.getAttribute('aria-controls')).hidden = !selected;
  });
  if (moveFocus) tab.focus({ preventScroll: true });

  // On small screens the bar scrolls sideways: centre the chosen tab
  tabBar.scrollTo({
    left: tab.offsetLeft - (tabBar.clientWidth - tab.offsetWidth) / 2,
    behavior: reduceMotion ? 'auto' : 'smooth'
  });

  // If the bar is stuck under the header, start the new panel from its top
  const wrapper = tabBar.parentElement;
  const barStart = wrapper.getBoundingClientRect().top + wrapper.clientTop + parseFloat(getComputedStyle(wrapper).paddingTop);
  if (barStart < barTop) window.scrollBy({ top: barStart - barTop, behavior: 'instant' });
}

tabs.forEach((tab, i) => {
  tab.addEventListener('click', () => selectTab(tab, false));
  tab.addEventListener('keydown', e => {
    let next = null;
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') next = tabs[(i + 1) % tabs.length];
    if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') next = tabs[(i - 1 + tabs.length) % tabs.length];
    if (e.key === 'Home') next = tabs[0];
    if (e.key === 'End') next = tabs[tabs.length - 1];
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); selectTab(tab, false); return; }
    if (next) { e.preventDefault(); selectTab(next, true); }
  });
});

/* NAVIGATION BAR MOBILE */
const hamburger = document.querySelector('.hamburger');
const navMenu = document.querySelector('.nav-menu');

function setMenu(open) {
  hamburger.classList.toggle('active', open);
  navMenu.classList.toggle('active', open);
  hamburger.setAttribute('aria-expanded', String(open));
  hamburger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
}

hamburger.addEventListener('click', () => setMenu(!navMenu.classList.contains('active')));
document.querySelectorAll('.nav-link').forEach(link => link.addEventListener('click', () => setMenu(false)));
document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

/* DARK MODE: the script in the <head> sets the theme before the page draws; this runs the button */
const themeToggle = document.querySelector('.theme-toggle');
const systemDark = window.matchMedia('(prefers-color-scheme: dark)');

function savedTheme() {
  try { return localStorage.getItem('portfolio-theme'); } catch (e) { return null; }
}

function setTheme(theme) {
  const root = document.documentElement;
  root.classList.add('theme-switching');
  root.dataset.theme = theme;
  themeToggle.setAttribute('aria-pressed', String(theme === 'dark'));
  root.getBoundingClientRect();       // apply the colours before transitions come back
  root.classList.remove('theme-switching');
}

// The visitor's own choice wins; without one, follow the system
function syncTheme() {
  setTheme(savedTheme() || (systemDark.matches ? 'dark' : 'light'));
}
syncTheme();
systemDark.addEventListener('change', syncTheme);
// Going back can show a stored copy of the page with the old theme
window.addEventListener('pageshow', e => { if (e.persisted) syncTheme(); });

themeToggle.addEventListener('click', () => {
  const theme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  try { localStorage.setItem('portfolio-theme', theme); } catch (e) { /* private mode: the choice lasts for this page */ }
  setTheme(theme);
});

/* FOOTER YEAR */
document.getElementById('year').textContent = new Date().getFullYear();

/* SCROLL REVEAL: each section fades up once; skipped for visitors who prefer reduced motion */
if (!reduceMotion && 'IntersectionObserver' in window) {
  const revealItems = document.querySelectorAll(
    '#about, #experience, #work, footer, ' +
    '.cs-facts, .cs-section:not(#decisions), #decisions > h2, #decisions > p, .cs-decision, .cs-signoff'
  );
  const show = (item, animate) => {
    revealer.unobserve(item);
    if (!animate) {
      item.style.transition = 'none';   // the base stylesheet animates everything
      item.classList.remove('reveal', 'is-visible');
      item.getBoundingClientRect();     // apply it before the jump is measured
      item.style.transition = '';
      return;
    }
    item.classList.add('is-visible');
    item.addEventListener('transitionend', e => {
      if (e.target === item && e.propertyName === 'transform') item.classList.remove('reveal', 'is-visible');
    });
  };
  const revealer = new IntersectionObserver(entries => {
    entries.forEach(entry => { if (entry.isIntersecting) show(entry.target, true); });
  }, { rootMargin: '0px 0px -12% 0px' });

  // A section you jump to is shown at once, so the jump lands in the right place
  const showTarget = hash => {
    const target = hash.length > 1 && document.getElementById(hash.slice(1));
    if (!target) return;
    revealItems.forEach(item => {
      if (item.contains(target) || target.contains(item)) show(item, false);
    });
  };

  revealItems.forEach(item => { item.classList.add('reveal'); revealer.observe(item); });
  showTarget(location.hash);
  document.querySelectorAll('a[href^="#"]').forEach(link =>
    link.addEventListener('click', () => showTarget(link.getAttribute('href'))));
}
