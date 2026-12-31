
// Capture the arrival source in this page only. Never send full URLs or click IDs.
function enquiryArrival(search, referrer, siteHostname) {
  const params = new URLSearchParams(search);
  const fields = {};
  for (const [parameter, field] of [
    ['utm_source', 'lead_source'],
    ['utm_medium', 'lead_medium'],
    ['utm_campaign', 'lead_campaign'],
    ['utm_content', 'lead_content'],
  ]) {
    const value = params.get(parameter)?.trim().toLowerCase();
    if (value && /^[a-z0-9][a-z0-9_-]{0,63}$/.test(value)) fields[field] = value;
  }
  if (fields.lead_source) return { ...fields, lead_attribution: 'campaign_tag' };

  let hostname = '';
  try {
    const url = new URL(referrer);
    if (url.protocol === 'https:' || url.protocol === 'http:') {
      hostname = url.hostname.replace(/^www\./, '');
    }
  } catch {
    // A browser may omit the referrer.
  }

  if (params.get('gclid')) return { lead_source: 'google_ads', lead_attribution: 'click_indicator' };
  if (hostname && hostname !== siteHostname.replace(/^www\./, '')) {
    if (/(^|\.)facebook\.com$/.test(hostname) || hostname === 'fb.com') {
      return { lead_source: 'facebook', lead_attribution: 'referrer' };
    }
    if (/(^|\.)instagram\.com$/.test(hostname)) {
      return { lead_source: 'instagram', lead_attribution: 'referrer' };
    }
    if (/^(?:[a-z0-9-]+\.)*google\.(?:com|pl|co\.uk|com\.pl)$/.test(hostname)) {
      return { lead_source: 'google', lead_attribution: 'referrer' };
    }
    return { lead_source: 'other_referral', lead_attribution: 'referrer' };
  }
  if (params.get('fbclid')) return { lead_source: 'meta', lead_attribution: 'click_indicator' };
  return { lead_source: 'unknown', lead_attribution: 'unavailable' };
}

const enquirySource = enquiryArrival(location.search, document.referrer, location.hostname);

function enquiryFormData(form) {
  const data = new FormData(form);
  for (const [name, value] of Object.entries(enquirySource)) data.set(name, value);
  return data;
}

document.getElementById('year').textContent = Math.max(2027, new Date().getFullYear());
const individualDialog=document.getElementById('individual-dialog');const businessDialog=document.getElementById('business-dialog');document.querySelectorAll('.programme-open').forEach(button=>button.addEventListener('click',()=>{document.getElementById('individual-package').value=button.dataset.package;individualDialog.showModal();renderIndividualTurnstile()}));document.querySelector('.business-open').addEventListener('click',()=>{businessDialog.showModal();renderBusinessTurnstile()});document.querySelectorAll('.enquiry-dialog').forEach(dialog=>{dialog.querySelector('.dialog-close').addEventListener('click',()=>dialog.close());dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()})});

let individualWidget;function renderIndividualTurnstile(){if(!window.turnstile){setTimeout(()=>{if(individualDialog.open)renderIndividualTurnstile()},300);return}if(individualWidget===undefined){individualWidget=turnstile.render('#individual-turnstile',{sitekey:'0x4AAAAAAFprPT9_XqYmJFry',theme:'dark',size:'compact'})}else{turnstile.reset(individualWidget)}}

function validIndividualPhone(value) {
  const phone = value.trim();
  if (phone.length > 40 || !/^(?:\+|00)?(?:[0-9]|\([0-9]+\))(?:[0-9 .\u00a0\u202f-]|\([0-9]+\))*$/.test(phone)) return false;
  const international = phone.startsWith('+') || phone.startsWith('00');
  const digits = phone.replace(/^(?:\+|00)/, '').replace(/\D/g, '');
  return digits.length >= 7 && digits.length <= 15 && /[1-9]/.test(digits) && (!international || digits[0] !== '0');
}

const individualPhone = document.getElementById('individual-phone');
individualPhone.addEventListener('input', () => individualPhone.setCustomValidity(''));

