/* =========================================================
   Case study pages: before/after compare, section index
   ========================================================= */

/* BEFORE/AFTER COMPARE (native range input: mouse, touch and keyboard) */
document.querySelectorAll('[data-compare]').forEach(figure => {
  const stage = figure.querySelector('.cs-compare__stage');
  const range = figure.querySelector('.cs-compare__range');
  if (!stage || !range) return;

  const update = () => {
    stage.style.setProperty('--pos', range.value + '%');
    range.setAttribute('aria-valuetext', range.value + ' percent old site');
  };
  range.addEventListener('input', update);
  update();
  figure.classList.add('is-ready');
});

/* SECTION INDEX: mark the section in view and keep it visible in the bar */
const indexLinks = Array.from(document.querySelectorAll('.cs-index a'));
const sections = indexLinks
  .map(link => document.querySelector(link.getAttribute('href')))
  .filter(Boolean);

if ('IntersectionObserver' in window && sections.length) {
  const bar = document.querySelector('.cs-index');
  const smooth = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const setCurrent = id => {
    indexLinks.forEach(link => {
      const on = link.getAttribute('href') === '#' + id;
      if (on) {
        link.setAttribute('aria-current', 'true');
        // On smaller screens the bar scrolls sideways: centre the current link
        if (bar && bar.scrollWidth > bar.clientWidth) {
          const left = link.offsetLeft - (bar.clientWidth - link.offsetWidth) / 2;
          bar.scrollTo({ left, behavior: smooth ? 'smooth' : 'auto' });
        }
      } else {
        link.removeAttribute('aria-current');
      }
    });
  };
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => { if (entry.isIntersecting) setCurrent(entry.target.id); });
  }, { rootMargin: '-25% 0px -70% 0px' });
  sections.forEach(section => observer.observe(section));
}
