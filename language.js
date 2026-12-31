const switcher = document.querySelector('.language');
const query = new URLSearchParams(location.search);
let current = query.get('lang') === 'en' ? 'en' : 'pl';

function applyLanguage() {
  document.documentElement.lang = current;
  document.querySelectorAll('[data-page-language]').forEach(section => {
    section.hidden = section.dataset.pageLanguage !== current;
  });
  document.querySelectorAll('[data-pl][data-en]').forEach(element => {
    element.textContent = element.dataset[current];
  });
  document.querySelectorAll('[data-language-link]').forEach(link => {
    const href = link.getAttribute('href');
    if (link.hasAttribute('data-checkout-link')) {
      const checkout = new URL(href);
      checkout.searchParams.set('lang', current);
      link.setAttribute('href', checkout.href);
      return;
    }
    const [path, fragment] = href.split('#');
    link.setAttribute('href', path.split('?')[0] + (current === 'en' ? '?lang=en' : '') + (fragment ? '#' + fragment : ''));
  });
  switcher.textContent = current === 'pl' ? 'PL | EN' : 'EN | PL';
}

applyLanguage();
switcher.addEventListener('click', () => {
  current = current === 'pl' ? 'en' : 'pl';
  applyLanguage();
});

const localContactTab = document.querySelector('.site-navigation .site-nav-links a[href="#contact"]');
if (localContactTab) {
  const localHomeTab = document.querySelector('.site-navigation .shop-home-link[href="#home"]');
  function markContactTab() {
    if (location.hash === '#contact') {
      localContactTab.setAttribute('aria-current', 'location');
      localHomeTab?.removeAttribute('aria-current');
    } else {
      localContactTab.removeAttribute('aria-current');
      localHomeTab?.setAttribute('aria-current', 'page');
    }
  }
  markContactTab();
  window.addEventListener('hashchange', markContactTab);
}
