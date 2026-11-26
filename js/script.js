/* NAVIGATION BAR: solid background after scrolling */
const navbar = document.getElementById('nav-fixed');
const navbarHeightPx = 90;

function updateNavbar() {
  navbar.classList.toggle('scrolled', window.scrollY > navbarHeightPx);
}
window.addEventListener('scroll', updateNavbar, { passive: true });
updateNavbar();

/* EXPERIENCE TABS (accessible: click, Enter/Space, arrow keys) */
const tabs = Array.from(document.querySelectorAll('.wrapper_left [role="tab"]'));

function selectTab(tab, moveFocus) {
  tabs.forEach(t => {
    const selected = t === tab;
    t.classList.toggle('active', selected);
    t.setAttribute('aria-selected', String(selected));
    t.tabIndex = selected ? 0 : -1;
    document.getElementById(t.getAttribute('aria-controls')).hidden = !selected;
  });
  if (moveFocus) tab.focus();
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

/* FOOTER YEAR */
document.getElementById('year').textContent = new Date().getFullYear();
