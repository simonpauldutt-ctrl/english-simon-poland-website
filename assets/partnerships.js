const form = document.getElementById('partnership-form');
const verification = document.getElementById('partnership-verification');
const errorMessage = document.getElementById('partnership-error');
const successMessage = document.getElementById('partnership-success');
const submit = form.querySelector('button[type="submit"]');
let verificationId;
let attempts = 0;

function showError(polish, english) {
  errorMessage.textContent = current === 'pl' ? polish : english;
  errorMessage.hidden = false;
}

function renderVerification() {
  if (window.turnstile) {
    verificationId = window.turnstile.render(verification, {
      sitekey: '0x4AAAAAAFprPT9_XqYmJFry',
      theme: 'dark',
      size: 'flexible'
    });
  } else if (++attempts < 30) {
    setTimeout(renderVerification, 250);
  }
}
renderVerification();

form.addEventListener('submit', async event => {
  event.preventDefault();
  errorMessage.hidden = true;
  const data = new FormData(form);
  if (!data.get('cf-turnstile-response')) {
    showError('Poczekaj na zakończenie weryfikacji i spróbuj ponownie.', 'Wait for verification to finish and try again.');
    return;
  }
  submit.disabled = true;
  try {
    const response = await fetch(form.action, {method: 'POST', body: data, headers: {Accept: 'application/json'}});
    if (!response.ok) throw new Error('Partnership enquiry rejected');
    successMessage.hidden = false;
    form.hidden = true;
  } catch {
    showError('Nie udało się wysłać zgłoszenia. Spróbuj ponownie.', 'Your enquiry could not be sent. Please try again.');
    if (verificationId !== undefined) window.turnstile.reset(verificationId);
  } finally {
    submit.disabled = false;
  }
});

const audience = document.querySelector('.partnerships-total')?.closest('section');
const challenge = document.querySelector('[data-audience-counter]');
function observeCounters(target, selector, threshold) {
  if (!target || !('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const observer = new IntersectionObserver(entries => {
    if (!entries.some(entry => entry.isIntersecting)) return;
    observer.disconnect();

    const language = document.documentElement.lang;
    const counters = Array.from(target.querySelectorAll(selector), element => ({
      element,
      finalText: element.textContent,
      total: Number(element.textContent.replace(/\D/g, ''))
    }));
    const format = new Intl.NumberFormat(language === 'pl' ? 'pl-PL' : 'en-GB');
    let start;

    function countUp(now) {
      if (document.documentElement.lang !== language) return;
      start ??= now;
      const progress = Math.min((now - start) / 650, 1);
      const eased = 1 - (1 - progress) ** 3;
      for (const {element, finalText, total} of counters) {
        element.textContent = progress === 1 ? finalText : format.format(Math.round(total * eased));
      }
      if (progress < 1) requestAnimationFrame(countUp);
    }
    requestAnimationFrame(countUp);
  }, {threshold});
  observer.observe(target);
}
observeCounters(audience, '.partnerships-total strong, .partnerships-count', 0.15);
observeCounters(challenge, '[data-counter-value]', 0.35);
