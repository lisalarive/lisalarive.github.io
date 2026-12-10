(function () {
  var ID = 'G-146J4LGWK6';
  var en = (localStorage.getItem('langue') || (navigator.language.startsWith('en') ? 'en' : 'fr')) === 'en';

  function lancer() {
    if (window.gtag) return;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { dataLayer.push(arguments); };
    gtag('js', new Date());
    gtag('config', ID);
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID;
    document.head.appendChild(s);
  }

  var css = '#cookie-mesure{position:fixed;left:16px;bottom:16px;right:16px;max-width:400px;z-index:9999;box-sizing:border-box;background:#fff;color:#1F2F4A;border:1px solid #C9DBF2;border-radius:16px;padding:18px 18px 16px 96px;font:14px/1.5 Poppins,sans-serif;box-shadow:0 6px 24px rgba(31,47,74,.18);transform:translateY(160%);transition:transform .7s cubic-bezier(.34,1.4,.64,1)}' +
    '#cookie-mesure.on{transform:translateY(0)}' +
    '#cookie-mesure svg{position:absolute;left:12px;top:-22px;width:76px;height:76px}' +
    '#cookie-mesure.on svg{animation:cookie-roule 1s .5s both}' +
    '@keyframes cookie-roule{from{transform:rotate(-90deg)}to{transform:rotate(0)}}' +
    '#cookie-mesure p{margin:0 0 12px}' +
    '#cookie-mesure .cm-titre{font-weight:600;font-size:15px;margin-bottom:4px;color:#125CAB}' +
    '#cookie-mesure .cm-x{position:absolute;right:10px;top:8px;border:0;background:none;font-size:20px;line-height:1;color:#54637A;cursor:pointer}' +
    '#cookie-mesure .cm-btn{border:1px solid #125CAB;border-radius:8px;padding:6px 14px;margin-right:8px;font:inherit;cursor:pointer;background:#fff;color:#125CAB}' +
    '#cookie-mesure .cm-oui{background:#125CAB;color:#fff}' +
    'html.nuit #cookie-mesure{background:#1B2B45;color:#E6F1FB;border-color:#2D4466}' +
    'html.nuit #cookie-mesure .cm-titre{color:#8EC1F2}' +
    'html.nuit #cookie-mesure .cm-x{color:#A9B8CE}' +
    'html.nuit #cookie-mesure .cm-btn{background:transparent;color:#8EC1F2;border-color:#8EC1F2}' +
    'html.nuit #cookie-mesure .cm-oui{background:#8EC1F2;color:#0F1A2C}';

  var dessin = '<svg viewBox="0 0 80 80" aria-hidden="true">' +
    '<path d="M40 4a36 36 0 1 0 36 36c-6 2-12-2-12-8-6 1-11-4-9-10-7 0-12-6-10-13-2 0-3-3-5-5z" fill="#96B7E5" stroke="#125CAB" stroke-width="2.5" stroke-linejoin="round"/>' +
    '<circle cx="27" cy="30" r="4.5" fill="#1F2F4A"/><circle cx="44" cy="46" r="5" fill="#1F2F4A"/>' +
    '<circle cx="24" cy="52" r="4" fill="#1F2F4A"/><circle cx="56" cy="22" r="3.5" fill="#1F2F4A"/>' +
    '<circle cx="58" cy="52" r="3.5" fill="#1F2F4A"/><circle cx="38" cy="26" r="2.5" fill="#1F2F4A"/>' +
    '<circle cx="33" cy="42" r="2" fill="#1F2F4A"/>' +
    '<path d="M30 60q6 5 12 3" fill="none" stroke="#125CAB" stroke-width="2" stroke-linecap="round"/></svg>';

  function bandeau() {
    var st = document.createElement('style');
    st.textContent = css;
    document.head.appendChild(st);

    var b = document.createElement('div');
    b.id = 'cookie-mesure';
    b.setAttribute('role', 'dialog');
    b.innerHTML = dessin +
      '<button class="cm-x" type="button" aria-label="' + (en ? 'Close' : 'Fermer') + '">×</button>' +
      '<p class="cm-titre">' + (en ? 'A cookie?' : 'Un cookie ?') + '</p>' +
      '<p>' + (en
        ? 'This site uses Google Analytics to measure its traffic. Cookies are set only if you accept.'
        : 'Ce site utilise Google Analytics pour mesurer sa fréquentation. Des cookies ne sont déposés que si vous acceptez.') + '</p>' +
      '<button class="cm-btn cm-oui" type="button">' + (en ? 'Accept' : 'Accepter') + '</button>' +
      '<button class="cm-btn cm-non" type="button">' + (en ? 'Decline' : 'Refuser') + '</button>';
    document.body.appendChild(b);

    function fermer(choix) {
      localStorage.setItem('mesure', choix);
      b.classList.remove('on');
      setTimeout(function () { b.remove(); }, 800);
      if (choix === 'oui') lancer();
    }
    b.querySelector('.cm-oui').onclick = function () { fermer('oui'); };
    b.querySelector('.cm-non').onclick = function () { fermer('non'); };
    b.querySelector('.cm-x').onclick = function () { fermer('non'); };
    setTimeout(function () { b.classList.add('on'); }, 600);
  }

  var choix = localStorage.getItem('mesure');
  if (choix === 'oui') lancer();
  else if (!choix) bandeau();

  document.addEventListener('click', function (e) {
    if (e.target.id === 'gerer-cookies') {
      e.preventDefault();
      localStorage.removeItem('mesure');
      location.reload();
    }
  });
})();
