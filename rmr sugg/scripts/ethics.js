// Ethics page interactions: timeline + accordion
// Works within the SPA: re-initialises whenever the ethics section becomes visible.

(function () {
  function initEthics() {
    const timeline = document.getElementById('timeline');
    if (!timeline || timeline.dataset.ethicsInit) return;
    timeline.dataset.ethicsInit = 'true';

    const nodes = timeline.querySelectorAll('.timeline-node');
    const details = timeline.querySelectorAll('.timeline-details .detail');

    function activate(step) {
      nodes.forEach(n => n.classList.toggle('active', n.dataset.step === String(step)));
      details.forEach(d => d.classList.toggle('active', d.id === `step-${step}`));
      const activeNode = [...nodes].find(n => n.dataset.step === String(step));
      if (activeNode) { activeNode.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' }); }
    }

    activate(1);

    nodes.forEach(n => {
      const step = n.dataset.step;
      n.addEventListener('click', () => activate(step));
      n.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); activate(step); }
      });
    });

    // Mobile accordion
    function setupAccordion() {
      if (window.innerWidth <= 700) {
        details.forEach(d => {
          if (!d.previousElementSibling || !d.previousElementSibling.classList.contains('mobile-toggle')) {
            const header = document.createElement('button');
            header.type = 'button';
            header.className = 'mobile-toggle';
            header.innerText = d.querySelector('h3').innerText;
            header.addEventListener('click', () => {
              const open = d.classList.toggle('active');
              header.setAttribute('aria-expanded', open ? 'true' : 'false');
              details.forEach(x => { if (x !== d) x.classList.remove('active'); });
            });
            d.parentNode.insertBefore(header, d);
          }
        });
        details.forEach(d => d.classList.remove('active'));
      }
    }

    setupAccordion();
    window.addEventListener('resize', () => setupAccordion());

    // 'Discover How Ours Are' smooth scroll to #dd-framework
    const exploreBtn = document.getElementById('explore-framework');
    if (exploreBtn) {
      exploreBtn.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector('#dd-framework');
        if (target) target.scrollIntoView({ behavior: 'smooth' });
      });
    }
  }

  // Run on DOMContentLoaded (handles direct #ethics URL loads)
  document.addEventListener('DOMContentLoaded', function () {
    // If ethics section is already visible on load, init immediately
    const ethicsSection = document.getElementById('ethics');
    if (ethicsSection && !ethicsSection.classList.contains('hidden')) {
      initEthics();
    }
  });

  // Also re-run whenever the ethics section is shown via the SPA router.
  // main.js calls history.pushState when switching sections; we listen for
  // that via popstate AND via a MutationObserver on the ethics div's class list.
  document.addEventListener('DOMContentLoaded', function () {
    const ethicsSection = document.getElementById('ethics');
    if (!ethicsSection) return;

    const mo = new MutationObserver(function (mutations) {
      mutations.forEach(function (m) {
        if (m.attributeName === 'class' && !ethicsSection.classList.contains('hidden')) {
          // Reset init flag so accordion can be rebuilt if needed
          const timeline = document.getElementById('timeline');
          if (timeline) delete timeline.dataset.ethicsInit;
          initEthics();
        }
      });
    });

    mo.observe(ethicsSection, { attributes: true });
  });
})();