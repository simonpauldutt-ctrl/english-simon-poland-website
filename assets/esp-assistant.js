(() => {
const host = document.createElement('esp-assistant');
const root = host.attachShadow({mode:'open'});
root.innerHTML = "<style>:host{z-index:2147482000;position:fixed;color:#f7ecdb;color-scheme:dark;--gold:#e3c184;--panel:#171619;--ink:#0b0b0c;--text:#f7ecdb;font:18px/1.55 'Cormorant Garamond',Georgia,serif}\n*{box-sizing:border-box}\n\nheader,.top{display:flex;align-items:center;gap:.65rem}\nheader{padding:1rem 5vw;border-bottom:1px solid #6a5331}\nheader img,.top img{width:44px;height:44px;object-fit:contain}\nmain{padding:12vh 5vw}\nh1,h2{font-family:'Cormorant Garamond',Georgia,serif;color:var(--gold);margin:0}\nbutton,a{color:inherit}button{cursor:pointer}\n.launcher,#chat{position:fixed;right:max(12px,env(safe-area-inset-right));bottom:max(12px,env(safe-area-inset-bottom))}\n.launcher,#send{border:0;border-radius:8px;background:var(--gold);color:var(--ink);font-weight:700;padding:.65rem .9rem;min-height:44px}\n#chat{width:min(410px,calc(100vw - 24px));height:min(610px,calc(100dvh - 32px));display:flex;flex-direction:column;background:var(--panel);border:1px solid #8a6c45;border-radius:14px;box-shadow:0 12px 40px #0009;overflow:hidden}\n[hidden]{display:none!important}\n.top{padding:.5rem .75rem;border-bottom:1px solid #6a5331}\n.top h2{flex:1;font-size:1.35rem}\n.top button{min-width:44px;min-height:44px;background:transparent;border:1px solid #8a6c45;border-radius:6px}\n#notice{font-size:.95rem;margin:.5rem .75rem}\n#messages{flex:1;overflow:auto;min-height:0;padding:.75rem}\n#messages p{max-width:90%;margin:0 0 .65rem;padding:.65rem .8rem;border-radius:9px;white-space:pre-wrap;overflow-wrap:anywhere;background:var(--gold);color:var(--ink);font-weight:600}\n#messages .visitor{margin-left:auto;background:#2b292c;color:var(--text);font-weight:500}\nnav{display:flex;flex-wrap:wrap;gap:.4rem;padding:0 .75rem}\nnav a{font-size:1rem;padding:.4rem;color:var(--gold)}\nform{padding:.5rem .75rem .75rem}\nform label{font-size:1rem}\nform div{display:flex;gap:.4rem}\ninput{font-size:18px;flex:1;width:0;min-height:44px;border:1px solid #8a6c45;border-radius:8px;padding:.5rem;font:inherit;background:var(--ink);color:var(--text)}\n:focus-visible{outline:2px solid var(--gold);outline-offset:3px}\n\nbutton{font-family:inherit;font-size:1rem}\n#open,#send{font-weight:700}</style><button id=\"open\" class=\"launcher\" aria-expanded=\"false\" aria-controls=\"chat\">Porozmawiaj z ESP</button>\n<section id=\"chat\" aria-labelledby=\"title\" hidden>\n  <div class=\"top\">\n    <img alt=\"\" src=\"https://englishsimonpoland.pl/assets/esp-confidence-coach-new.webp\">\n    <h2 id=\"title\">ESP Assistant</h2>\n    <button id=\"language\" type=\"button\">EN</button>\n    <button id=\"close\" type=\"button\" aria-label=\"Zamknij\">×</button>\n  </div>\n  <p id=\"notice\"></p>\n  <div id=\"messages\" role=\"log\" aria-live=\"polite\" aria-label=\"Rozmowa\"></div>\n  <nav aria-label=\"English Simon Poland\">\n    <a id=\"video\" href=\"https://englishsimonpoland.pl/#coaching-video\">Film Simona</a>\n    <a id=\"coaching\" href=\"https://englishsimonpoland.pl/#programmes\">Coaching i zapytania</a>\n    <a id=\"shop\" href=\"https://englishsimonpoland.pl/sklep/\">Sklep</a>\n  </nav>\n  <form><label for=\"message\" id=\"label\">Twoja wiadomość</label>\n    <div><input id=\"message\" maxlength=\"800\" required autocomplete=\"off\"><button id=\"send\">Wyślij</button></div>\n  </form>\n</section>";
document.body.append(host);
const get = id => root.getElementById(id);
const transcript = [];
let locale = document.documentElement.lang === 'en' ? 'en' : 'pl';
let languageChosenInChat = false;
const copy = {
  pl: ['ESP Assistant','Porozmawiaj z ESP','Zamknij','Film Simona','Coaching i zapytania','Sklep','Twoja wiadomość','Wyślij',
    'Jestem wirtualnym asystentem English Simon Poland. Odpowiadam z pomocą sztucznej inteligencji. Nie podawaj danych osobowych ani płatniczych.',
    'Cześć! Czy udało Ci się już obejrzeć film Simona na górze strony głównej? W czym mogę Ci pomóc, żeby mówić po angielsku z większą pewnością?',
    'Czat jest chwilowo niedostępny. Poniżej znajdziesz film, formularze i sklep.',
    'Usuń numer telefonu lub adres e-mail i spróbuj ponownie.'],
  en: ['ESP Assistant','Chat with ESP','Close','Simon’s video','Coaching and enquiries','Shop','Your message','Send',
    'I’m the virtual assistant for English Simon Poland. This chat uses AI. Please keep personal and payment details out of the chat.',
    'Hello! Have you watched Simon’s video at the top of the homepage? What would you like help with so you can speak English more confidently?',
    'Chat is temporarily unavailable. The video, enquiry forms and shop are linked below.',
    'Please remove the phone number or email address and try again.']
};
const labels = ['title','open','close','video','coaching','shop','label','send','notice'];
function add(text,kind) {
  const p = document.createElement('p');
  p.className = kind;
  p.textContent = text;
  get('messages').append(p);
  get('messages').scrollTop = get('messages').scrollHeight;
  return p;
}

const products = {
  travel: ['travel-without-panic', 'Travel Without Panic!'],
  calls: ['phone-calls-without-panic', 'Phone Calls Without Panic!'],
  meetings: ['meetings-without-panic', 'Meetings Without Panic!']
};
function openEnquiry(packageName) {
  const button = document.querySelector('.programme-open[data-package="' + packageName + '"]');
  const dialog = document.getElementById('individual-dialog');
  if (!button || !dialog) {
    const url = new URL('/#programmes', location.origin);
    const currentQuery = new URLSearchParams(location.search);
    for (const key of ['utm_source','utm_medium','utm_campaign','utm_content']) {
      const value = currentQuery.get(key);
      if (value && /^[a-z0-9][a-z0-9_-]{0,63}$/i.test(value)) url.searchParams.set(key, value);
    }
    if (locale === 'en') url.searchParams.set('lang', 'en');
    url.searchParams.set('esp_enquiry', packageName);
    location.assign(url.href);
    return;
  }
  toggle(false);
  button.click();
  const form = dialog.querySelector('form');
  if (!dialog.open || !form) return;
  const attribute = event => event.formData.set('lead_assisted_by','esp_assistant');
  form.addEventListener('formdata', attribute);
  dialog.addEventListener('close', () => form.removeEventListener('formdata', attribute), {once:true});
}
function recommendation(result) {
  if (Object.hasOwn(products, result.action) || ['standard','flexible','intensive'].includes(result.action)) return result.action;
  const guides = Object.entries(products).filter(([, [, title]]) => result.reply.toLowerCase().includes(title.toLowerCase()));
  const packages = [...new Set((result.reply.match(/\b(?:STANDARD|FLEXIBLE|INTENSIVE)\b/g) || []).map(name => name.toLowerCase()))];
  if (guides.length === 1 && /polecam|poradnik[^.]{0,80}(?:pomoże|przygotowan)|recommend|would (?:help|be)|best fit/i.test(result.reply)) return guides[0][0];
  if (packages.length === 1 && /formularz|enquiry form|inquiry form/i.test(result.reply)) return packages[0];
  return null;
}
function addAction(action, message) {
  const product = Object.hasOwn(products, action) ? products[action] : null;
  let control;
  if (product) {
    control = document.createElement('a');
    const url = new URL('/sklep/' + product[0] + '/', location.origin);
    url.searchParams.set('utm_source','esp_assistant');
    url.searchParams.set('utm_medium','chat');
    url.searchParams.set('utm_campaign','digital_guides');
    if (locale === 'en') url.searchParams.set('lang','en');
    control.href = url.href;
    control.textContent = product[1] + ' · 39 PLN';
  } else if (['standard','flexible','intensive'].includes(action)) {
    control = document.createElement('button');
    control.type = 'button';
    control.textContent = (locale === 'pl' ? 'Zapytaj o ' : 'Enquire about ') + action.toUpperCase();
    control.addEventListener('click', () => openEnquiry(action.toUpperCase()));
  } else return;
  control.style.cssText = 'display:block;margin-top:.5em;color:#0b0b0c;text-decoration:underline;font:inherit;background:transparent;border:0;padding:0;cursor:pointer;text-align:left';
  message.append(control);
  get('messages').scrollTop = get('messages').scrollHeight;
}


let partnershipContext = false;
function partnershipReply(message) {
  const request = /sponsor(?:ship|ed|ing|owan|ing)?|reklam|współprac|wspolprac|paid (?:promo|partnership|campaign)|commercial (?:partner|opportunit)|brand (?:deal|partner|collab)|partner with|collaborat|advertis|prom(?:ote|otion|ować|ocj).{0,30}(?:business|firm|brand|restaurant|hotel|facebook|tiktok|venue)|(?:facebook|tiktok).{0,22}(?:promo|reklam)/i;
  const followup = /price|pricing|how much|cost|rate|cena|koszt|stawka|ile (?:to |za )|views|guarantee|wyświetle|gwaranc|review|recenzj|next step|co dalej|contact|kontakt|formularz|where.{0,15}send|gdzie.{0,15}wysł/i;
  const explicitCoaching = /coaching (?:session|package)|coachingow|lekcj|angielsk|initial assessment/i;
  if (!request.test(message) && !(partnershipContext && followup.test(message) && !explicitCoaching.test(message))) {
    partnershipContext = false;
    return false;
  }
  partnershipContext = true;
  const polish = /[ąćęłńóśźż]|reklam|chcę|chce|proszę|ile|koszt|promocj|wspolprac/i.test(message);
  const english = /\b(?:how|what|can|could|would|your|our|want|interested|advertising|sponsorship|partnership)\b/i.test(message);
  const responseLanguage = polish ? 'pl' : english ? 'en' : locale;
  const pl = responseLanguage === 'pl';
  const reply = pl
    ? 'Simon rozpatruje propozycje sponsorowanych filmów na Facebooku i TikToku, kampanii na obu platformach, wizyt i relacji z firm, promocji turystycznej oraz dłuższych współprac z markami. Każdą propozycję omawia indywidualnie. W formularzu podaj dane kontaktowe i opisz, co chcesz osiągnąć.'
    : 'Simon considers sponsored videos on Facebook and TikTok, cross-platform campaigns, business visits, tourism promotion and longer-term brand partnerships. He discusses each proposal individually. Use the form to share your contact details and tell Simon what you’d like to achieve.';
  const bubble = add(reply, 'assistant');
  const action = document.createElement('a');
  action.href = '/wspolpraca/' + (pl ? '' : '?lang=en') + '#enquiry';
  action.textContent = pl ? 'Współpraca · formularz' : 'Work With Me · enquiry form';
  action.style.cssText = 'display:block;margin-top:.5em;color:inherit;text-decoration:underline';
  bubble.append(action);
  get('messages').scrollTop = get('messages').scrollHeight;
  return true;
}

const greeting = add('', 'assistant');
function language() {
  const strings = copy[locale];
  get('chat').lang = locale;
  get('messages').setAttribute('aria-label', locale === 'pl' ? 'Rozmowa' : 'Conversation');
  labels.forEach((id,i)=> id === 'close' ? get(id).setAttribute('aria-label',strings[i]) : get(id).textContent=strings[i]);
  get('language').textContent = locale === 'pl' ? 'EN' : 'PL';
  greeting.textContent = strings[9];
  for (const id of ['video','coaching','shop']) {
    const url = new URL(get(id).href);
    if (locale === 'en') url.searchParams.set('lang','en');
    else url.searchParams.delete('lang');
    get(id).href = url.href;
  }
}
function toggle(open) {
  get('chat').hidden = !open;
  get('open').hidden = open;
  get('open').setAttribute('aria-expanded',String(open));
  get(open ? 'close' : 'open').focus();
}
get('open').onclick = () => {
  if (!languageChosenInChat) {
    locale = document.documentElement.lang === 'en' ? 'en' : 'pl';
    language();
  }
  toggle(true);
};
get('close').onclick = () => toggle(false);
get('chat').addEventListener('keydown', e => { if (e.key === 'Escape') toggle(false); });
get('language').onclick = () => { languageChosenInChat = true; locale = locale === 'pl' ? 'en' : 'pl'; language(); };
root.querySelector('form').addEventListener('submit',async e=>{
  e.preventDefault();
  const input=get('message');
  const message=input.value.trim();
  if (!message || get('send').disabled) return;
  if (/[^\s@]+@[^\s@]+\.[^\s@]+|(?:\d[ .()+-]*){9,}/u.test(message)) { add(copy[locale][11],'assistant'); return; }
  const visitor=add(message,'visitor');
  if (partnershipReply(message)) { input.value=''; return; }
  get('send').disabled=true;
  const pending = add(locale === 'pl' ? 'ESP Assistant pisze…' : 'ESP Assistant is typing…','assistant');
  const recent = [...transcript.slice(-6),{role:'user',content:message}];
  try {
    const r=await fetch('https://esp-assistant.simonpauldutt.workers.dev/api/chat',{method:'POST',signal:AbortSignal.timeout(45000),headers:{'Content-Type':'application/json'},body:JSON.stringify({messages:recent})});
    const result=await r.json();
    pending.remove();
    if (result.error === 'personal') {
      visitor.remove();
      add(copy[locale][11],'assistant');
      return;
    }
    if (!r.ok || typeof result.reply !== 'string') throw Error();
    transcript.push(recent.at(-1),{role:'assistant',content:result.reply});
    if (transcript.length>6) transcript.splice(0,transcript.length-6);
    addAction(recommendation(result), add(result.reply,'assistant'));
    input.value='';
  } catch {
    add(copy[locale][10],'assistant');
  } finally { pending.remove(); get('send').disabled=false; }
});
language();

const enquiryUrl = new URL(location.href);
const requestedPackage = enquiryUrl.searchParams.get('esp_enquiry');
if (document.getElementById('individual-dialog') && ['FLEXIBLE','STANDARD','INTENSIVE'].includes(requestedPackage)) {
  enquiryUrl.searchParams.delete('esp_enquiry');
  history.replaceState(history.state, '', enquiryUrl.href);
  openEnquiry(requestedPackage);
}
})();
