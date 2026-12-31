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