const enquiryForm=individualDialog.querySelector('form');const enquirySuccess=individualDialog.querySelector('.submission-success');const enquiryError=individualDialog.querySelector('.submission-error');individualDialog.addEventListener('close',()=>{if(!enquirySuccess.hidden){enquiryForm.hidden=false;enquirySuccess.hidden=true;enquiryError.hidden=true}});enquiryForm.addEventListener('submit',async event=>{event.preventDefault();
  if (!validIndividualPhone(individualPhone.value)) {
    individualPhone.setCustomValidity(current === 'pl'
      ? 'Wpisz poprawny numer telefonu (od 7 do 15 cyfr, nie licząc prefiksu 00).'
      : 'Enter a valid phone number (7 to 15 digits, excluding the 00 prefix).');
    individualPhone.reportValidity();
    return;
  }
  individualPhone.value = individualPhone.value.trim();
  const button=enquiryForm.querySelector('button[type=submit]');enquiryError.hidden=true;button.disabled=true;try{const response=await fetch(enquiryForm.action,{method:'POST',body:enquiryFormData(enquiryForm),headers:{'Accept':'application/json'}});if(!response.ok){enquiryError.textContent=response.status===429?(current==='pl'?'Zbyt wiele zapytań. Spróbuj ponownie za chwilę.':'Too many requests. Please wait a moment and try again.'):(current==='pl'?'Nie udało się wysłać zapytania. Sprawdź weryfikację i spróbuj ponownie.':'Your enquiry could not be sent. Check the verification and try again.');enquiryError.hidden=false;if(individualWidget!==undefined)turnstile.reset(individualWidget);return}enquiryForm.reset();enquiryForm.hidden=true;enquirySuccess.hidden=false;}catch(error){enquiryError.textContent=current==='pl'?'Nie udało się wysłać zapytania. Sprawdź połączenie i spróbuj ponownie.':'Your enquiry could not be sent. Check your connection and try again.';enquiryError.hidden=false;if(individualWidget!==undefined)turnstile.reset(individualWidget)}finally{button.disabled=false}});

let businessWidget;function renderBusinessTurnstile(){if(!window.turnstile){setTimeout(()=>{if(businessDialog.open)renderBusinessTurnstile()},300);return}if(businessWidget===undefined){businessWidget=turnstile.render('#business-turnstile',{sitekey:'0x4AAAAAAFprPT9_XqYmJFry',theme:'dark',size:'compact'})}else{turnstile.reset(businessWidget)}}

const companyForm=businessDialog.querySelector('form');const companySuccess=businessDialog.querySelector('.business-success');const companyError=businessDialog.querySelector('.business-error');businessDialog.addEventListener('close',()=>{if(!companySuccess.hidden){companyForm.hidden=false;companySuccess.hidden=true;companyError.hidden=true}});companyForm.addEventListener('submit',async event=>{event.preventDefault();const button=companyForm.querySelector('button[type=submit]');companyError.hidden=true;button.disabled=true;try{const response=await fetch(companyForm.action,{method:'POST',body:enquiryFormData(companyForm),headers:{'Accept':'application/json'}});if(!response.ok){companyError.textContent=response.status===429?(current==='pl'?'Zbyt wiele zapytań. Spróbuj ponownie za chwilę.':'Too many requests. Please wait a moment and try again.'):(current==='pl'?'Nie udało się wysłać zapytania. Sprawdź weryfikację i spróbuj ponownie.':'Your enquiry could not be sent. Check the verification and try again.');companyError.hidden=false;if(businessWidget!==undefined)turnstile.reset(businessWidget);return}companyForm.reset();companyForm.hidden=true;companySuccess.hidden=false}catch(error){companyError.textContent=current==='pl'?'Nie udało się wysłać zapytania. Sprawdź połączenie i spróbuj ponownie.':'Your enquiry could not be sent. Check your connection and try again.';companyError.hidden=false;if(businessWidget!==undefined)turnstile.reset(businessWidget)}finally{button.disabled=false}});

const privacyDialog=document.getElementById("privacy-dialog");document.querySelectorAll(".privacy-open").forEach(button=>button.addEventListener("click",()=>privacyDialog.showModal()));privacyDialog.querySelector(".privacy-close").addEventListener("click",()=>privacyDialog.close());privacyDialog.addEventListener("click",e=>{if(e.target===privacyDialog)privacyDialog.close()});
