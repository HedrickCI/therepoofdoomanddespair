// RMR Single-Page Application — section navigation + industrial effects
document.addEventListener('DOMContentLoaded', function () {
  console.log('RMR site: scripts loaded');

  // ─────────────────────────────────────────────────────────
  // SPA NAVIGATION
  // ─────────────────────────────────────────────────────────
  const pageSections = document.querySelectorAll('.page-section');
  const navLinks = document.querySelectorAll('[data-section]');

  function showSection(sectionId, scrollTarget) {
    pageSections.forEach(s => s.classList.add('hidden'));

    const target = document.getElementById(sectionId);
    if (target) target.classList.remove('hidden');

    navLinks.forEach(a => {
      a.classList.toggle('active', a.getAttribute('data-section') === sectionId);
    
  // ─────────────────────────────────────────────────────────
  // MOBILE HAMBURGER MENU
  // ─────────────────────────────────────────────────────────
  const burger = document.querySelector('.nav-burger');
  const mobileMenu = document.getElementById('mobile-menu');

  if (burger && mobileMenu) {
    burger.addEventListener('click', function () {
      const isOpen = mobileMenu.classList.toggle('open');
      burger.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      mobileMenu.setAttribute('aria-hidden', isOpen ? 'false' : 'true');
    });

    // Close menu when a link inside it is tapped
    mobileMenu.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        mobileMenu.classList.remove('open');
        burger.setAttribute('aria-expanded', 'false');
        mobileMenu.setAttribute('aria-hidden', 'true');
      });
    });

    // Close on outside tap
    document.addEventListener('click', function (e) {
      if (!burger.contains(e.target) && !mobileMenu.contains(e.target)) {
        mobileMenu.classList.remove('open');
        burger.setAttribute('aria-expanded', 'false');
        mobileMenu.setAttribute('aria-hidden', 'true');
      }
    });
  }

  // Keep mobile menu nav links in sync with active section
  const allNavLinks = document.querySelectorAll('.nav-link, .mobile-menu a[data-section]');
  const _origShowSection = showSection;

});

    history.pushState({ section: sectionId }, '', '#' + sectionId);

    if (scrollTarget) {
      const el = document.getElementById(scrollTarget);
      if (el) {
        requestAnimationFrame(() => el.scrollIntoView({ behavior: 'smooth', block: 'start' }));
        return;
      }
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
    triggerSectionReveal(target);
  }

  document.addEventListener('click', function (e) {
    const a = e.target.closest('[data-section]');
    if (!a) return;
    if (a.hasAttribute('download') || a.target === '_blank') return;
    e.preventDefault();
    const sectionId = a.getAttribute('data-section');
    const hash = a.getAttribute('data-hash') || null;
    showSection(sectionId, hash);
  });

  window.addEventListener('popstate', function (e) {
    const sectionId = (e.state && e.state.section) || hashFromURL() || 'home';
    showSection(sectionId);
  });

  function hashFromURL() {
    const h = location.hash.replace('#', '');
    const ids = [...pageSections].map(s => s.id);
    return ids.includes(h) ? h : 'home';
  }

  const initialSection = hashFromURL();
  showSection(initialSection);

  // ─────────────────────────────────────────────────────────
  // HERO REVEAL
  // ─────────────────────────────────────────────────────────
  const hero = document.querySelector('.hero-content');
  if (hero) { setTimeout(() => hero.classList.add('is-visible'), 200); }

  // ─────────────────────────────────────────────────────────
  // SECTION REVEAL (Intersection Observer)
  // ─────────────────────────────────────────────────────────
  function triggerSectionReveal(container) {
    const root = container || document;
    const sections = root.querySelectorAll('.section');
    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver((entries) => {
        entries.forEach(e => {
          if (e.isIntersecting) {
            e.target.classList.add('is-visible');
            observer.unobserve(e.target);
          }
        });
      }, { threshold: 0.1 });
      sections.forEach(s => observer.observe(s));
    } else {
      sections.forEach(s => s.classList.add('is-visible'));
    }
  }

  const initialEl = document.getElementById(initialSection);
  if (initialEl) triggerSectionReveal(initialEl);

  // ─────────────────────────────────────────────────────────
  // HERO BACKGROUND — lazy load + subtle parallax
  // ─────────────────────────────────────────────────────────
  const heroBg = document.querySelector('.hero-bg');
  if (heroBg) {
    const heroSrc = heroBg.getAttribute('data-bg');
    if (heroSrc) {
      const img = new Image();
      img.src = heroSrc;
      img.onload = () => {
        heroBg.style.backgroundImage = `url('${heroSrc}')`;
      };
    }

    let lastY = 0, ticking = false;
    function onScroll() {
      lastY = window.scrollY;
      if (!ticking) {
        requestAnimationFrame(() => {
          const offset = Math.max(0, Math.min(80, lastY * 0.12));
          heroBg.style.backgroundPosition = `center calc(40% + ${offset}px)`;
          ticking = false;
        });
        ticking = true;
      }
    }
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  // ─────────────────────────────────────────────────────────
  // IN-PAGE ANCHOR HANDLING (non-section hashes)
  // ─────────────────────────────────────────────────────────
  document.addEventListener('click', function (e) {
    const a = e.target.closest('a');
    if (!a) return;
    if (a.hasAttribute('data-section')) return;
    if (a.hasAttribute('download') || a.target === '_blank' || a.getAttribute('href')?.startsWith('mailto:')) return;

    let href = a.getAttribute('href') || '';
    try {
      const url = new URL(href, location.href);
      if (url.origin === location.origin && url.hash) {
        const hashId = url.hash.slice(1);
        const asPageSection = document.querySelector(`.page-section#${hashId}`);
        if (asPageSection) {
          e.preventDefault();
          showSection(hashId);
          return;
        }
        if (url.pathname === location.pathname) {
          const target = document.getElementById(hashId) || document.querySelector(`[name="${hashId}"]`);
          if (target) {
            e.preventDefault();
            target.scrollIntoView({ behavior: 'smooth', block: 'start' });
            target.setAttribute('tabindex', '-1');
            target.focus({ preventScroll: true });
            setTimeout(() => { if (target.getAttribute('tabindex') === '-1') target.removeAttribute('tabindex'); }, 1200);
          }
        }
      }
    } catch (err) { /* ignore */ }
  }, { passive: false });

  // ─────────────────────────────────────────────────────────
  // LAZY LOAD BACKGROUND IMAGES (data-bg)
  // ─────────────────────────────────────────────────────────
  const bgElements = document.querySelectorAll('[data-bg]');
  if ('IntersectionObserver' in window) {
    const bgObserver = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          const el = e.target;
          const src = el.getAttribute('data-bg');
          if (src) {
            const img = new Image();
            img.src = src;
            img.onload = () => {
              el.style.backgroundImage = `linear-gradient(180deg, rgba(5,8,15,0.12), rgba(5,8,15,0.08)), url('${src}')`;
              bgObserver.unobserve(el);
            };
          }
        }
      });
    }, { threshold: 0.15 });
    bgElements.forEach(el => bgObserver.observe(el));
  } else {
    bgElements.forEach(el => {
      const src = el.getAttribute('data-bg');
      if (src) el.style.backgroundImage = `linear-gradient(180deg, rgba(5,8,15,0.12), rgba(5,8,15,0.08)), url('${src}')`;
    });
  }

  // ─────────────────────────────────────────────────────────
  // COUNTER ANIMATION — animates numbers when visible
  // Looks for elements with data-count attribute
  // ─────────────────────────────────────────────────────────
  function animateCounter(el) {
    const target = parseInt(el.getAttribute('data-count'), 10);
    const duration = 1400;
    const start = performance.now();
    function step(now) {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      // Ease-out
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.floor(eased * target).toLocaleString();
      if (progress < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  if ('IntersectionObserver' in window) {
    const counterObserver = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting && !e.target.dataset.counted) {
          e.target.dataset.counted = 'true';
          animateCounter(e.target);
          counterObserver.unobserve(e.target);
        }
      });
    }, { threshold: 0.5 });
    document.querySelectorAll('[data-count]').forEach(el => counterObserver.observe(el));
  }

  // ─────────────────────────────────────────────────────────
  // HEADER — add scrolled class for stronger background
  // ─────────────────────────────────────────────────────────
  const header = document.querySelector('.site-header');
  if (header) {
    function onHeaderScroll() {
      header.classList.toggle('scrolled', window.scrollY > 40);
    }
    window.addEventListener('scroll', onHeaderScroll, { passive: true });
  }

  // ─────────────────────────────────────────────────────────
  // CARD tilt effect — subtle 3D on mouse move
  // ─────────────────────────────────────────────────────────
  document.querySelectorAll('.card').forEach(card => {
    card.addEventListener('mousemove', function (e) {
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      card.style.transform = `translateY(-6px) rotateX(${-y * 5}deg) rotateY(${x * 5}deg)`;
    });
    card.addEventListener('mouseleave', function () {
      card.style.transform = '';
    });
  });
});