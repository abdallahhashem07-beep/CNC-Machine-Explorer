export function initNavigation() {
  const navToggle = document.getElementById('nav-toggle');
  const siteNav = document.getElementById('site-nav');
  const navBackdrop = document.getElementById('nav-backdrop');
  const navLinks = document.querySelectorAll('.nav-link');
  const sections = document.querySelectorAll('main section[id]');

  const setMenuState = (open) => {
    if (!navToggle || !siteNav) return;
    siteNav.classList.toggle('open', open);
    document.body.classList.toggle('nav-open', open);
    navToggle.setAttribute('aria-expanded', String(open));
    if (navBackdrop) {
      navBackdrop.classList.toggle('open', open);
    }
  };

  if (navToggle && siteNav) {
    navToggle.addEventListener('click', () => {
      const isOpen = !siteNav.classList.contains('open');
      setMenuState(isOpen);
    });

    if (navBackdrop) {
      navBackdrop.addEventListener('click', () => setMenuState(false));
    }

    navLinks.forEach((link) => {
      link.addEventListener('click', () => setMenuState(false));
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && siteNav.classList.contains('open')) {
        setMenuState(false);
      }
    });
  }

  const updateActiveLink = () => {
    const scrollPos = window.scrollY + 120;

    sections.forEach((section) => {
      const top = section.offsetTop;
      const height = section.offsetHeight;
      const id = section.getAttribute('id');

      if (scrollPos >= top && scrollPos < top + height) {
        navLinks.forEach((link) => {
          link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
        });
      }
    });
  };

  window.addEventListener('scroll', updateActiveLink, { passive: true });
  updateActiveLink();
}