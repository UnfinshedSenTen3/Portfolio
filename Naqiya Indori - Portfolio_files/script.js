'use strict';

const themeToggle = document.querySelector('.theme-toggle');
const themeIcon = document.querySelector('.theme-icon');
const themeLabel = document.querySelector('.theme-label');
const root = document.documentElement;

const savedTheme = localStorage.getItem('naqiya-portfolio-theme');
if (savedTheme === 'dark' || savedTheme === 'light') {
  root.dataset.theme = savedTheme;
}

function updateThemeControl() {
  const dark = root.dataset.theme === 'dark';
  themeIcon.textContent = dark ? '☀' : '☾';
  themeLabel.textContent = dark ? 'Light mode' : 'Dark mode';
  themeToggle.setAttribute('aria-label', `Switch to ${dark ? 'light' : 'dark'} theme`);
  document.querySelector('meta[name="theme-color"]').content = dark ? '#171a18' : '#f7f7f3';
}

updateThemeControl();
themeToggle.addEventListener('click', () => {
  root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  localStorage.setItem('naqiya-portfolio-theme', root.dataset.theme);
  updateThemeControl();
});

const scrollPositionKey = `naqiya-portfolio-scroll:${location.pathname}`;
let scrollSaveFrame = 0;

function saveScrollPosition() {
  sessionStorage.setItem(scrollPositionKey, String(window.scrollY));
}

window.addEventListener('scroll', () => {
  if (scrollSaveFrame) return;
  scrollSaveFrame = requestAnimationFrame(() => {
    saveScrollPosition();
    scrollSaveFrame = 0;
  });
}, { passive: true });
window.addEventListener('pagehide', saveScrollPosition);

const navigationEntry = performance.getEntriesByType('navigation')[0];
if (navigationEntry?.type === 'reload') {
  history.scrollRestoration = 'manual';
  window.addEventListener('pageshow', () => {
    const storedPosition = sessionStorage.getItem(scrollPositionKey);
    if (storedPosition === null) return;
    const savedPosition = Number(storedPosition);
    if (!Number.isFinite(savedPosition)) return;
    const previousBehavior = root.style.scrollBehavior;
    root.style.scrollBehavior = 'auto';
    window.scrollTo(0, savedPosition);
    requestAnimationFrame(() => {
      root.style.scrollBehavior = previousBehavior;
    });
  }, { once: true });
} else {
  history.scrollRestoration = 'auto';
}

document.querySelectorAll('[data-carousel]').forEach((carousel) => {
  const slides = [...carousel.querySelectorAll('.project-shots img')];
  const status = carousel.querySelector('.carousel-status');
  let current = 0;

  carousel.querySelectorAll('[data-direction]').forEach((button) => {
    button.addEventListener('click', () => {
      current = (current + (button.dataset.direction === 'next' ? 1 : -1) + slides.length) % slides.length;
      slides.forEach((slide, index) => {
        slide.hidden = index !== current;
      });
      status.textContent = `${current + 1} / ${slides.length}`;
    });
  });
});
